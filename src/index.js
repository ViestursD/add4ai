const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "add4ai", environment: env.APP_ENV || "unknown" });
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ ok: false, error: "not_implemented", message: "Add4AI MVP API is being initialized." }, 501);
    }

    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Add4AI assets are not configured.", { status: 503 });
  },
};
