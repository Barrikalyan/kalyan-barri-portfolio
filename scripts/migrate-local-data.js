const fs = require("node:fs");
const path = require("node:path");
const { createClient } = require("@sanity/client");

const projectId = process.env.VITE_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID;
const dataset = process.env.VITE_SANITY_DATASET || process.env.SANITY_DATASET;
const token = process.env.SANITY_API_TOKEN;
const apiVersion = process.env.VITE_SANITY_API_VERSION || "2024-01-01";

if (!projectId || !dataset || !token) {
  throw new Error(
    "Set VITE_SANITY_PROJECT_ID, VITE_SANITY_DATASET, and SANITY_API_TOKEN before importing.",
  );
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  token,
});

const collections = [
  { file: "projects.json", type: "project" },
  { file: "skills.json", type: "skill" },
  { file: "certificates.json", type: "certificate" },
];

const mimeTypes = {
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

async function uploadImage(image, documentId) {
  const url = image && image.asset && image.asset.url;
  if (!url) return undefined;

  let buffer;
  let filename;
  let contentType;
  const dataUrlMatch =
    /^data:(image\/(?:jpeg|png|gif|webp|avif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(url);

  if (dataUrlMatch) {
    contentType = dataUrlMatch[1];
    buffer = Buffer.from(dataUrlMatch[2], "base64");
    filename = `${documentId}.${contentType.split("/")[1].replace("jpeg", "jpg")}`;
  } else if (url.startsWith("/")) {
    let decodedUrl;
    try {
      decodedUrl = decodeURIComponent(url);
    } catch {
      throw new Error(`Invalid image path for ${documentId}.`);
    }

    const publicDirectory = path.resolve(__dirname, "..", "public");
    const imagePath = path.resolve(publicDirectory, `.${decodedUrl}`);
    const relativePath = path.relative(publicDirectory, imagePath);
    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      throw new Error(`Image path for ${documentId} is outside the public directory.`);
    }
    if (!fs.existsSync(imagePath)) {
      throw new Error(`Local image for ${documentId} was not found: ${decodedUrl}`);
    }

    buffer = fs.readFileSync(imagePath);
    filename = path.basename(imagePath);
    contentType = mimeTypes[path.extname(imagePath).toLowerCase()];
    if (!contentType) {
      throw new Error(`Unsupported image format for ${documentId}.`);
    }
  } else {
    throw new Error(`Unsupported image source for ${documentId}.`);
  }

  const asset = await client.assets.upload("image", buffer, {
    filename,
    contentType,
  });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

async function importCollection({ file, type }) {
  const dataPath = path.resolve(__dirname, "..", "data", file);
  const rows = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  let imported = 0;
  let skipped = 0;

  for (const row of rows) {
    if (await client.getDocument(row._id)) {
      skipped += 1;
      continue;
    }

    const { _id, _type, _createdAt, _updatedAt, image, ...fields } = row;
    const imageField = await uploadImage(image, _id);
    await client.createIfNotExists({
      _id,
      _type: type,
      ...fields,
      ...(imageField ? { image: imageField } : {}),
    });
    imported += 1;
  }

  console.log(`${file}: imported ${imported}; skipped existing ${skipped}`);
}

async function main() {
  for (const collection of collections) {
    await importCollection(collection);
  }
}

main().catch((error) => {
  console.error("Sanity content import failed:", error.message);
  process.exitCode = 1;
});
