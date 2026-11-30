import { env } from "cloudflare:workers";

// Sirve las fotos subidas desde public/uploads. Necesario porque Next NO sirve
// archivos agregados a /public después del build (en producción / next start).

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export async function GET(
  _req: Request,
  { params }: { params: { name: string } },
) {
  const name = params.name;

  // Solo nombres seguros (uuid.ext). Sin slashes ni "..".
  if (!/^[a-zA-Z0-9._-]+$/.test(name) || name.includes("..")) {
    return new Response("Not found", { status: 404 });
  }
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const type = TYPES[ext];
  if (!type) return new Response("Not found", { status: 404 });

  try {
    const buf = await env.UPLOADS.get(name, "arrayBuffer");
    if (!buf) {
      // Las imágenes que ya contiene el catálogo se empaquetan como assets.
      const asset = await env.ASSETS.fetch(new URL(`/uploads/${name}`, _req.url));
      if (!asset.ok) return new Response("Not found", { status: 404 });
      return new Response(asset.body as ReadableStream, {
        headers: { "Content-Type": type, "X-Content-Type-Options": "nosniff" },
      });
    }
    return new Response(buf, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
