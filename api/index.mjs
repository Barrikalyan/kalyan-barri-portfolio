import apiHandler from "../lib/server/api-handler.js";

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const headers = Object.fromEntries(request.headers.entries());
    if (!headers.host) headers.host = url.host;
    const contentType = request.headers.get("content-type") || "";
    let body = {};

    if (contentType.includes("application/json")) {
      try {
        body = await request.json();
      } catch {
        return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
      }
    }

    const responseHeaders = new Headers();
    const response = {
      statusCode: 200,
      body: "",
      setHeader(name, value) {
        responseHeaders.set(name, value);
      },
      end(value) {
        this.body = value;
      },
    };

    await apiHandler.handleApiRequest(
      {
        method: request.method,
        url: `${url.pathname}${url.search}`,
        originalUrl: `${url.pathname}${url.search}`,
        headers,
        body,
        query: {
          path: url.searchParams.get("path")?.split("/"),
        },
      },
      response,
    );

    return new Response(response.body, {
      status: response.statusCode,
      headers: responseHeaders,
    });
  },
};
