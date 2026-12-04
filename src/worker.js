export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/admin-check" && request.method === "GET") {
      return authorized(request, env) ? json({ok:true}) : json({error:"Unauthorized"},401);
    }
    if (url.pathname === "/api/gallery" && request.method === "GET") {
      const listed = await env.GALLERY_BUCKET.list({ prefix: "gallery/", limit: 100 });
      const items = listed.objects.map(o => ({
        key: o.key,
        place: o.customMetadata?.place || "Travel photo",
        caption: o.customMetadata?.caption || "",
        uploaded: o.uploaded?.toISOString?.() || "",
        url: `/gallery-image/${encodeURIComponent(o.key)}`
      })).sort((a,b) => b.uploaded.localeCompare(a.uploaded));
      return json(items, 200, { "Cache-Control": "no-store" });
    }
    if (url.pathname.startsWith("/gallery-image/") && request.method === "GET") {
      const key = decodeURIComponent(url.pathname.slice("/gallery-image/".length));
      if (!key.startsWith("gallery/")) return new Response("Not found", { status: 404 });
      const object = await env.GALLERY_BUCKET.get(key);
      if (!object) return new Response("Not found", { status: 404 });
      return new Response(object.body, { headers: {
        "Content-Type": object.httpMetadata?.contentType || "application/octet-stream",
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff"
      }});
    }
    if (url.pathname === "/api/upload" && request.method === "POST") {
      if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
      const form = await request.formData();
      const file = form.get("photo");
      const place = String(form.get("place") || "").trim().slice(0,80);
      const caption = String(form.get("caption") || "").trim().slice(0,250);
      if (!file || typeof file === "string" || !place) return json({error:"Place and photo are required"},400);
      if (!["image/jpeg","image/png","image/webp"].includes(file.type)) return json({error:"Only JPG, PNG and WebP photos are allowed"},400);
      if (file.size > 8 * 1024 * 1024) return json({error:"Maximum photo size is 8 MB"},400);
      const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const key = `gallery/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      await env.GALLERY_BUCKET.put(key, file.stream(), {
        httpMetadata: { contentType: file.type },
        customMetadata: { place, caption }
      });
      return json({ok:true,key},201);
    }
    if (url.pathname === "/api/delete" && request.method === "POST") {
      if (!authorized(request, env)) return json({error:"Unauthorized"},401);
      let body; try { body = await request.json(); } catch { return json({error:"Invalid request"},400); }
      if (!body.key || !String(body.key).startsWith("gallery/")) return json({error:"Invalid photo"},400);
      await env.GALLERY_BUCKET.delete(body.key);
      return json({ok:true});
    }
    if (url.pathname === "/admin" || url.pathname === "/admin/") {
      return env.ASSETS.fetch(new Request(new URL("/admin.html", url.origin), request));
    }
    return env.ASSETS.fetch(request);
  }
};
function authorized(request, env) {
  const expected = env.ADMIN_PASSWORD;
  const supplied = request.headers.get("Authorization") || "";
  return !!expected && supplied === `Bearer ${expected}`;
}
function json(data,status=200,extra={}) {
  return new Response(JSON.stringify(data), {status,headers:{"Content-Type":"application/json; charset=utf-8",...extra}});
}
