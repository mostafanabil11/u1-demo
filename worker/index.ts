/**
 * The Worker entry. It hands every request to vinext, except one job vinext
 * and Cloudflare's static assets don't do: byte-range requests for video.
 *
 * Workers static assets always answer a `Range` request with the whole file
 * (200 OK, no Content-Range). Safari won't play a <video> without real byte
 * ranges (it asks for `bytes=0-1` first), and other browsers lean on them to
 * loop and seek. So for video files the Worker fetches the file from the
 * assets binding and returns the requested slice itself (206 Partial Content).
 * https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/#range-requests
 */
import handler from "vinext/server/fetch-handler";

export * from "vinext/server/fetch-handler";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

type Handler = { fetch(request: Request, env: Env, ctx: unknown): Response | Promise<Response> };
const vinext = handler as unknown as Handler;

const VIDEO = /\.(mp4|webm|mov)$/i;

export default {
  ...vinext,
  async fetch(request: Request, env: Env, ctx: unknown): Promise<Response> {
    const url = new URL(request.url);
    if ((request.method === "GET" || request.method === "HEAD") && VIDEO.test(url.pathname)) {
      return serveVideo(request, env);
    }
    return vinext.fetch(request, env, ctx);
  },
};

async function serveVideo(request: Request, env: Env): Promise<Response> {
  // Ask the assets binding for the whole file, without the Range header.
  const file = await env.ASSETS.fetch(new Request(request.url, { method: "GET" }));
  if (!file.ok) return file;

  const headers = new Headers(file.headers);
  headers.set("Accept-Ranges", "bytes");
  headers.delete("Content-Encoding");

  const range = request.headers.get("Range");
  const ifRange = request.headers.get("If-Range");
  // If-Range: only honour the range when the client's copy is still current.
  const rangeApplies = range && (!ifRange || ifRange === file.headers.get("ETag"));
  if (!rangeApplies) {
    if (request.method === "HEAD") return new Response(null, { status: 200, headers });
    return new Response(file.body, { status: 200, headers });
  }

  const body = await file.arrayBuffer();
  const size = body.byteLength;
  const slice = parseRange(range, size);
  if (!slice) {
    headers.set("Content-Range", `bytes */${size}`);
    headers.delete("Content-Length");
    return new Response(null, { status: 416, headers });
  }

  const [start, end] = slice;
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(request.method === "HEAD" ? null : body.slice(start, end + 1), { status: 206, headers });
}

/** One range from a `bytes=` header, as inclusive [start, end]; null if it can't be met. */
function parseRange(header: string, size: number): [number, number] | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "") || size === 0) return null;
  let start: number;
  let end: number;
  if (m[1] === "") {
    // bytes=-500: the last 500 bytes.
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start > end || start >= size) return null;
  return [start, end];
}
