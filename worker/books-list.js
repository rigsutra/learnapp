// Cloudflare Worker: lists the PDFs in the R2 bucket as JSON so the site can show new books without a code change.
// Bind the bucket to this Worker with the variable name BUCKET, and add the route books.learn.ashishserver.space/list.json
export default {
  async fetch(request, env) {
    const headers = {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=60",
    };
    if (request.method === "OPTIONS")
      return new Response(null, { headers: { ...headers, "access-control-allow-methods": "GET" } });
    const books = [];
    let cursor;
    do {
      const page = await env.BUCKET.list({ cursor, limit: 1000 });
      for (const o of page.objects)
        if (/\.pdf$/i.test(o.key)) books.push({ key: o.key, size: o.size, uploaded: o.uploaded });
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
    return new Response(JSON.stringify(books), { headers });
  },
};
