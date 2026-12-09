import apiHandler from "../lib/server/api-handler.js";

export default async function handler(req, res) {
  await apiHandler.handleApiRequest(req, res);
}
