import { b as useState, c as apiGet } from './server.mjs';
import { computed } from 'vue';

function useSite() {
  const cates = useState("site-cates", () => []);
  const config = useState("site-config", () => ({}));
  const loaded = useState("site-loaded", () => false);
  async function load(force = false) {
    if (loaded.value && !force) return;
    try {
      const [list, cfg] = await Promise.all([
        apiGet("/api/goodsCate/index"),
        apiGet("/api/webCommon/config")
      ]);
      cates.value = Array.isArray(list) ? list : [];
      config.value = cfg || {};
      loaded.value = true;
    } catch {
    }
  }
  const topCates = computed(() => cates.value.filter((c) => Number(c.pid) === 0));
  function childrenOf(id) {
    return cates.value.filter((c) => Number(c.pid) === Number(id));
  }
  const conf = computed(() => {
    var _a;
    return ((_a = config.value) == null ? void 0 : _a.conf) || {};
  });
  const hotlist = computed(() => {
    var _a;
    return ((_a = config.value) == null ? void 0 : _a.hotlist) || [];
  });
  const links = computed(() => {
    var _a;
    return ((_a = config.value) == null ? void 0 : _a.links) || [];
  });
  const cus = computed(() => {
    var _a;
    return ((_a = config.value) == null ? void 0 : _a.cus) || [];
  });
  const footlist = computed(() => {
    var _a;
    return ((_a = config.value) == null ? void 0 : _a.footlist) || [];
  });
  const top = computed(() => {
    var _a;
    return ((_a = config.value) == null ? void 0 : _a.top) || {};
  });
  const adv = computed(() => {
    var _a;
    return ((_a = config.value) == null ? void 0 : _a.adv) || [];
  });
  const zm = computed(() => {
    var _a;
    return ((_a = config.value) == null ? void 0 : _a.zm) || [];
  });
  const sz = computed(() => {
    var _a;
    return ((_a = config.value) == null ? void 0 : _a.sz) || [];
  });
  const posterCount = computed(() => {
    var _a;
    return Number(((_a = config.value) == null ? void 0 : _a.posterCount) || 0);
  });
  const type2Cart = computed(() => {
    var _a;
    return Number(((_a = config.value) == null ? void 0 : _a.type2Cart) || 0);
  });
  return { cates, config, topCates, childrenOf, load, conf, hotlist, links, cus, footlist, top, adv, zm, sz, posterCount, type2Cart };
}

export { useSite as u };
//# sourceMappingURL=useSite-hHssm-K2.mjs.map
