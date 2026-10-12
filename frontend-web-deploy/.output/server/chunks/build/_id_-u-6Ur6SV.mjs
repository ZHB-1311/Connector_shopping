import { e as _export_sfc, u as useRoute, a as useAuth, d as useHead, _ as __nuxt_component_0, m as money, c as apiGet, p as imageList, f as firstImage, n as navigateTo, o as apiPost } from './server.mjs';
import { defineComponent, computed, withAsyncContext, ref, unref, withCtx, createTextVNode, watch, reactive, resolveComponent, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderClass, ssrRenderAttr, ssrRenderTeleport, ssrRenderStyle, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual } from 'vue/server-renderer';
import { u as useCart } from './useCart-DyEamre3.mjs';
import { u as useSite } from './useSite-hHssm-K2.mjs';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useAsyncData } from './asyncData-CyA6CRcC.mjs';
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

const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "GoodsFloor",
  __ssrInlineRender: true,
  props: {
    detail: {},
    floor: {},
    totalFloors: {},
    isAdmin: { type: Boolean },
    loggedIn: { type: Boolean },
    isFloorFirst: { type: Boolean },
    loginRedirect: {}
  },
  emits: ["refresh", "toast"],
  setup(__props, { expose: __expose, emit: __emit }) {
    const props = __props;
    const { refresh: refreshCart } = useCart();
    useSite();
    computed(() => {
      var _a;
      return Number(((_a = props.detail) == null ? void 0 : _a.id) || 0);
    });
    const mediaPdfs = computed(() => {
      var _a;
      const list = (_a = props.detail) == null ? void 0 : _a.mediaPdfs;
      return Array.isArray(list) ? list : [];
    });
    const images = computed(() => {
      const d = props.detail || {};
      const base = imageList(d.slider_image);
      if (!props.isAdmin) {
        const wm = String(d.logoimg || "").trim();
        return wm ? [wm] : base;
      }
      return base;
    });
    const attrs = computed(() => {
      var _a;
      return ((_a = props.detail) == null ? void 0 : _a.goodsAttr) || [];
    });
    const contentHtml = computed(() => {
      var _a, _b;
      return ((_b = (_a = props.detail) == null ? void 0 : _a.goodsContent) == null ? void 0 : _b.content) || '<p class="muted">\u6682\u65E0\u8BE6\u60C5</p>';
    });
    const listprice = computed(() => {
      var _a;
      return ((_a = props.detail) == null ? void 0 : _a.listprice) || [];
    });
    const pins = computed(() => {
      var _a;
      return Array.isArray((_a = props.detail) == null ? void 0 : _a.pin) ? props.detail.pin : [];
    });
    const rskus = computed(() => {
      var _a;
      return Array.isArray((_a = props.detail) == null ? void 0 : _a.rskus) ? props.detail.rskus : [];
    });
    const img3dlist = computed(() => {
      var _a;
      return Array.isArray((_a = props.detail) == null ? void 0 : _a.img3dlist) ? props.detail.img3dlist : [];
    });
    const moq = computed(() => {
      var _a;
      return Number(((_a = props.detail) == null ? void 0 : _a.moq) || 1);
    });
    const stock = computed(() => {
      var _a;
      return Number(((_a = props.detail) == null ? void 0 : _a.stock) || 0);
    });
    const activeImg = ref(0);
    const activeTab = ref(5);
    const contentEditing = ref(false);
    ref(null);
    const qty = ref(moq.value);
    const adding = ref(false);
    const selectedPinIndex = ref(-1);
    const selectedPin = computed(() => pins.value[selectedPinIndex.value] || null);
    const pinName = computed(() => {
      var _a, _b;
      return String((_b = (_a = selectedPin.value) == null ? void 0 : _a.name) != null ? _b : "");
    });
    const pinSuffix = computed(() => pinName.value ? " " + pinName.value : "");
    const skuEff = computed(() => {
      var _a, _b;
      return selectedPin.value ? String((_a = selectedPin.value.no) != null ? _a : "") : String(((_b = props.detail) == null ? void 0 : _b.sku) || "");
    });
    const pinPriceList = computed(() => {
      const pin = pins.value[selectedPinIndex.value];
      if (!pin) return null;
      const attr = pin.attr;
      if (!Array.isArray(attr) || !attr.length) return [];
      return attr.map((a) => {
        var _a;
        const num = String((_a = a == null ? void 0 : a.num) != null ? _a : "");
        return { num, number: Number(num.replace(/[^\d.]/g, "")) || 0, price: a == null ? void 0 : a.price };
      });
    });
    function fillLadder(list) {
      if (!Array.isArray(list) || !list.length) return list;
      const mult = [2.5, 2.4, 2.3, 2.2];
      const val = (t) => Number((t == null ? void 0 : t.price) || 0);
      if (list.every((t) => val(t) > 0)) return list;
      let anchorIdx = -1;
      list.forEach((t, i) => {
        if (val(t) > 0) anchorIdx = i;
      });
      if (anchorIdx < 0) return list;
      const base = Math.round(val(list[anchorIdx]) / 2.2 * 100) / 100;
      const pow = Math.pow(10, base > 0.5 ? 2 : 3);
      return list.map((t, i) => {
        var _a;
        if (val(t) > 0) return t;
        return { ...t, price: String(Math.round(base * ((_a = mult[i]) != null ? _a : mult[mult.length - 1]) * pow) / pow) };
      });
    }
    const listpriceEff = computed(() => {
      const pin = pinPriceList.value;
      if (pin !== null) return fillLadder(pin);
      return fillLadder(listprice.value);
    });
    ref(null);
    const mainImg = computed(() => {
      var _a;
      return images.value[activeImg.value] || firstImage((_a = props.detail) == null ? void 0 : _a.slider_image);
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
    const viewerSrc = ref("");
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
      const d = props.detail || {};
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
      listpriceEff.value.forEach((t, i) => {
        if (Number(t.number) <= qty.value) idx = i;
      });
      return idx;
    });
    computed(() => {
      const t = listpriceEff.value[activeTierIndex.value];
      return (t == null ? void 0 : t.num) || `${moq.value} \u4E2A\u8D77`;
    });
    computed(() => {
      const d = props.detail || {};
      const base = unitPrice.value;
      if (!(base > 0)) return "";
      if (Number(d.zhekou) > 1) return money(base * Number(d.zhekou));
      if (Number(d.is_discount) === 1) return money(base * 1.5);
      return "";
    });
    const totalPrice = computed(() => unitPrice.value > 0 ? qty.value * unitPrice.value : 0);
    const shownTotal = ref(0);
    ref(false);
    const addingInfo = ref(false);
    const addingPoster = ref(false);
    const hasDownloads = computed(() => {
      const d = props.detail || {};
      return !!(downloadPdf.value || d.img2d || d.img3d || d.sgsimg || d.comimg || img3dlist.value.length);
    });
    ref(null);
    watch(viewerOpen, (v) => {
    });
    const storeUrl = computed(() => {
      var _a;
      return `/store/${((_a = props.detail) == null ? void 0 : _a.seller_id) || 0}`;
    });
    const downloadPdf = computed(() => {
      const d = props.detail || {};
      return props.isAdmin ? d.ppdf || d.epdf || "" : d.epdf || "";
    });
    const pdfUrl = computed(() => {
      const d = props.detail || {};
      if (props.isAdmin) {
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
    const pdfFrameUrl = computed(() => pdfUrl.value ? `${pdfUrl.value}#view=FitH` : "");
    const isPdf = computed(() => {
      var _a;
      const ext = String(((_a = props.detail) == null ? void 0 : _a.ext) || "").toLowerCase();
      return ext === "pdf" || /\.pdf($|\?)/i.test(pdfUrl.value);
    });
    const packaging = computed(() => {
      const d = props.detail || {};
      if (d.bzdw) return (d.bzs ? `${d.bzs}PCS/` : "") + d.bzdw;
      return d.bzfs || "--";
    });
    const copyTextValue = computed(() => {
      const d = props.detail || {};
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
      const list = listpriceEff.value;
      let hit = -1;
      list.forEach((t, i) => {
        if (Number(t.number) <= qty.value) hit = i;
      });
      const at = Number(((_a = list[hit >= 0 ? hit : 0]) == null ? void 0 : _a.price) || 0);
      if (at > 0) return at;
      const start = hit >= 0 ? hit : 0;
      for (let i = start + 1; i < list.length; i++) {
        const p = Number(list[i].price || 0);
        if (p > 0) return p;
      }
      for (let i = start - 1; i >= 0; i--) {
        const p = Number(list[i].price || 0);
        if (p > 0) return p;
      }
      return 0;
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
        var _a;
        return (_a = props.detail) == null ? void 0 : _a.favorite;
      },
      (v) => {
        favorite.value = !!v;
      },
      { immediate: true }
    );
    function validateQty() {
      if (qty.value < moq.value) {
        return false;
      }
      if (stock.value > 0 && qty.value > stock.value) {
        return false;
      }
      return true;
    }
    async function submitCart() {
      if (!props.loggedIn) {
        await navigateTo(`/login?redirect=${encodeURIComponent(props.loginRedirect)}`);
        return false;
      }
      if (!props.detail || !validateQty()) return false;
      adding.value = true;
      try {
        await apiPost("/api/cart/add", {
          goods_id: props.detail.id,
          num: qty.value,
          name: pinName.value
        });
        await refreshCart();
        return true;
      } catch (e) {
        return false;
      } finally {
        adding.value = false;
      }
    }
    async function buyNow() {
      if (await submitCart()) await navigateTo("/cart");
    }
    function fileName(path) {
      if (!path) return "";
      const parts = String(path).split("/");
      return parts[parts.length - 1];
    }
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
    const rskuTotal = computed(() => editForm.rskuRows.filter((r) => String(r.model || "").trim()).length);
    const rskuHiddenCount = computed(
      () => editForm.rskuRows.filter((r) => r.hidden && String(r.model || "").trim()).length
    );
    const rskuShownCount = computed(() => rskuTotal.value - rskuHiddenCount.value);
    const ruleItems = computed(() => {
      const d = props.detail || {};
      const out = [];
      for (const rd of [d.ruleData, d.ruleData1]) {
        if (rd && Array.isArray(rd.items)) out.push(...rd.items);
      }
      return out;
    });
    function syncEditForm() {
      var _a;
      const d = props.detail;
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
        is_rsku: props.isFloorFirst,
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
    watch(() => props.detail, syncEditForm, { immediate: true });
    const saving = ref(false);
    const ruleOpenClass = ref(false);
    const ruleOpenSub = ref(false);
    const ruleItemsClass = computed(() => {
      const d = props.detail || {};
      return d.ruleData && Array.isArray(d.ruleData.items) ? d.ruleData.items : [];
    });
    const ruleItemsSub = computed(() => {
      const d = props.detail || {};
      return d.ruleData1 && Array.isArray(d.ruleData1.items) ? d.ruleData1.items : [];
    });
    ref(null);
    const uploading = ref(false);
    const lastUpdateTime = computed(() => {
      const d = props.detail || {};
      const up = String(d.update_time || "");
      if (up && up !== "1970-01-01 00:00:00") return up;
      return String(d.create_time || "") || "--";
    });
    __expose({ buyNow, unitPrice, moq, qty });
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b;
      const _component_font = resolveComponent("font");
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<!--[--><div class="container box-height products pro-active"${ssrRenderAttr("id", "p" + __props.floor)}${ssrRenderAttr("data-gid", __props.detail.id)} data-v-0868dd3c><div class="detail clearfix" data-v-0868dd3c><div class="pro-left"${ssrRenderAttr("id", "lh" + __props.floor)} data-v-0868dd3c><div class="detailMn" data-v-0868dd3c><div class="detailSec" data-v-0868dd3c><div class="detailInfo" data-v-0868dd3c><div class="detailInfo_l is-multiImg" data-v-0868dd3c><div class="detailImg" data-v-0868dd3c><div class="slide" data-v-0868dd3c><ul class="slide_imgs" data-v-0868dd3c><li style="${ssrRenderStyle({ "display": "flex" })}" data-v-0868dd3c>`);
      if (Number(__props.detail.is_discount) === 1) {
        _push(`<div class="tagimg" data-v-0868dd3c>\u4FC3\u9500</div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(mainImg) && !unref(mainImgFailed)) {
        _push(`<img class="js-img"${ssrRenderAttr("src", unref(mainImg))}${ssrRenderAttr("alt", __props.detail.name)} title="\u70B9\u51FB\u67E5\u770B\u5927\u56FE" data-v-0868dd3c>`);
      } else {
        _push(`<span class="gd-gallery__ph" data-v-0868dd3c><svg viewBox="0 0 24 24" aria-hidden="true" data-v-0868dd3c><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.2" data-v-0868dd3c></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" data-v-0868dd3c></path></svg><em data-v-0868dd3c>\u6682\u65E0\u56FE\u7247</em></span>`);
      }
      _push(`</li></ul><div class="slide_ftr" data-v-0868dd3c><a class="prev" href="javascript:;" data-v-0868dd3c><i class="slide_prev layui-icon" data-v-0868dd3c>\uE603</i></a><i class="slide_next layui-icon next" data-v-0868dd3c>\uE602</i><div class="slide_page" data-v-0868dd3c><ul class="page-box" data-v-0868dd3c><!--[-->`);
      ssrRenderList(unref(images), (img, i) => {
        _push(`<li${ssrRenderAttr("data-index", i)} class="${ssrRenderClass({ "is-active": i === unref(activeImg) })}" data-v-0868dd3c><div data-v-0868dd3c><img${ssrRenderAttr("src", img)}${ssrRenderAttr("alt", `${__props.detail.name}-${i + 1}`)} data-v-0868dd3c></div></li>`);
      });
      _push(`<!--]--></ul></div><div class="picts" data-v-0868dd3c>\u6E29\u99A8\u63D0\u9192\uFF1A\u56FE\u7247\u4EC5\u4F9B\u53C2\u8003\uFF0C\u5546\u54C1\u4EE5\u5B9E\u7269\u4E3A\u51C6</div></div><div class="left-bnt" data-v-0868dd3c><button type="button" style="${ssrRenderStyle({ "float": "left" })}" class="${ssrRenderClass([{ "is-on": unref(favorite) }, "btn btn-primary bjdbnt coll"])}" data-v-0868dd3c><i class="fas fa-star" data-v-0868dd3c></i> ${ssrInterpolate(unref(favorite) ? "\u5DF2\u6536\u85CF" : "\u6536\u85CF")}</button><button type="button" style="${ssrRenderStyle({ "float": "left" })}" title="\u66FF\u4EE3\u54C1\u53E0\u5C42" class="btn btn-primary bjdbnt replace-bnt" data-v-0868dd3c><i class="fas fa-deaf" data-v-0868dd3c></i> \u66FF\u4EE3\u54C1\u53E0\u5C42 </button></div></div></div></div><div class="detailKys" data-v-0868dd3c><h1 class="detailHd" style="${ssrRenderStyle({ "padding": "0" })}" data-v-0868dd3c><span class="detailHd_cap" data-v-0868dd3c>${ssrInterpolate(__props.detail.name)}`);
      if (unref(selectedPin)) {
        _push(ssrRenderComponent(_component_font, null, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(unref(pinSuffix))}`);
            } else {
              return [
                createTextVNode(toDisplayString(unref(pinSuffix)), 1)
              ];
            }
          }),
          _: 1
        }, _parent));
      } else {
        _push(`<!---->`);
      }
      _push(`</span><span class="copytxt" data-v-0868dd3c>\u70B9\u51FB\u590D\u5236</span></h1><table id="detail_kyTab" data-v-0868dd3c><tbody data-v-0868dd3c><tr data-v-0868dd3c><th width="80" data-v-0868dd3c>\u5546\u54C1\u6599\u53F7</th><td class="ty" data-v-0868dd3c><span class="copy-txt" data-v-0868dd3c>${ssrInterpolate(unref(skuEff) || "--")}</span><i title="\u70B9\u51FB\u590D\u5236" class="${ssrRenderClass([{ "is-copied": unref(copiedKey) === "sku" }, "layui-icon copy-sku"])}" data-v-0868dd3c>\uE630</i></td></tr>`);
      if (__props.loggedIn) {
        _push(`<tr data-v-0868dd3c><th width="80" data-v-0868dd3c>\u4F9B\u5E94\u5546\u4EE3\u7801</th><td data-v-0868dd3c>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: unref(storeUrl),
          target: "_blank"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(__props.detail.code || "--")}`);
            } else {
              return [
                createTextVNode(toDisplayString(__props.detail.code || "--"), 1)
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</td></tr>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.loggedIn) {
        _push(`<tr data-v-0868dd3c><th width="80" data-v-0868dd3c>\u76D6\u697C\u7801</th><td data-v-0868dd3c>${ssrInterpolate(__props.detail.glm || "--")}</td></tr>`);
      } else {
        _push(`<!---->`);
      }
      if (Number(__props.detail.is_open) === 1 && Number(__props.detail.is_copy) !== 1) {
        _push(`<tr data-v-0868dd3c><th width="80" data-v-0868dd3c>\u54C1\u724C\u540D\u79F0</th><td data-v-0868dd3c>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: unref(storeUrl),
          target: "_blank"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(__props.detail.sellername || __props.detail.bname)}`);
            } else {
              return [
                createTextVNode(toDisplayString(__props.detail.sellername || __props.detail.bname), 1)
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</td></tr>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<tr data-v-0868dd3c><th width="80" data-v-0868dd3c>\u5546\u54C1\u7F16\u53F7</th><td data-v-0868dd3c>${ssrInterpolate(__props.detail.pcode || "--")}</td></tr><tr data-v-0868dd3c><th width="80" data-v-0868dd3c>\u5305\u88C5\u65B9\u5F0F</th><td data-v-0868dd3c>${ssrInterpolate(unref(packaging))}</td></tr><tr data-v-0868dd3c><th width="80" data-v-0868dd3c>\u5546\u54C1\u91CD\u91CF</th><td data-v-0868dd3c>${ssrInterpolate(__props.detail.weight ? __props.detail.weight + "\u514B" : "---")}</td></tr>`);
      if (__props.loggedIn) {
        _push(`<tr data-v-0868dd3c><th width="80" data-v-0868dd3c>\u6D4F\u89C8\u6B21\u6570</th><td data-v-0868dd3c>${ssrInterpolate(__props.detail.views || "---")}</td></tr>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</tbody></table><textarea style="${ssrRenderStyle({ "width": "1px", "height": "1px" })}" readonly data-v-0868dd3c>${ssrInterpolate(unref(copyTextValue))}</textarea><div class="pdf2" data-v-0868dd3c>`);
      if (unref(dataSheetUrl)) {
        _push(`<a target="_blank" class="pdf"${ssrRenderAttr("href", unref(dataSheetUrl))} data-v-0868dd3c><i class="fas fa-file-pdf" data-v-0868dd3c></i>\u6570\u636E\u624B\u518C </a>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div></div></div></div>`);
      if (unref(pins).length) {
        _push(`<div class="detailSec2" data-v-0868dd3c><div class="pintitle" data-v-0868dd3c>\u6309Pin\u4F4D/\u811A\u4F4D\u5206\u7C7B</div><div class="pinbox" data-v-0868dd3c><ul data-v-0868dd3c><!--[-->`);
        ssrRenderList(unref(pins), (pin, i) => {
          _push(`<li${ssrRenderAttr("data-name", pin.name)}${ssrRenderAttr("data-no", pin.no)} class="${ssrRenderClass([{ act: unref(selectedPinIndex) === i }, "addpin"])}" data-v-0868dd3c><a href="javascript:;" class="" data-v-0868dd3c>${ssrInterpolate(pin.name)}</a></li>`);
        });
        _push(`<!--]--></ul></div><div class="clear" data-v-0868dd3c></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="detailSec2" data-v-0868dd3c><div class="pintitle" data-v-0868dd3c>\u53C2\u6570\u4FE1\u606F</div><div class="picsbx" data-v-0868dd3c>`);
      if (unref(attrs).length) {
        _push(`<!--[--><table class="mt10 picbx1" data-v-0868dd3c><thead data-v-0868dd3c><tr data-v-0868dd3c><th width="240" class="is-1" data-v-0868dd3c>\u53C2\u6570</th><th class="is-2" data-v-0868dd3c>\u53C2\u6570\u503C</th></tr></thead><tbody data-v-0868dd3c><!--[-->`);
        ssrRenderList(unref(attrCols)[0], (a, i) => {
          _push(`<tr data-v-0868dd3c><th class="is-1" data-v-0868dd3c>${ssrInterpolate(a.name)}</th><td class="is-2" data-v-0868dd3c>${ssrInterpolate(a.value)}</td></tr>`);
        });
        _push(`<!--]--></tbody></table>`);
        if (unref(attrCols)[1].length) {
          _push(`<table class="mt10 picbx1" data-v-0868dd3c><thead data-v-0868dd3c><tr data-v-0868dd3c><th width="240" class="is-1" data-v-0868dd3c>\u53C2\u6570</th><th class="is-2" data-v-0868dd3c>\u53C2\u6570\u503C</th></tr></thead><tbody data-v-0868dd3c><!--[-->`);
          ssrRenderList(unref(attrCols)[1], (a, i) => {
            _push(`<tr data-v-0868dd3c><th class="is-1" data-v-0868dd3c>${ssrInterpolate(a.name)}</th><td class="is-2" data-v-0868dd3c>${ssrInterpolate(a.value)}</td></tr>`);
          });
          _push(`<!--]--></tbody></table>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<!--]-->`);
      } else {
        _push(`<div class="noarr" data-v-0868dd3c><div class="txt" data-v-0868dd3c><i class="fas fa-gift" data-v-0868dd3c></i> <span data-v-0868dd3c>\u53C2\u6570\u5B8C\u5584\u4E2D</span></div></div>`);
      }
      _push(`</div><div class="clear" data-v-0868dd3c></div></div></div><div class="detailSide"${ssrRenderAttr("id", "ph" + __props.floor)} data-v-0868dd3c>`);
      if (__props.totalFloors > 1) {
        _push(`<div class="loug" data-v-0868dd3c>${ssrInterpolate(__props.floor)}F</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="detailSec" data-v-0868dd3c><div class="mintitle" data-v-0868dd3c>\u6700\u65B0\u4EF7\u683C</div><div class="detailPri" data-v-0868dd3c><table data-v-0868dd3c><thead data-v-0868dd3c><tr data-v-0868dd3c><th class="td-num" data-v-0868dd3c>\u4EF7\u683C\u68AF\u5EA6</th><th class="td-num1" data-v-0868dd3c>${ssrInterpolate(Number(__props.detail.zhekou) > 1 ? "\u6298\u6263\u4EF7" : "\u5355\u4EF7")}</th>`);
      if (Number(__props.detail.zhekou) > 1 || Number(__props.detail.is_discount) === 1) {
        _push(`<th class="td-num22" data-v-0868dd3c>\u539F\u4EF7</th>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</tr></thead><tbody class="kprice" data-v-0868dd3c><!--[-->`);
      ssrRenderList(unref(listpriceEff), (p, i) => {
        _push(`<tr${ssrRenderAttr("data-step", p.number)}${ssrRenderAttr("data-price", p.price)} class="${ssrRenderClass({ "text-warning": Number(p.number) <= unref(qty) })}" data-v-0868dd3c><td class="td-num" data-v-0868dd3c><a href="javascript:void(0);" class="text-bold"${ssrRenderAttr("data-pristep", p.number)} data-v-0868dd3c>${ssrInterpolate(p.num)}</a></td><td data-v-0868dd3c>${ssrInterpolate(Number(p.price) > 0 ? "\uFFE5" + p.price : "\u9762\u8BAE")}</td>`);
        if (Number(__props.detail.zhekou) > 1) {
          _push(`<td style="${ssrRenderStyle({ "text-decoration": "line-through", "color": "#888" })}" data-v-0868dd3c>${ssrInterpolate(Number(p.price) > 0 ? (Number(__props.detail.zhekou) * Number(p.price)).toFixed(3) : "")}</td>`);
        } else if (Number(__props.detail.is_discount) === 1) {
          _push(`<td style="${ssrRenderStyle({ "text-decoration": "line-through", "color": "#888" })}" data-v-0868dd3c>${ssrInterpolate(Number(p.price) > 0 ? "\uFFE5" + (Number(p.price) * 1.5).toFixed(3) : "")}</td>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</tr>`);
      });
      _push(`<!--]--></tbody></table></div><div class="mintitle" data-v-0868dd3c>\u5E93\u5B58\u6570\u91CF</div><div class="detailPri" data-v-0868dd3c><table data-v-0868dd3c><thead data-v-0868dd3c><tr data-v-0868dd3c><th class="td-num2" data-v-0868dd3c>\u4FE1\u606F</th><th class="td-num3" style="${ssrRenderStyle({ "color": "#69788a" })}" data-v-0868dd3c>\u6570\u503C\uFF08\u4E2A\uFF09</th></tr></thead><tbody data-v-0868dd3c><tr data-v-0868dd3c><td class="text-right td-num2" data-v-0868dd3c>\u5E7F\u4E1C\u4ED3</td><td class="td-num3" data-v-0868dd3c>${ssrInterpolate(unref(stock) || 0)}</td></tr></tbody></table></div><div class="mintitle mt20" data-v-0868dd3c> \u8D2D\u4E70\u6570\u91CF`);
      if (__props.detail.bzs) {
        _push(`<span data-v-0868dd3c>(${ssrInterpolate(__props.detail.bzs)}\u4E2A/${ssrInterpolate(__props.detail.bzdw)},\u6700\u5C0F\u8D2D\u4E70\u8D77\u8BA2\u91CF${ssrInterpolate(unref(moq))}\u4E2A)</span>`);
      } else {
        _push(`<span data-v-0868dd3c>(\u6700\u5C0F\u8D2D\u4E70\u8D77\u8BA2\u91CF${ssrInterpolate(unref(moq))}\u4E2A)</span>`);
      }
      _push(`</div><div class="detailAdd" id="detailAdd_hasPrice" style="${ssrRenderStyle({ "display": "block" })}" data-v-0868dd3c><table data-v-0868dd3c><tbody data-v-0868dd3c><tr data-v-0868dd3c><td data-v-0868dd3c><div class="detailAdd_box" data-v-0868dd3c><div class="c-toolTip" style="${ssrRenderStyle({ "display": "none" })}" data-v-0868dd3c></div><input type="hidden"${ssrRenderAttr("value", unref(moq))} data-v-0868dd3c><input type="hidden"${ssrRenderAttr("value", unref(stock))} data-v-0868dd3c><input${ssrRenderAttr("value", unref(qty))} type="text" class="detailAdd_num" data-v-0868dd3c><button type="button" class="detailAdd_add" data-v-0868dd3c>+</button><button type="button" class="detailAdd_minus" data-v-0868dd3c>-</button></div></td><td style="${ssrRenderStyle({ "width": "100%" })}" data-v-0868dd3c><div class="detailAdd_ky" data-v-0868dd3c><p data-v-0868dd3c><em class="text-muted" data-v-0868dd3c>\u5355\u4EF7\uFF1A</em><span class="text-bold text-warning" data-v-0868dd3c>\uFFE5<em data-v-0868dd3c>${ssrInterpolate(unref(unitPrice) > 0 ? unref(money)(unref(unitPrice)) : "\u9762\u8BAE")}</em></span></p><p data-v-0868dd3c><em class="text-muted" data-v-0868dd3c>\u603B\u4EF7\uFF1A</em><span data-v-0868dd3c>\uFFE5<em data-v-0868dd3c>${ssrInterpolate(unref(unitPrice) > 0 ? unref(money)(unref(qty) * unref(unitPrice)) : "\u9762\u8BAE")}</em></span></p></div></td></tr></tbody></table><div class="numikx" data-v-0868dd3c><span class="bb1" data-v-0868dd3c>\u8D2D\u4E70\u8D77\u8BA2\u91CF:${ssrInterpolate(unref(moq))}\u4E2A</span>`);
      if (__props.detail.bzs) {
        _push(`<span class="bb2" data-v-0868dd3c>${ssrInterpolate(__props.detail.bzs)}\u4E2A/${ssrInterpolate(__props.detail.bzdw)}</span>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
      if (unref(unitPrice) > 0) {
        _push(`<div class="detailAdd_op clearfix" data-v-0868dd3c><button type="button" class="btn btn-primary is-add addCart"${ssrIncludeBooleanAttr(unref(adding)) ? " disabled" : ""} data-v-0868dd3c> \u52A0\u5165\u8D2D\u7269\u8F66 </button><button type="button" class="btn btn-primary-bd is-buy"${ssrIncludeBooleanAttr(unref(adding)) ? " disabled" : ""} data-v-0868dd3c> \u7ACB\u5373\u8D2D\u4E70 </button></div>`);
      } else {
        _push(`<div class="detailAdd_op clearfix" data-v-0868dd3c><button type="button" class="btn btn-primary is-add" data-v-0868dd3c>\u5728\u7EBF\u54A8\u8BE2</button><button type="button" class="btn btn-primary-bd is-buy" data-v-0868dd3c>\u5728\u7EBF\u54A8\u8BE2</button></div>`);
      }
      _push(`</div><div class="right-note" data-v-0868dd3c><i class="fas fa-volume-up" data-v-0868dd3c></i> \u8FD1\u671F\u6210\u4EA4 <span data-v-0868dd3c>${ssrInterpolate(__props.detail.sales || 0)}</span> \u5355 </div>`);
      if (__props.isAdmin) {
        _push(`<div class="viewbnt" data-v-0868dd3c><button type="button" class="btn btn-primary bjdbnt addCart"${ssrIncludeBooleanAttr(unref(addingInfo)) ? " disabled" : ""} data-v-0868dd3c><i class="fas fa-qrcode" data-v-0868dd3c></i> \u52A0\u5165\u4FE1\u606F\u5355 </button><button type="button" class="btn btn-primary bjdbnt addPoster"${ssrIncludeBooleanAttr(unref(addingPoster)) ? " disabled" : ""} data-v-0868dd3c><i class="fas fa-plus-circle" data-v-0868dd3c></i>\u52A0\u5165\u6D77\u62A5 </button></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
      if (unref(rskus).length) {
        _push(`<div class="detailSec2" data-v-0868dd3c><div class="pintitle2" data-v-0868dd3c>\u66FF\u6362\u578B\u53F7</div><div class="pinbox" style="${ssrRenderStyle({ "padding": "10px 0 0 10px" })}" data-v-0868dd3c><div class="tag-cloud" data-v-0868dd3c><ul data-v-0868dd3c><!--[-->`);
        ssrRenderList(unref(rskus), (p, i) => {
          _push(`<li class="rlist"${ssrRenderAttr("title", p)} data-v-0868dd3c>${ssrInterpolate(p)}</li>`);
        });
        _push(`<!--]--></ul></div></div><div class="clear" data-v-0868dd3c></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div id="detail_tabSec" class="detailSec" style="${ssrRenderStyle({ "width": "100%", "float": "left" })}" data-v-0868dd3c><h1 class="detailHd-tab" data-v-0868dd3c><a data-index="5" href="javascript:;" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 5 }, "detailHd_cap"])}" data-v-0868dd3c>PDF\u5DE5\u7A0B\u56FE</a><a data-index="1" href="javascript:;" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 1 }, "detailHd_cap"])}" data-v-0868dd3c>\u8D44\u6599\u4E0B\u8F7D</a><a data-index="2" href="javascript:;" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 2 }, "detailHd_cap"])}" data-v-0868dd3c>\u4EA7\u54C1\u8BE6\u60C5</a>`);
      if (__props.isAdmin) {
        _push(`<a href="javascript:;" class="${ssrRenderClass([{ "is-active-bnt": unref(contentEditing) }, "editcont"])}" title="\u7F16\u8F91\u4EA7\u54C1\u8BE6\u60C5\u5185\u5BB9" data-v-0868dd3c><i class="layui-icon" data-v-0868dd3c>\uE642</i></a>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<a data-index="3" href="javascript:;" class="detailHd_cap" style="${ssrRenderStyle({ "display": "none" })}" data-v-0868dd3c>\u7D2F\u8BA1\u8BC4\u4EF7</a>`);
      if (__props.isAdmin) {
        _push(`<a data-index="4" href="javascript:;" class="${ssrRenderClass([{ "is-active-bnt": unref(activeTab) === 9 }, "fr unk"])}" title="\u5546\u54C1\u4FE1\u606F\u4FEE\u6539" data-v-0868dd3c><i class="layui-icon" data-v-0868dd3c>\uE642</i></a>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(activeTab) === 5 && unref(pdfUrl)) {
        _push(`<div class="bnt-pdf" data-v-0868dd3c><a${ssrRenderAttr("href", unref(pdfUrl))} target="_blank" data-v-0868dd3c>\u653E\u5927\u67E5\u770B</a></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</h1><div class="detailTab" id="similar" data-v-0868dd3c><div data-section="5" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 5 }, "detailQues detailTab_itm"])}" style="${ssrRenderStyle({ "min-height": "300px" })}" data-v-0868dd3c>`);
      if (unref(pdfUrl)) {
        _push(`<!--[-->`);
        if (unref(isPdf)) {
          _push(`<iframe${ssrRenderAttr("src", unref(pdfFrameUrl))} class="pdf-frame" data-v-0868dd3c></iframe>`);
        } else {
          _push(`<a${ssrRenderAttr("href", unref(pdfUrl))} target="_blank" data-v-0868dd3c><img${ssrRenderAttr("src", unref(pdfUrl))} class="pdf-img" data-v-0868dd3c></a>`);
        }
        _push(`<!--]-->`);
      } else {
        _push(`<p class="gd-tabs__empty" data-v-0868dd3c>\u8BE5\u578B\u53F7\u6682\u672A\u4E0A\u4F20\u5DE5\u7A0B\u56FE</p>`);
      }
      _push(`</div><div data-section="1" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 1 }, "detailQues detailTab_itm"])}" data-v-0868dd3c><div class="detailMedia" data-v-0868dd3c><table data-v-0868dd3c><tbody data-v-0868dd3c>`);
      if (unref(downloadPdf)) {
        _push(`<tr data-v-0868dd3c><th width="70" data-v-0868dd3c>PDF\u4EA7\u54C1\u56FE</th><td data-v-0868dd3c><a${ssrRenderAttr("href", unref(downloadPdf))} target="_blank" download data-v-0868dd3c>\u4E0B\u8F7D</a></td></tr>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.detail.img2d) {
        _push(`<tr data-v-0868dd3c><th width="70" data-v-0868dd3c>2D\u56FE</th><td data-v-0868dd3c><a${ssrRenderAttr("href", __props.detail.img2d)} target="_blank" download data-v-0868dd3c>\u4E0B\u8F7D</a></td></tr>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.detail.img3d) {
        _push(`<tr data-v-0868dd3c><th width="70" data-v-0868dd3c>3D\u56FE</th><td data-v-0868dd3c><a${ssrRenderAttr("href", __props.detail.img3d)} target="_blank" download data-v-0868dd3c>\u4E0B\u8F7D</a></td></tr>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(img3dlist).length) {
        _push(`<tr data-v-0868dd3c><th width="70" data-v-0868dd3c>3D\u591A\u56FE</th><td data-v-0868dd3c><!--[-->`);
        ssrRenderList(unref(img3dlist), (li, i) => {
          _push(`<a${ssrRenderAttr("href", li)} target="_blank" download style="${ssrRenderStyle({ "float": "left", "margin-bottom": "2px", "margin-right": "3px" })}" data-v-0868dd3c>${ssrInterpolate(fileName(li))}</a>`);
        });
        _push(`<!--]--></td></tr>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.detail.sgsimg) {
        _push(`<tr data-v-0868dd3c><th width="70" data-v-0868dd3c>\u5B8C\u6574SGS</th><td data-v-0868dd3c><a${ssrRenderAttr("href", __props.detail.sgsimg)} target="_blank" download data-v-0868dd3c>\u4E0B\u8F7D</a></td></tr>`);
      } else {
        _push(`<!---->`);
      }
      if (__props.detail.comimg) {
        _push(`<tr data-v-0868dd3c><th width="70" data-v-0868dd3c>\u5B8C\u6574\u627F\u8BA4\u4E66</th><td data-v-0868dd3c><a${ssrRenderAttr("href", __props.detail.comimg)} target="_blank" download data-v-0868dd3c>\u4E0B\u8F7D</a></td></tr>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</tbody></table>`);
      if (!unref(hasDownloads)) {
        _push(`<p class="gd-tabs__empty" data-v-0868dd3c>\u8BE5\u578B\u53F7\u6682\u65E0\u53EF\u4E0B\u8F7D\u8D44\u6599</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div data-section="2" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 2 }, "detailSpec detailTab_itm"])}" data-v-0868dd3c><div data-v-0868dd3c>${(_a = unref(contentHtml)) != null ? _a : ""}</div>`);
      if (__props.isAdmin && unref(contentEditing)) {
        _push(`<div class="content-editor" data-v-0868dd3c><div class="edit-content-rich" contenteditable="true" data-v-0868dd3c>${(_b = unref(editForm).content) != null ? _b : ""}</div><p class="content-editor__acts" data-v-0868dd3c><button type="button" class="btn btn-primary"${ssrIncludeBooleanAttr(unref(saving)) ? " disabled" : ""} data-v-0868dd3c>${ssrInterpolate(unref(saving) ? "\u63D0\u4EA4\u4E2D..." : "\u786E\u5B9A\u4FEE\u6539")}</button></p></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
      if (__props.isAdmin) {
        _push(`<div data-section="9" class="${ssrRenderClass([{ "is-active": unref(activeTab) === 9 }, "detailQues detailTab_itm edit-panel"])}" data-v-0868dd3c><div class="edit-form" data-v-0868dd3c><div class="edit-col edit-col-l" data-v-0868dd3c><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u516C\u53F8\u540D\u79F0</label><input${ssrRenderAttr("value", unref(editForm).company)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u516C\u53F8\u540D\u79F0\u4E8C</label><input${ssrRenderAttr("value", unref(editForm).company1)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u516C\u53F8\u5730\u5740</label><input${ssrRenderAttr("value", unref(editForm).address)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u516C\u53F8\u7F51\u5740</label><input${ssrRenderAttr("value", unref(editForm).web)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u7B80\u7801</label><input${ssrRenderAttr("value", unref(editForm).code)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>1)\u8054\u7CFB\u4EBA</label><input${ssrRenderAttr("value", unref(editForm).contacts)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>1)\u624B\u673A</label><input${ssrRenderAttr("value", unref(editForm).phone)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>2)\u8054\u7CFB\u4EBA</label><input${ssrRenderAttr("value", unref(editForm).contacts1)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>2)\u624B\u673A</label><input${ssrRenderAttr("value", unref(editForm).phone1)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u7535\u8BDD</label><input${ssrRenderAttr("value", unref(editForm).tel)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u4F20\u771F</label><input${ssrRenderAttr("value", unref(editForm).fax)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>QQ</label><input${ssrRenderAttr("value", unref(editForm).qq)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u90AE\u7BB1</label><input${ssrRenderAttr("value", unref(editForm).email)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row edit-row-auto" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u5907\u6CE8</label><textarea class="beizhu" data-v-0868dd3c>${ssrInterpolate(unref(editForm).beizhu)}</textarea></div></div><div class="edit-col edit-col-r" data-v-0868dd3c><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u4EA7\u54C1\u89C4\u683C/\u540D\u79F0</label><input${ssrRenderAttr("value", unref(editForm).name)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u4EA7\u54C1\u6599\u53F7</label><input${ssrRenderAttr("value", unref(editForm).sku)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u539F\u5382\u6599\u53F7</label><input${ssrRenderAttr("value", unref(editForm).osku)} type="text" class="edit-input edit-input-wide" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u4EF7\u683C</label><input${ssrRenderAttr("value", unref(editForm).price)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u4EA4\u671F</label><input${ssrRenderAttr("value", unref(editForm).original_price)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u6700\u5C0F\u5305\u88C5\u6570</label><input${ssrRenderAttr("value", unref(editForm).bzs)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u5305\u88C5\u65B9\u5F0F</label><select class="edit-select" data-v-0868dd3c><!--[-->`);
        ssrRenderList(bzdwOptions, (u) => {
          _push(`<option${ssrRenderAttr("value", u)} data-v-0868dd3c${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).bzdw) ? ssrLooseContain(unref(editForm).bzdw, u) : ssrLooseEqual(unref(editForm).bzdw, u)) ? " selected" : ""}>${ssrInterpolate(u)}</option>`);
        });
        _push(`<!--]--></select></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u4EA7\u54C1\u5E93\u5B58</label><input${ssrRenderAttr("value", unref(editForm).stock)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u6700\u5C0F\u8D77\u8BA2\u91CF</label><input${ssrRenderAttr("value", unref(editForm).moq)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u4EA7\u80FD</label><input${ssrRenderAttr("value", unref(editForm).cost_price)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u751F\u4EA7\u8D77\u8BA2\u91CF</label><input${ssrRenderAttr("value", unref(editForm).scmoq)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u914D\u4EF6\u6750\u8D28</label><input${ssrRenderAttr("value", unref(editForm).caizhi)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u4EA7\u54C1\u91CD\u91CF</label><input${ssrRenderAttr("value", unref(editForm).weight)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u5DF2\u51FA\u8D27\u6570\u91CF</label><input${ssrRenderAttr("value", unref(editForm).sales)} type="text" class="edit-input edit-input-mid" data-v-0868dd3c></div><div class="edit-row edit-row-auto" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u66FF\u4EE3\u54C1\u724C\u6599\u53F7</label><div class="rsku-box" data-v-0868dd3c><div class="rsku-meta" data-v-0868dd3c><span class="rsku-count" data-v-0868dd3c> \u5171 ${ssrInterpolate(unref(rskuTotal))} \u6761 \xB7 \u524D\u53F0\u663E\u793A ${ssrInterpolate(unref(rskuShownCount))} \u6761 \xB7 \u9690\u85CF ${ssrInterpolate(unref(rskuHiddenCount))} \u6761 </span><span class="rsku-tip" data-v-0868dd3c>\u52FE\u9009\u6846\u52FE\u4E0A = \u8BE5\u6599\u53F7\u524D\u53F0\u4E0D\u663E\u793A</span></div>`);
        if (__props.isFloorFirst) {
          _push(`<label class="rsku-all" data-v-0868dd3c><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_rsku) ? ssrLooseContain(unref(editForm).is_rsku, null) : unref(editForm).is_rsku) ? " checked" : ""} type="checkbox" data-v-0868dd3c> \u5168\u90E8\u66FF\u6362\uFF1A\u4FDD\u5B58\u65F6\u628A\u8FD9\u7EC4\u66FF\u4EE3\u6599\u53F7\u540C\u6B65\u8986\u76D6\u5230\u540C\u76D6\u697C\u7801\u7684\u5168\u90E8\u578B\u53F7\uFF08\u672C\u9875\u5171 ${ssrInterpolate(__props.totalFloors)} \u4E2A\uFF09 </label>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<!--[-->`);
        ssrRenderList(unref(editForm).rskuRows, (r, i) => {
          _push(`<div class="${ssrRenderClass([{ "is-hidden": r.hidden }, "rsku-item"])}" data-v-0868dd3c><label class="rsku-show"${ssrRenderAttr("title", r.hidden ? "\u524D\u53F0\u5DF2\u9690\u85CF\uFF0C\u52FE\u9009\u53EF\u6062\u590D\u663E\u793A" : "\u524D\u53F0\u663E\u793A\u4E2D\uFF0C\u52FE\u9009\u5373\u9690\u85CF")} data-v-0868dd3c><input${ssrIncludeBooleanAttr(Array.isArray(r.hidden) ? ssrLooseContain(r.hidden, null) : r.hidden) ? " checked" : ""} type="checkbox" data-v-0868dd3c>${ssrInterpolate(r.hidden ? "\u5DF2\u9690\u85CF" : "\u663E\u793A\u4E2D")}</label><input${ssrRenderAttr("value", r.model)} type="text" class="rname" placeholder="\u8BF7\u8F93\u5165\u66FF\u4EE3\u6599\u53F7" data-v-0868dd3c><button type="button" class="rsku-del" data-v-0868dd3c>\u5220\u9664</button></div>`);
        });
        _push(`<!--]--><button type="button" class="rsku-add" data-v-0868dd3c> + \u6DFB\u52A0\u578B\u53F7 </button></div></div><div class="edit-row edit-row-auto" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u5546\u54C1\u63A8\u8350</label><div class="edit-recommend" data-v-0868dd3c><label data-v-0868dd3c><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_hot) ? ssrLooseContain(unref(editForm).is_hot, null) : unref(editForm).is_hot) ? " checked" : ""} type="checkbox" data-v-0868dd3c> \u70ED\u5356</label><label data-v-0868dd3c><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_recommend) ? ssrLooseContain(unref(editForm).is_recommend, null) : unref(editForm).is_recommend) ? " checked" : ""} type="checkbox" data-v-0868dd3c> \u63A8\u8350</label><label data-v-0868dd3c><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_new) ? ssrLooseContain(unref(editForm).is_new, null) : unref(editForm).is_new) ? " checked" : ""} type="checkbox" data-v-0868dd3c> \u65B0\u54C1</label><label data-v-0868dd3c><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_free) ? ssrLooseContain(unref(editForm).is_free, null) : unref(editForm).is_free) ? " checked" : ""} type="checkbox" data-v-0868dd3c> \u514D\u8D39\u8D60\u9001</label><label data-v-0868dd3c><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).is_discount) ? ssrLooseContain(unref(editForm).is_discount, null) : unref(editForm).is_discount) ? " checked" : ""} type="checkbox" data-v-0868dd3c> \u4FC3\u9500\u6253\u6298</label></div></div><div class="edit-row" data-v-0868dd3c><label class="check_label" data-v-0868dd3c>\u6700\u65B0\u66F4\u65B0\u65F6\u95F4</label><span class="edit-static" data-v-0868dd3c>${ssrInterpolate(unref(lastUpdateTime))}</span></div></div><div class="clear" data-v-0868dd3c></div><table class="layui-table edit-upload" data-v-0868dd3c><thead data-v-0868dd3c><tr data-v-0868dd3c><th data-v-0868dd3c>\u591A\u56FE\u4E0A\u4F20</th></tr></thead><tbody data-v-0868dd3c><tr data-v-0868dd3c><td data-v-0868dd3c><button type="button" class="layui-btn"${ssrIncludeBooleanAttr(unref(uploading)) ? " disabled" : ""} data-v-0868dd3c>${ssrInterpolate(unref(uploading) ? "\u4E0A\u4F20\u4E2D..." : "\u591A\u56FE\u7247\u4E0A\u4F20")}</button><div class="edit-upload-list" data-v-0868dd3c><!--[-->`);
        ssrRenderList(unref(editForm).imglist, (im, i) => {
          _push(`<div class="img-item" data-v-0868dd3c><a${ssrRenderAttr("href", im)} target="_blank" data-v-0868dd3c><img${ssrRenderAttr("src", im)} width="100" height="100" alt="" data-v-0868dd3c></a><span class="delete-img" data-v-0868dd3c>\u5220\u9664</span></div>`);
        });
        _push(`<!--]--></div><input type="file" accept="image/*" multiple class="img-file" data-v-0868dd3c></td></tr></tbody></table>`);
        if (unref(ruleItemsClass).length) {
          _push(`<table class="layui-table edit-rule-table" data-v-0868dd3c><colgroup data-v-0868dd3c><col style="${ssrRenderStyle({ "width": "150px" })}" data-v-0868dd3c><col data-v-0868dd3c></colgroup><thead data-v-0868dd3c><tr data-v-0868dd3c><th class="edit-spec-big" data-v-0868dd3c>\u5927\u7C7B\u89C4\u683C\u540D</th><th class="edit-spec-big" data-v-0868dd3c> \u5927\u7C7B\u89C4\u683C\u503C <span class="xkst" data-v-0868dd3c>\u5C55\u5F00</span></th></tr></thead><tbody style="${ssrRenderStyle(unref(ruleOpenClass) ? null : { display: "none" })}" data-v-0868dd3c><!--[-->`);
          ssrRenderList(unref(ruleItemsClass), (it) => {
            _push(`<tr data-v-0868dd3c><td data-v-0868dd3c>${ssrInterpolate(it.title)}</td><td data-v-0868dd3c><!--[-->`);
            ssrRenderList(it.values, (v) => {
              _push(`<label class="chkspan" data-v-0868dd3c><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).ruleChecked[v.id]) ? ssrLooseContain(unref(editForm).ruleChecked[v.id], null) : unref(editForm).ruleChecked[v.id]) ? " checked" : ""} type="checkbox" data-v-0868dd3c> ${ssrInterpolate(v.value)}</label>`);
            });
            _push(`<!--]--></td></tr>`);
          });
          _push(`<!--]--></tbody></table>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(ruleItemsSub).length) {
          _push(`<table class="layui-table edit-rule-table" data-v-0868dd3c><colgroup data-v-0868dd3c><col style="${ssrRenderStyle({ "width": "150px" })}" data-v-0868dd3c><col data-v-0868dd3c></colgroup><thead data-v-0868dd3c><tr data-v-0868dd3c><th class="edit-spec-sub" data-v-0868dd3c>\u5B50\u7C7B\u89C4\u683C\u540D</th><th class="edit-spec-sub" data-v-0868dd3c> \u5B50\u7C7B\u89C4\u683C\u503C <span class="xkst" data-v-0868dd3c>\u5C55\u5F00</span></th></tr></thead><tbody style="${ssrRenderStyle(unref(ruleOpenSub) ? null : { display: "none" })}" data-v-0868dd3c><!--[-->`);
          ssrRenderList(unref(ruleItemsSub), (it) => {
            _push(`<tr data-v-0868dd3c><td data-v-0868dd3c>${ssrInterpolate(it.title)}</td><td data-v-0868dd3c><!--[-->`);
            ssrRenderList(it.values, (v) => {
              _push(`<label class="chkspan" data-v-0868dd3c><input${ssrIncludeBooleanAttr(Array.isArray(unref(editForm).ruleChecked[v.id]) ? ssrLooseContain(unref(editForm).ruleChecked[v.id], null) : unref(editForm).ruleChecked[v.id]) ? " checked" : ""} type="checkbox" data-v-0868dd3c> ${ssrInterpolate(v.value)}</label>`);
            });
            _push(`<!--]--></td></tr>`);
          });
          _push(`<!--]--></tbody></table>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="clearfix" data-v-0868dd3c></div><p class="w100p" data-v-0868dd3c><button type="button" class="mess_sub"${ssrIncludeBooleanAttr(unref(saving)) ? " disabled" : ""} data-v-0868dd3c>${ssrInterpolate(unref(saving) ? "\u63D0\u4EA4\u4E2D..." : "\u786E\u5B9A\u4FEE\u6539")}</button></p></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div></div>`);
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(viewerOpen)) {
          _push2(`<div class="gd-viewer" data-v-0868dd3c><button type="button" class="gd-viewer__close" aria-label="\u5173\u95ED" data-v-0868dd3c><svg viewBox="0 0 24 24" aria-hidden="true" data-v-0868dd3c><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-0868dd3c></path></svg></button><div class="${ssrRenderClass([{ "is-grabbing": unref(viewerDragging) }, "gd-viewer__stage"])}" data-v-0868dd3c>`);
          if (unref(viewerSrc)) {
            _push2(`<img class="gd-viewer__img"${ssrRenderAttr("src", unref(viewerSrc))}${ssrRenderAttr("alt", __props.detail.name)} style="${ssrRenderStyle(unref(viewerStyle))}" draggable="false" data-v-0868dd3c>`);
          } else {
            _push2(`<span class="gd-viewer__ph" data-v-0868dd3c>\u6682\u65E0\u56FE\u7247</span>`);
          }
          _push2(`</div><div class="gd-viewer__sku" data-v-0868dd3c><b data-v-0868dd3c>\u5546\u54C1\u6599\u53F7\uFF1A</b><em class="sku" data-v-0868dd3c>${ssrInterpolate(__props.detail.sku || "\u2014")}</em></div><div class="gd-viewer__bar" data-v-0868dd3c><button type="button" class="gd-viewer__act" aria-label="\u7F29\u5C0F"${ssrIncludeBooleanAttr(unref(viewerZoom) <= 0.25) ? " disabled" : ""} data-v-0868dd3c><svg viewBox="0 0 24 24" aria-hidden="true" data-v-0868dd3c><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-0868dd3c></circle><path d="M7.6 11h6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-0868dd3c></path><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-0868dd3c></path></svg><span data-v-0868dd3c>\u7F29\u5C0F</span></button><span class="gd-viewer__zoom num" data-v-0868dd3c>${ssrInterpolate(Math.round(unref(viewerZoom) * 100))}%</span><button type="button" class="gd-viewer__act" aria-label="\u653E\u5927"${ssrIncludeBooleanAttr(unref(viewerZoom) >= 5) ? " disabled" : ""} data-v-0868dd3c><svg viewBox="0 0 24 24" aria-hidden="true" data-v-0868dd3c><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-0868dd3c></circle><path d="M7.6 11h6.8M11 7.6v6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-0868dd3c></path><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-0868dd3c></path></svg><span data-v-0868dd3c>\u653E\u5927</span></button><span class="gd-viewer__sep" data-v-0868dd3c></span><button type="button" class="gd-viewer__act" aria-label="\u5411\u5DE6\u65CB\u8F6C" data-v-0868dd3c><svg viewBox="0 0 24 24" aria-hidden="true" data-v-0868dd3c><path d="M9.5 5.5 5 10l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-0868dd3c></path><path d="M5 10h8.8a5.4 5.4 0 0 1 0 10.8H9.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-0868dd3c></path></svg><span data-v-0868dd3c>\u5DE6\u65CB\u8F6C</span></button><button type="button" class="gd-viewer__act" aria-label="\u5411\u53F3\u65CB\u8F6C" data-v-0868dd3c><svg viewBox="0 0 24 24" aria-hidden="true" data-v-0868dd3c><path d="M14.5 5.5 19 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-0868dd3c></path><path d="M19 10H10.2a5.4 5.4 0 0 0 0 10.8h4.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-0868dd3c></path></svg><span data-v-0868dd3c>\u53F3\u65CB\u8F6C</span></button><span class="gd-viewer__sep" data-v-0868dd3c></span><button type="button" class="gd-viewer__act" aria-label="\u590D\u4F4D" data-v-0868dd3c><svg viewBox="0 0 24 24" aria-hidden="true" data-v-0868dd3c><path d="M20 11.5a8 8 0 1 0-2.6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-0868dd3c></path><path d="M20 6v5.5h-5.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-0868dd3c></path></svg><span data-v-0868dd3c>\u590D\u4F4D</span></button></div><p class="gd-viewer__hint" data-v-0868dd3c>\u6EDA\u8F6E\u7F29\u653E \xB7 \u6309\u4F4F\u62D6\u52A8 \xB7 \u53CC\u51FB\u590D\u4F4D \xB7 Esc \u5173\u95ED</p></div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      _push(`<!--]-->`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/GoodsFloor.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_1 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-0868dd3c"]]);
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("goods", "viewer");
    const route = useRoute();
    const id = Number(route.params.id || 0);
    const { loggedIn, user } = useAuth();
    const isStaff = computed(() => {
      var _a;
      return [1, 2].includes(Number(((_a = user.value) == null ? void 0 : _a.group_id) || 0));
    });
    const { data, refresh } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`goods-${id}`, async () => {
      const res = await apiGet("/api/goods/detail", { id });
      return { res };
    })), __temp = await __temp, __restore(), __temp);
    const detail = computed(() => {
      var _a, _b;
      return ((_b = (_a = data.value) == null ? void 0 : _a.res) == null ? void 0 : _b.goodsDetail) || null;
    });
    const floors = computed(() => {
      var _a;
      const res = ((_a = data.value) == null ? void 0 : _a.res) || {};
      const list = Array.isArray(res.floorDetails) ? res.floorDetails : [];
      if (list.length) {
        return list.map((f) => Number(f.id) === id ? { ...f, favorite: res.favorite } : f);
      }
      const d = res.goodsDetail;
      return d ? [{ ...d, floor: 1, favorite: res.favorite }] : [];
    });
    const hasFloors = computed(() => floors.value.length > 1);
    computed(() => {
      var _a;
      return Number((_a = floors.value.find((f) => Number(f.id) === id)) == null ? void 0 : _a.floor) || 1;
    });
    const rskus = computed(() => {
      const d = detail.value || {};
      return Array.isArray(d.rskus) ? d.rskus : [];
    });
    const floorsHidden = ref(false);
    const activeFloor = ref(1);
    const activeDetail = computed(() => floors.value.find((f) => f.floor === activeFloor.value) || floors.value[0] || null);
    const floorRefs = ref({});
    function setFloorRef(el, floor) {
      if (el) floorRefs.value[floor] = el;
      else delete floorRefs.value[floor];
    }
    const dockPrice = computed(() => {
      var _a;
      const inst = floorRefs.value[activeFloor.value];
      const up = Number(inst == null ? void 0 : inst.unitPrice);
      if (inst && Number.isFinite(up)) return up;
      return Number(((_a = activeDetail.value) == null ? void 0 : _a.price) || 0);
    });
    const toast = ref("");
    let toastTimer = null;
    function showToast(msg) {
      toast.value = msg;
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.value = "", 2200);
    }
    const showDock = ref(false);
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
      var _a, _b, _c;
      const _component_NuxtLink = __nuxt_component_0;
      const _component_GoodsFloor = __nuxt_component_1;
      _push(`<!--[-->`);
      if (unref(detail)) {
        _push(`<div class="goods-detail-page" data-v-1c562482><div class="bar" data-v-1c562482><div class="container bar-div" data-v-1c562482> \u9996\u9875 &gt; `);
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
        _push(` &gt; <span data-v-1c562482>${ssrInterpolate(unref(detail).name)}</span></div></div>`);
        if (unref(hasFloors) && !unref(floorsHidden)) {
          _push(`<nav class="gd-floors" aria-label="\u540C\u6B3E\u697C\u5C42" data-v-1c562482><a class="gd-floors__close" href="javascript:;" title="\u6536\u8D77\u697C\u5C42\u5BFC\u822A" data-v-1c562482>\u2715</a><!--[-->`);
          ssrRenderList(unref(floors), (f) => {
            _push(`<a class="${ssrRenderClass([{ "is-active": f.floor === unref(activeFloor) }, "gd-floors__item"])}" href="javascript:;"${ssrRenderAttr("title", `${f.floor}F \xB7 ${f.name}`)} data-v-1c562482>${ssrInterpolate(f.floor)}F</a>`);
          });
          _push(`<!--]--></nav>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<!--[-->`);
        ssrRenderList(unref(floors), (f) => {
          _push(ssrRenderComponent(_component_GoodsFloor, {
            key: f.id,
            ref_for: true,
            ref: (el) => setFloorRef(el, f.floor),
            detail: f,
            floor: f.floor,
            "total-floors": unref(floors).length,
            "is-admin": unref(isStaff),
            "logged-in": unref(loggedIn),
            "is-floor-first": f.floor === 1,
            "login-redirect": unref(route).fullPath,
            onRefresh: unref(refresh),
            onToast: showToast
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<div class="gd-empty" data-v-1c562482><span class="gd-empty__ico" data-v-1c562482><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1c562482><path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-1c562482></path><path d="M4 8.5 12 13l8-4.5M12 13v7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-1c562482></path><path d="M9 6.3 17 10.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-1c562482></path></svg></span><h2 class="gd-empty__title" data-v-1c562482>\u5546\u54C1\u4E0D\u5B58\u5728</h2><p class="gd-empty__desc" data-v-1c562482>\u8BE5\u5546\u54C1\u53EF\u80FD\u5DF2\u4E0B\u67B6\uFF0C\u6216\u94FE\u63A5\u5DF2\u5931\u6548</p><div class="gd-empty__acts" data-v-1c562482>`);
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
        _push(`<div class="gd-dock" data-v-1c562482><span class="gd-dock__name"${ssrRenderAttr("title", (_a = unref(activeDetail)) == null ? void 0 : _a.name)} data-v-1c562482>${ssrInterpolate((_b = unref(activeDetail)) == null ? void 0 : _b.name)}</span><span class="gd-dock__meta sku" data-v-1c562482>${ssrInterpolate(((_c = unref(activeDetail)) == null ? void 0 : _c.sku) || "\u2014")}</span><span class="gd-dock__price num" data-v-1c562482><i data-v-1c562482>\xA5</i>${ssrInterpolate(unref(dockPrice) > 0 ? unref(money)(unref(dockPrice)) : "\u9762\u8BAE")}</span><button type="button" class="gd-dock__btn" data-v-1c562482>\u7ACB\u5373\u8D2D\u4E70</button></div>`);
      } else {
        _push(`<!---->`);
      }
      ssrRenderTeleport(_push, (_push2) => {
        if (unref(toast)) {
          _push2(`<div class="gd-toast" role="status" data-v-1c562482><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1c562482><path d="m5.5 12.5 4.4 4.4L18.5 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-1c562482></path></svg><span data-v-1c562482>${ssrInterpolate(unref(toast))}</span>`);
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
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-1c562482"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-u-6Ur6SV.mjs.map
