const IMG_BASE = "https://www.dzyjzj.com";
function imgUrl(src) {
  if (!src) return "";
  if (typeof src === "object" && src !== null) src = Array.isArray(src) ? src[0] : src.img;
  if (typeof src !== "string") return "";
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith("/")) return IMG_BASE + src;
  return IMG_BASE + "/" + src;
}
function parseImages(sliderImage) {
  let arr = sliderImage;
  if (typeof sliderImage === "string") {
    try {
      arr = JSON.parse(sliderImage);
    } catch {
      arr = [sliderImage];
    }
  }
  if (!Array.isArray(arr)) arr = arr ? [arr] : [];
  return arr.map(imgUrl).filter(Boolean);
}
export {
  imgUrl as i,
  parseImages as p
};
//# sourceMappingURL=image-Db6YX6bu.js.map
