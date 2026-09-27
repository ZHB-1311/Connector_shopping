import { e as _export_sfc, u as useRoute, h as useRouter, a as useAuth, _ as __nuxt_component_0, f as firstImage, c as apiGet, d as useHead } from './server.mjs';
import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, computed, ref, reactive, withAsyncContext, watch, unref, withCtx, createTextVNode, toDisplayString, createVNode, openBlock, createBlock, createCommentVNode, useSSRContext } from 'vue';
import { ssrInterpolate, ssrRenderList, ssrRenderComponent, ssrRenderClass, ssrIncludeBooleanAttr, ssrRenderAttr } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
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
    const brands = ref([]);
    const sellers = ref([]);
    const shudiList = ref([]);
    const attrs = ref([]);
    const recList = ref([]);
    const hotSale = ref([]);
    const purchaselist = ref([]);
    const supplylist = ref([]);
    const cateId = ref(0);
    const oneNum = ref(0);
    const list = ref([]);
    const total = ref(0);
    const lastPage = ref(1);
    ref(null);
    const viewMode = ref("grid");
    const zhedieOpen = ref(false);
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
      { name: "id", label: "\u65F6\u95F4" },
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
        const [k, v] = seg.split(":");
        if (k && v) out[k] = v;
      }
      return out;
    });
    const selectedAttrChips = computed(
      () => Object.entries(selectedAttrMap.value).map(([itemId, valId]) => {
        var _a;
        const a = attrs.value.find((x) => String(x.id) === itemId);
        const v = (_a = a == null ? void 0 : a.values) == null ? void 0 : _a.find((vv) => String(vv.id) === valId);
        return { itemId, valId, title: (a == null ? void 0 : a.title) || "\u5C5E\u6027", item: (v == null ? void 0 : v.value) || "" };
      })
    );
    function isAttrOn(itemId, valId) {
      return selectedAttrMap.value[String(itemId)] === String(valId);
    }
    function priceOf(g) {
      var _a, _b;
      const n = Number((_b = (_a = g == null ? void 0 : g.pricex) != null ? _a : g == null ? void 0 : g.price) != null ? _b : 0);
      return Number.isFinite(n) ? n : 0;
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
    async function loadMeta() {
      var _a;
      try {
        const d = await apiGet("/api/webCate/index", { id: id.value, level: 1, limit: 20 });
        cateInfo.value = d.cateInfo || null;
        firstCates.value = d.first_cate_list || [];
        subCates.value = d.second_level_cate_list || [];
        brands.value = (d.gblist || []).slice(0, 20);
        sellers.value = (d.gslist || []).slice(0, 20);
        shudiList.value = d.shudi || [];
        attrs.value = Array.isArray(d.arrlist) ? d.arrlist : [];
        cateId.value = Number(d.cate_id || 0);
        oneNum.value = Number(d.oneNum || 0);
        recList.value = d.rec || [];
        hotSale.value = d.hotSale || [];
        purchaselist.value = d.purchaselist || [];
        supplylist.value = d.supplylist || [];
        useHead({ title: `${((_a = cateInfo.value) == null ? void 0 : _a.name) || (isAll.value ? "\u5168\u90E8\u4EA7\u54C1" : "\u5546\u54C1\u5206\u7C7B")} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` });
      } catch {
      }
    }
    async function loadGoods() {
      var _a;
      try {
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
        for (const [itemId, valId] of Object.entries(selectedAttrMap.value)) {
          const a = attrs.value.find((x) => String(x.id) === itemId);
          const v = (_a = a == null ? void 0 : a.values) == null ? void 0 : _a.find((vv) => String(vv.id) === valId);
          if (!a || !v) continue;
          utObj[itemId] = { title: [a.title], name: [v.value], id: [String(v.id)] };
        }
        if (Object.keys(utObj).length) params.ut = JSON.stringify(utObj);
        const d = await apiGet("/api/webCate/goods", params);
        const p = d.list;
        list.value = (p == null ? void 0 : p.data) || [];
        total.value = (p == null ? void 0 : p.total) || 0;
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
        for (const g of list.value) {
          if (qty[g.id] == null) qty[g.id] = Number(g.moq || 1);
        }
      } catch {
        list.value = [];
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
    [__temp, __restore] = withAsyncContext(() => loadMeta()), await __temp, __restore();
    [__temp, __restore] = withAsyncContext(() => loadGoods()), await __temp, __restore();
    watch(
      () => route.fullPath,
      async () => {
        await loadMeta();
        await loadGoods();
      }
    );
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<!--[--><div class="container box-height goods_cate" data-v-033e2ef5><header class="ct-head" data-v-033e2ef5><div class="ct-head__main" data-v-033e2ef5><h1 class="ct-head__title" data-v-033e2ef5>${ssrInterpolate(((_a = unref(cateInfo)) == null ? void 0 : _a.name) || (unref(isAll) ? "\u5168\u90E8\u4EA7\u54C1" : "\u5546\u54C1\u5206\u7C7B"))}</h1><span class="ct-head__count" data-v-033e2ef5>\u5171 <b class="num" data-v-033e2ef5>${ssrInterpolate(unref(total))}</b> \u4E2A\u578B\u53F7</span></div>`);
      if (unref(subCates).length) {
        _push(`<div class="ct-head__subs" data-v-033e2ef5><!--[-->`);
        ssrRenderList(unref(subCates), (vo) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: vo.id,
            class: ["ct-sub", { "is-on": Number(vo.id) === unref(cateId) }],
            title: `${vo.name} (${vo.num})`,
            to: `/cate/${vo.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(vo.name)}<span class="num" data-v-033e2ef5${_scopeId}>${ssrInterpolate(vo.num)}</span>`);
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
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</header><div class="ct-toolbar" data-v-033e2ef5><div class="ct-toolbar__sort" data-v-033e2ef5><!--[-->`);
      ssrRenderList(sortOptions, (s) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(sortname) === s.name }, "ct-pill"])}" data-v-033e2ef5>${ssrInterpolate(s.label)}</button>`);
      });
      _push(`<!--]--><button type="button" class="${ssrRenderClass([{ "is-on": unref(sortname) === "price" }, "ct-pill ct-pill--price"])}" data-v-033e2ef5> \u4EF7\u683C <svg class="${ssrRenderClass([{ "is-desc": unref(sortname) === "price" && unref(sorttype) === "desc" }, "ct-pill__arrow"])}" viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-033e2ef5></path></svg></button></div><div class="ct-toolbar__tools" data-v-033e2ef5><button type="button" class="${ssrRenderClass([{ "is-on": unref(zhedieOpen) }, "ct-tag"])}" data-v-033e2ef5>\u6709\u4EE3\u66FF\u54C1</button><label class="${ssrRenderClass([{ "is-on": unref(filters).stock === 1 }, "ct-switch"])}" data-v-033e2ef5><input type="checkbox"${ssrIncludeBooleanAttr(unref(filters).stock === 1) ? " checked" : ""} data-v-033e2ef5><span class="ct-switch__track" data-v-033e2ef5><span class="ct-switch__thumb" data-v-033e2ef5></span></span><span class="ct-switch__label" data-v-033e2ef5>\u4EC5\u663E\u793A\u6709\u8D27</span></label><div class="ct-seg" role="group" aria-label="\u89C6\u56FE\u5207\u6362" data-v-033e2ef5><button type="button" class="${ssrRenderClass([{ "is-on": unref(viewMode) === "grid" }, "ct-seg__btn"])}" aria-label="\u56FE\u7247\u89C6\u56FE" data-v-033e2ef5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" data-v-033e2ef5></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" data-v-033e2ef5></rect><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" data-v-033e2ef5></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" data-v-033e2ef5></rect></svg></button><button type="button" class="${ssrRenderClass([{ "is-on": unref(viewMode) === "table" }, "ct-seg__btn"])}" aria-label="\u5217\u8868\u89C6\u56FE" data-v-033e2ef5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-033e2ef5></path></svg></button></div><div class="ct-search" data-v-033e2ef5><svg class="ct-search__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-033e2ef5></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-033e2ef5></path></svg><input${ssrRenderAttr("value", unref(resKeyword))} type="text" placeholder="\u641C\u7D22" autocomplete="off" data-v-033e2ef5>`);
      if (unref(resKeyword)) {
        _push(`<button type="button" class="ct-search__clear" aria-label="\u6E05\u7A7A" data-v-033e2ef5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-033e2ef5></path></svg></button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div></div><div class="ct-body" data-v-033e2ef5><aside class="ct-filters" data-v-033e2ef5><div class="ct-filters__head" data-v-033e2ef5><span data-v-033e2ef5>\u7B5B\u9009\u6761\u4EF6</span>`);
      if (unref(hasFilters) || unref(filters).minprice || unref(filters).maxprice || unref(filters).bnum) {
        _push(`<button type="button" class="ct-filters__clear" data-v-033e2ef5>\u6E05\u7A7A</button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><div class="ct-filters__row" data-v-033e2ef5>`);
      if (unref(brands).length) {
        _push(`<section class="ct-group" data-v-033e2ef5><h2 class="ct-group__title" data-v-033e2ef5>\u54C1\u724C</h2><div class="ct-group__search" data-v-033e2ef5><input${ssrRenderAttr("value", unref(groupKw).brand)} type="text" placeholder="\u641C\u7D22\u54C1\u724C" data-v-033e2ef5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-033e2ef5></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-033e2ef5></path></svg></div><div class="ct-group__list" data-v-033e2ef5><!--[-->`);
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
          _push(`<p class="ct-group__empty" data-v-033e2ef5>\u6CA1\u6709\u5339\u914D\u7684\u54C1\u724C</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></section>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(sellers).length) {
        _push(`<section class="ct-group" data-v-033e2ef5><h2 class="ct-group__title" data-v-033e2ef5>\u4F9B\u5E94\u5546</h2><div class="ct-group__search" data-v-033e2ef5><input${ssrRenderAttr("value", unref(groupKw).seller)} type="text" placeholder="\u641C\u7D22\u4F9B\u5E94\u5546" data-v-033e2ef5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-033e2ef5></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-033e2ef5></path></svg></div><div class="ct-group__list" data-v-033e2ef5><!--[-->`);
        ssrRenderList(filterBy(unref(sellers), unref(groupKw).seller, "name"), (s) => {
          _push(`<label class="${ssrRenderClass([{ "is-on": unref(filters).seller_id === s.id }, "ct-opt-row"])}" data-v-033e2ef5><input type="checkbox"${ssrIncludeBooleanAttr(unref(filters).seller_id === s.id) ? " checked" : ""} data-v-033e2ef5><span class="ct-opt-row__name" data-v-033e2ef5>${ssrInterpolate(s.name)}</span></label>`);
        });
        _push(`<!--]-->`);
        if (!filterBy(unref(sellers), unref(groupKw).seller, "name").length) {
          _push(`<p class="ct-group__empty" data-v-033e2ef5>\u6CA1\u6709\u5339\u914D\u7684\u4F9B\u5E94\u5546</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></section>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(shudiList).length) {
        _push(`<section class="ct-group" data-v-033e2ef5><h2 class="ct-group__title" data-v-033e2ef5>\u4EA7\u5730</h2><div class="ct-group__search" data-v-033e2ef5><input${ssrRenderAttr("value", unref(groupKw).shudi)} type="text" placeholder="\u641C\u7D22\u4EA7\u5730" data-v-033e2ef5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-033e2ef5></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-033e2ef5></path></svg></div><div class="ct-group__list" data-v-033e2ef5><!--[-->`);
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
          _push(`<p class="ct-group__empty" data-v-033e2ef5>\u6CA1\u6709\u5339\u914D\u7684\u4EA7\u5730</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></section>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<!--[-->`);
      ssrRenderList(unref(attrs), (a) => {
        _push(`<section class="ct-group" data-v-033e2ef5><h2 class="ct-group__title" data-v-033e2ef5>${ssrInterpolate(a.title)}</h2><div class="ct-group__search" data-v-033e2ef5><input${ssrRenderAttr("value", unref(groupKw)["attr" + a.id])} type="text" placeholder="\u641C\u7D22" data-v-033e2ef5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-033e2ef5></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-033e2ef5></path></svg></div><div class="ct-group__list" data-v-033e2ef5><!--[-->`);
        ssrRenderList(filterBy(a.values, unref(groupKw)["attr" + a.id], "value"), (v) => {
          _push(`<a href="javascript:;" class="${ssrRenderClass([{ "is-on": isAttrOn(a.id, v.id) }, "ct-opt-row"])}" data-v-033e2ef5>${ssrInterpolate(v.value)}</a>`);
        });
        _push(`<!--]--></div></section>`);
      });
      _push(`<!--]-->`);
      if (!unref(brands).length && !unref(sellers).length && !unref(shudiList).length && !unref(attrs).length) {
        _push(`<p class="ct-filters__empty" data-v-033e2ef5>\u8BE5\u5206\u7C7B\u6682\u65E0\u53EF\u7B5B\u9009\u6761\u4EF6</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></aside><main class="ct-main" data-v-033e2ef5>`);
      if (unref(hasFilters) || unref(filters).minprice || unref(filters).maxprice || unref(filters).bnum) {
        _push(`<div class="ct-chips" data-v-033e2ef5>`);
        if (unref(filters).brand_id) {
          _push(`<span class="ct-chip" data-v-033e2ef5>\u54C1\u724C\uFF1A${ssrInterpolate(unref(brandName))}<em data-v-033e2ef5>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(filters).seller_id) {
          _push(`<span class="ct-chip" data-v-033e2ef5>\u4F9B\u5E94\u5546\uFF1A${ssrInterpolate(unref(sellerName))}<em data-v-033e2ef5>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(filters).shudi_id) {
          _push(`<span class="ct-chip" data-v-033e2ef5>\u4EA7\u5730\uFF1A${ssrInterpolate(unref(shudiName))}<em data-v-033e2ef5>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(filters).minprice || unref(filters).maxprice) {
          _push(`<span class="ct-chip" data-v-033e2ef5> \u4EF7\u683C\uFF1A${ssrInterpolate(unref(filters).minprice || 0)} - ${ssrInterpolate(unref(filters).maxprice || "\u4E0D\u9650")} <em data-v-033e2ef5>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(filters).bnum) {
          _push(`<span class="ct-chip" data-v-033e2ef5> \u9700\u6C42\u6570\u91CF\uFF1A${ssrInterpolate(unref(filters).bnum)} <em data-v-033e2ef5>\xD7</em></span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<!--[-->`);
        ssrRenderList(unref(selectedAttrChips), (c) => {
          _push(`<span class="ct-chip" data-v-033e2ef5>${ssrInterpolate(c.title)}\uFF1A${ssrInterpolate(c.item)}<em data-v-033e2ef5>\xD7</em></span>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      if (!unref(list).length) {
        _push(`<div class="ct-empty" data-v-033e2ef5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-033e2ef5><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" data-v-033e2ef5></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-033e2ef5></path></svg><p data-v-033e2ef5>\u6CA1\u6709\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u5546\u54C1</p></div>`);
      } else if (unref(viewMode) === "table") {
        _push(`<div class="ct-list" data-v-033e2ef5><!--[-->`);
        ssrRenderList(unref(list), (g) => {
          var _a2;
          _push(`<article class="ct-row" data-v-033e2ef5>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ct-row__media",
            to: `/goods/${g.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<img${ssrRenderAttr("src", ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(g.slider_image))}${ssrRenderAttr("alt", g.name)} loading="lazy" data-v-033e2ef5${_scopeId}>`);
              } else {
                return [
                  createVNode("img", {
                    src: ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(g.slider_image),
                    alt: g.name,
                    loading: "lazy"
                  }, null, 8, ["src", "alt"])
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="ct-row__info" data-v-033e2ef5>`);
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
          _push(`<p class="ct-row__sku" data-v-033e2ef5>\u6599\u53F7\uFF1A${ssrInterpolate(g.sku || "\u2014")}</p>`);
          if ((g.arrs || []).length) {
            _push(`<div class="ct-row__attrs" data-v-033e2ef5><!--[-->`);
            ssrRenderList((g.arrs || []).slice(0, 4), (a, i) => {
              _push(`<span class="ct-attr" data-v-033e2ef5>${ssrInterpolate(a.value || a.name)}</span>`);
            });
            _push(`<!--]--></div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div><div class="ct-row__price" data-v-033e2ef5><div class="ct-price" data-v-033e2ef5><span class="ct-price__cur" data-v-033e2ef5>\xA5</span><b class="num" data-v-033e2ef5>${ssrInterpolate(priceOf(g).toFixed(2))}</b><span class="ct-price__from" data-v-033e2ef5>\u8D77</span>`);
          if ((g.listprice || []).length && unref(priceTip) === g.id) {
            _push(`<div class="ct-tip" data-v-033e2ef5><!--[-->`);
            ssrRenderList(g.listprice || [], (t, i) => {
              _push(`<div class="ct-tip__row" data-v-033e2ef5><span class="num" data-v-033e2ef5>${ssrInterpolate(t.num)}+</span><b class="num" data-v-033e2ef5>\xA5${ssrInterpolate(t.price)}</b></div>`);
            });
            _push(`<!--]--></div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div><p class="ct-row__moq" data-v-033e2ef5>\u8D77\u8BA2\u91CF ${ssrInterpolate(g.moq || 1)}</p></div><div class="ct-row__stock" data-v-033e2ef5><span class="${ssrRenderClass([stockLevel(g), "ct-stock"])}" data-v-033e2ef5><i data-v-033e2ef5></i>${ssrInterpolate(stockText(g))}</span><span class="ct-row__stocknum num" data-v-033e2ef5>${ssrInterpolate((_a2 = g.stock) != null ? _a2 : "--")}</span></div><div class="ct-row__qty" data-v-033e2ef5><div class="ct-stepper" data-v-033e2ef5><button type="button" aria-label="\u51CF\u5C11" data-v-033e2ef5>\u2212</button><input${ssrRenderAttr("value", unref(qty)[g.id])} type="text" data-v-033e2ef5><button type="button" aria-label="\u589E\u52A0" data-v-033e2ef5>+</button></div></div><div class="ct-row__acts" data-v-033e2ef5><button type="button" class="ct-btn ct-btn--primary" data-v-033e2ef5>\u52A0\u5165\u8D2D\u7269\u8F66</button><button type="button" class="ct-btn ct-btn--ghost" data-v-033e2ef5>\u7ACB\u5373\u91C7\u8D2D</button></div></article>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<div class="ct-grid" data-v-033e2ef5><!--[-->`);
        ssrRenderList(unref(list), (g) => {
          _push(`<article class="ct-card" data-v-033e2ef5>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ct-card__media",
            to: `/goods/${g.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (Number(g.low) > 1) {
                  _push2(`<span class="ct-card__low" data-v-033e2ef5${_scopeId}>${ssrInterpolate(g.low)}</span>`);
                } else {
                  _push2(`<!---->`);
                }
                _push2(`<img${ssrRenderAttr("src", ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(g.slider_image))}${ssrRenderAttr("alt", g.name)} loading="lazy" data-v-033e2ef5${_scopeId}>`);
              } else {
                return [
                  Number(g.low) > 1 ? (openBlock(), createBlock("span", {
                    key: 0,
                    class: "ct-card__low"
                  }, toDisplayString(g.low), 1)) : createCommentVNode("", true),
                  createVNode("img", {
                    src: ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(g.slider_image),
                    alt: g.name,
                    loading: "lazy"
                  }, null, 8, ["src", "alt"])
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="ct-card__body" data-v-033e2ef5>`);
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
          _push(`<p class="ct-card__sku" data-v-033e2ef5>${ssrInterpolate(g.sku || "\u2014")}</p>`);
          if ((g.arrs || []).length) {
            _push(`<div class="ct-card__attrs" data-v-033e2ef5><!--[-->`);
            ssrRenderList((g.arrs || []).slice(0, 3), (a, i) => {
              _push(`<span class="ct-attr" data-v-033e2ef5>${ssrInterpolate(a.value || a.name)}</span>`);
            });
            _push(`<!--]--></div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`<div class="ct-card__meta" data-v-033e2ef5><span class="${ssrRenderClass([stockLevel(g), "ct-stock"])}" data-v-033e2ef5><i data-v-033e2ef5></i>${ssrInterpolate(stockText(g))}</span><span class="ct-card__sales num" data-v-033e2ef5>${ssrInterpolate(g.sales || 0)} \u4EF6</span></div></div><div class="ct-card__foot" data-v-033e2ef5><div class="ct-price" data-v-033e2ef5><span class="ct-price__cur" data-v-033e2ef5>\xA5</span><b class="num" data-v-033e2ef5>${ssrInterpolate(priceOf(g).toFixed(2))}</b><span class="ct-price__from" data-v-033e2ef5>\u8D77</span></div><div class="ct-stepper ct-stepper--sm" data-v-033e2ef5><button type="button" aria-label="\u51CF\u5C11" data-v-033e2ef5>\u2212</button><input${ssrRenderAttr("value", unref(qty)[g.id])} type="text" data-v-033e2ef5><button type="button" aria-label="\u589E\u52A0" data-v-033e2ef5>+</button></div></div><div class="ct-card__hover" data-v-033e2ef5><button type="button" class="ct-btn ct-btn--primary" data-v-033e2ef5>\u52A0\u5165\u8D2D\u7269\u8F66</button></div></article>`);
        });
        _push(`<!--]--></div>`);
      }
      _push(ssrRenderComponent(_component_Pagination, {
        page: unref(page),
        "last-page": unref(lastPage),
        onChange: go
      }, null, _parent));
      _push(`</main></div><div class="pc-more-goods" data-v-033e2ef5></div></div><div id="c-tlBox_his2" class="${ssrRenderClass([{ "is-show": unref(box) === "supply" }, "c-tlBox_list c-sp"])}" data-v-033e2ef5><h2 data-v-033e2ef5><i class="icon-arr-dr layui-icon" data-v-033e2ef5>\uE65A</i><span data-v-033e2ef5>\u4F9B\u5E94\u4EA7\u54C1</span></h2><ul id="c-tlBox_hisLst" data-v-033e2ef5><!--[-->`);
      ssrRenderList(unref(supplylist), (r) => {
        _push(`<li data-v-033e2ef5><div class="c-tlBox_pro" data-v-033e2ef5><div class="c-tlBox_proInfo" data-v-033e2ef5><p data-v-033e2ef5>`);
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
      _push(`<!--]--></ul></div><div id="c-tlBox_his3" class="${ssrRenderClass([{ "is-show": unref(box) === "purchase" }, "c-tlBox_list c-sp"])}" data-v-033e2ef5><h2 data-v-033e2ef5><i class="icon-arr-dr layui-icon" data-v-033e2ef5>\uE65A</i><span data-v-033e2ef5>\u6C42\u8D2D\u4EA7\u54C1</span></h2><ul id="c-tlBox_hisLst" data-v-033e2ef5><!--[-->`);
      ssrRenderList(unref(purchaselist), (r) => {
        _push(`<li data-v-033e2ef5><div class="c-tlBox_pro" data-v-033e2ef5><div class="c-tlBox_proInfo" data-v-033e2ef5><p data-v-033e2ef5>`);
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
      _push(`<!--]--></ul></div><div id="c-tlBox_his" class="${ssrRenderClass([{ "is-show": unref(box) === "rec" }, "c-tlBox_list"])}" data-v-033e2ef5><h2 data-v-033e2ef5><i class="icon-arr-dr layui-icon" data-v-033e2ef5>\uE65A</i><span data-v-033e2ef5>\u63A8\u8350\u4EA7\u54C1</span></h2><ul id="c-tlBox_hisLst" data-v-033e2ef5><!--[-->`);
      ssrRenderList(unref(recList), (r) => {
        var _a2;
        _push(`<li data-v-033e2ef5><div class="c-tlBox_pro" data-v-033e2ef5><div class="c-tlBox_proImg" data-v-033e2ef5><img${ssrRenderAttr("src", ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(r.slider_image))}${ssrRenderAttr("alt", r.sku)} data-v-033e2ef5></div><div class="c-tlBox_proInfo" data-v-033e2ef5><p data-v-033e2ef5>`);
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
        _push(`</p><p data-v-033e2ef5><span class="text-muted" data-v-033e2ef5>\u5E93\u5B58\uFF1A</span><span class="text-danger" data-v-033e2ef5>${ssrInterpolate((_a2 = r.stock) != null ? _a2 : "--")}</span></p></div></div></li>`);
      });
      _push(`<!--]--></ul></div><div id="c-tlBox_his1" class="${ssrRenderClass([{ "is-show": unref(box) === "hot" }, "c-tlBox_list"])}" data-v-033e2ef5><h2 data-v-033e2ef5><i class="icon-arr-dr layui-icon" data-v-033e2ef5>\uE65A</i><span data-v-033e2ef5>\u70ED\u9500\u4EA7\u54C1</span></h2><ul id="c-tlBox_hisLst" data-v-033e2ef5><!--[-->`);
      ssrRenderList(unref(hotSale), (r) => {
        var _a2;
        _push(`<li data-v-033e2ef5><div class="c-tlBox_pro" data-v-033e2ef5><div class="c-tlBox_proImg" data-v-033e2ef5><img${ssrRenderAttr("src", ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(r.slider_image))}${ssrRenderAttr("alt", r.sku)} data-v-033e2ef5></div><div class="c-tlBox_proInfo" data-v-033e2ef5><p data-v-033e2ef5>`);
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
        _push(`</p><p data-v-033e2ef5><span class="text-muted" data-v-033e2ef5>\u5E93\u5B58\uFF1A</span><span class="text-danger" data-v-033e2ef5>${ssrInterpolate((_a2 = r.stock) != null ? _a2 : "--")}</span></p></div></div></li>`);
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
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-033e2ef5"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-DmLQGY2z.mjs.map
