const assert = require("node:assert/strict");
const test = require("node:test");
const {
  createSessionToken,
  verifySessionToken,
} = require("../lib/server/api-handler");

const secret = "test-session-secret-with-at-least-32-characters";

function makeResponse() {
  return {
    headers: {},
    statusCode: 200,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    end(body) {
      this.body = JSON.parse(body);
    },
  };
}

test("valid session tokens restore the admin identity", () => {
  const token = createSessionToken("admin@example.com", secret, 2000);

  assert.deepEqual(verifySessionToken(token, secret, 1000), {
    email: "admin@example.com",
    expiresAt: 2000,
  });
});

test("expired, altered, and incorrectly signed sessions are rejected", () => {
  const token = createSessionToken("admin@example.com", secret, 1000);
  const [payload, signature] = token.split(".");
  const alteredToken = `${payload.slice(0, -1)}A.${signature}`;

  assert.equal(verifySessionToken(token, secret, 1000), null);
  assert.equal(verifySessionToken(alteredToken, secret, 0), null);
  assert.equal(verifySessionToken(token, `${secret}-wrong`, 0), null);
  assert.equal(verifySessionToken("not-a-session", secret), null);
});

test("content writes reject requests without an authenticated session", async () => {
  const previousSecret = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = secret;
  const response = makeResponse();

  try {
    await require("../lib/server/api-handler").handleApiRequest(
      {
        method: "POST",
        url: "/api/projects",
        headers: {},
      },
      response,
    );
  } finally {
    if (previousSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previousSecret;
  }

  assert.equal(response.statusCode, 401);
  assert.equal(response.body.error, "Admin login required.");
});

test("the Vercel Node handler issues and restores an HttpOnly admin session", async () => {
  const previous = {
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    SESSION_SECRET: process.env.SESSION_SECRET,
  };
  process.env.ADMIN_EMAIL = "admin@example.com";
  process.env.ADMIN_PASSWORD = "temporary-test-password";
  process.env.SESSION_SECRET = secret;

  try {
    const { default: api } = await import("../api/index.mjs");
    const loginResponse = makeResponse();
    await api(
      {
        method: "POST",
        url: "/api?path=auth/login",
        headers: {
          host: "portfolio.example",
          origin: "https://portfolio.example",
        },
        query: { path: "auth/login" },
        body: {
          email: "admin@example.com",
          password: "temporary-test-password",
        },
      },
      loginResponse,
    );

    assert.equal(loginResponse.statusCode, 200);
    const cookie = loginResponse.headers["Set-Cookie"];
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Strict/);

    const sessionResponse = makeResponse();
    await api(
      {
        method: "GET",
        url: "/api?path=auth/session",
        headers: {
          host: "portfolio.example",
          cookie: cookie.split(";")[0],
        },
        query: { path: "auth/session" },
      },
      sessionResponse,
    );

    assert.deepEqual(sessionResponse.body, { authenticated: true });
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
