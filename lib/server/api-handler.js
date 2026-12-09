const { createClient } = require("@sanity/client");
const { createHmac, timingSafeEqual } = require("node:crypto");

const SESSION_COOKIE = "portfolio_admin_session";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const RESOURCE_TYPES = {
  projects: "project",
  skills: "skill",
  certificates: "certificate",
};

const PROJECTIONS = {
  project:
    '{ _id, _type, _createdAt, _updatedAt, title, description, technologies, githubUrl, liveUrl, featured, "image": image { "asset": { "url": asset->url } } }',
  skill: "{ _id, _type, _createdAt, _updatedAt, name, category, proficiency }",
  certificate:
    '{ _id, _type, _createdAt, _updatedAt, title, issuer, date, certificateUrl, "image": image { "asset": { "url": asset->url } } }',
};

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function constantTimeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new ApiError(503, "Admin authentication is not configured.");
  }
  return secret;
}

function createSessionToken(email, secret, expiresAt = Date.now() + SESSION_DURATION_MS) {
  const payload = Buffer.from(JSON.stringify({ email, expiresAt })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function verifySessionToken(token, secret, now = Date.now()) {
  if (!token || typeof token !== "string") return null;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;

  const expectedSignature = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  if (!constantTimeEqual(signature, expectedSignature)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      typeof session.email !== "string" ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= now
    ) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function getCookie(req, name) {
  const cookies = req.headers.cookie || "";
  const prefix = `${name}=`;
  const cookie = cookies.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
  return cookie ? cookie.slice(prefix.length) : null;
}

function setSessionCookie(req, res, token) {
  const secure =
    process.env.NODE_ENV === "production" ||
    req.headers["x-forwarded-proto"] === "https";
  const attributes = [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${SESSION_DURATION_MS / 1000}`,
  ];
  if (secure) attributes.push("Secure");
  res.setHeader("Set-Cookie", attributes.join("; "));
}

function clearSessionCookie(req, res) {
  const secure =
    process.env.NODE_ENV === "production" ||
    req.headers["x-forwarded-proto"] === "https";
  const attributes = [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
  ];
  if (secure) attributes.push("Secure");
  res.setHeader("Set-Cookie", attributes.join("; "));
}

function getSession(req) {
  return verifySessionToken(getCookie(req, SESSION_COOKIE), getSessionSecret());
}

function requireSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return;

  const requestHost = req.headers["x-forwarded-host"] || req.headers.host;
  try {
    if (new URL(origin).host !== requestHost) {
      throw new ApiError(403, "Cross-origin request rejected.");
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(403, "Invalid request origin.");
  }
}

function getSanityClient({ write = false } = {}) {
  const projectId = process.env.VITE_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID;
  const dataset = process.env.VITE_SANITY_DATASET || process.env.SANITY_DATASET;
  const token = process.env.SANITY_API_TOKEN;

  if (!projectId || !dataset) {
    throw new ApiError(503, "Sanity project configuration is missing.");
  }
  if (write && !token) {
    throw new ApiError(503, "Sanity write access is not configured.");
  }

  return createClient({
    projectId,
    dataset,
    apiVersion: process.env.VITE_SANITY_API_VERSION || "2024-01-01",
    useCdn: false,
    ...(token ? { token } : {}),
  });
}

function getRequestPath(req) {
  const route = req.query && req.query.path;
  if (Array.isArray(route)) return `/api/${route.join("/")}`;
  if (typeof route === "string" && route) return `/api/${route}`;
  return new URL(req.originalUrl || req.url || "/", "http://localhost").pathname;
}

async function readJsonBody(req) {
  if (req.body !== undefined) {
    if (Buffer.isBuffer(req.body)) {
      try {
        return JSON.parse(req.body.toString("utf8"));
      } catch {
        throw new ApiError(400, "Invalid JSON request body.");
      }
    }
    if (typeof req.body === "string") {
      try {
        return JSON.parse(req.body);
      } catch {
        throw new ApiError(400, "Invalid JSON request body.");
      }
    }
    return req.body;
  }

  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > MAX_IMAGE_BYTES * 1.5) {
      throw new ApiError(413, "Request body is too large.");
    }
    chunks.push(chunk);
  }

  if (length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new ApiError(400, "Invalid JSON request body.");
  }
}

function sendJson(res, status, value) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(value));
}

function getResource(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] !== "api") return null;

  const resource = segments[1];
  if (!RESOURCE_TYPES[resource]) return null;

  let id;
  if (segments.length > 3) return null;
  if (segments[2]) {
    try {
      id = decodeURIComponent(segments[2]);
    } catch {
      throw new ApiError(400, "Invalid document ID.");
    }
  }

  return { resource, type: RESOURCE_TYPES[resource], id };
}

function pickContentFields(resource, body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "A JSON object is required.");
  }

  const fields = {
    projects: ["title", "description", "technologies", "githubUrl", "liveUrl", "featured"],
    skills: ["name", "category", "proficiency"],
    certificates: ["title", "issuer", "date", "certificateUrl"],
  }[resource];
  const data = {};

  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) data[field] = body[field];
  }

  const requiredStrings = {
    projects: ["title", "description"],
    skills: ["name", "category"],
    certificates: ["title", "issuer", "date"],
  }[resource];
  for (const field of requiredStrings) {
    if (
      (!partial || Object.prototype.hasOwnProperty.call(data, field)) &&
      (typeof data[field] !== "string" || !data[field].trim())
    ) {
      throw new ApiError(400, `${field} is required.`);
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(data, "technologies") &&
    (!Array.isArray(data.technologies) ||
      data.technologies.some((item) => typeof item !== "string"))
  ) {
    throw new ApiError(400, "Technologies must be a list of strings.");
  }
  if (
    Object.prototype.hasOwnProperty.call(data, "featured") &&
    typeof data.featured !== "boolean"
  ) {
    throw new ApiError(400, "Featured must be a boolean.");
  }
  if (
    Object.prototype.hasOwnProperty.call(data, "proficiency") &&
    (typeof data.proficiency !== "number" ||
      data.proficiency < 0 ||
      data.proficiency > 100)
  ) {
    throw new ApiError(400, "Proficiency must be between 0 and 100.");
  }

  const unsetFields = [];
  for (const field of ["githubUrl", "liveUrl", "certificateUrl"]) {
    if (Object.prototype.hasOwnProperty.call(data, field) && typeof data[field] !== "string") {
      throw new ApiError(400, `${field} must be a string.`);
    }
    if (data[field] === "") {
      delete data[field];
      unsetFields.push(field);
    }
  }

  return { data, unsetFields };
}

async function uploadImage(client, image) {
  const url = image && image.asset && image.asset.url;
  if (typeof url !== "string" || !url.startsWith("data:")) return null;

  const match = /^data:(image\/(?:jpeg|png|gif|webp|avif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(url);
  if (!match) {
    throw new ApiError(400, "Choose a PNG, JPEG, GIF, WebP, or AVIF image.");
  }

  const contentType = match[1];
  const encoded = match[2];
  if (encoded.length > Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 4) {
    throw new ApiError(413, "Images must be 3 MB or smaller.");
  }

  const buffer = Buffer.from(encoded, "base64");
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new ApiError(413, "Images must be 3 MB or smaller.");
  }

  const extension = contentType.split("/")[1].replace("jpeg", "jpg");
  const asset = await client.assets.upload("image", buffer, {
    filename: `portfolio-${Date.now()}.${extension}`,
    contentType,
  });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

async function fetchResource(client, resource) {
  const type = RESOURCE_TYPES[resource];
  return client.fetch(
    `*[_type == $type] | order(_createdAt desc) ${PROJECTIONS[type]}`,
    { type },
  );
}

async function fetchDocument(client, type, id) {
  return client.fetch(
    `*[_type == $type && _id == $id][0] ${PROJECTIONS[type]}`,
    { type, id },
  );
}

async function handleAuth(req, res, pathname) {
  const method = req.method || "GET";

  if (pathname === "/api/auth/session" && method === "GET") {
    const authenticated = Boolean(getSession(req));
    return sendJson(res, 200, { authenticated });
  }

  if (pathname === "/api/auth/login" && method === "POST") {
    requireSameOrigin(req);
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const secret = getSessionSecret();
    if (!email || !password) {
      throw new ApiError(503, "Admin credentials are not configured.");
    }

    const body = await readJsonBody(req);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new ApiError(400, "A JSON object is required.");
    }
    const suppliedEmail = typeof body.email === "string" ? body.email.trim() : "";
    const suppliedPassword = typeof body.password === "string" ? body.password : "";
    const emailMatches = constantTimeEqual(
      suppliedEmail.toLowerCase(),
      email.trim().toLowerCase(),
    );
    const passwordMatches = constantTimeEqual(suppliedPassword, password);
    if (!emailMatches || !passwordMatches) {
      throw new ApiError(401, "Invalid email or password.");
    }

    setSessionCookie(req, res, createSessionToken(email, secret));
    return sendJson(res, 200, { authenticated: true });
  }

  if (pathname === "/api/auth/logout" && method === "POST") {
    requireSameOrigin(req);
    clearSessionCookie(req, res);
    return sendJson(res, 200, { authenticated: false });
  }

  return false;
}

async function handleContent(req, res, pathname) {
  const route = getResource(pathname);
  if (!route) return false;

  const method = req.method || "GET";
  if (method === "GET" && !route.id) {
    const client = getSanityClient();
    return sendJson(res, 200, await fetchResource(client, route.resource));
  }

  if (!["POST", "PATCH", "DELETE"].includes(method)) {
    throw new ApiError(405, "Method not allowed.");
  }
  if (!getSession(req)) {
    throw new ApiError(401, "Admin login required.");
  }
  requireSameOrigin(req);

  const client = getSanityClient({ write: true });
  if (method === "POST" && !route.id) {
    const body = await readJsonBody(req);
    const { data } = pickContentFields(route.resource, body);
    const image = await uploadImage(client, body.image);
    if (["projects", "certificates"].includes(route.resource) && !image) {
      throw new ApiError(400, "Choose an image before saving.");
    }
    const document = await client.create({
      _type: route.type,
      ...data,
      ...(image ? { image } : {}),
    });
    return sendJson(res, 201, await fetchDocument(client, route.type, document._id));
  }

  if ((method === "PATCH" || method === "DELETE") && route.id) {
    const current = await client.getDocument(route.id);
    if (!current || current._type !== route.type) {
      throw new ApiError(404, "Content not found.");
    }

    if (method === "DELETE") {
      await client.delete(route.id);
      return sendJson(res, 200, { message: "Content deleted." });
    }

    const body = await readJsonBody(req);
    const { data, unsetFields } = pickContentFields(route.resource, body, true);
    const image = await uploadImage(client, body.image);
    if (image) data.image = image;
    if (Object.keys(data).length === 0 && unsetFields.length === 0) {
      throw new ApiError(400, "No supported fields to update.");
    }
    const patch = client.patch(route.id);
    if (Object.keys(data).length > 0) patch.set(data);
    if (unsetFields.length > 0) patch.unset(unsetFields);
    await patch.commit();
    return sendJson(res, 200, await fetchDocument(client, route.type, route.id));
  }

  throw new ApiError(404, "API route not found.");
}

async function handleApiRequest(req, res) {
  try {
    const pathname = getRequestPath(req);
    if (pathname.startsWith("/api/auth/")) {
      const result = await handleAuth(req, res, pathname);
      if (result !== false) return;
    }

    if (pathname === "/api/health" && req.method === "GET") {
      return sendJson(res, 200, { status: "ok" });
    }

    const handled = await handleContent(req, res, pathname);
    if (handled !== false) return;
    return sendJson(res, 404, { error: "API route not found." });
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;
    if (status >= 500) console.error("API request failed:", error);
    const message =
      error instanceof ApiError ? error.message : "The request could not be completed.";
    return sendJson(res, status, { error: message });
  }
}

module.exports = {
  handleApiRequest,
  createSessionToken,
  verifySessionToken,
};
