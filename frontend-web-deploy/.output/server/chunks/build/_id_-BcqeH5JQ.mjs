import { e as _export_sfc, u as useRoute, a as useAuth, p as imageList, f as firstImage, m as money, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, withAsyncContext, ref, watch, reactive, unref, withCtx, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderAttr, ssrRenderStyle, ssrRenderClass, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual, ssrRenderTeleport } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useCart } from './useCart-DyEamre3.mjs';
import { u as useSite } from './useSite-hHssm-K2.mjs';
import { u as useAsyncData } from './asyncData-CD3ub0C-.mjs';
import '../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import 'unhead/plugins';
import 'vue-router';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("goods", "viewer");
    const route = useRoute();
    const id = Number(route.params.id || 0);
    const { loggedIn, user } = useAuth();
    useCart();
    useSite();
    const isStaff = computed(() => {
      var _a;
      return [1, 2].includes(Number(((_a = user.value) == null ? void 0 : _a.group_id) || 0));
    });
    const { data, refresh } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`goods-${id}`, async () => {
      const res = await apiGet("/api/goods/detail", { id });
      let recommend2 = [];
      try {
        recommend2 = await apiGet("/api/goods/getRecommendGoods");
      } catch {
      }
      return { res, recommend: recommend2 };
    })), __temp = await __temp, __restore(), __temp);
    const detail = computed(() => {
      var _a, _b;
      return ((_b = (_a = data.value) == null ? void 0 : _a.res) == null ? void 0 : _b.goodsDetail) || null;
    });
    computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.recommend) || [];
    });
    const mediaImages = computed(() => {
      var _a;
      const list = (_a = detail.value) == null ? void 0 : _a.mediaImages;
      return Array.isArray(list) ? list.map((m) => m == null ? void 0 : m.url).filter(Boolean) : [];
    });
    const mediaPdfs = computed(() => {
      var _a;
      const list = (_a = detail.value) == null ? void 0 : _a.mediaPdfs;
      return Array.isArray(list) ? list : [];
    });
    const images = computed(() => {
      const d = detail.value || {};
      const base = imageList(d.slider_image);
      if (!isStaff.value) {
        const wm = String(d.logoimg || "").trim();
        return wm ? [wm] : base;
      }
      const extra = mediaImages.value.filter((u) => u && !base.includes(u));
      return [...base, ...extra];
    });
    const attrs = computed(() => {
      var _a, _b, _c;
      return ((_a = detail.value) == null ? void 0 : _a.goodsAttr) || ((_c = (_b = data.value) == null ? void 0 : _b.res) == null ? void 0 : _c.goodsAttr) || [];
    });
    const contentHtml = computed(() => {
      var _a, _b;
      return ((_b = (_a = detail.value) == null ? void 0 : _a.goodsContent) == null ? void 0 : _b.content) || '<p class="muted">\u6682\u65E0\u8BE6\u60C5</p>';
    });
    const listprice = computed(() => {
      var _a;
      return ((_a = detail.value) == null ? void 0 : _a.listprice) || [];
    });
    const pins = computed(() => {
      var _a;
      return Array.isArray((_a = detail.value) == null ? void 0 : _a.pin) ? detail.value.pin : [];
    });
    const rskus = computed(() => {
      var _a;
      return Array.isArray((_a = detail.value) == null ? void 0 : _a.rskus) ? detail.value.rskus : [];
    });
    const floorList = computed(() => {
      var _a, _b;
      return Array.isArray((_b = (_a = data.value) == null ? void 0 : _a.res) == null ? void 0 : _b.floorList) ? data.value.res.floorList : [];
    });
    const hasFloors = computed(() => floorList.value.length > 1);
    const currentFloor = computed(() => {
      const hit = floorList.value.find((f) => Number(f.id) === id);
      return Number(hit == null ? void 0 : hit.floor) || 1;
    });
    const isFloorFirst = computed(() => hasFloors.value && currentFloor.value === 1);
    const img3dlist = computed(() => {
      var _a;
      return Array.isArray((_a = detail.value) == null ? void 0 : _a.img3dlist) ? detail.value.img3dlist : [];
    });
    const moq = computed(() => {
      var _a;
      return Number(((_a = detail.value) == null ? void 0 : _a.moq) || 1);
    });
    const stock = computed(() => {
      var _a;
      return Number(((_a = detail.value) == null ? void 0 : _a.stock) || 0);
    });
    const activeImg = ref(0);
    const activeTab = ref(5);
    const qty = ref(moq.value);
    const selectedPin = ref(null);
    const adding = ref(false);
    ref(null);
    ref(false);
    const mainImg = computed(() => {
      var _a;
      return images.value[activeImg.value] || firstImage((_a = detail.value) == null ? void 0 : _a.slider_image);
    });
    ref(false);
    ref("50% 50%");
    const mainImgFailed = ref(false);
    ref({});
    watch(mainImg, () => {
      mainImgFailed.value = false;
    });
    const viewerOpen = ref(false);
    const viewerRotate = ref(0);
    const viewerZoom = ref(1);
    const viewerPanX = ref(0);
    const viewerPanY = ref(0);
    const viewerDragging = ref(false);
    const viewerFit = computed(() => Math.abs(viewerRotate.value) % 180 === 90 ? 0.66 : 1);
    const viewerStyle = computed(() => ({
      transform: `translate(${viewerPanX.value}px, ${viewerPanY.value}px) rotate(${viewerRotate.value}deg) scale(${viewerFit.value * viewerZoom.value})`
    }));
    computed(() => {
      const list = attrs.value;
      const rows = [];
      for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));
      return rows;
    });
    const attrCols = computed(() => {
      const list = attrs.value;
      const half = Math.ceil(list.length / 2);
      return [list.slice(0, half), list.slice(half)];
    });
    const copiedKey = ref("");
    const fmtNum = (n) => Number(n || 0).toLocaleString();
    computed(() => {
      const d = detail.value || {};
      return [
        { k: "\u5305\u88C5\u65B9\u5F0F", v: packaging.value },
        { k: "\u5546\u54C1\u91CD\u91CF", v: Number(d.weight) > 0 ? `${d.weight} g` : "\u2014" },
        { k: "\u8BA1\u91CF\u5355\u4F4D", v: d.unit || "PCS" },
        { k: "\u6D4F\u89C8\u6B21\u6570", v: fmtNum(d.views) },
        { k: "\u8FD1\u671F\u6210\u4EA4", v: `${fmtNum(d.sales)} \u5355` },
        { k: "\u7D2F\u8BA1\u6536\u85CF", v: fmtNum(d.collects) }
      ];
    });
    const activeTierIndex = computed(() => {
      let idx = -1;
      listprice.value.forEach((t, i) => {
        if (Number(t.number) <= qty.value) idx = i;
      });
      return idx;
    });
    computed(() => {
      const t = listprice.value[activeTierIndex.value];
      return (t == null ? void 0 : t.num) || `${moq.value} \u4E2A\u8D77`;
    });
    computed(() => {
      const d = detail.value || {};
      const base = unitPrice.value;
      if (!(base > 0)) return "";
      if (Number(d.zhekou) > 1) return money(base * Number(d.zhekou));
      if (Number(d.is_discount) === 1) return money(base * 1.5);
      return "";
    });
    const totalPrice = computed(() => unitPrice.value > 0 ? qty.value * unitPrice.value : 0);
    const shownTotal = ref(0);
    ref(false);
    const toast = ref("");
    const addingInfo = ref(false);
    const addingPoster = ref(false);
    const hasDownloads = computed(() => {
      const d = detail.value || {};
      return !!(downloadPdf.value || d.img2d || d.img3d || d.sgsimg || d.comimg || img3dlist.value.length || shownMediaPdfs.value.length);
    });
    const showDock = ref(false);
    watch(viewerOpen, (v) => {
    });
    const storeUrl = computed(() => {
      var _a;
      return `/store/${((_a = detail.value) == null ? void 0 : _a.seller_id) || 0}`;
    });
    const downloadPdf = computed(() => {
      const d = detail.value || {};
      return isStaff.value ? d.ppdf || d.epdf || "" : d.epdf || "";
    });
    const shownMediaPdfs = computed(() => isStaff.value ? mediaPdfs.value : []);
    const pdfUrl = computed(() => {
      const d = detail.value || {};
      if (isStaff.value) {
        const eng = mediaPdfs.value.find((p) => /工程图/.test(p.name || ""));
        if (eng == null ? void 0 : eng.url) return eng.url;
        const own = d.ppdf || d.epdf || "";
        if (own) return own;
        const first = mediaPdfs.value.find((p) => /产品图/.test(p.name || "")) || mediaPdfs.value[0];
        return (first == null ? void 0 : first.url) || "";
      }
      return d.epdf || "";
    });
    const dataSheetUrl = computed(() => pdfUrl.value);
    const isPdf = computed(() => {
      var _a;
      const ext = String(((_a = detail.value) == null ? void 0 : _a.ext) || "").toLowerCase();
      return ext === "pdf" || /\.pdf($|\?)/i.test(pdfUrl.value);
    });
    const packaging = computed(() => {
      const d = detail.value || {};
      if (d.bzdw) return (d.bzs ? `${d.bzs}PCS/` : "") + d.bzdw;
      return d.bzfs || "--";
    });
    const copyTextValue = computed(() => {
      const d = detail.value || {};
      return [
        `\u540D\u79F0: ${d.name || ""}`,
        "",
        `\u6599\u53F7: ${d.sku || ""}`,
        "",
        `\u6700\u5C0F\u8D77\u8BA2\uFF1A${d.moq || ""}`,
        "",
        `\u4EA4\u671F\uFF1A${d.original_price || ""}`,
        "",
        `\u5305\u88C5\u65B9\u5F0F\uFF1A${packaging.value}`,
        "",
        `\u542B\u7A0E\u4EF7\u683C: ${d.price || ""}`
      ].join("\n");
    });
    const unitPrice = computed(() => {
      var _a;
      let p = 0;
      for (const t of listprice.value) {
        if (Number(t.number) <= qty.value) p = Number(t.price);
      }
      if (!p) p = Number(((_a = detail.value) == null ? void 0 : _a.price) || 0);
      return p;
    });
    watch(
      totalPrice,
      (to, from) => {
        {
          shownTotal.value = Number(to || 0);
          return;
        }
      },
      { immediate: true }
    );
    const favorite = ref(false);
    watch(
      () => {
        var _a, _b;
        return (_b = (_a = data.value) == null ? void 0 : _a.res) == null ? void 0 : _b.favorite;
      },
      (v) => {
        favorite.value = !!v;
      },
      { immediate: true }
    );
    function fileName(path) {
      if (!path) return "";
      const parts = String(path).split("/");
      return parts[parts.length - 1];
    }
    const isAdmin = isStaff;
    const bzdwOptions = ["\u7F16\u5E26", "\u5438\u5851\u76D8", "\u888B\u88C5", "\u7BA1\u88C5", "\u76D2\u88C5", "\u7BB1\u88C5", "\u6346", "\u5377", "\u672C", "--"];
    const editForm = reactive({
      seller_id: 0,
      brand_id: 0,
      company: "",
      company1: "",
      address: "",
      web: "",
      code: "",
      contacts: "",
      phone: "",
      contacts1: "",
      phone1: "",
      tel: "",
      fax: "",
      qq: "",
      email: "",
      name: "",
      sku: "",
      osku: "",
      beizhu: "",
      price: "",
      original_price: "",
      cost_price: "",
      sales: "",
      stock: "",
      moq: "",
      scmoq: "",
      bzs: "",
      bzdw: "",
      caizhi: "",
      weight: "",
      is_hot: false,
      is_recommend: false,
      is_new: false,
      is_free: false,
      is_discount: false,
      is_rsku: false,
      gid: 0,
      imglist: [],
      rskuRows: [],
      ruleChecked: {},
      content: ""
    });
    const ruleItems = computed(() => {
      const d = detail.value || {};
      const out = [];
      for (const rd of [d.ruleData, d.ruleData1]) {
        if (rd && Array.isArray(rd.items)) out.push(...rd.items);
      }
      return out;
    });
    function syncEditForm() {
      var _a;
      const d = detail.value;
      if (!d) return;
      const s = d.sellerInfo || {};
      Object.assign(editForm, {
        seller_id: s.id || d.seller_id || 0,
        brand_id: d.brand_id || 0,
        company: s.name || "",
        company1: s.name1 || "",
        address: s.address || "",
        web: s.web || "",
        code: s.code || "",
        contacts: s.contacts || "",
        phone: s.phone || "",
        contacts1: s.contacts1 || "",
        phone1: s.phone1 || "",
        tel: s.tel || "",
        fax: s.fax || "",
        qq: s.qq || "",
        email: s.email || "",
        name: d.name || "",
        sku: d.sku || "",
        osku: d.osku || "",
        beizhu: d.beizhu || "",
        price: d.price || "",
        original_price: d.original_price || "",
        cost_price: d.cost_price || "",
        sales: d.sales || "",
        stock: d.stock || "",
        moq: d.moq || "",
        scmoq: d.scmoq || "",
        bzs: d.bzs || "",
        bzdw: d.bzdw || "",
        caizhi: d.caizhi || "",
        weight: d.weight || "",
        is_hot: Number(d.is_hot) === 1,
        is_recommend: Number(d.is_recommend) === 1,
        is_new: Number(d.is_new) === 1,
        is_free: Number(d.is_free) === 1,
        is_discount: Number(d.is_discount) === 1,
        is_rsku: isFloorFirst.value,
        gid: Number(d.gid_stored) || 0,
        imglist: Array.isArray(d.imglist) ? d.imglist.slice() : [],
        rskuRows: Array.isArray(d.rsku_list) ? d.rsku_list.map((r) => ({ model: r.model, hidden: !!r.hidden })) : [],
        content: ((_a = d.goodsContent) == null ? void 0 : _a.content) || ""
      });
      const ca = d.checkarray || {};
      const rc = {};
      for (const it of ruleItems.value) {
        const arr = ca[it.id] || [];
        for (const v of it.values || []) {
          if (arr.includes(v.value)) rc[v.id] = true;
        }
      }
      editForm.ruleChecked = rc;
    }
    watch(detail, syncEditForm, { immediate: true });
    const saving = ref(false);
    const lastUpdateTime = computed(() => {
      const d = detail.value || {};
      const up = String(d.update_time || "");
      if (up && up !== "1970-01-01 00:00:00") return up;
      return String(d.create_time || "") || "--";
    });
    useHead(() => {
      var _a, _b, _c, _d, _e;
      return {
        title: detail.value ? `${detail.value.seo_title || detail.value.name} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` : "\u5546\u54C1\u8BE6\u60C5",
        meta: [
          { name: "description", content: ((_a = detail.value) == null ? void 0 : _a.seo_desc) || ((_b = detail.value) == null ? void 0 : _b.name) || "" },
          {
            name: "keywords",
            content: [rskus.value.join(","), (_c = detail.value) == null ? void 0 : _c.sku, ((_d = detail.value) == null ? void 0 : _d.seo_keywords) || ((_e = detail.value) == null ? void 0 : _e.name)].filter(Boolean).join(",")
          }
        ]
      };
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<!--[-->`);
      if (unref(detail)) {
        _push(`<div class="goods-detail-page" data-v-1f007b09><div class="bar" data-v-1f007b09><div class="container bar-div" data-v-1f007b09> \u9996\u9875 &gt; `);
        _push(ssrRenderComponent(_component_NuxtLink, { to: "/cate/cates" }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` \u5206\u7C7B\u76EE\u5F55`);
            } else {
              return [
                createTextVNode(" \u5206\u7C7B\u76EE\u5F55")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(` &gt; <span data-v-1f007b09>${ssrInterpolate(unref(detail).name)}</span></div></div>`);
        if (unref(hasFloors)) {
          _push(`<nav class="gd-floors" aria-label="\u540C\u6B3E\u697C\u5C42" data-v-1f007b09><span class="gd-floors__cap" data-v-1f007b09>\u540C\u6B3E<br data-v-1f007b09>\u697C\u5C42</span><!--[-->`);
          ssrRenderList(unref(floorList), (f) => {
            _push(ssrRenderComponent(_component_NuxtLink, {
              key: f.id,
              class: ["gd-floors__item", { "is-active": f.id === unref(detail).id }],
              to: `/goods/${f.id}`,
              title: `${f.floor}F \xB7 ${f.name}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(f.floor)}F`);
                } else {
                  return [
                    createTextVNode(toDisplayString(f.floor) + "F", 1)
                  ];
                }
              }),
              _: 2
            }, _parent));
          });
          _push(`<!--]--></nav>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="container box-height products pro-active" id="p1"${ssrRenderAttr("data-gid", unref(detail).id)} data-v-1f007b09><div class="detail clearfix" data-v-1f007b09><div class="pro-left" id="lh1" data-v-1f007b09><div class="detailMn" data-v-1f007b09><div class="detailSec" data-v-1f007b09><div class="detailInfo" data-v-1f007b09><div class="detailInfo_l is-multiImg" data-v-1f007b09><div class="detailImg" data-v-1f007b09><div class="slide" data-v-1f007b09><ul class="slide_imgs" data-v-1f007b09><li style="${ssrRenderStyle({ "display": "list-item" })}" data-v-1f007b09>`);
        if (Number(unref(detail).is_discount) === 1) {
          _push(`<div class="tagimg" data-v-1f007b09>\u4FC3\u9500</div>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(mainImg) && !unref(mainImgFailed)) {
          _push(`<img class="js-img"${ssrRenderAttr("src", unref(mainImg))}${ssrRenderAttr("alt", unref(detail).name)} title="\u70B9\u51FB\u67E5\u770B\u5927\u56FE" data-v-1f007b09>`);
        } else {
          _push(`<span class="gd-gallery__ph" data-v-1f007b09><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f007b09><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.2" data-v-1f007b09></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" data-v-1f007b09></path></svg><em data-v-1f007b09>\u6682\u65E0\u56FE\u7247</em></span>`);
        }
        _push(`</li></ul><div class="slide_ftr" data-v-1f007b09><a class="prev" href="javascript:;" data-v-1f007b09><i class="slide_prev layui-icon" data-v-1f007b09>\uE603</i></a><i class="slide_next layui-icon next" data-v-1f007b09>\uE602</i><div class="slide_page" data-v-1f007b09><ul class="page-box" data-v-1f007b09><!--[-->`);
        ssrRenderList(unref(images), (img, i) => {
          _push(`<li${ssrRenderAttr("data-index", i)} class="${ssrRenderClass({ "is-active": i === unref(activeImg) })}" data-v-1f007b09><div data-v-1f007b09><img${ssrRenderAttr("src", img)}${ssrRenderAttr("alt", `${unref(detail).name}-${i + 1}`)} data-v-1f007b09></div></li>`);
        });
        _push(`<!--]--></ul></div><div class="picts" data-v-1f007b09>\u6E29\u99A8\u63D0\u9192\uFF1A\u56FE\u7247\u4EC5\u4F9B\u53C2\u8003\uFF0C\u5546\u54C1\u4EE5\u5B9E\u7269\u4E3A\u51C6</div></div><div class="left-bnt" data-v-1f007b09><button type="button" style="${ssrRenderStyle({ "float": "left" })}" class="${ssrRenderClass([{ "is-on": unref(favorite) }, "btn btn-primary bjdbnt coll"])}" data-v-1f007b09><i class="fas fa-star" data-v-1f007b09></i> ${ssrInterpolate(unref(favorite) ? "\u5DF2\u6536\u85CF" : "\u6536\u85CF")}</button><button type="button" style="${ssrRenderStyle({ "float": "left" })}" title="\u66FF\u4EE3\u54C1\u53E0\u5C42" class="btn btn-primary bjdbnt replace-bnt" data-v-1f007b09><i class="fas fa-deaf" data-v-1f007b09></i> \u66FF\u4EE3\u54C1\u53E0\u5C42 </button></div></div></div></div><div class="detailKys" data-v-1f007b09><h1 class="detailHd" style="${ssrRenderStyle({ "padding": "0" })}" data-v-1f007b09><span class="detailHd_cap" data-v-1f007b09>${ssrInterpolate(unref(detail).name)}</span><span class="copytxt" data-v-1f007b09>\u70B9\u51FB\u590D\u5236</span></h1><table id="detail_kyTab" data-v-1f007b09><tbody data-v-1f007b09><tr data-v-1f007b09><th width="80" data-v-1f007b09>\u5546\u54C1\u6599\u53F7</th><td class="ty" data-v-1f007b09><span class="copy-txt" data-v-1f007b09>${ssrInterpolate(unref(detail).sku || "--")}</span><i title="\u70B9\u51FB\u590D\u5236" class="${ssrRenderClass([{ "is-copied": unref(copiedKey) === "sku" }, "layui-icon copy-sku"])}" data-v-1f007b09>\uE630</i></td></tr>`);
        if (unref(loggedIn)) {
          _push(`<tr data-v-1f007b09><th width="80" data-v-1f007b09>\u6837\u54C1\u4EE3\u7801</th><td data-v-1f007b09>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: unref(storeUrl),
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(unref(detail).code || "--")}`);
              } else {
                return [
                  createTextVNode(toDisplayString(unref(detail).code || "--"), 1)
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`</td></tr>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(loggedIn)) {
          _push(`<tr data-v-1f007b09><th width="80" data-v-1f007b09>\u76D6\u697C\u7801</th><td data-v-1f007b09>${ssrInterpolate(unref(detail).glm || "--")}</td></tr>`);
        } else {
          _push(`<!---->`);
        }
        if (Number(unref(detail).is_open) === 1 && Number(unref(detail).is_copy) !== 1) {
          _push(`<tr data-v-1f007b09><th width="80" data-v-1f007b09>\u54C1\u724C\u540D\u79F0</th><td data-v-1f007b09>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: unref(storeUrl),
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(unref(detail).sellername || unref(detail).bname)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(unref(detail).sellername || unref(detail).bname), 1)
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`</td></tr>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<tr data-v-1f007b09><th width="80" data-v-1f007b09>\u5546\u54C1\u7F16\u53F7</th><td data-v-1f007b09>${ssrInterpolate(unref(detail).pcode || "--")}</td></tr><tr data-v-1f007b09><th width="80" data-v-1f007b09>\u5305\u88C5\u65B9\u5F0F</th><td data-v-1f007b09>${ssrInterpolate(unref(packaging))}</td></tr><tr data-v-1f007b09><th width="80" data-v-1f007b09>\u5546\u54C1\u91CD\u91CF</th><td data-v-1f007b09>${ssrInterpolate(unref(detail).weight ? unref(detail).weight + "\u514B" : "---")}</td></tr>`);
        if (unref(loggedIn)) {
          _push(`<tr data-v-1f007b09><th width="80" data-v-1f007b09>\u6D4F\u89C8\u6B21\u6570</th><td data-v-1f007b09>${ssrInterpolate(unref(detail).views || "---")}</td></tr>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</tbody></table><textarea style="${ssrRenderStyle({ "width": "1px", "height": "1px" })}" readonly data-v-1f007b09>${ssrInterpolate(unref(copyTextValue))}</textarea><div class="pdf2" data-v-1f007b09>`);
        if (unref(dataSheetUrl)) {
          _push(`<a target="_blank" class="pdf"${ssrRenderAttr("href", unref(dataSheetUrl))} data-v-1f007b09><i class="fas fa-file-pdf" data-v-1f007b09></i>\u6570\u636E\u624B\u518C </a>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div></div></div></div>`);
        if (unref(pins).length) {
          _push(`<div class="detailSec2" data-v-1f007b09><div class="pintitle" data-v-1f007b09>\u6309Pin\u4F4D/\u811A\u4F4D\u5206\u7C7B</div><div class="pinbox" data-v-1f007b09><ul data-v-1f007b09><!--[-->`);
          ssrRenderList(unref(pins), (pin, i) => {
            _push(`<li${ssrRenderAttr("data-name", pin.name)}${ssrRenderAttr("data-no", pin.no)} class="${ssrRenderClass([{ "is-active": unref(selectedPin) && unref(selectedPin).name === pin.name }, "addpin"])}" data-v-1f007b09><a href="javascript:;" class="" data-v-1f007b09>${ssrInterpolate(pin.name)}</a></li>`);
          });
          _push(`<!--]--></ul></div><div class="clear" data-v-1f007b09></div></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="detailSec2" data-v-1f007b09><div class="pintitle" data-v-1f007b09>\u53C2\u6570\u4FE1\u606F</div><div class="picsbx" data-v-1f007b09>`);
        if (unref(attrs).length) {
          _push(`<!--[--><table class="mt10 picbx1" data-v-1f007b09><thead data-v-1f007b09><tr data-v-1f007b09><th width="240" class="is-1" data-v-1f007b09>\u53C2\u6570</th><th class="is-2" data-v-1f007b09>\u53C2\u6570\u503C</th></tr></thead><tbody data-v-1f007b09><!--[-->`);
          ssrRenderList(unref(attrCols)[0], (a, i) => {
            _push(`<tr data-v-1f007b09><th class="is-1" data-v-1f007b09>${ssrInterpolate(a.name)}</th><td class="is-2" data-v-1f007b09>${ssrInterpolate(a.value)}</td></tr>`);
          });
          _push(`<!--]--></tbody></table>`);
          if (unref(attrCols)[1].length) {
            _push(`<table class="mt10 picbx1" data-v-1f007b09><thead data-v-1f007b09><tr data-v-1f007b09><th width="240" class="is-1" data-v-1f007b09>\u53C2\u6570</th><th class="is-2" data-v-1f007b09>\u53C2\u6570\u503C</th></tr></thead><tbody data-v-1f007b09><!--[-->`);
            ssrRenderList(unref(attrCols)[1], (a, i) => {
              _push(`<tr data-v-1f007b09><th class="is-1" data-v-1f007b09>${ssrInterpolate(a.name)}</th><td class="is-2" data-v-1f007b09>${ssrInterpolate(a.value)}</td></tr>`);
            });
            _push(`<!--]--></tbody></table>`);
          } else {
            _push(`<!---->`);
          }
          _push(`<!--]-->`);
        } else {
          _push(`<div class="noarr" data-v-1f007b09><div class="txt" data-v-1f007b09><i class="fas fa-gift" data-v-1f007b09></i> <span data-v-1f007b09>\u53C2\u6570\u5B8C\u5584\u4E2D</span></div></div>`);
        }
        _push(`</div><div class="clear" data-v-1f007b09></div></div></div><div class="detailSide" id="ph1" data-v-1f007b09>`);
        if (unref(hasFloors)) {
          _push(`<div class="loug" data-v-1f007b09>${ssrInterpolate(unref(currentFloor))}F</div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="detailSec" data-v-1f007b09><div class="mintitle" data-v-1f007b09>\u6700\u65B0\u4EF7\u683C</div><div class="detailPri" data-v-1f007b09><table data-v-1f007b09><thead data-v-1f007b09><tr data-v-1f007b09><th class="td-num" data-v-1f007b09>\u4EF7\u683C\u68AF\u5EA6</th><th class="td-num1" data-v-1f007b09>${ssrInterpolate(Number(unref(detail).zhekou) > 1 ? "\u6298\u6263\u4EF7" : "\u5355\u4EF7")}</th>`);
        if (Number(unref(detail).zhekou) > 1 || Number(unref(detail).is_discount) === 1) {
          _push(`<th class="td-num22" data-v-1f007b09>\u539F\u4EF7</th>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</tr></thead><tbody class="kprice" data-v-1f007b09><!--[-->`);
        ssrRenderList(unref(listprice), (p, i) => {
          _push(`<tr${ssrRenderAttr("data-step", p.number)}${ssrRenderAttr("data-price", p.price)} class="${ssrRenderClass({ "text-warning": Number(p.number) <= unref(qty) })}" data-v-1f007b09><td class="td-num" data-v-1f007b09><a href="javascript:void(0);" class="text-bold"${ssrRenderAttr("data-pristep", p.number)} data-v-1f007b09>${ssrInterpolate(p.num)}</a></td><td data-v-1f007b09>${ssrInterpolate(Number(p.price) > 0 ? "\uFFE5" + p.price : "\u9762\u8BAE")}</td>`);
          if (Number(unref(detail).zhekou) > 1) {
            _push(`<td style="${ssrRenderStyle({ "text-decoration": "line-through", "color": "#888" })}" data-v-1f007b09>${ssrInterpolate(Number(p.price) > 0 ? Number(unref(detail).zhekou) * Number(p.price) : "")}</td>`);
          } else if (Number(unref(detail).is_discount) === 1) {
            _push(`<td style="${ssrRenderStyle({ "text-decoration": "line-through", "color": "#888" })}" data-v-1f007b09>${ssrInterpolate(Number(p.price) > 0 ? "\uFFE5" + Number(p.price) * 1.5 : "")}</td>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</tr>`);
        });
        _push(`<!--]--></tbody></table></div><div class="mintitle" data-v-1f007b09>\u5E93\u5B58\u6570\u91CF</div><div class="detailPri" data-v-1f007b09><table data-v-1f007b09><thead data-v-1f007b09><tr data-v-1f007b09><th class="td-num2" data-v-1f007b09>\u4FE1\u606F</th><th class="td-num3" style="${ssrRenderStyle({ "color": "#69788a" })}" data-v-1f007b09>\u6570\u503C\uFF08\u4E2A\uFF09</th></tr></thead><tbody data-v-1f007b09><tr data-v-1f007b09><td class="text-right td-num2" data-v-1f007b09>\u5E7F\u4E1C\u4ED3</td><td class="td-num3" data-v-1f007b09>${ssrInterpolate(unref(stock) || 0)}</td></tr></tbody></table></div><div class="mintitle mt20" data-v-1f007b09> \u8D2D\u4E70\u6570\u91CF`);
        if (unref(detail).bzs) {
          _push(`<span data-v-1f007b09>(${ssrInterpolate(unref(detail).bzs)}\u4E2A/${ssrInterpolate(unref(detail).bzdw)},\u6700\u5C0F\u8D2D\u4E70\u8D77\u8BA2\u91CF${ssrInterpolate(unref(moq))}\u4E2A)</span>`);
        } else {
          _push(`<span data-v-1f007b09>(\u6700\u5C0F\u8D2D\u4E70\u8D77\u8BA2\u91CF${ssrInterpolate(unref(moq))}\u4E2A)</span>`);
        }
        _push(`</div><div class="detailAdd" id="detailAdd_hasPrice" style="${ssrRenderStyle({ "display": "block" })}" data-v-1f007b09><table data-v-1f007b09><tbody data-v-1f007b09><tr data-v-1f007b09><td data-v-1f007b09><div class="detailAdd_box" data-v-1f007b09><div class="c-toolTip" style="${ssrRenderStyle({ "display": "none" })}" data-v-1f007b09></div><input type="hidden"${ssrRenderAttr("value", unref(moq))} data-v-1f007b09><input type="hidden"${ssrRenderAttr("value", unref(stock))} data-v-1f007b09><input${ssrRenderAttr("value", unref(qty))} type="text" class="detailAdd_num" data-v-1f007b09><button type="button" class="detailAdd_add" data-v-1f007b09>+</button><button type="button" class="detailAdd_minus" data-v-1f007b09>-</button></div></td><td style="${ssrRenderStyle({ "width": "100%" })}" data-v-1f007b09><div class="detailAdd_ky" data-v-1f007b09><p data-v-1f007b09><em class="text-muted" data-v-1f007b09>\u5355\u4EF7\uFF1A</em><span class="text-bold text-warning" data-v-1f007b09>\uFFE5<em data-v-1f007b09>${ssrInterpolate(unref(unitPrice) > 0 ? unref(money)(unref(unitPrice)) : "\u9762\u8BAE")}</em></span></p><p data-v-1f007b09><em class="text-muted" data-v-1f007b09>\u603B\u4EF7\uFF1A</em><span data-v-1f007b09>\uFFE5<em data-v-1f007b09>${ssrInterpolate(unref(unitPrice) > 0 ? unref(money)(unref(qty) * unref(unitPrice)) : "\u9762\u8BAE")}</em></span></p></div></td></tr></tbody></table><div class="numikx" data-v-1f007b09><span class="bb1" data-v-1f007b09>\u8D2D\u4E70\u8D77\u8BA2\u91CF:${ssrInterpolate(unref(moq))}\u4E2A</span>`);
        if (unref(detail).bzs) {
          _push(`<span class="bb2" data-v-1f007b09>${ssrInterpolate(unref(detail).bzs)}\u4E2A/${ssrInterpolate(unref(detail).bzdw)}</span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
        if (Number(unref(detail).price) > 0) {
          _push(`<div class="detailAdd_op clearfix" data-v-1f007b09><button type="button" class="btn btn-primary is-add addCart"${ssrIncludeBooleanAttr(unref(adding)) ? " disabled" : ""} data-v-1f007b09> \u52A0\u5165\u8D2D\u7269\u8F66 </button><button type="button" class="btn btn-primary-bd is-buy"${ssrIncludeBooleanAttr(unref(adding)) ? " disabled" : ""} data-v-1f007b09> \u7ACB\u5373\u8D2D\u4E70 </button></div>`);
        } else {
          _push(`<div class="detailAdd_op clearfix" data-v-1f007b09><button type="button" class="btn btn-primary is-add" data-v-1f007b09>\u5728\u7EBF\u54A8\u8BE2</button><button type="button" class="btn btn-primary-bd is-buy" data-v-1f007b09>\u5728\u7EBF\u54A8\u8BE2</button></div>`);
        }
        _push(`</div><div class="right-note" data-v-1f007b09><i class="fas fa-volume-up" data-v-1f007b09></i> \u8FD1\u671F\u6210\u4EA4 <span data-v-1f007b09>${ssrInterpolate(unref(detail).sales || 0)}</span> \u5355 </div>`);
        if (unref(isAdmin)) {
          _push(`<div class="viewbnt" data-v-1f007b09><button type="button" class="btn btn-primary bjdbnt addCart"${ssrIncludeBooleanAttr(unref(addingInfo)) ? " disabled" : ""} data-v-1f007b09><i class="fas fa-qrcode" data-v-1f007b09></i> \u52A0\u5165\u4FE1\u606F\u5355 </button><button type="button" class="btn btn-primary bjdbnt addPoster"${ssrIncludeBooleanAttr(unref(addingPoster)) ? " disabled" : ""} data-v-1f007b09><i class="fas fa-plus-circle" data-v-1f007b09></i>\u52A0\u5165\u6D77\u62A5 </button></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
        if (unref(rskus).length) {
          _push(`<div class="detailSec2" data-v-1f007b09><div class="pintitle2" data-v-1f007b09>\u66FF\u6362\u578B\u53F7</div><div class="pinbox" style="${ssrRenderStyle({ "padding": "10px 0 0 10px" })}" data-v-1f007b09><div class="tag-cloud" data-v-1f007b09><ul data-v-1f007b09><!--[-->`);
          ssrRenderList(unref(rskus), (p, i) => {
            _push(`<li class="rlist"${ssrRenderAttr("title", p)} data-v-1f007b09>${ssrInterpolate(p)}</li>`);
          });
          _push(`<!--]--></ul></div></div><div class="clear" data-v-1f007b09></div></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div><div id="detail_tabSec" class="detailSec" style="${ssrRenderStyle({ "width": "100%", "float": "left" })}" data-v-1f007b09><h1 class="detailHd-tab" data-v-1f007b09><a href="javascript:;" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 5 }, "detailHd_cap"])}" data-v-1f007b09>PDF\u5DE5\u7A0B\u56FE</a><a href="javascript:;" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 1 }, "detailHd_cap"])}" data-v-1f007b09>\u8D44\u6599\u4E0B\u8F7D</a><a href="javascript:;" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 2 }, "detailHd_cap"])}" data-v-1f007b09>\u4EA7\u54C1\u8BE6\u60C5</a>`);
        if (unref(isAdmin)) {
          _push(`<a href="javascript:;" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 9 }, "detailHd_cap edit-tab"])}" title="\u5546\u54C1\u4FE1\u606F\u4FEE\u6539" data-v-1f007b09>\u5546\u54C1\u8BE6\u60C5</a>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<a href="javascript:;" class="detailHd_cap" style="${ssrRenderStyle({ "display": "none" })}" data-v-1f007b09>\u7D2F\u8BA1\u8BC4\u4EF7</a></h1><div class="detailTab" id="similar" data-v-1f007b09><div data-section="5" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 5 }, "detailQues detailTab_itm"])}" style="${ssrRenderStyle({ "min-height": "300px" })}" data-v-1f007b09>`);
        if (unref(pdfUrl)) {
          _push(`<!--[-->`);
          if (unref(isPdf)) {
            _push(`<iframe${ssrRenderAttr("src", unref(pdfUrl))} class="pdf-frame" data-v-1f007b09></iframe>`);
          } else {
            _push(`<a${ssrRenderAttr("href", unref(pdfUrl))} target="_blank" data-v-1f007b09><img${ssrRenderAttr("src", unref(pdfUrl))} class="pdf-img" data-v-1f007b09></a>`);
          }
          _push(`<!--]-->`);
        } else {
          _push(`<p class="gd-tabs__empty" data-v-1f007b09>\u8BE5\u578B\u53F7\u6682\u672A\u4E0A\u4F20\u5DE5\u7A0B\u56FE</p>`);
        }
        _push(`</div><div data-section="1" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 1 }, "detailQues detailTab_itm"])}" data-v-1f007b09><div class="detailMedia" data-v-1f007b09><table data-v-1f007b09><tbody data-v-1f007b09>`);
        if (unref(downloadPdf)) {
          _push(`<tr data-v-1f007b09><th width="70" data-v-1f007b09>PDF\u4EA7\u54C1\u56FE</th><td data-v-1f007b09><a${ssrRenderAttr("href", unref(downloadPdf))} target="_blank" download data-v-1f007b09>\u4E0B\u8F7D</a></td></tr>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(detail).img2d) {
          _push(`<tr data-v-1f007b09><th width="70" data-v-1f007b09>2D\u56FE</th><td data-v-1f007b09><a${ssrRenderAttr("href", unref(detail).img2d)} target="_blank" download data-v-1f007b09>\u4E0B\u8F7D</a></td></tr>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(detail).img3d) {
          _push(`<tr data-v-1f007b09><th width="70" data-v-1f007b09>3D\u56FE</th><td data-v-1f007b09><a${ssrRenderAttr("href", unref(detail).img3d)} target="_blank" download data-v-1f007b09>\u4E0B\u8F7D</a></td></tr>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(img3dlist).length) {
          _push(`<tr data-v-1f007b09><th width="70" data-v-1f007b09>3D\u591A\u56FE</th><td data-v-1f007b09><!--[-->`);
          ssrRenderList(unref(img3dlist), (li, i) => {
            _push(`<a${ssrRenderAttr("href", li)} target="_blank" download style="${ssrRenderStyle({ "float": "left", "margin-bottom": "2px", "margin-right": "3px" })}" data-v-1f007b09>${ssrInterpolate(fileName(li))}</a>`);
          });
          _push(`<!--]--></td></tr>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(detail).sgsimg) {
          _push(`<tr data-v-1f007b09><th width="70" data-v-1f007b09>\u5B8C\u6574SGS</th><td data-v-1f007b09><a${ssrRenderAttr("href", unref(detail).sgsimg)} target="_blank" download data-v-1f007b09>\u4E0B\u8F7D</a></td></tr>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(detail).comimg) {
          _push(`<tr data-v-1f007b09><th width="70" data-v-1f007b09>\u5B8C\u6574\u627F\u8BA4\u4E66</th><td data-v-1f007b09><a${ssrRenderAttr("href", unref(detail).comimg)} target="_blank" download data-v-1f007b09>\u4E0B\u8F7D</a></td></tr>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<!--[-->`);
        ssrRenderList(unref(shownMediaPdfs), (p, i) => {
          _push(`<tr data-v-1f007b09><th width="70" data-v-1f007b09>\u7D20\u6750\u8D44\u6599</th><td data-v-1f007b09><a${ssrRenderAttr("href", p.url)} target="_blank" download data-v-1f007b09>${ssrInterpolate(p.name)}</a></td></tr>`);
        });
        _push(`<!--]--></tbody></table>`);
        if (!unref(hasDownloads)) {
          _push(`<p class="gd-tabs__empty" data-v-1f007b09>\u8BE5\u578B\u53F7\u6682\u65E0\u53EF\u4E0B\u8F7D\u8D44\u6599</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div><div data-section="2" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 2 }, "detailSpec detailTab_itm"])}" data-v-1f007b09>${(_a = unref(contentHtml)) != null ? _a : ""}</div>`);
        if (unref(isAdmin)) {
          _push(`<div data-section="9" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 9 }, "detailQues detailTab_itm edit-panel"])}" data-v-1f007b09><div class="edit-form" data-v-1f007b09><h3 class="edit-h3" data-v-1f007b09>\u4F9B\u5E94\u5546\u4FE1\u606F</h3><div class="edit-grid" data-v-1f007b09><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u516C\u53F8\u540D\u79F0</span><input${ssrRenderAttr("value", unref(editForm).company)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u516C\u53F8\u522B\u540D</span><input${ssrRenderAttr("value", unref(editForm).company1)} type="text" data-v-1f007b09></label><label class="edit-item edit-col2" data-v-1f007b09><span data-v-1f007b09>\u516C\u53F8\u5730\u5740</span><input${ssrRenderAttr("value", unref(editForm).address)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u5B98\u7F51</span><input${ssrRenderAttr("value", unref(editForm).web)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u516C\u53F8\u7F16\u7801</span><input${ssrRenderAttr("value", unref(editForm).code)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u8054\u7CFB\u4EBA1</span><input${ssrRenderAttr("value", unref(editForm).contacts)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u7535\u8BDD1</span><input${ssrRenderAttr("value", unref(editForm).phone)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u8054\u7CFB\u4EBA2</span><input${ssrRenderAttr("value", unref(editForm).contacts1)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u7535\u8BDD2</span><input${ssrRenderAttr("value", unref(editForm).phone1)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u56FA\u8BDD</span><input${ssrRenderAttr("value", unref(editForm).tel)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u4F20\u771F</span><input${ssrRenderAttr("value", unref(editForm).fax)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>QQ</span><input${ssrRenderAttr("value", unref(editForm).qq)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u90AE\u7BB1</span><input${ssrRenderAttr("value", unref(editForm).email)} type="text" data-v-1f007b09></label></div><h3 class="edit-h3" data-v-1f007b09>\u5546\u54C1\u4FE1\u606F</h3><div class="edit-grid" data-v-1f007b09><label class="edit-item edit-col2" data-v-1f007b09><span data-v-1f007b09>\u5546\u54C1\u540D\u79F0</span><input${ssrRenderAttr("value", unref(editForm).name)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u5546\u54C1\u6599\u53F7</span><input${ssrRenderAttr("value", unref(editForm).sku)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u539F\u5382\u6599\u53F7</span><input${ssrRenderAttr("value", unref(editForm).osku)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u539F\u4EF7</span><input${ssrRenderAttr("value", unref(editForm).price)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u4EA4\u671F</span><input${ssrRenderAttr("value", unref(editForm).cost_price)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u9500\u91CF</span><input${ssrRenderAttr("value", unref(editForm).sales)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u5E93\u5B58</span><input${ssrRenderAttr("value", unref(editForm).stock)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u6700\u5C0F\u8D77\u8BA2\u91CF</span><input${ssrRenderAttr("value", unref(editForm).moq)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u751F\u4EA7\u8D77\u8BA2\u91CF</span><input${ssrRenderAttr("value", unref(editForm).scmoq)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u6700\u5C0F\u5305\u88C5\u6570</span><input${ssrRenderAttr("value", unref(editForm).bzs)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u5305\u88C5\u65B9\u5F0F</span><select data-v-1f007b09><!--[-->`);
          ssrRenderList(bzdwOptions, (u) => {
            _push(`<option${ssrRenderAttr("value", u)} data-v-1f007b09${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).bzdw) ? ssrLooseContain(unref(editForm).bzdw, u) : ssrLooseEqual(unref(editForm).bzdw, u)) ? " selected" : ""}>${ssrInterpolate(u)}</option>`);
          });
          _push(`<!--]--></select></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u914D\u4EF6\u6750\u8D28</span><input${ssrRenderAttr("value", unref(editForm).caizhi)} type="text" data-v-1f007b09></label><label class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u5546\u54C1\u91CD\u91CF(g)</span><input${ssrRenderAttr("value", unref(editForm).weight)} type="text" data-v-1f007b09></label></div><div class="edit-checks" data-v-1f007b09><span class="edit-checks__label" data-v-1f007b09>\u5546\u54C1\u63A8\u8350\uFF1A</span><label data-v-1f007b09><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_hot) ? ssrLooseContain(unref(editForm).is_hot, null) : unref(editForm).is_hot) ? " checked" : ""} type="checkbox" data-v-1f007b09> \u70ED\u5356</label><label data-v-1f007b09><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_recommend) ? ssrLooseContain(unref(editForm).is_recommend, null) : unref(editForm).is_recommend) ? " checked" : ""} type="checkbox" data-v-1f007b09> \u63A8\u8350</label><label data-v-1f007b09><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_new) ? ssrLooseContain(unref(editForm).is_new, null) : unref(editForm).is_new) ? " checked" : ""} type="checkbox" data-v-1f007b09> \u65B0\u54C1</label><label data-v-1f007b09><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_free) ? ssrLooseContain(unref(editForm).is_free, null) : unref(editForm).is_free) ? " checked" : ""} type="checkbox" data-v-1f007b09> \u514D\u8D39\u8D60\u9001</label><label data-v-1f007b09><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_discount) ? ssrLooseContain(unref(editForm).is_discount, null) : unref(editForm).is_discount) ? " checked" : ""} type="checkbox" data-v-1f007b09> \u4FC3\u9500\u6253\u6298</label></div><div class="edit-item edit-col2" data-v-1f007b09><span data-v-1f007b09>\u5907\u6CE8</span><textarea rows="2" data-v-1f007b09>${ssrInterpolate(unref(editForm).beizhu)}</textarea></div><h3 class="edit-h3" data-v-1f007b09>\u4EA7\u54C1\u8BE6\u60C5\u5185\u5BB9</h3><textarea class="edit-content" rows="12" placeholder="\u652F\u6301 HTML" data-v-1f007b09>${ssrInterpolate(unref(editForm).content)}</textarea><h3 class="edit-h3" data-v-1f007b09>\u66FF\u4EE3\u6599\u53F7</h3><div class="edit-rsku" data-v-1f007b09><!--[-->`);
          ssrRenderList(unref(editForm).rskuRows, (r, i) => {
            _push(`<div class="rsku-row" data-v-1f007b09><label class="rsku-show" data-v-1f007b09><input${ssrIncludeBooleanAttr(Array.isArray(r.hidden) ? ssrLooseContain(r.hidden, null) : r.hidden) ? " checked" : ""} type="checkbox" data-v-1f007b09> \u9690\u85CF</label><input${ssrRenderAttr("value", r.model)} type="text" placeholder="\u8BF7\u8F93\u5165\u66FF\u4EE3\u6599\u53F7" data-v-1f007b09><button type="button" class="rsku-del" data-v-1f007b09>\u5220\u9664</button></div>`);
          });
          _push(`<!--]--><button type="button" class="rsku-add" data-v-1f007b09> + \u6DFB\u52A0\u578B\u53F7 </button>`);
          if (unref(isFloorFirst)) {
            _push(`<label class="edit-checks" data-v-1f007b09><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_rsku) ? ssrLooseContain(unref(editForm).is_rsku, null) : unref(editForm).is_rsku) ? " checked" : ""} type="checkbox" data-v-1f007b09> \u5168\u90E8\u66FF\u6362\uFF08\u540C\u6B65\u5230\u540C\u7CFB\u5217\u5546\u54C1\uFF09</label>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div><h3 class="edit-h3" data-v-1f007b09>\u591A\u56FE\uFF08imglist\uFF09</h3><div class="edit-imgs" data-v-1f007b09><!--[-->`);
          ssrRenderList(unref(editForm).imglist, (im, i) => {
            _push(`<div class="img-row" data-v-1f007b09><input${ssrRenderAttr("value", unref(editForm).imglist[i])} type="text" data-v-1f007b09><button type="button" class="rsku-del" data-v-1f007b09>\u5220\u9664</button></div>`);
          });
          _push(`<!--]--><button type="button" class="rsku-add" data-v-1f007b09>+ \u6DFB\u52A0\u56FE\u7247\u5730\u5740</button></div>`);
          if (unref(ruleItems).length) {
            _push(`<!--[--><h3 class="edit-h3" data-v-1f007b09>\u89C4\u683C\u53C2\u6570</h3><table class="edit-rule" data-v-1f007b09><tbody data-v-1f007b09><!--[-->`);
            ssrRenderList(unref(ruleItems), (it) => {
              _push(`<tr data-v-1f007b09><th data-v-1f007b09>${ssrInterpolate(it.title)}</th><td data-v-1f007b09><!--[-->`);
              ssrRenderList(it.values, (v) => {
                _push(`<label class="rule-opt" data-v-1f007b09><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).ruleChecked[v.id]) ? ssrLooseContain(unref(editForm).ruleChecked[v.id], null) : unref(editForm).ruleChecked[v.id]) ? " checked" : ""} type="checkbox" data-v-1f007b09> ${ssrInterpolate(v.value)}</label>`);
              });
              _push(`<!--]--></td></tr>`);
            });
            _push(`<!--]--></tbody></table><!--]-->`);
          } else {
            _push(`<!---->`);
          }
          _push(`<h3 class="edit-h3" data-v-1f007b09>\u65F6\u95F4\u4FE1\u606F</h3><div class="edit-grid" data-v-1f007b09><div class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u6700\u65B0\u66F4\u65B0\u65F6\u95F4</span><em class="edit-ro" data-v-1f007b09>${ssrInterpolate(unref(lastUpdateTime))}</em></div><div class="edit-item" data-v-1f007b09><span data-v-1f007b09>\u521B\u5EFA\u65F6\u95F4</span><em class="edit-ro" data-v-1f007b09>${ssrInterpolate(unref(detail).create_time || "--")}</em></div></div><div class="edit-actions" data-v-1f007b09><button type="button" class="btn btn-primary"${ssrIncludeBooleanAttr(unref(saving)) ? " disabled" : ""} data-v-1f007b09>${ssrInterpolate(unref(saving) ? "\u63D0\u4EA4\u4E2D..." : "\u4FDD\u5B58\u66F4\u65B0\u5185\u5BB9")}</button></div></div></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div></div></div>`);
      } else {
        _push(`<div class="gd-empty" data-v-1f007b09><span class="gd-empty__ico" data-v-1f007b09><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f007b09><path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-1f007b09></path><path d="M4 8.5 12 13l8-4.5M12 13v7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-1f007b09></path><path d="M9 6.3 17 10.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-1f007b09></path></svg></span><h2 class="gd-empty__title" data-v-1f007b09>\u5546\u54C1\u4E0D\u5B58\u5728</h2><p class="gd-empty__desc" data-v-1f007b09>\u8BE5\u5546\u54C1\u53EF\u80FD\u5DF2\u4E0B\u67B6\uFF0C\u6216\u94FE\u63A5\u5DF2\u5931\u6548</p><div class="gd-empty__acts" data-v-1f007b09>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "gd-empty__btn gd-empty__btn--primary",
          to: "/"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u9996\u9875`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u9996\u9875")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "gd-empty__btn",
          to: "/cate/cates"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u6D4F\u89C8\u5168\u90E8\u5546\u54C1`);
            } else {
              return [
                createTextVNode("\u6D4F\u89C8\u5168\u90E8\u5546\u54C1")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
      }
      if (unref(detail) && unref(showDock)) {
        _push(`<div class="gd-dock" data-v-1f007b09><span class="gd-dock__name"${ssrRenderAttr("title", unref(detail).name)} data-v-1f007b09>${ssrInterpolate(unref(detail).name)}</span><span class="gd-dock__meta sku" data-v-1f007b09>${ssrInterpolate(unref(detail).sku || "\u2014")}</span><span class="gd-dock__price num" data-v-1f007b09><i data-v-1f007b09>\xA5</i>${ssrInterpolate(unref(unitPrice) > 0 ? unref(money)(unref(unitPrice)) : "\u9762\u8BAE")}</span><button type="button" class="gd-dock__btn"${ssrIncludeBooleanAttr(unref(adding)) ? " disabled" : ""} data-v-1f007b09>\u7ACB\u5373\u8D2D\u4E70</button></div>`);
      } else {
        _push(`<!---->`);
      }
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(toast)) {
          _push2(`<div class="gd-toast" role="status" data-v-1f007b09><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f007b09><path d="m5.5 12.5 4.4 4.4L18.5 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-1f007b09></path></svg><span data-v-1f007b09>${ssrInterpolate(unref(toast))}</span>`);
          _push2(ssrRenderComponent(_component_NuxtLink, {
            class: "gd-toast__link",
            to: "/cart"
          }, {
            default: withCtx((_, _push3, _parent2, _scopeId) => {
              if (_push3) {
                _push3(`\u53BB\u8D2D\u7269\u8F66`);
              } else {
                return [
                  createTextVNode("\u53BB\u8D2D\u7269\u8F66")
                ];
              }
            }),
            _: 1
          }, _parent));
          _push2(`</div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(viewerOpen)) {
          _push2(`<div class="gd-viewer" data-v-1f007b09><button type="button" class="gd-viewer__close" aria-label="\u5173\u95ED" data-v-1f007b09><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f007b09><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-1f007b09></path></svg></button><div class="${ssrRenderClass([{ "is-grabbing": unref(viewerDragging) }, "gd-viewer__stage"])}" data-v-1f007b09>`);
          if (unref(mainImg) && !unref(mainImgFailed)) {
            _push2(`<img class="gd-viewer__img"${ssrRenderAttr("src", unref(mainImg))}${ssrRenderAttr("alt", unref(detail).name)} style="${ssrRenderStyle(unref(viewerStyle))}" draggable="false" data-v-1f007b09>`);
          } else {
            _push2(`<span class="gd-viewer__ph" data-v-1f007b09>\u6682\u65E0\u56FE\u7247</span>`);
          }
          _push2(`</div><div class="gd-viewer__sku" data-v-1f007b09><b data-v-1f007b09>\u5546\u54C1\u6599\u53F7\uFF1A</b><em class="sku" data-v-1f007b09>${ssrInterpolate(unref(detail).sku || "\u2014")}</em></div><div class="gd-viewer__bar" data-v-1f007b09><button type="button" class="gd-viewer__act" aria-label="\u7F29\u5C0F"${ssrIncludeBooleanAttr(unref(viewerZoom) <= 0.25) ? " disabled" : ""} data-v-1f007b09><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f007b09><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-1f007b09></circle><path d="M7.6 11h6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-1f007b09></path><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-1f007b09></path></svg><span data-v-1f007b09>\u7F29\u5C0F</span></button><span class="gd-viewer__zoom num" data-v-1f007b09>${ssrInterpolate(Math.round(unref(viewerZoom) * 100))}%</span><button type="button" class="gd-viewer__act" aria-label="\u653E\u5927"${ssrIncludeBooleanAttr(unref(viewerZoom) >= 5) ? " disabled" : ""} data-v-1f007b09><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f007b09><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-1f007b09></circle><path d="M7.6 11h6.8M11 7.6v6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-1f007b09></path><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-1f007b09></path></svg><span data-v-1f007b09>\u653E\u5927</span></button><span class="gd-viewer__sep" data-v-1f007b09></span><button type="button" class="gd-viewer__act" aria-label="\u5411\u5DE6\u65CB\u8F6C" data-v-1f007b09><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f007b09><path d="M9.5 5.5 5 10l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-1f007b09></path><path d="M5 10h8.8a5.4 5.4 0 0 1 0 10.8H9.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-1f007b09></path></svg><span data-v-1f007b09>\u5DE6\u65CB\u8F6C</span></button><button type="button" class="gd-viewer__act" aria-label="\u5411\u53F3\u65CB\u8F6C" data-v-1f007b09><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f007b09><path d="M14.5 5.5 19 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-1f007b09></path><path d="M19 10H10.2a5.4 5.4 0 0 0 0 10.8h4.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-1f007b09></path></svg><span data-v-1f007b09>\u53F3\u65CB\u8F6C</span></button><span class="gd-viewer__sep" data-v-1f007b09></span><button type="button" class="gd-viewer__act" aria-label="\u590D\u4F4D" data-v-1f007b09><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f007b09><path d="M20 11.5a8 8 0 1 0-2.6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-1f007b09></path><path d="M20 6v5.5h-5.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-1f007b09></path></svg><span data-v-1f007b09>\u590D\u4F4D</span></button></div><p class="gd-viewer__hint" data-v-1f007b09>\u6EDA\u8F6E\u7F29\u653E \xB7 \u6309\u4F4F\u62D6\u52A8 \xB7 \u53CC\u51FB\u590D\u4F4D \xB7 Esc \u5173\u95ED</p></div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      _push(`<!--]-->`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/goods/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-1f007b09"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-BcqeH5JQ.mjs.map
