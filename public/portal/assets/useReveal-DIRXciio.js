import { s as onMounted, M as onUnmounted } from "./index-E7JgOb0l.js";
function useReveal() {
  let io = null;
  let mo = null;
  const observeExisting = (root = document) => {
    if (!io) return;
    root.querySelectorAll(".reveal:not(.reveal-visible)").forEach((el) => io.observe(el));
  };
  onMounted(() => {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("reveal-visible"));
      return;
    }
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            io.unobserve(entry.target);
          }
        });
      },
      // threshold 必须为 0：高于 0 时，高度超过视口数倍的元素（长列表/整块 section）
      // 永远达不到该可见比例，会停留在 opacity:0，表现为「页面空白、点击没反应」
      { threshold: 0, rootMargin: "0px 0px -5% 0px" }
    );
    observeExisting();
    mo = new MutationObserver((mutations) => {
      let need = false;
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          var _a, _b;
          if (n.nodeType === 1 && (((_a = n.classList) == null ? void 0 : _a.contains("reveal")) || ((_b = n.querySelector) == null ? void 0 : _b.call(n, ".reveal")))) {
            need = true;
          }
        });
      }
      if (need) observeExisting();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  });
  onUnmounted(() => {
    io && io.disconnect();
    mo && mo.disconnect();
  });
  return { observe: observeExisting };
}
export {
  useReveal as u
};
//# sourceMappingURL=useReveal-DIRXciio.js.map
