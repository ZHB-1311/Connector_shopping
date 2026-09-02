const IMG_BASE = "https://www.dzyjzj.com";
function imgUrl(src) {
  if (!src) return "";
  if (typeof src === "object" && src !== null) src = Array.isArray(src) ? src[0] : src.img;
  if (typeof src !== "string") return "";
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith("/")) return IMG_BASE + src;
  return IMG_BASE + "/" + src;
}
export {
  imgUrl as i
};
//# sourceMappingURL=image-D4CwK8yU.js.map
