export const asyncRoute = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
export const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function extractYouTubeId(value) {
  try {
    const url = new URL(value);
    if (url.hostname === "youtu.be")
      return url.pathname.slice(1).split("/")[0] || null;
    if (
      ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)
    ) {
      if (url.pathname === "/watch") return url.searchParams.get("v");
      const match = url.pathname.match(/^\/(embed|shorts)\/([^/]+)/);
      return match?.[2] || null;
    }
  } catch {}
  return null;
}
export const httpError = (status, message) =>
  Object.assign(new Error(message), { status });
export const isObjectId = (value) => /^[a-f\d]{24}$/i.test(String(value));
