import { e as _export_sfc, h as useRouter, a as useAuth, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, ref, reactive, withAsyncContext, mergeProps, unref, withCtx, createTextVNode, toDisplayString, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderStyle, ssrRenderAttr, ssrRenderComponent, ssrRenderList, ssrInterpolate, ssrRenderClass, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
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
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("supply");
    useRouter();
    const { loggedIn } = useAuth();
    const img = (n) => `/statics/home/default/image/${n}`;
    const bannerFail = ref(false);
    const list = ref([]);
    const plist = ref([]);
    const parentCategories = ref([]);
    const scate = ref([]);
    const pcate = ref([]);
    const city = ref([]);
    const gg1 = ref(null);
    const gg2 = ref(null);
    const noticeOpen = ref(true);
    const noticePanel = ref(false);
    const filterOpen = ref(false);
    const keyword = ref("");
    const filter = reactive({
      category: "",
      min: "",
      max: "",
      region: "",
      levels: [],
      stock: [],
      trade: []
    });
    async function load() {
      var _a;
      try {
        const d = await apiGet("/api/webSupply/index", { limit: 20 });
        list.value = ((_a = d.list) == null ? void 0 : _a.data) || [];
        plist.value = d.plist || [];
        parentCategories.value = d.parentCategories || [];
        scate.value = d.scate || [];
        pcate.value = d.pcate || [];
        city.value = d.city || [];
        gg1.value = d.gg1 || null;
        gg2.value = d.gg2 || null;
      } catch {
        list.value = [];
      }
    }
    const showPublish = ref(false);
    const subCates = ref([]);
    const form = reactive({ title: "", details: "", parent_id: "", category_id: "", mobile: "" });
    useHead({ title: "\u4F9B\u5E94\u5546\u54C1 - \u7535\u5B50\u5143\u5668\u4EF6B2B\u5E73\u53F0" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "sup-page" }, _attrs))} data-v-a9963cbe><div class="real-time-notice sup-notice" style="${ssrRenderStyle(unref(noticeOpen) ? null : { display: "none" })}" data-v-a9963cbe><div class="container sup-notice__in" data-v-a9963cbe><div class="sup-notice__txt" data-v-a9963cbe><svg class="sup-notice__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 3.5a5.6 5.6 0 0 0-5.6 5.6v3.3L5 16.5h14l-1.4-4.1V9.1A5.6 5.6 0 0 0 12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a9963cbe></path><path d="M9.8 19.2a2.4 2.4 0 0 0 4.4 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-a9963cbe></path></svg><span id="noticeText" data-v-a9963cbe>\u5E73\u53F0\u516C\u544A\uFF1A\u53CC\u5341\u4E00\u91C7\u8D2D\u8282\u5373\u5C06\u5F00\u542F\uFF0C\u63D0\u524D\u9501\u5B9A\u4F18\u60E0\u4EF7\u683C\uFF01</span></div><button id="closeNotice" class="sup-notice__close" data-v-a9963cbe>\xD7</button></div></div><div id="compareBar" class="compare-bar sup-compare" data-v-a9963cbe><div class="compare-content sup-compare__in" data-v-a9963cbe><div class="sup-compare__txt" data-v-a9963cbe> \u5DF2\u9009\u62E9 <span id="compareCount" class="num" data-v-a9963cbe>0</span> \u4E2A\u4EA7\u54C1\u8FDB\u884C\u5BF9\u6BD4 <span id="compareTotal" class="sup-compare__total" data-v-a9963cbe></span></div><div class="compare-actions sup-compare__acts" data-v-a9963cbe><button class="clear-compare-btn sup-btn sup-btn--ghost" id="clearCompareBtn" data-v-a9963cbe>\u6E05\u7A7A</button><button class="compare-btn sup-btn sup-btn--primary" id="compareBtn" data-v-a9963cbe>\u5F00\u59CB\u5BF9\u6BD4 (<span id="compareBtnCount" data-v-a9963cbe>0</span>)</button></div></div></div><div class="container" data-v-a9963cbe><div class="mian_top_t sup-hero" data-v-a9963cbe><div class="mat_to_t sup-hero__in" data-v-a9963cbe><div class="mk_p_l sup-hero__banner" data-v-a9963cbe><div id="net_box" class="ren_sli_der sup-banner" data-v-a9963cbe><div class="img on sup-banner__slide" data-v-a9963cbe><a href="javascript:;" target="_blank" class="sup-banner__link" data-v-a9963cbe><img${ssrRenderAttr("src", img("supply.jpg"))} alt="\u4F9B\u5E94\u6C42\u8D2D" data-v-a9963cbe>`);
      if (unref(bannerFail)) {
        _push(`<span class="sup-banner__ph" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M2.5 7.5h10v8h-10z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-a9963cbe></path><path d="M12.5 10.5h4l3 3v2h-7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-a9963cbe></path><circle cx="6.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5" data-v-a9963cbe></circle><circle cx="16.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5" data-v-a9963cbe></circle></svg> \u4F9B\u5E94 \xB7 \u6C42\u8D2D \xB7 \u4E00\u7AD9\u5BF9\u63A5 </span>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</a></div><ul id="net_txt" class="ren_wnum sup-banner__dots" data-v-a9963cbe><span class="" data-v-a9963cbe>\xA0</span><span class="on" data-v-a9963cbe>\xA0</span></ul></div></div><div class="mk_p_r sup-hero__side" data-v-a9963cbe><div class="mk_p_rp1 sup-cta sup-cta--buy" data-v-a9963cbe><span data-v-a9963cbe>\u6211\u662F\u91C7\u8D2D\u5546</span>`);
      if (unref(loggedIn)) {
        _push(ssrRenderComponent(_component_NuxtLink, { to: "/user/purchase" }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u514D\u8D39\u53D1\u5E03\u91C7\u8D2D\u9700\u6C42`);
            } else {
              return [
                createTextVNode("\u514D\u8D39\u53D1\u5E03\u91C7\u8D2D\u9700\u6C42")
              ];
            }
          }),
          _: 1
        }, _parent));
      } else {
        _push(`<a id="open-modal" href="javascript:;" data-v-a9963cbe>\u514D\u8D39\u53D1\u5E03\u91C7\u8D2D\u9700\u6C42</a>`);
      }
      _push(`</div><div class="mk_p_rp2 sup-cta sup-cta--sell" data-v-a9963cbe><span data-v-a9963cbe>\u6211\u662F\u4F9B\u5E94\u5546</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        target: "_blank",
        to: unref(loggedIn) ? "/user/supply" : "/login"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u52A0\u5165\u4F9B\u5E94\u5546`);
          } else {
            return [
              createTextVNode("\u52A0\u5165\u4F9B\u5E94\u5546")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="mk_p_rp3 sup-cta sup-cta--flow" data-v-a9963cbe><span data-v-a9963cbe>\u91C7\u8D2D\u6D41\u7A0B</span><em data-v-a9963cbe><i class="ouy_pdo1" data-v-a9963cbe>1</i><i data-v-a9963cbe>30\u79D2\u53D1\u5E03\u91C7\u8D2D\u4FE1\u606F</i></em><em data-v-a9963cbe><i class="ouy_pdo1" data-v-a9963cbe>2</i><i data-v-a9963cbe>1\u5C0F\u65F6\u5339\u914D\u4F9B\u5E94\u5546\u62A5\u4EF7</i></em><em data-v-a9963cbe><i class="ouy_pdo1" data-v-a9963cbe>3</i><i data-v-a9963cbe>\u9009\u62E9\u62A5\u4EF7\u4F9B\u5E94\u5546\uFF0C\u6D3D\u8C08\u91C7\u8D2D</i></em></div></div></div></div><div class="supply-today sup-today" data-v-a9963cbe><div class="content container sup-today__in" data-v-a9963cbe><div class="mian_top_c sup-cols" data-v-a9963cbe><div class="mian_top_c_left sup-cols__col" data-v-a9963cbe><div class="mian_top_c_lef_top sup-cols__hd" data-v-a9963cbe><span data-v-a9963cbe>\u6700\u65B0\u91C7\u8D2D</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "more sup-more",
        to: "/purchase"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u66F4\u591A`);
          } else {
            return [
              createTextVNode("\u66F4\u591A")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div id="liScroll1" class="mian_top_c_lef_cet s11 sup-cols__body" data-v-a9963cbe><dl id="item1" class="sup-list" data-v-a9963cbe><!--[-->`);
      ssrRenderList(unref(plist), (p) => {
        _push(`<dd class="sup-list__row" data-v-a9963cbe><table width="100%" border="0" cellspacing="0" cellpadding="0" data-v-a9963cbe><tbody data-v-a9963cbe><tr data-v-a9963cbe><td width="193" height="30" align="left" valign="middle" data-v-a9963cbe><span class="ouy_po1 sup-list__ttl" data-v-a9963cbe>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/purchase/${p.id}`,
          title: p.title,
          target: "_blank"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(p.title)}`);
            } else {
              return [
                createTextVNode(toDisplayString(p.title), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</span></td><td width="110" height="30" align="left" valign="middle" data-v-a9963cbe><span class="ouy_po2 sup-list__tag" data-v-a9963cbe>`);
        if (p.date) {
          _push(`<!--[--><i data-v-a9963cbe>${ssrInterpolate(p.date)}\u540E</i>\u8FC7\u671F<!--]-->`);
        } else {
          _push(`<!--[-->\u5DF2\u8FC7\u671F<!--]-->`);
        }
        _push(`</span></td><td width="130" height="30" align="left" valign="middle" data-v-a9963cbe><em class="ouy_po3 sup-list__date" data-v-a9963cbe>${ssrInterpolate(p.ctime)} \u53D1\u5E03</em></td><td width="92" height="30" align="left" valign="middle" data-v-a9963cbe>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/purchase/${p.id}`,
          class: "ouy_po4 sup-list__go"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u7ACB\u5373\u62A5\u4EF7`);
            } else {
              return [
                createTextVNode("\u7ACB\u5373\u62A5\u4EF7")
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</td></tr></tbody></table></dd>`);
      });
      _push(`<!--]--></dl><dl id="item1_cp" data-v-a9963cbe></dl></div></div><div class="mian_top_c_right sup-cols__col" data-v-a9963cbe><div class="mian_top_c_lef_top mian_top_c_lef_topu sup-cols__hd" data-v-a9963cbe><span data-v-a9963cbe>\u6700\u65B0\u4F9B\u5E94</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "more sup-more",
        to: "/supply"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u66F4\u591A`);
          } else {
            return [
              createTextVNode("\u66F4\u591A")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div id="liScroll" class="mian_top_c_lef_cet s12 sup-cols__body" data-v-a9963cbe><dl id="item" class="sup-list" data-v-a9963cbe><!--[-->`);
      ssrRenderList(unref(list), (p) => {
        _push(`<dd class="sup-list__row" data-v-a9963cbe><table width="100%" border="0" cellspacing="0" cellpadding="0" data-v-a9963cbe><tbody data-v-a9963cbe><tr data-v-a9963cbe><td width="215" height="30" align="left" valign="middle" data-v-a9963cbe><span class="ouy_po1 sup-list__ttl"${ssrRenderAttr("title", p.title)} data-v-a9963cbe>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/supply/${p.id}`,
          target: "_blank"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(p.title)}`);
            } else {
              return [
                createTextVNode(toDisplayString(p.title), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</span></td><td width="150" height="30" align="left" valign="middle" data-v-a9963cbe><em class="ouy_po3 sup-list__price" data-v-a9963cbe>${ssrInterpolate(Number(p.price) > 0 ? `${p.price}/${p.unit}` : "\u9762\u8BAE")}</em></td><td width="160" height="30" align="left" valign="middle" data-v-a9963cbe><span class="ouy_po2 sup-list__tag" data-v-a9963cbe><i data-v-a9963cbe>${ssrInterpolate((p.ctime || "").slice(0, 10))}</i> \u65E5\u62A5\u4EF7</span></td></tr></tbody></table></dd>`);
      });
      _push(`<!--]--></dl><dl id="item_cp" data-v-a9963cbe></dl></div></div></div></div>`);
      if (unref(gg1) && Number(unref(gg1).status) === 1) {
        _push(`<a class="sup-ad"${ssrRenderAttr("href", unref(gg1).target_url || "javascript:;")} target="_blank"${ssrRenderAttr("title", unref(gg1).name)} data-v-a9963cbe><img${ssrRenderAttr("src", unref(gg1).pic_url)}${ssrRenderAttr("alt", unref(gg1).name)} data-v-a9963cbe></a>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><div class="search-container sup-search" data-v-a9963cbe><div class="search-box1 sup-search__box" data-v-a9963cbe><input id="searchInput"${ssrRenderAttr("value", unref(keyword))} class="search-input sup-input sup-input--xl" type="text" placeholder="\u641C\u7D22\u4EA7\u54C1\u3001\u4F9B\u5E94\u5546\u3001\u54C1\u724C..." data-v-a9963cbe><button id="searchBtn" class="search-btn sup-btn sup-btn--primary" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-a9963cbe></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-a9963cbe></path></svg> \u641C\u7D22 </button></div><div class="quick-search-tags sup-quick" style="${ssrRenderStyle({ "display": "none" })}" data-v-a9963cbe><!--[-->`);
      ssrRenderList(["\u7535\u5BB9", "\u7535\u963B", "\u96C6\u6210\u7535\u8DEF", "\u4F20\u611F\u5668", "\u8FDE\u63A5\u5668", "\u7EE7\u7535\u5668", "\u53D8\u538B\u5668", "PCB\u677F"], (t) => {
        _push(`<div class="search-tag sup-quick__tag"${ssrRenderAttr("data-keyword", t)} data-v-a9963cbe>${ssrInterpolate(t)}</div>`);
      });
      _push(`<!--]--></div><div class="advanced-filter-section sup-filter" data-v-a9963cbe><div id="toggleFilter" class="filter-toggle sup-filter__toggle" data-v-a9963cbe><svg class="sup-filter__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M4 6.5h16M7 12h10M10 17.5h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-a9963cbe></path></svg><span data-v-a9963cbe>\u9AD8\u7EA7\u7B5B\u9009</span><svg class="${ssrRenderClass([{ "is-open": unref(filterOpen) }, "sup-filter__arrow"])}" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-a9963cbe></path></svg></div><div id="filterContent" class="filter-content sup-filter__body" style="${ssrRenderStyle(unref(filterOpen) ? null : { display: "none" })}" data-v-a9963cbe><div class="filter-grid sup-filter__grid" data-v-a9963cbe><div class="filter-group sup-field" data-v-a9963cbe><label data-v-a9963cbe>\u4EA7\u54C1\u5206\u7C7B</label><select id="filterCategory" class="sup-select" data-v-a9963cbe><option value="" data-v-a9963cbe${ssrIncludeBooleanAttr(Array.isArray(unref(filter).category) ? ssrLooseContain(unref(filter).category, "") : ssrLooseEqual(unref(filter).category, "")) ? " selected" : ""}>\u5168\u90E8\u5206\u7C7B</option><!--[-->`);
      ssrRenderList(unref(parentCategories), (c) => {
        _push(`<option${ssrRenderAttr("value", c.id)} data-v-a9963cbe${ssrIncludeBooleanAttr(Array.isArray(unref(filter).category) ? ssrLooseContain(unref(filter).category, c.id) : ssrLooseEqual(unref(filter).category, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
      });
      _push(`<!--]--></select></div><div class="filter-group sup-field" data-v-a9963cbe><label data-v-a9963cbe>\u4EF7\u683C\u8303\u56F4</label><div class="price-range sup-range" data-v-a9963cbe><input id="minPrice"${ssrRenderAttr("value", unref(filter).min)} class="sup-input" type="number" placeholder="\u6700\u4F4E\u4EF7" data-v-a9963cbe><span data-v-a9963cbe>\u81F3</span><input id="maxPrice"${ssrRenderAttr("value", unref(filter).max)} class="sup-input" type="number" placeholder="\u6700\u9AD8\u4EF7" data-v-a9963cbe></div></div><div class="filter-group sup-field" data-v-a9963cbe><label data-v-a9963cbe>\u4F9B\u5E94\u5546\u7B49\u7EA7</label><div class="checkbox-group sup-checks" data-v-a9963cbe><label class="checkbox-item sup-check" data-v-a9963cbe><input${ssrIncludeBooleanAttr(Array.isArray(unref(filter).levels) ? ssrLooseContain(unref(filter).levels, "vip") : unref(filter).levels) ? " checked" : ""} type="checkbox" name="supplierLevel" value="vip" data-v-a9963cbe> \u91D1\u724C</label><label class="checkbox-item sup-check" data-v-a9963cbe><input${ssrIncludeBooleanAttr(Array.isArray(unref(filter).levels) ? ssrLooseContain(unref(filter).levels, "verified") : unref(filter).levels) ? " checked" : ""} type="checkbox" name="supplierLevel" value="verified" data-v-a9963cbe> \u8BA4\u8BC1</label><label class="checkbox-item sup-check" data-v-a9963cbe><input${ssrIncludeBooleanAttr(Array.isArray(unref(filter).levels) ? ssrLooseContain(unref(filter).levels, "new") : unref(filter).levels) ? " checked" : ""} type="checkbox" name="supplierLevel" value="new" data-v-a9963cbe> \u65B0\u5165\u9A7B</label></div></div><div class="filter-group sup-field" data-v-a9963cbe><label data-v-a9963cbe>\u53D1\u8D27\u5730\u533A</label><select id="filterRegion" class="sup-select" data-v-a9963cbe><option value="" data-v-a9963cbe${ssrIncludeBooleanAttr(Array.isArray(unref(filter).region) ? ssrLooseContain(unref(filter).region, "") : ssrLooseEqual(unref(filter).region, "")) ? " selected" : ""}>\u5168\u90E8\u5730\u533A</option><!--[-->`);
      ssrRenderList(unref(city), (c) => {
        _push(`<option${ssrRenderAttr("value", c.name)} data-v-a9963cbe${ssrIncludeBooleanAttr(Array.isArray(unref(filter).region) ? ssrLooseContain(unref(filter).region, c.name) : ssrLooseEqual(unref(filter).region, c.name)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
      });
      _push(`<!--]--></select></div><div class="filter-group sup-field" data-v-a9963cbe><label data-v-a9963cbe>\u5E93\u5B58\u72B6\u6001</label><div class="checkbox-group sup-checks" data-v-a9963cbe><label class="checkbox-item sup-check" data-v-a9963cbe><input${ssrIncludeBooleanAttr(Array.isArray(unref(filter).stock) ? ssrLooseContain(unref(filter).stock, "in_stock") : unref(filter).stock) ? " checked" : ""} type="checkbox" name="stockStatus" value="in_stock" data-v-a9963cbe> \u6709\u73B0\u8D27</label><label class="checkbox-item sup-check" data-v-a9963cbe><input${ssrIncludeBooleanAttr(Array.isArray(unref(filter).stock) ? ssrLooseContain(unref(filter).stock, "shortage") : unref(filter).stock) ? " checked" : ""} type="checkbox" name="stockStatus" value="shortage" data-v-a9963cbe> \u8D27\u6E90\u7D27\u5F20</label></div></div><div class="filter-group sup-field" data-v-a9963cbe><label data-v-a9963cbe>\u4EA4\u6613\u65B9\u5F0F</label><div class="checkbox-group sup-checks" data-v-a9963cbe><label class="checkbox-item sup-check" data-v-a9963cbe><input${ssrIncludeBooleanAttr(Array.isArray(unref(filter).trade) ? ssrLooseContain(unref(filter).trade, "sample") : unref(filter).trade) ? " checked" : ""} type="checkbox" name="tradeType" value="sample" data-v-a9963cbe> \u6837\u54C1\u652F\u6301</label><label class="checkbox-item sup-check" data-v-a9963cbe><input${ssrIncludeBooleanAttr(Array.isArray(unref(filter).trade) ? ssrLooseContain(unref(filter).trade, "inspection") : unref(filter).trade) ? " checked" : ""} type="checkbox" name="tradeType" value="inspection" data-v-a9963cbe> \u652F\u6301\u9A8C\u8D27</label></div></div></div><div class="filter-actions sup-filter__acts" data-v-a9963cbe><button class="reset-btn sup-btn sup-btn--ghost" data-v-a9963cbe>\u91CD\u7F6E\u7B5B\u9009</button><button class="apply-btn sup-btn sup-btn--primary" data-v-a9963cbe>\u5E94\u7528\u7B5B\u9009</button></div></div></div><div id="resultsInfo" class="search-results-info sup-results" style="${ssrRenderStyle({ "display": "none" })}" data-v-a9963cbe><div class="results-count" data-v-a9963cbe>\u627E\u5230 <span id="resultsCount" data-v-a9963cbe>0</span> \u4E2A\u76F8\u5173\u4EA7\u54C1</div></div></div><div class="clear" data-v-a9963cbe></div><div class="procurement-tool sup-block" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M4 19V5.5M4 19h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-a9963cbe></path><path d="M7.5 15.5l3.4-4 3 2.6 4.6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-a9963cbe></path></svg> \u91C7\u8D2D\u9700\u6C42\u5206\u6790\u5DE5\u5177 </h4><p class="sup-block__desc" data-v-a9963cbe>\u5FEB\u901F\u5206\u6790\u60A8\u7684\u91C7\u8D2D\u9700\u6C42\uFF0C\u83B7\u53D6\u6700\u4F18\u91C7\u8D2D\u65B9\u6848\u5EFA\u8BAE</p><div class="tool-inputs sup-tools" data-v-a9963cbe><div class="sup-field" data-v-a9963cbe><label data-v-a9963cbe>\u91C7\u8D2D\u9884\u7B97\uFF08\u5143\uFF09</label><input id="budgetInput" class="search-input sup-input" type="number" placeholder="\u8F93\u5165\u9884\u7B97\u91D1\u989D" data-v-a9963cbe></div><div class="sup-field" data-v-a9963cbe><label data-v-a9963cbe>\u91C7\u8D2D\u6570\u91CF</label><input id="quantityInput" class="search-input sup-input" type="number" placeholder="\u8F93\u5165\u91C7\u8D2D\u6570\u91CF" data-v-a9963cbe></div><div class="sup-field" data-v-a9963cbe><label data-v-a9963cbe>\u4EA7\u54C1\u7C7B\u522B</label><select id="productTypeInput" class="search-input sup-select" data-v-a9963cbe><option value="" data-v-a9963cbe>\u9009\u62E9\u4EA7\u54C1\u7C7B\u522B</option><!--[-->`);
      ssrRenderList(unref(parentCategories), (c) => {
        _push(`<option${ssrRenderAttr("value", c.id)} data-v-a9963cbe>${ssrInterpolate(c.name)}</option>`);
      });
      _push(`<!--]--></select></div></div><div class="sup-center" data-v-a9963cbe><button id="analyzeBtn" class="search-btn sup-btn sup-btn--primary sup-btn--lg" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-a9963cbe></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-a9963cbe></path></svg> \u5F00\u59CB\u5206\u6790 </button></div><div id="analysisResult" class="tool-result sup-toolresult" data-v-a9963cbe><h5 data-v-a9963cbe>\u5206\u6790\u7ED3\u679C</h5><div id="analysisContent" data-v-a9963cbe></div></div></div><div class="bulk-negotiation sup-block" style="${ssrRenderStyle({ "display": "none" })}" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M4.5 6.5h15v9h-9l-4 3.2v-3.2h-2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-a9963cbe></path><path d="M8.5 10.5h7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a9963cbe></path></svg> \u6279\u91CF\u8BAE\u4EF7 </h4><div class="negotiation-form sup-negotiate" data-v-a9963cbe><input id="targetPrice" class="search-input sup-input" type="number" placeholder="\u76EE\u6807\u4EF7\u683C\uFF08\u5143\uFF09" data-v-a9963cbe><input id="bulkQuantity" class="search-input sup-input" type="number" placeholder="\u91C7\u8D2D\u6570\u91CF" data-v-a9963cbe><select id="negotiationType" class="search-input sup-select" data-v-a9963cbe><option value="email" data-v-a9963cbe>\u90AE\u4EF6\u8BAE\u4EF7</option><option value="phone" data-v-a9963cbe>\u7535\u8BDD\u6C9F\u901A</option><option value="online" data-v-a9963cbe>\u5728\u7EBF\u6D3D\u8C08</option></select><button id="startNegotiation" class="search-btn sup-btn sup-btn--primary" data-v-a9963cbe>\u53D1\u8D77\u8BAE\u4EF7</button></div></div><div class="clear" data-v-a9963cbe></div><div id="matchAnalysis" class="match-analysis sup-block" style="${ssrRenderStyle({ "display": "none" })}" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M4 19V5.5M4 19h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-a9963cbe></path><path d="M7.5 15.5l3.4-4 3 2.6 4.6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-a9963cbe></path></svg> \u9700\u6C42\u5339\u914D\u5206\u6790 </h4><div class="match-score sup-match" data-v-a9963cbe><div class="score-circle sup-match__circle" data-score="85" data-v-a9963cbe><span class="score-value" data-v-a9963cbe>85%</span></div><div class="match-details sup-match__detail" data-v-a9963cbe><p class="sup-match__ttl" data-v-a9963cbe>\u4E0E\u60A8\u7684\u91C7\u8D2D\u9700\u6C42\u5339\u914D\u5EA6\u8F83\u9AD8</p><ul class="sup-match__list" data-v-a9963cbe><li data-v-a9963cbe>\u2713 \u4EF7\u683C\u7B26\u5408\u9884\u7B97</li><li data-v-a9963cbe>\u2713 \u4F9B\u5E94\u5546\u4FE1\u8A89\u826F\u597D</li><li data-v-a9963cbe>\u2713 \u4EA4\u8D27\u671F\u6EE1\u8DB3\u8981\u6C42</li><li data-v-a9963cbe>\u2713 \u8D28\u91CF\u8BA4\u8BC1\u9F50\u5168</li></ul></div></div></div><div class="data-dashboard sup-dash" data-v-a9963cbe><div class="dashboard-card sup-dash__card" data-metric="totalTransactions" data-v-a9963cbe><div class="dashboard-label" data-v-a9963cbe>\u4ECA\u65E5\u6210\u4EA4\u989D</div><div class="dashboard-value" data-v-a9963cbe>\xA5 2,450,000</div><div class="dashboard-change positive" data-v-a9963cbe>+12.5%</div></div><div class="dashboard-card sup-dash__card" data-metric="activeSuppliers" data-v-a9963cbe><div class="dashboard-label" data-v-a9963cbe>\u6D3B\u8DC3\u4F9B\u5E94\u5546</div><div class="dashboard-value" data-v-a9963cbe>1,248</div><div class="dashboard-change positive" data-v-a9963cbe>+3.2%</div></div><div class="dashboard-card sup-dash__card" data-metric="pendingQuotes" data-v-a9963cbe><div class="dashboard-label" data-v-a9963cbe>\u5F85\u5904\u7406\u62A5\u4EF7</div><div class="dashboard-value" data-v-a9963cbe>342</div><div class="dashboard-change negative" data-v-a9963cbe>-5.1%</div></div><div class="dashboard-card sup-dash__card" data-metric="avgResponseTime" data-v-a9963cbe><div class="dashboard-label" data-v-a9963cbe>\u5E73\u5747\u54CD\u5E94\u65F6\u95F4</div><div class="dashboard-value" data-v-a9963cbe>28<span class="sup-dash__unit" data-v-a9963cbe>\u5206\u949F</span></div><div class="dashboard-change positive" data-v-a9963cbe>-15%</div></div></div><div class="chart-container sup-charts" data-v-a9963cbe><div class="chart-box sup-charts__box" data-v-a9963cbe><h2 data-v-a9963cbe>2024\u5E74\u6708\u5EA6\u6210\u4EA4\u6570\u636E</h2><canvas id="monthlyChart" data-v-a9963cbe></canvas></div><div class="chart-box sup-charts__box" data-v-a9963cbe><h2 data-v-a9963cbe>\u8FD130\u5929\u65E5\u5EA6\u6210\u4EA4\u8D8B\u52BF</h2><canvas id="dailyChart" data-v-a9963cbe></canvas></div><div class="chart-box2 sup-charts__box sup-charts__box--sm" data-v-a9963cbe><h2 data-v-a9963cbe>\u4EA7\u54C1\u7C7B\u522B\u6210\u4EA4\u5360\u6BD4</h2><canvas id="categoryChart" data-v-a9963cbe></canvas></div></div><div class="clear" data-v-a9963cbe></div><div class="ranking-container sup-rank" data-v-a9963cbe><div class="supplier-ranking sup-rank__supplier" data-v-a9963cbe><h3 class="sup-block__hd sup-block__hd--sm" data-v-a9963cbe><svg class="sup-block__ico sup-block__ico--gold" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M8 4h8v4.5a4 4 0 0 1-8 0z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-a9963cbe></path><path d="M8 5.5H5.5V7A2.5 2.5 0 0 0 8 9.5M16 5.5h2.5V7A2.5 2.5 0 0 1 16 9.5M10 12.5v3M14 12.5v3M8 18.5h8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a9963cbe></path></svg> \u672C\u6708\u4F9B\u5E94\u5546\u6392\u884C\u699C <button id="refreshRanking" class="sup-refresh" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M20 11.5a8 8 0 1 0-2.6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a9963cbe></path><path d="M20 6v5.5h-5.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" data-v-a9963cbe></path></svg> \u5237\u65B0 </button></h3><div class="progress-container sup-rank__meta" data-v-a9963cbe><div class="sup-rank__metain" data-v-a9963cbe><span data-v-a9963cbe>\u66F4\u65B0\u4E8E\uFF1A<span id="rankingUpdateTime" data-v-a9963cbe>\u521A\u521A</span></span><span data-v-a9963cbe>\u6570\u636E\u7EDF\u8BA1\u5468\u671F\uFF1A\u672C\u6708</span></div></div><table class="ranking-table sup-table" data-v-a9963cbe><thead data-v-a9963cbe><tr data-v-a9963cbe><th width="60" data-v-a9963cbe>\u6392\u540D</th><th data-v-a9963cbe>\u4F9B\u5E94\u5546</th><th width="120" data-v-a9963cbe>\u6210\u4EA4\u989D</th><th width="100" data-v-a9963cbe>\u54CD\u5E94\u901F\u5EA6</th><th width="80" data-v-a9963cbe>\u4FE1\u8A89</th></tr></thead><tbody id="rankingBody" data-v-a9963cbe></tbody></table></div><div class="category-hot-rank sup-rank__hot" data-v-a9963cbe><h3 class="sup-block__hd sup-block__hd--sm" data-v-a9963cbe><svg class="sup-block__ico sup-block__ico--hot" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a9963cbe></path></svg> \u70ED\u95E8\u4F9B\u5E94\u54C1\u7C7B <button id="refreshCategoryRank" class="sup-refresh" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M20 11.5a8 8 0 1 0-2.6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a9963cbe></path><path d="M20 6v5.5h-5.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" data-v-a9963cbe></path></svg> \u5237\u65B0 </button></h3><div class="category-filter sup-rank__filter" data-v-a9963cbe><div class="sup-seg" data-v-a9963cbe><button class="filter-btn sup-seg__btn active" data-period="month" data-v-a9963cbe>\u672C\u6708</button><button class="filter-btn sup-seg__btn" data-period="quarter" data-v-a9963cbe>\u672C\u5B63</button><button class="filter-btn sup-seg__btn" data-period="year" data-v-a9963cbe>\u672C\u5E74</button></div></div><div id="categoryRankBody" class="hot-category-list sup-hotlist" data-v-a9963cbe></div></div></div><div class="risk-assessment sup-block" style="${ssrRenderStyle({ "display": "none" })}" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-a9963cbe></path><path d="M12 9v4M12 16h.01" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a9963cbe></path></svg> \u4F9B\u5E94\u5546\u98CE\u9669\u8BC4\u4F30 </h4><div class="risk-indicators sup-risk" data-v-a9963cbe><div class="risk-item sup-risk__item" data-risk="delivery" data-v-a9963cbe><span data-v-a9963cbe>\u4EA4\u8D27\u51C6\u65F6\u7387</span><div class="risk-progress" data-value="92" data-v-a9963cbe></div></div><div class="risk-item sup-risk__item" data-risk="quality" data-v-a9963cbe><span data-v-a9963cbe>\u8D28\u91CF\u5408\u683C\u7387</span><div class="risk-progress" data-value="98" data-v-a9963cbe></div></div><div class="risk-item sup-risk__item" data-risk="price" data-v-a9963cbe><span data-v-a9963cbe>\u4EF7\u683C\u7A33\u5B9A\u6027</span><div class="risk-progress" data-value="85" data-v-a9963cbe></div></div><div class="risk-item sup-risk__item" data-risk="response" data-v-a9963cbe><span data-v-a9963cbe>\u670D\u52A1\u54CD\u5E94\u5EA6</span><div class="risk-progress" data-value="88" data-v-a9963cbe></div></div></div></div><div class="clear" data-v-a9963cbe></div><div class="price-trend sup-block" style="${ssrRenderStyle({ "display": "none" })}" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M4 19V5.5M4 19h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-a9963cbe></path><path d="M7.5 15.5l3.4-4 3 2.6 4.6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-a9963cbe></path></svg> \u4EF7\u683C\u8D8B\u52BF\u5206\u6790 </h4><div class="trend-selector sup-field" data-v-a9963cbe><select id="trendPeriod" class="search-input sup-select" data-v-a9963cbe><option value="7d" data-v-a9963cbe>\u8FD17\u5929</option><option value="30d" data-v-a9963cbe>\u8FD130\u5929</option><option value="90d" data-v-a9963cbe>\u8FD190\u5929</option><option value="180d" data-v-a9963cbe>\u8FD1180\u5929</option></select></div><canvas id="priceTrendChart" class="sup-trendcanvas" data-v-a9963cbe></canvas><div id="trendInsights" class="trend-insights sup-insights" data-v-a9963cbe><p data-v-a9963cbe>\u5206\u6790\u4E2D...</p></div></div><div class="sample-management sup-block" style="${ssrRenderStyle({ "display": "none" })}" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M8 3.5h8v4l3.5 8.2A3 3 0 0 1 16.8 20H7.2a3 3 0 0 1-2.7-4.3L8 7.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-a9963cbe></path><path d="M7 12h10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a9963cbe></path></svg> \u6837\u54C1\u4E2D\u5FC3 </h4><div class="sample-actions sup-samples" data-v-a9963cbe><button class="sample-btn sup-btn" data-action="apply" id="applySampleBtn" data-v-a9963cbe>\u7533\u8BF7\u6837\u54C1</button><button class="sample-btn sup-btn" data-action="track" id="trackSampleBtn" data-v-a9963cbe>\u8DDF\u8E2A\u6837\u54C1</button><button class="sample-btn sup-btn" data-action="history" id="sampleHistoryBtn" data-v-a9963cbe>\u5386\u53F2\u8BB0\u5F55</button><button class="sample-btn sup-btn" data-action="guide" id="sampleGuideBtn" data-v-a9963cbe>\u7533\u8BF7\u6307\u5357</button></div></div><div class="market-intelligence sup-block" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 3.5a5.6 5.6 0 0 0-5.6 5.6v3.3L5 16.5h14l-1.4-4.1V9.1A5.6 5.6 0 0 0 12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a9963cbe></path><path d="M9.8 19.2a2.4 2.4 0 0 0 4.4 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-a9963cbe></path></svg> \u5E02\u573A\u60C5\u62A5 </h4><div class="intelligence-items sup-intel" data-v-a9963cbe><div class="intel-item sup-intel__item" data-v-a9963cbe><div class="intel-icon sup-intel__ico" data-v-a9963cbe>\u{1F4C8}</div><div class="intel-content sup-intel__body" data-v-a9963cbe><strong data-v-a9963cbe>\u7535\u5BB9\u5668\u4EF7\u683C\u9884\u6D4B\u4E0A\u6DA8</strong><p data-v-a9963cbe>\u636E\u884C\u4E1A\u5206\u6790\uFF0CMLCC\u7535\u5BB9\u5668\u4EF7\u683C\u4E0B\u5468\u9884\u8BA1\u4E0A\u6DA83-5%\uFF0C\u5EFA\u8BAE\u63D0\u524D\u5907\u8D27</p><div class="sup-intel__src" data-v-a9963cbe>\u6765\u6E90\uFF1A\u884C\u4E1A\u62A5\u544A | \u66F4\u65B0\u65F6\u95F4\uFF1A2024-11-28</div></div></div><div class="intel-item sup-intel__item" data-v-a9963cbe><div class="intel-icon sup-intel__ico" data-v-a9963cbe>\u26A0\uFE0F</div><div class="intel-content sup-intel__body" data-v-a9963cbe><strong data-v-a9963cbe>STM32\u82AF\u7247\u4F9B\u8D27\u7D27\u5F20</strong><p data-v-a9963cbe>\u7531\u4E8E\u4EA7\u80FD\u8C03\u6574\uFF0CSTM32F\u7CFB\u5217\u82AF\u7247\u4F9B\u8D27\u5468\u671F\u5EF6\u957F\u81F312\u5468\uFF0C\u5EFA\u8BAE\u5BFB\u627E\u66FF\u4EE3\u65B9\u6848</p><div class="sup-intel__src" data-v-a9963cbe>\u6765\u6E90\uFF1A\u4F9B\u5E94\u5546\u901A\u77E5 | \u66F4\u65B0\u65F6\u95F4\uFF1A2024-11-27</div></div></div><div class="intel-item sup-intel__item" data-v-a9963cbe><div class="intel-icon sup-intel__ico" data-v-a9963cbe>\u{1F3AF}</div><div class="intel-content sup-intel__body" data-v-a9963cbe><strong data-v-a9963cbe>\u4F20\u611F\u5668\u6280\u672F\u65B0\u7A81\u7834</strong><p data-v-a9963cbe>\u65B0\u578BMEMS\u4F20\u611F\u5668\u7CBE\u5EA6\u63D0\u534730%\uFF0C\u6210\u672C\u4E0B\u964D15%\uFF0C\u5373\u5C06\u5927\u89C4\u6A21\u5E94\u7528</p><div class="sup-intel__src" data-v-a9963cbe>\u6765\u6E90\uFF1A\u6280\u672F\u52A8\u6001 | \u66F4\u65B0\u65F6\u95F4\uFF1A2024-11-26</div></div></div></div></div><div class="procurement-community sup-block" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M20 15.5a2 2 0 0 1-2 2H8l-4 3V5.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-a9963cbe></path><path d="M8.5 9h7M8.5 12.5h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a9963cbe></path></svg> \u91C7\u8D2D\u4EA4\u6D41\u5708 </h4><div class="community-posts sup-posts" data-v-a9963cbe><div class="post sup-post" data-v-a9963cbe><div class="post-header sup-post__hd" data-v-a9963cbe><span class="user sup-post__user" data-v-a9963cbe>\u5F20\u5148\u751F\uFF08\u7535\u5B50\u5236\u9020\uFF09</span><span class="time sup-post__time" data-v-a9963cbe>2\u5C0F\u65F6\u524D</span></div><div class="post-content sup-post__body" data-v-a9963cbe><p data-v-a9963cbe>\u6025\u9700100K\u7684STM32F103C8T6\uFF0C\u4EA4\u671F\u8981\u6C422\u5468\u5185\uFF0C\u6709\u7A33\u5B9A\u8D44\u6E90\u7684\u4F9B\u5E94\u5546\u8BF7\u8054\u7CFB\uFF01</p><div class="tabbox sup-post__tags" data-v-a9963cbe><span data-v-a9963cbe>\u96C6\u6210\u7535\u8DEF</span><span data-v-a9963cbe>\u7D27\u6025\u91C7\u8D2D</span></div></div></div><div class="post sup-post" data-v-a9963cbe><div class="post-header sup-post__hd" data-v-a9963cbe><span class="user sup-post__user" data-v-a9963cbe>\u674E\u5973\u58EB\uFF08\u8BBE\u5907\u5382\u5546\uFF09</span><span class="time sup-post__time" data-v-a9963cbe>5\u5C0F\u65F6\u524D</span></div><div class="post-content sup-post__body" data-v-a9963cbe><p data-v-a9963cbe>\u5BFB\u627E\u9AD8\u8D28\u91CF\u7684USB Type-C\u8FDE\u63A5\u5668\u4F9B\u5E94\u5546\uFF0C\u8981\u6C42\u901A\u8FC7USB-IF\u8BA4\u8BC1\uFF0C\u6708\u9700\u6C4250K</p><div class="tabbox sup-post__tags" data-v-a9963cbe><span data-v-a9963cbe>\u8FDE\u63A5\u5668</span><span data-v-a9963cbe>\u8BA4\u8BC1\u8981\u6C42</span></div></div></div></div><div class="sup-center" data-v-a9963cbe><button id="postNewQuestion" class="search-btn sup-btn sup-btn--primary" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-a9963cbe></path></svg> \u53D1\u5E03\u65B0\u95EE\u9898 </button></div></div><div class="clear" data-v-a9963cbe></div><div class="collaboration-board sup-block" style="${ssrRenderStyle({ "display": "none" })}" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><rect x="3.5" y="4.5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a9963cbe></rect><path d="M9.5 4.5v15M3.5 10h17" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a9963cbe></path></svg> \u534F\u4F5C\u770B\u677F </h4><div class="board-columns sup-board" data-v-a9963cbe><div class="column sup-board__col" data-v-a9963cbe><h5 data-v-a9963cbe>\u5F85\u62A5\u4EF7 (2)</h5><div class="card sup-board__card" draggable="true" data-id="rfq-001" data-v-a9963cbe><div class="sup-board__ttl" data-v-a9963cbe>RFQ-001</div><div class="sup-board__sub" data-v-a9963cbe>\u7535\u5BB9\u5668 100\u03BCF</div></div><div class="card sup-board__card" draggable="true" data-id="rfq-002" data-v-a9963cbe><div class="sup-board__ttl" data-v-a9963cbe>RFQ-002</div><div class="sup-board__sub" data-v-a9963cbe>\u7535\u963B\u5668 10K\u03A9</div></div></div><div class="column sup-board__col" data-v-a9963cbe><h5 data-v-a9963cbe>\u62A5\u4EF7\u4E2D (1)</h5><div class="card sup-board__card" draggable="true" data-id="rfq-003" data-v-a9963cbe><div class="sup-board__ttl" data-v-a9963cbe>RFQ-003</div><div class="sup-board__sub" data-v-a9963cbe>\u4F20\u611F\u5668\u6A21\u5757</div></div></div><div class="column sup-board__col" data-v-a9963cbe><h5 data-v-a9963cbe>\u5DF2\u6210\u4EA4 (1)</h5><div class="card sup-board__card" draggable="true" data-id="rfq-004" data-v-a9963cbe><div class="sup-board__ttl" data-v-a9963cbe>RFQ-004</div><div class="sup-board__sub" data-v-a9963cbe>PCB\u677F 1000\u7247</div></div></div></div></div><div class="supply-demand-container sup-cates" data-v-a9963cbe><div class="supply-section sup-cates__sec" data-v-a9963cbe><div class="section-header sup-cates__hd" data-v-a9963cbe><h2 data-v-a9963cbe><span class="icon-supply sup-cates__ico" data-v-a9963cbe></span>\u4F9B\u5E94\u5206\u7C7B</h2><p data-v-a9963cbe>\u5B9E\u65F6\u4EF7\u683C \xB7 \u8D8B\u52BF\u6D1E\u5BDF \xB7 \u4F18\u8D28\u8D27\u6E90</p></div><div class="category-grid sup-cates__grid" data-v-a9963cbe><div class="main-category-card sup-cates__card" data-v-a9963cbe><div class="category-header sup-cates__cardhd" data-v-a9963cbe><span class="hot sup-cates__hot" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a9963cbe></path></svg></span><div class="category-info sup-cates__info" data-v-a9963cbe>`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: "/supply" }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<h3 data-v-a9963cbe${_scopeId}>\u70ED\u95E8\u5206\u7C7B</h3>`);
          } else {
            return [
              createVNode("h3", null, "\u70ED\u95E8\u5206\u7C7B")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<span class="badge sup-badge" data-v-a9963cbe>\u5B9E\u65F6</span></div></div><div class="subcategories sup-cates__subs" data-v-a9963cbe><!--[-->`);
      ssrRenderList(unref(scate), (s) => {
        _push(ssrRenderComponent(_component_NuxtLink, {
          key: s.id,
          to: `/supply?cid=${s.id}`,
          title: s.name,
          class: "subcategory-item sup-cates__sub"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<span data-v-a9963cbe${_scopeId}>${ssrInterpolate(s.name)}</span><span class="arrow-right sup-cates__arrow" data-v-a9963cbe${_scopeId}></span>`);
            } else {
              return [
                createVNode("span", null, toDisplayString(s.name), 1),
                createVNode("span", { class: "arrow-right sup-cates__arrow" })
              ];
            }
          }),
          _: 2
        }, _parent));
      });
      _push(`<!--]--></div></div></div></div><div class="demand-section sup-cates__sec" data-v-a9963cbe><div class="section-header sup-cates__hd" data-v-a9963cbe><h2 data-v-a9963cbe><span class="icon-demand sup-cates__ico" data-v-a9963cbe></span>\u6C42\u8D2D\u5206\u7C7B</h2><p data-v-a9963cbe>\u5FEB\u901F\u5339\u914D \xB7 \u7CBE\u51C6\u5BF9\u63A5 \xB7 \u6D77\u91CF\u4E70\u5BB6</p></div><div class="category-grid sup-cates__grid" data-v-a9963cbe><div class="main-category-card sup-cates__card" data-v-a9963cbe><div class="category-header sup-cates__cardhd" data-v-a9963cbe><span class="hot sup-cates__hot" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a9963cbe></path></svg></span><div class="category-info sup-cates__info" data-v-a9963cbe>`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: "/purchase" }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<h3 data-v-a9963cbe${_scopeId}>\u70ED\u95E8\u5206\u7C7B</h3>`);
          } else {
            return [
              createVNode("h3", null, "\u70ED\u95E8\u5206\u7C7B")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<span class="badge sup-badge" data-v-a9963cbe>\u5B9E\u65F6</span></div></div><div class="subcategories sup-cates__subs" data-v-a9963cbe><!--[-->`);
      ssrRenderList(unref(pcate), (s) => {
        _push(ssrRenderComponent(_component_NuxtLink, {
          key: s.id,
          to: `/purchase?cid=${s.id}`,
          title: s.name,
          class: "subcategory-item sup-cates__sub"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<span data-v-a9963cbe${_scopeId}>${ssrInterpolate(s.name)}</span><span class="arrow-right sup-cates__arrow" data-v-a9963cbe${_scopeId}></span>`);
            } else {
              return [
                createVNode("span", null, toDisplayString(s.name), 1),
                createVNode("span", { class: "arrow-right sup-cates__arrow" })
              ];
            }
          }),
          _: 2
        }, _parent));
      });
      _push(`<!--]--></div></div></div></div><div class="ad-banner sup-ad2" style="${ssrRenderStyle({ "display": "none" })}" data-v-a9963cbe>`);
      if (unref(gg2)) {
        _push(`<a${ssrRenderAttr("href", unref(gg2).target_url || "javascript:;")} target="_blank"${ssrRenderAttr("title", unref(gg2).name)} data-v-a9963cbe><img${ssrRenderAttr("src", unref(gg2).pic_url)}${ssrRenderAttr("alt", unref(gg2).name)} data-v-a9963cbe></a>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div class="personalized-recommendations sup-block" data-v-a9963cbe><h4 class="sup-block__hd" data-v-a9963cbe><svg class="sup-block__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 4.5l2.4 5 5.6.7-4.1 3.9 1 5.4-4.9-2.7-4.9 2.7 1-5.4L4 10.2l5.6-.7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a9963cbe></path></svg> \u4E3A\u60A8\u63A8\u8350 </h4><div class="recommendation-tabs sup-seg sup-seg--wrap" data-v-a9963cbe><button class="tab-btn sup-seg__btn active" data-type="browsing" data-v-a9963cbe>\u6D4F\u89C8\u5386\u53F2</button><button class="tab-btn sup-seg__btn" data-type="purchase" data-v-a9963cbe>\u91C7\u8D2D\u504F\u597D</button><button class="tab-btn sup-seg__btn" data-type="similar" data-v-a9963cbe>\u76F8\u4F3C\u7528\u6237</button><button class="tab-btn sup-seg__btn" data-type="hot" data-v-a9963cbe>\u70ED\u95E8\u8D8B\u52BF</button></div><div id="personalizedRecommendations" data-v-a9963cbe></div></div></div><div class="clear" data-v-a9963cbe></div><div id="batchCalculator" class="batch-calculator sup-calc" data-v-a9963cbe><div id="toggleCalculatorBtn" class="calculator-toggle sup-calc__toggle" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M4 6.5h16M7 12h10M10 17.5h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-a9963cbe></path></svg> \u8BA1\u7B97\u5668 </div><h4 class="sup-calc__hd" data-v-a9963cbe>\u6279\u91CF\u91C7\u8D2D\u8BA1\u7B97\u5668</h4><div class="sup-field sup-calc__field" data-v-a9963cbe><label data-v-a9963cbe>\u5355\u4EF7\uFF08\u5143\uFF09</label><input id="unitPrice" class="search-input sup-input" type="number" placeholder="\u8F93\u5165\u5355\u4EF7" value="0.85" data-v-a9963cbe></div><div class="sup-field sup-calc__field" data-v-a9963cbe><label data-v-a9963cbe>\u91C7\u8D2D\u6570\u91CF</label><input id="purchaseQuantity" class="search-input sup-input" type="number" placeholder="\u8F93\u5165\u6570\u91CF" value="1000" data-v-a9963cbe></div><div class="sup-field sup-calc__field" data-v-a9963cbe><label data-v-a9963cbe>\u6298\u6263 (%)</label><input id="discountRate" class="search-input sup-input" type="number" placeholder="\u8F93\u5165\u6298\u6263" value="0" min="0" max="100" data-v-a9963cbe></div><div class="sup-field sup-calc__field" data-v-a9963cbe><label data-v-a9963cbe>\u8FD0\u8D39\uFF08\u5143\uFF09</label><input id="shippingCost" class="search-input sup-input" type="number" placeholder="\u8F93\u5165\u8FD0\u8D39" value="0" data-v-a9963cbe></div><button id="calculateBtn" class="search-btn sup-btn sup-btn--primary sup-btn--block" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><rect x="5" y="3.5" width="14" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a9963cbe></rect><path d="M8.5 7.5h7M8.5 12h1.5M12 12h1.5M15.5 12H17M8.5 15.5h1.5M12 15.5h1.5M15.5 15.5H17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a9963cbe></path></svg> \u8BA1\u7B97\u603B\u4EF7 </button></div><div class="notification-floating sup-note" data-v-a9963cbe><div class="notification-btn sup-note__btn" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 3.5a5.6 5.6 0 0 0-5.6 5.6v3.3L5 16.5h14l-1.4-4.1V9.1A5.6 5.6 0 0 0 12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a9963cbe></path><path d="M9.8 19.2a2.4 2.4 0 0 0 4.4 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-a9963cbe></path></svg><div class="notification-badge sup-note__badge" data-v-a9963cbe>3</div></div></div><div id="notificationPanel" class="notification-panel sup-notepanel" style="${ssrRenderStyle({ display: unref(noticePanel) ? "block" : "none" })}" data-v-a9963cbe><div class="notification-header sup-notepanel__hd" data-v-a9963cbe><div class="sup-notepanel__ttl" data-v-a9963cbe><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a9963cbe><path d="M12 3.5a5.6 5.6 0 0 0-5.6 5.6v3.3L5 16.5h14l-1.4-4.1V9.1A5.6 5.6 0 0 0 12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a9963cbe></path><path d="M9.8 19.2a2.4 2.4 0 0 0 4.4 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-a9963cbe></path></svg><span data-v-a9963cbe>\u6D88\u606F\u901A\u77E5</span></div><button class="notification-btn1 sup-notepanel__close" data-v-a9963cbe>\xD7</button></div><div class="notification-list sup-notepanel__list" data-v-a9963cbe></div></div><div id="modal" class="modal-overlay sup-modal" style="${ssrRenderStyle({ display: unref(showPublish) ? "block" : "none" })}" data-v-a9963cbe><div class="modal-content sup-modal__box" data-v-a9963cbe><span class="modal-close sup-modal__close" data-v-a9963cbe>\xD7</span>`);
      if (!unref(loggedIn)) {
        _push(`<dl class="llj sup-tip" data-v-a9963cbe><span class="note" data-v-a9963cbe> \u60A8\u8FD8\u672A\u767B\u5F55\uFF0C\u4E3A\u4E86\u65B9\u4FBF\u60A8\u67E5\u770B\u7BA1\u7406\u91C7\u8D2D\u4FE1\u606F\uFF0C\u8BF7\u70B9\u51FB `);
        _push(ssrRenderComponent(_component_NuxtLink, { to: "/login" }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u767B\u5F55`);
            } else {
              return [
                createTextVNode("\u767B\u5F55")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(` / `);
        _push(ssrRenderComponent(_component_NuxtLink, { to: "/register" }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u6CE8\u518C`);
            } else {
              return [
                createTextVNode("\u6CE8\u518C")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</span></dl>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<h3 class="sup-modal__ttl" data-v-a9963cbe>\u53D1\u5E03\u9700\u6C42\u4FE1\u606F</h3><form id="demandForm" class="sup-form" autocomplete="off" data-v-a9963cbe><dl class="llj sup-form__row" data-v-a9963cbe><label class="lbl" data-v-a9963cbe>\u9700\u6C42\u6807\u9898</label><input${ssrRenderAttr("value", unref(form).title)} class="llinp sup-input" type="text" name="title" required data-v-a9963cbe></dl><dl class="llj sup-form__row" data-v-a9963cbe><label class="lbl" data-v-a9963cbe>\u9700\u6C42\u5185\u5BB9</label><textarea class="loi sup-textarea" name="details" required data-v-a9963cbe>${ssrInterpolate(unref(form).details)}</textarea></dl><dl class="llj sup-form__row" data-v-a9963cbe><label class="lbl" data-v-a9963cbe>\u9700\u6C42\u5206\u7C7B</label><select class="sle2 sup-select" name="parent_id" required data-v-a9963cbe><option value="" data-v-a9963cbe${ssrIncludeBooleanAttr(Array.isArray(unref(form).parent_id) ? ssrLooseContain(unref(form).parent_id, "") : ssrLooseEqual(unref(form).parent_id, "")) ? " selected" : ""}>\u8BF7\u9009\u62E9\u4E00\u7EA7\u5206\u7C7B...</option><!--[-->`);
      ssrRenderList(unref(parentCategories), (c) => {
        _push(`<option${ssrRenderAttr("value", c.id)} data-v-a9963cbe${ssrIncludeBooleanAttr(Array.isArray(unref(form).parent_id) ? ssrLooseContain(unref(form).parent_id, c.id) : ssrLooseEqual(unref(form).parent_id, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
      });
      _push(`<!--]--></select></dl><dl class="llj sup-form__row" data-v-a9963cbe><label class="lbl" data-v-a9963cbe>\u4E8C\u7EA7\u5206\u7C7B</label><select class="sle2 sup-select" name="category_id"${ssrIncludeBooleanAttr(!unref(subCates).length) ? " disabled" : ""} data-v-a9963cbe><option value="" data-v-a9963cbe${ssrIncludeBooleanAttr(Array.isArray(unref(form).category_id) ? ssrLooseContain(unref(form).category_id, "") : ssrLooseEqual(unref(form).category_id, "")) ? " selected" : ""}>\u8BF7\u5148\u9009\u62E9\u4E00\u7EA7\u5206\u7C7B</option><!--[-->`);
      ssrRenderList(unref(subCates), (c) => {
        _push(`<option${ssrRenderAttr("value", c.id)} data-v-a9963cbe${ssrIncludeBooleanAttr(Array.isArray(unref(form).category_id) ? ssrLooseContain(unref(form).category_id, c.id) : ssrLooseEqual(unref(form).category_id, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
      });
      _push(`<!--]--></select></dl><dl class="llj sup-form__row" data-v-a9963cbe><label class="lbl" data-v-a9963cbe>\u624B\u673A\u53F7<span class="sup-form__req" data-v-a9963cbe>\uFF08\u4FDD\u5BC6\uFF09</span></label><input${ssrRenderAttr("value", unref(form).mobile)} class="llinp sup-input" type="text" name="mobile" maxlength="11" placeholder="\u5BF9\u5916\u4FDD\u5BC6" required data-v-a9963cbe></dl><dl class="llj sup-form__row" data-v-a9963cbe><button type="submit" class="sub1 sup-btn sup-btn--primary sup-btn--block" data-v-a9963cbe>\u63D0\u4EA4\u5BA1\u6838</button></dl></form></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/supply/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-a9963cbe"]]);

export { index as default };
//# sourceMappingURL=index-DyGIDkjx.mjs.map
