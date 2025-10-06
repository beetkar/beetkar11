// functions/api/[[path]].ts
export const onRequest: PagesFunction = async (ctx) => {
  const API_BASE = ctx.env.WORKER_ORIGIN as string;
  const req = ctx.request;
  const inUrl = new URL(req.url);
  const sub = inUrl.pathname.replace(/^\/api\//, "");
  const target = new URL(`${API_BASE}/api/${sub}`);
  target.search = inUrl.search;

  const headers = new Headers(req.headers);
  if (inUrl.pathname === "/api/ingest" && req.method.toUpperCase() === "POST") {
    headers.set("X-DEVICE-TOKEN", String(ctx.env.DEVICE_TOKEN));
  }

  const resp = await fetch(target.toString(), {
    method: req.method,
    headers,
    body: ["GET","HEAD"].includes(req.method.toUpperCase()) ? undefined : req.body
  });

  const out = new Headers(resp.headers);
  if (!out.get("content-type")) out.set("content-type","application/json");
  return new Response(resp.body, { status: resp.status, headers: out });
};
