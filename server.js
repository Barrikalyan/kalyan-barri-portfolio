const express = require("express");
const { handleApiRequest } = require("./lib/server/api-handler");

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(express.json({ limit: "4.5mb" }));
app.all("/api", handleApiRequest);
app.all("/api/*", handleApiRequest);

app.listen(PORT, () => {
  console.log(`Portfolio API Server running at http://localhost:${PORT}`);
});
