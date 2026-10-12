import { e as _export_sfc, u as useRoute, h as useRouter, a as useAuth, _ as __nuxt_component_0, c as apiGet, f as firstImage, d as useHead } from './server.mjs';
import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, computed, ref, reactive, withAsyncContext, watch, unref, withCtx, createTextVNode, toDisplayString, createVNode, openBlock, createBlock, createCommentVNode, useSSRContext } from 'vue';
import { ssrInterpolate, ssrRenderList, ssrRenderComponent, ssrRenderClass, ssrIncludeBooleanAttr, ssrRenderAttr } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { c as cacheSet } from './cateCache-BFCuXWmH.mjs';
import { u as useCart } from './useCart-DyEamre3.mjs';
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
import './useSite-hHssm-K2.mjs';

const SUB_PREVIEW = 12;
const ATTR_PREVIEW = 8;
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("goods_cate", "index");
    const route = useRoute();
    const router = useRouter();
    const id = computed(() => {
      const n = Number(route.params.id);
      return Number.isFinite(n) ? n : 0;
    });
    const isAll = computed(() => !id.value);
    const cateInfo = ref(null);
    const firstCates = ref([]);
    const subCates = ref([]);
    const subExpanded = ref(false);
    const subVisible = computed(() => subExpanded.value ? subCates.value : subCates.value.slice(0, SUB_PREVIEW));
    const subMoreCount = computed(() => Math.max(0, subCates.value.length - SUB_PREVIEW));
    const brands = ref([]);
    const sellers = ref([]);
    const shudiList = ref([]);
    const attrs = ref([]);
    const facets = ref(null);
    const recList = ref([]);
    const hotSale = ref([]);
    const purchaselist = ref([]);
    const supplylist = ref([]);
    const cateId = ref(0);
    const oneNum = ref(0);
    const list = ref([]);
    const total = ref(0);
    const loading = ref(false);
    const lastPage = ref(1);
    ref(null);
    const viewMode = ref("grid");
    ref(false);
    ref(false);
    const box = ref("");
    const resKeyword = ref("");
    reactive({ minprice: "", maxprice: "", bnum: "" });
    const qty = reactive({});
    const priceTip = ref(0);
    const groupKw = reactive({});
    function filterBy(list2, kw, key) {
      const k = String(kw || "").trim().toLowerCase();
      if (!k) return list2 || [];
      return (list2 || []).filter((it) => {
        var _a;
        return String((_a = it == null ? void 0 : it[key]) != null ? _a : "").toLowerCase().includes(k);
      });
    }
    const attrExpanded = reactive({});
    function displayValues(a) {
      const list2 = filterBy(a.values, groupKw["attr" + a.id], "value");
      const fac = facets.value && facets.value[String(a.id)];
      if (!fac) return list2;
      return list2.map((v) => {
        var _a;
        return { ...v, count: Number((_a = fac[String(v.id)]) != null ? _a : 0) };
      });
    }
    function isAttrOff(a, v) {
      if (isAttrOn(a.id, v.id)) return false;
      return v.count != null && Number(v.count) <= 0;
    }
    const visibleAttrs = computed(() => attrs.value.filter((a) => displayValues(a).length > 0));
    function shownAttrValues(a) {
      const all = displayValues(a);
      return attrExpanded[a.id] ? all : all.slice(0, ATTR_PREVIEW);
    }
    function attrMoreCount(a) {
      return Math.max(0, displayValues(a).length - ATTR_PREVIEW);
    }
    const page = computed(() => Number(route.query.page || 1));
    const sortname = computed(() => String(route.query.sortname || "comprehensive"));
    const sorttype = computed(() => String(route.query.sorttype || "desc"));
    const filters = computed(() => ({
      brand_id: Number(route.query.brand_id || 0),
      seller_id: Number(route.query.seller_id || 0),
      shudi_id: Number(route.query.shudi_id || 0),
      minprice: Number(route.query.minprice || 0),
      maxprice: Number(route.query.maxprice || 0),
      bnum: Number(route.query.bnum || 0),
      stock: Number(route.query.stock || 0)
    }));
    const hasFilters = computed(() => !!(filters.value.brand_id || filters.value.seller_id || filters.value.shudi_id || Object.keys(selectedAttrMap.value).length));
    const brandName = computed(() => {
      var _a;
      return ((_a = brands.value.find((b) => Number(b.id) === filters.value.brand_id)) == null ? void 0 : _a.name) || "";
    });
    const sellerName = computed(() => {
      var _a;
      return ((_a = sellers.value.find((s) => Number(s.id) === filters.value.seller_id)) == null ? void 0 : _a.name) || "";
    });
    const shudiName = computed(() => {
      var _a;
      return ((_a = shudiList.value.find((s) => Number(s.id) === filters.value.shudi_id)) == null ? void 0 : _a.name) || "";
    });
    const sortOptions = [
      { name: "comprehensive", label: "\u7EFC\u5408" },
      { name: "sales", label: "\u9500\u91CF" },
      { name: "views", label: "\u6D4F\u89C8\u91CF" },
      { name: "id", label: "\u65F6\u95F4" }
    ];
    const tagFilters = [
      { name: "is_recommend", label: "\u63A8\u8350" },
      { name: "is_new", label: "\u65B0\u54C1" },
      { name: "is_free", label: "\u514D\u8D39\u8D60\u9001" },
      { name: "is_discount", label: "\u4FC3\u9500\u6253\u6298" }
    ];
    const selectedAttrMap = computed(() => {
      const raw = String(route.query.attr || "");
      const out = {};
      if (!raw) return out;
      for (const seg of raw.split(",")) {
        const [k, vs] = seg.split(":");
        if (!k || !vs) continue;
        const list2 = vs.split("|").filter(Boolean);
        if (list2.length) out[k] = list2;
      }
      return out;
    });
    const selectedAttrChips = computed(() => {
      var _a;
      const out = [];
      for (const [itemId, valIds] of Object.entries(selectedAttrMap.value)) {
        const a = attrs.value.find((x) => String(x.id) === itemId);
        for (const valId of valIds) {
          const v = (_a = a == null ? void 0 : a.values) == null ? void 0 : _a.find((vv) => String(vv.id) === valId);
          out.push({ itemId, valId, title: (a == null ? void 0 : a.title) || "\u5C5E\u6027", item: (v == null ? void 0 : v.value) || "" });
        }
      }
      return out;
    });
    function isAttrOn(itemId, valId) {
      return (selectedAttrMap.value[String(itemId)] || []).includes(String(valId));
    }
    function priceOf(g) {
      var _a, _b;
      const n = Number((_b = (_a = g == null ? void 0 : g.pricex) != null ? _a : g == null ? void 0 : g.price) != null ? _b : 0);
      return Number.isFinite(n) ? n : 0;
    }
    function brandOf(g) {
      return String((g == null ? void 0 : g.sellername) || (g == null ? void 0 : g.brand_name) || (g == null ? void 0 : g.bname) || "").trim();
    }
    function packOf(g) {
      (g == null ? void 0 : g.bzs) ? `${g.bzs}PCS/` : "";
      const bzdw = String((g == null ? void 0 : g.bzdw) || "").trim();
      return bzdw ? bzdw : "";
    }
    function stockLevel(g) {
      const s = Number(g == null ? void 0 : g.stock);
      if (!Number.isFinite(s) || s <= 0) return "is-out";
      return s < 100 ? "is-low" : "is-in";
    }
    function stockText(g) {
      const lv = stockLevel(g);
      return lv === "is-in" ? "\u73B0\u8D27" : lv === "is-low" ? "\u7D27\u5F20" : "\u65E0\u8D27";
    }
    function applyMeta(d) {
      var _a;
      cateInfo.value = d.cateInfo || null;
      firstCates.value = d.first_cate_list || [];
      subCates.value = d.second_level_cate_list || [];
      subExpanded.value = false;
      brands.value = (d.gblist || []).slice(0, 20);
      sellers.value = (d.gslist || []).slice(0, 20);
      shudiList.value = d.shudi || [];
      attrs.value = Array.isArray(d.arrlist) ? d.arrlist : [];
      cateId.value = Number(d.cate_id || 0);
      oneNum.value = Number(d.oneNum || 0);
      recList.value = (d.rec || []).map((r) => ({ ...r, _img: firstImage(r.slider_image) }));
      hotSale.value = (d.hotSale || []).map((r) => ({ ...r, _img: firstImage(r.slider_image) }));
      purchaselist.value = d.purchaselist || [];
      supplylist.value = d.supplylist || [];
      useHead({ title: `${((_a = cateInfo.value) == null ? void 0 : _a.name) || (isAll.value ? "\u5168\u90E8\u4EA7\u54C1" : "\u5546\u54C1\u5206\u7C7B")} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` });
    }
    async function loadMeta() {
      const key = "M:" + id.value;
      try {
        const d = await apiGet("/api/webCate/index", { id: id.value, level: 1, limit: 20 });
        cacheSet(key, d);
        applyMeta(d);
      } catch {
      }
    }
    function buildGoodsParams() {
      var _a;
      const params = {
        id: id.value,
        page: page.value,
        limit: 42,
        sortname: sortname.value,
        sorttype: sorttype.value,
        isxian: Number(route.query.isxian || 0),
        ...filters.value
      };
      const utObj = {};
      for (const [itemId, valIds] of Object.entries(selectedAttrMap.value)) {
        const a = attrs.value.find((x) => String(x.id) === itemId);
        if (!a) continue;
        const names = [];
        const ids = [];
        for (const valId of valIds) {
          const v = (_a = a == null ? void 0 : a.values) == null ? void 0 : _a.find((vv) => String(vv.id) === valId);
          if (!v) continue;
          names.push(v.value);
          const eq = Array.isArray(v.ids) && v.ids.length ? v.ids : [String(v.id)];
          for (const one of eq) ids.push(String(one));
        }
        if (ids.length) utObj[itemId] = { title: [a.title], name: names, id: ids };
      }
      if (Object.keys(utObj).length) params.ut = JSON.stringify(utObj);
      return params;
    }
    function applyGoods(d) {
      var _a;
      const p = d == null ? void 0 : d.list;
      list.value = (p == null ? void 0 : p.data) || [];
      total.value = (p == null ? void 0 : p.total) || 0;
      lastPage.value = (p == null ? void 0 : p.last_page) || 1;
      facets.value = ((_a = d == null ? void 0 : d.facets) == null ? void 0 : _a.attrs) || null;
      for (const g of list.value) {
        g._img = firstImage(g.slider_image);
        if (qty[g.id] == null) qty[g.id] = Number(g.moq || 1);
      }
    }
    async function loadGoods() {
      const key = "G:" + route.fullPath;
      loading.value = true;
      try {
        const d = await apiGet("/api/webCate/goods", buildGoodsParams());
        cacheSet(key, d);
        applyGoods(d);
      } catch {
        list.value = [];
      } finally {
        loading.value = false;
      }
    }
    function cateLink(patch = {}) {
      const q = { ...route.query, ...patch };
      Object.keys(q).forEach((k) => {
        if (q[k] === 0 || q[k] === "" || q[k] == null) delete q[k];
      });
      return { path: route.path, query: q };
    }
    function pushQuery(patch) {
      router.push(cateLink(patch));
    }
    function go(p) {
      if (p < 1 || p > (lastPage.value || 1)) return;
      pushQuery({ page: p });
    }
    useAuth();
    useCart();
    if (Object.keys(selectedAttrMap.value).length) {
      [__temp, __restore] = withAsyncContext(() => loadMeta()), await __temp, __restore();
      [__temp, __restore] = withAsyncContext(() => loadGoods()), await __temp, __restore();
    } else {
      [__temp, __restore] = withAsyncContext(() => Promise.all([loadMeta(), loadGoods()])), await __temp, __restore();
    }
    let __lastCateId = id.value;
    watch(
      () => route.fullPath,
      async () => {
        if (id.value !== __lastCateId) {
          __lastCateId = id.value;
          await loadMeta();
        }
        await loadGoods();
      }
    );
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<!--[--><div class="container box-height goods_cate" data-v-971a64aa><header class="ct-head" data-v-971a64aa><div class="ct-head__main" data-v-971a64aa><h1 class="ct-head__title" data-v-971a64aa>${ssrInterpolate(((_a = unref(cateInfo)) == null ? void 0 : _a.name) || (unref(isAll) ? "\u5168\u90E8\u4EA7\u54C1" : "\u5546\u54C1\u5206\u7C7B"))}</h1><span class="ct-head__count" data-v-971a64aa>\u5171 <b class="num" data-v-971a64aa>${ssrInterpolate(unref(total))}</b> \u4E2A\u578B\u53F7</span></div>`);
      if (unref(subCates).length) {
        _push(`<nav class="ct-head__subs" aria-label="\u5B50\u5206\u7C7B" data-v-971a64aa><!--[-->`);
        ssrRenderList(unref(subVisible), (vo) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: vo.id,
            class: ["ct-sub", { "is-on": Number(vo.id) === unref(cateId) }],
            title: `${vo.name} (${vo.num})`,
            to: `/cate/${vo.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(vo.name)}<span class="num" data-v-971a64aa${_scopeId}>${ssrInterpolate(vo.num)}</span>`);
              } else {
                return [
                  createTextVNode(toDisplayString(vo.name), 1),
                  createVNode("span", { class: "num" }, toDisplayString(vo.num), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]-->`);
        if (unref(subMoreCount) > 0) {
          _push(`<button type="button" class="ct-sub-more" data-v-971a64aa>${ssrInterpolate(unref(subExpanded) ? "\u6536\u8D77" : `\u5C55\u5F00\u5168\u90E8 +${unref(subMoreCount)}`)} <svg class="${ssrRenderClass({ "is-up": unref(subExpanded) })}" viewBox="0 0 1024 1024" width="10" height="10" aria-hidden="true" data-v-971a64aa><path fill="currentColor" d="M512 640 224 352l60-60 228 228 228-228 60 60z" data-v-971a64aa></path></svg></button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</nav>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</header><div class="ct-toolbar" data-v-971a64aa><div class="ct-toolbar__sort" data-v-971a64aa><!--[-->`);
      ssrRenderList(sortOptions, (s) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(sortname) === s.name }, "ct-pill"])}" data-v-971a64aa>${ssrInterpolate(s.label)} <svg class="${ssrRenderClass([{ "is-asc": unref(sortname) === s.name && unref(sorttype) === "asc" }, "ct-pill__arrow"])}" viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><path d="M12 5v14M7 12l5 7 5-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-971a64aa></path></svg></button>`);
      });
      _push(`<!--]--><button type="button" class="${ssrRenderClass([{ "is-on": unref(sortname) === "price" }, "ct-pill ct-pill--price"])}" data-v-971a64aa> \u4EF7\u683C <svg class="${ssrRenderClass([{ "is-asc": unref(sortname) === "price" && unref(sorttype) === "asc" }, "ct-pill__arrow"])}" viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><path d="M12 5v14M7 12l5 7 5-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-971a64aa></path></svg></button></div><div class="ct-toolbar__tools" data-v-971a64aa><!--[-->`);
      ssrRenderList(tagFilters, (t) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(sortname) === t.name }, "ct-tag"])}" data-v-971a64aa>${ssrInterpolate(t.label)}</button>`);
      });
      _push(`<!--]--><label class="${ssrRenderClass([{ "is-on": unref(filters).stock === 1 }, "ct-switch"])}" data-v-971a64aa><input type="checkbox"${ssrIncludeBooleanAttr(unref(filters).stock === 1) ? " checked" : ""} data-v-971a64aa><span class="ct-switch__track" data-v-971a64aa><span class="ct-switch__thumb" data-v-971a64aa></span></span><span class="ct-switch__label" data-v-971a64aa>\u4EC5\u663E\u793A\u6709\u8D27</span></label><div class="ct-seg" role="group" aria-label="\u89C6\u56FE\u5207\u6362" data-v-971a64aa><button type="button" class="${ssrRenderClass([{ "is-on": unref(viewMode) === "grid" }, "ct-seg__btn"])}" aria-label="\u56FE\u7247\u89C6\u56FE" data-v-971a64aa><svg viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" data-v-971a64aa></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" data-v-971a64aa></rect><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" data-v-971a64aa></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" data-v-971a64aa></rect></svg></button><button type="button" class="${ssrRenderClass([{ "is-on": unref(viewMode) === "table" }, "ct-seg__btn"])}" aria-label="\u5217\u8868\u89C6\u56FE" data-v-971a64aa><svg viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-971a64aa></path></svg></button></div><div class="ct-search" data-v-971a64aa><svg class="ct-search__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-971a64aa></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-971a64aa></path></svg><input${ssrRenderAttr("value", unref(resKeyword))} type="text" placeholder="\u641C\u7D22" autocomplete="off" data-v-971a64aa>`);
      if (unref(resKeyword)) {
        _push(`<button type="button" class="ct-search__clear" aria-label="\u6E05\u7A7A" data-v-971a64aa><svg viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-971a64aa></path></svg></button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div></div><div class="ct-body" data-v-971a64aa><aside class="ct-filters" data-v-971a64aa><div class="ct-filters__head" data-v-971a64aa><span data-v-971a64aa>\u7B5B\u9009\u6761\u4EF6</span>`);
      if (unref(hasFilters) || unref(filters).minprice || unref(filters).maxprice || unref(filters).bnum) {
        _push(`<button type="button" class="ct-filters__clear" data-v-971a64aa>\u6E05\u7A7A</button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><div class="ct-filters__row" data-v-971a64aa>`);
      if (unref(brands).length) {
        _push(`<section class="ct-group" data-v-971a64aa><h2 class="ct-group__title" data-v-971a64aa>\u54C1\u724C</h2><div class="ct-group__search" data-v-971a64aa><input${ssrRenderAttr("value", unref(groupKw).brand)} type="text" placeholder="\u641C\u7D22\u54C1\u724C" data-v-971a64aa><svg viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-971a64aa></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-971a64aa></path></svg></div><div class="ct-group__list" data-v-971a64aa><!--[-->`);
        ssrRenderList(filterBy(unref(brands), unref(groupKw).brand, "name"), (b) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: b.id,
            class: ["ct-opt-row", { "is-on": unref(filters).brand_id === b.id }],
            to: cateLink({ brand_id: unref(filters).brand_id === b.id ? 0 : b.id, page: 1 })
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(b.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(b.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]-->`);
        if (!filterBy(unref(brands), unref(groupKw).brand, "name").length) {
          _push(`<p class="ct-group__empty" data-v-971a64aa>\u6CA1\u6709\u5339\u914D\u7684\u54C1\u724C</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></section>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(sellers).length) {
        _push(`<section class="ct-group" data-v-971a64aa><h2 class="ct-group__title" data-v-971a64aa>\u4F9B\u5E94\u5546</h2><div class="ct-group__search" data-v-971a64aa><input${ssrRenderAttr("value", unref(groupKw).seller)} type="text" placeholder="\u641C\u7D22\u4F9B\u5E94\u5546" data-v-971a64aa><svg viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-971a64aa></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-971a64aa></path></svg></div><div class="ct-group__list" data-v-971a64aa><!--[-->`);
        ssrRenderList(filterBy(unref(sellers), unref(groupKw).seller, "name"), (s) => {
          _push(`<label class="${ssrRenderClass([{ "is-on": unref(filters).seller_id === s.id }, "ct-opt-row"])}" data-v-971a64aa><input type="checkbox"${ssrIncludeBooleanAttr(unref(filters).seller_id === s.id) ? " checked" : ""} data-v-971a64aa><span class="ct-opt-row__name" data-v-971a64aa>${ssrInterpolate(s.name)}</span></label>`);
        });
        _push(`<!--]-->`);
        if (!filterBy(unref(sellers), unref(groupKw).seller, "name").length) {
          _push(`<p class="ct-group__empty" data-v-971a64aa>\u6CA1\u6709\u5339\u914D\u7684\u4F9B\u5E94\u5546</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></section>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(shudiList).length) {
        _push(`<section class="ct-group" data-v-971a64aa><h2 class="ct-group__title" data-v-971a64aa>\u4EA7\u5730</h2><div class="ct-group__search" data-v-971a64aa><input${ssrRenderAttr("value", unref(groupKw).shudi)} type="text" placeholder="\u641C\u7D22\u4EA7\u5730" data-v-971a64aa><svg viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-971a64aa></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-971a64aa></path></svg></div><div class="ct-group__list" data-v-971a64aa><!--[-->`);
        ssrRenderList(filterBy(unref(shudiList), unref(groupKw).shudi, "name"), (s) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: s.id,
            class: ["ct-opt-row", { "is-on": unref(filters).shudi_id === s.id }],
            to: cateLink({ shudi_id: unref(filters).shudi_id === s.id ? 0 : s.id, page: 1 })
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(s.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(s.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]-->`);
        if (!filterBy(unref(shudiList), unref(groupKw).shudi, "name").length) {
          _push(`<p class="ct-group__empty" data-v-971a64aa>\u6CA1\u6709\u5339\u914D\u7684\u4EA7\u5730</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></section>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<!--[-->`);
      ssrRenderList(unref(visibleAttrs), (a) => {
        _push(`<section class="ct-group ct-group--opts" data-v-971a64aa><h2 class="ct-group__title" data-v-971a64aa>${ssrInterpolate(a.title)}</h2><div class="ct-group__search" data-v-971a64aa><input${ssrRenderAttr("value", unref(groupKw)["attr" + a.id])} type="text" placeholder="\u641C\u7D22" data-v-971a64aa><svg viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-971a64aa></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-971a64aa></path></svg></div><div class="ct-group__list" data-v-971a64aa><!--[-->`);
        ssrRenderList(shownAttrValues(a), (v) => {
          _push(`<a href="javascript:;" class="${ssrRenderClass([{ "is-on": isAttrOn(a.id, v.id), "is-off": isAttrOff(a, v) }, "ct-opt-row"])}" data-v-971a64aa><span class="ct-opt-row__tick" aria-hidden="true" data-v-971a64aa></span><span class="ct-opt-row__val" data-v-971a64aa>${ssrInterpolate(v.value)}</span></a>`);
        });
        _push(`<!--]--></div>`);
        if (attrMoreCount(a) > 0 || unref(attrExpanded)[a.id]) {
          _push(`<button type="button" class="ct-group__more" data-v-971a64aa>${ssrInterpolate(unref(attrExpanded)[a.id] ? "\u6536\u8D77" : "\u5C55\u5F00 +" + attrMoreCount(a))}</button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</section>`);
      });
      _push(`<!--]-->`);
      if (!unref(brands).length && !unref(sellers).length && !unref(shudiList).length && !unref(attrs).length) {
        _push(`<p class="ct-filters__empty" data-v-971a64aa>\u8BE5\u5206\u7C7B\u6682\u65E0\u53EF\u7B5B\u9009\u6761\u4EF6</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></aside><main class="${ssrRenderClass([{ "is-busy": unref(loading) }, "ct-main"])}" data-v-971a64aa>`);
      if (unref(hasFilters) || unref(filters).minprice || unref(filters).maxprice || unref(filters).bnum) {
        _push(`<div class="ct-chips" data-v-971a64aa>`);
        if (unref(filters).brand_id) {
          _push(`<span class="ct-chip" data-v-971a64aa>\u54C1\u724C\uFF1A${ssrInterpolate(unref(brandName))}<em data-v-971a64aa>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(filters).seller_id) {
          _push(`<span class="ct-chip" data-v-971a64aa>\u4F9B\u5E94\u5546\uFF1A${ssrInterpolate(unref(sellerName))}<em data-v-971a64aa>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(filters).shudi_id) {
          _push(`<span class="ct-chip" data-v-971a64aa>\u4EA7\u5730\uFF1A${ssrInterpolate(unref(shudiName))}<em data-v-971a64aa>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(filters).minprice || unref(filters).maxprice) {
          _push(`<span class="ct-chip" data-v-971a64aa> \u4EF7\u683C\uFF1A${ssrInterpolate(unref(filters).minprice || 0)} - ${ssrInterpolate(unref(filters).maxprice || "\u4E0D\u9650")} <em data-v-971a64aa>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(filters).bnum) {
          _push(`<span class="ct-chip" data-v-971a64aa> \u9700\u6C42\u6570\u91CF\uFF1A${ssrInterpolate(unref(filters).bnum)} <em data-v-971a64aa>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<!--[-->`);
        ssrRenderList(unref(selectedAttrChips), (c) => {
          _push(`<span class="ct-chip" data-v-971a64aa>${ssrInterpolate(c.title)}\uFF1A${ssrInterpolate(c.item)}<em data-v-971a64aa>\xD7</em></span>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      if (!unref(list).length) {
        _push(`<div class="ct-empty" data-v-971a64aa><svg viewBox="0 0 24 24" aria-hidden="true" data-v-971a64aa><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" data-v-971a64aa></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-971a64aa></path></svg><p data-v-971a64aa>\u6CA1\u6709\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u5546\u54C1</p></div>`);
      } else if (unref(viewMode) === "table") {
        _push(`<div class="ct-list" data-v-971a64aa><div class="ct-list__head" data-v-971a64aa><span class="ct-list__hc ct-list__hc--info" data-v-971a64aa>\u5546\u54C1\u4FE1\u606F</span><span class="ct-list__hc" data-v-971a64aa>\u4EF7\u683C</span><span class="ct-list__hc" data-v-971a64aa>\u5E93\u5B58</span><span class="ct-list__hc" data-v-971a64aa>\u8D2D\u4E70\u6570\u91CF</span><span class="ct-list__hc ct-list__hc--acts" data-v-971a64aa>\u64CD\u4F5C</span></div><!--[-->`);
        ssrRenderList(unref(list), (g) => {
          var _a2;
          _push(`<article class="ct-row" data-v-971a64aa>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ct-row__media",
            to: `/goods/${g.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (g._img) {
                  _push2(`<img${ssrRenderAttr("src", g._img)}${ssrRenderAttr("alt", g.name)} loading="lazy" decoding="async" data-v-971a64aa${_scopeId}>`);
                } else {
                  _push2(`<span class="ct-noimg" data-v-971a64aa${_scopeId}>\u6682\u65E0\u56FE\u7247</span>`);
                }
              } else {
                return [
                  g._img ? (openBlock(), createBlock("img", {
                    key: 0,
                    src: g._img,
                    alt: g.name,
                    loading: "lazy",
                    decoding: "async"
                  }, null, 8, ["src", "alt"])) : (openBlock(), createBlock("span", {
                    key: 1,
                    class: "ct-noimg"
                  }, "\u6682\u65E0\u56FE\u7247"))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="ct-row__info" data-v-971a64aa>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ct-row__title",
            to: `/goods/${g.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(g.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(g.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<p class="ct-row__meta" data-v-971a64aa><span class="ct-row__sku" data-v-971a64aa>\u6599\u53F7 <b class="num" data-v-971a64aa>${ssrInterpolate(g.sku || "\u2014")}</b></span>`);
          if (brandOf(g)) {
            _push(`<span class="ct-row__brand" data-v-971a64aa>${ssrInterpolate(brandOf(g))}</span>`);
          } else {
            _push(`<!---->`);
          }
          if (packOf(g)) {
            _push(`<span class="ct-row__pack" data-v-971a64aa>${ssrInterpolate(packOf(g))}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</p>`);
          if ((g.arrs || []).length) {
            _push(`<div class="ct-row__attrs" data-v-971a64aa><!--[-->`);
            ssrRenderList((g.arrs || []).slice(0, 4), (a, i) => {
              _push(`<span class="ct-attr" data-v-971a64aa>${ssrInterpolate(a.value || a.name)}</span>`);
            });
            _push(`<!--]--></div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div><div class="ct-row__price" data-v-971a64aa><div class="ct-price" data-v-971a64aa><span class="ct-price__cur" data-v-971a64aa>\xA5</span><b class="num" data-v-971a64aa>${ssrInterpolate(priceOf(g).toFixed(2))}</b><span class="ct-price__from" data-v-971a64aa>\u8D77</span>`);
          if ((g.listprice || []).length && unref(priceTip) === g.id) {
            _push(`<div class="ct-tip" data-v-971a64aa><!--[-->`);
            ssrRenderList(g.listprice || [], (t, i) => {
              _push(`<div class="ct-tip__row" data-v-971a64aa><span class="num" data-v-971a64aa>${ssrInterpolate(t.num)}+</span><b class="num" data-v-971a64aa>\xA5${ssrInterpolate(t.price)}</b></div>`);
            });
            _push(`<!--]--></div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div><p class="ct-row__moq" data-v-971a64aa>\u8D77\u8BA2 ${ssrInterpolate(g.moq || 1)}</p></div><div class="ct-row__stock" data-v-971a64aa><span class="${ssrRenderClass([stockLevel(g), "ct-stock"])}" data-v-971a64aa><i data-v-971a64aa></i>${ssrInterpolate(stockText(g))}</span><span class="ct-row__stocknum num" data-v-971a64aa>${ssrInterpolate((_a2 = g.stock) != null ? _a2 : "--")}</span></div><div class="ct-row__qty" data-v-971a64aa><div class="ct-stepper" data-v-971a64aa><button type="button" aria-label="\u51CF\u5C11" data-v-971a64aa>\u2212</button><input${ssrRenderAttr("value", unref(qty)[g.id])} type="text" data-v-971a64aa><button type="button" aria-label="\u589E\u52A0" data-v-971a64aa>+</button></div></div><div class="ct-row__acts" data-v-971a64aa><button type="button" class="ct-btn ct-btn--primary" data-v-971a64aa>\u52A0\u5165\u8D2D\u7269\u8F66</button><button type="button" class="ct-btn ct-btn--ghost" data-v-971a64aa>\u7ACB\u5373\u91C7\u8D2D</button></div></article>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<div class="ct-grid" data-v-971a64aa><!--[-->`);
        ssrRenderList(unref(list), (g) => {
          _push(`<article class="ct-card" data-v-971a64aa>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ct-card__media",
            to: `/goods/${g.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (Number(g.low) > 1) {
                  _push2(`<span class="ct-card__low" data-v-971a64aa${_scopeId}>${ssrInterpolate(g.low)}</span>`);
                } else {
                  _push2(`<!---->`);
                }
                if (g._img) {
                  _push2(`<img${ssrRenderAttr("src", g._img)}${ssrRenderAttr("alt", g.name)} loading="lazy" decoding="async" data-v-971a64aa${_scopeId}>`);
                } else {
                  _push2(`<span class="ct-noimg" data-v-971a64aa${_scopeId}>\u6682\u65E0\u56FE\u7247</span>`);
                }
              } else {
                return [
                  Number(g.low) > 1 ? (openBlock(), createBlock("span", {
                    key: 0,
                    class: "ct-card__low"
                  }, toDisplayString(g.low), 1)) : createCommentVNode("", true),
                  g._img ? (openBlock(), createBlock("img", {
                    key: 1,
                    src: g._img,
                    alt: g.name,
                    loading: "lazy",
                    decoding: "async"
                  }, null, 8, ["src", "alt"])) : (openBlock(), createBlock("span", {
                    key: 2,
                    class: "ct-noimg"
                  }, "\u6682\u65E0\u56FE\u7247"))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="ct-card__body" data-v-971a64aa>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ct-card__title",
            to: `/goods/${g.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(g.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(g.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<p class="ct-card__sub" data-v-971a64aa><span class="ct-card__sku" data-v-971a64aa>${ssrInterpolate(g.sku || "\u2014")}</span>`);
          if (brandOf(g)) {
            _push(`<span class="ct-row__brand" data-v-971a64aa>${ssrInterpolate(brandOf(g))}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</p>`);
          if ((g.arrs || []).length) {
            _push(`<div class="ct-card__attrs" data-v-971a64aa><!--[-->`);
            ssrRenderList((g.arrs || []).slice(0, 3), (a, i) => {
              _push(`<span class="ct-attr" data-v-971a64aa>${ssrInterpolate(a.value || a.name)}</span>`);
            });
            _push(`<!--]--></div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`<div class="ct-card__meta" data-v-971a64aa><span class="${ssrRenderClass([stockLevel(g), "ct-stock"])}" data-v-971a64aa><i data-v-971a64aa></i>${ssrInterpolate(stockText(g))}</span><span class="ct-card__sales num" data-v-971a64aa>${ssrInterpolate(g.sales || 0)} \u4EF6</span></div></div><div class="ct-card__foot" data-v-971a64aa><div class="ct-price" data-v-971a64aa><span class="ct-price__cur" data-v-971a64aa>\xA5</span><b class="num" data-v-971a64aa>${ssrInterpolate(priceOf(g).toFixed(2))}</b><span class="ct-price__from" data-v-971a64aa>\u8D77</span></div><div class="ct-stepper ct-stepper--sm" data-v-971a64aa><button type="button" aria-label="\u51CF\u5C11" data-v-971a64aa>\u2212</button><input${ssrRenderAttr("value", unref(qty)[g.id])} type="text" data-v-971a64aa><button type="button" aria-label="\u589E\u52A0" data-v-971a64aa>+</button></div></div><div class="ct-card__hover" data-v-971a64aa><button type="button" class="ct-btn ct-btn--primary" data-v-971a64aa>\u52A0\u5165\u8D2D\u7269\u8F66</button></div></article>`);
        });
        _push(`<!--]--></div>`);
      }
      _push(ssrRenderComponent(_component_Pagination, {
        page: unref(page),
        "last-page": unref(lastPage),
        onChange: go
      }, null, _parent));
      _push(`</main></div><div class="pc-more-goods" data-v-971a64aa></div></div><div id="c-tlBox_his2" class="${ssrRenderClass([{ "is-show": unref(box) === "supply" }, "c-tlBox_list c-sp"])}" data-v-971a64aa><h2 data-v-971a64aa><i class="icon-arr-dr layui-icon" data-v-971a64aa>\uE65A</i><span data-v-971a64aa>\u4F9B\u5E94\u4EA7\u54C1</span></h2><ul id="c-tlBox_hisLst" data-v-971a64aa><!--[-->`);
      ssrRenderList(unref(supplylist), (r) => {
        _push(`<li data-v-971a64aa><div class="c-tlBox_pro" data-v-971a64aa><div class="c-tlBox_proInfo" data-v-971a64aa><p data-v-971a64aa>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/supply/${r.id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(r.title)}`);
            } else {
              return [
                createTextVNode(toDisplayString(r.title), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</p></div></div></li>`);
      });
      _push(`<!--]--></ul></div><div id="c-tlBox_his3" class="${ssrRenderClass([{ "is-show": unref(box) === "purchase" }, "c-tlBox_list c-sp"])}" data-v-971a64aa><h2 data-v-971a64aa><i class="icon-arr-dr layui-icon" data-v-971a64aa>\uE65A</i><span data-v-971a64aa>\u6C42\u8D2D\u4EA7\u54C1</span></h2><ul id="c-tlBox_hisLst" data-v-971a64aa><!--[-->`);
      ssrRenderList(unref(purchaselist), (r) => {
        _push(`<li data-v-971a64aa><div class="c-tlBox_pro" data-v-971a64aa><div class="c-tlBox_proInfo" data-v-971a64aa><p data-v-971a64aa>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/purchase/${r.id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(r.title)}`);
            } else {
              return [
                createTextVNode(toDisplayString(r.title), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</p></div></div></li>`);
      });
      _push(`<!--]--></ul></div><div id="c-tlBox_his" class="${ssrRenderClass([{ "is-show": unref(box) === "rec" }, "c-tlBox_list"])}" data-v-971a64aa><h2 data-v-971a64aa><i class="icon-arr-dr layui-icon" data-v-971a64aa>\uE65A</i><span data-v-971a64aa>\u63A8\u8350\u4EA7\u54C1</span></h2><ul id="c-tlBox_hisLst" data-v-971a64aa><!--[-->`);
      ssrRenderList(unref(recList), (r) => {
        var _a2;
        _push(`<li data-v-971a64aa><div class="c-tlBox_pro" data-v-971a64aa><div class="c-tlBox_proImg" data-v-971a64aa>`);
        if (r._img) {
          _push(`<img${ssrRenderAttr("src", r._img)}${ssrRenderAttr("alt", r.sku)} loading="lazy" decoding="async" data-v-971a64aa>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="c-tlBox_proInfo" data-v-971a64aa><p data-v-971a64aa>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/goods/${r.goods_id || r.id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(r.sku)}`);
            } else {
              return [
                createTextVNode(toDisplayString(r.sku), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</p><p data-v-971a64aa><span class="text-muted" data-v-971a64aa>\u5E93\u5B58\uFF1A</span><span class="text-danger" data-v-971a64aa>${ssrInterpolate((_a2 = r.stock) != null ? _a2 : "--")}</span></p></div></div></li>`);
      });
      _push(`<!--]--></ul></div><div id="c-tlBox_his1" class="${ssrRenderClass([{ "is-show": unref(box) === "hot" }, "c-tlBox_list"])}" data-v-971a64aa><h2 data-v-971a64aa><i class="icon-arr-dr layui-icon" data-v-971a64aa>\uE65A</i><span data-v-971a64aa>\u70ED\u9500\u4EA7\u54C1</span></h2><ul id="c-tlBox_hisLst" data-v-971a64aa><!--[-->`);
      ssrRenderList(unref(hotSale), (r) => {
        var _a2;
        _push(`<li data-v-971a64aa><div class="c-tlBox_pro" data-v-971a64aa><div class="c-tlBox_proImg" data-v-971a64aa>`);
        if (r._img) {
          _push(`<img${ssrRenderAttr("src", r._img)}${ssrRenderAttr("alt", r.sku)} loading="lazy" decoding="async" data-v-971a64aa>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="c-tlBox_proInfo" data-v-971a64aa><p data-v-971a64aa>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/goods/${r.id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(r.sku)}`);
            } else {
              return [
                createTextVNode(toDisplayString(r.sku), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</p><p data-v-971a64aa><span class="text-muted" data-v-971a64aa>\u5E93\u5B58\uFF1A</span><span class="text-danger" data-v-971a64aa>${ssrInterpolate((_a2 = r.stock) != null ? _a2 : "--")}</span></p></div></div></li>`);
      });
      _push(`<!--]--></ul></div><!--]-->`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/cate/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-971a64aa"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-BuINCdXf.mjs.map
