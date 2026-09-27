import { e as _export_sfc, u as useRoute, h as useRouter, _ as __nuxt_component_0, f as firstImage, c as apiGet, d as useHead } from './server.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, resolveComponent, mergeProps, unref, withCtx, openBlock, createBlock, toDisplayString, createVNode, createTextVNode, Fragment, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrInterpolate, ssrRenderStyle, ssrRenderList, ssrRenderClass } from 'vue/server-renderer';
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

const noPic = "/statics/home/default/image/no-pic.jpg";
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("brand");
    const route = useRoute();
    useRouter();
    const id = computed(() => Number(route.params.id));
    const page = computed(() => Number(route.query.page || 1));
    const info = ref(null);
    const list = ref([]);
    const total = ref(0);
    const lastPage = ref(1);
    const keyword = ref("");
    const filteredList = computed(() => {
      const k = keyword.value.trim().toLowerCase();
      if (!k) return list.value;
      return list.value.filter((g) => String(g.name || "").toLowerCase().includes(k) || String(g.sku || "").toLowerCase().includes(k));
    });
    const pageList = computed(() => {
      const last = lastPage.value || 1;
      const cur = page.value;
      let start = Math.max(1, cur - 3);
      const end = Math.min(last, start + 6);
      start = Math.max(1, end - 6);
      const arr = [];
      for (let i = start; i <= end; i++) arr.push(i);
      return arr;
    });
    async function load() {
      var _a;
      try {
        const d = await apiGet("/api/webBrand/info", { id: id.value, limit: 40, order: "id desc", page: page.value });
        info.value = d.info;
        const p = d.list;
        list.value = (p == null ? void 0 : p.data) || [];
        total.value = (p == null ? void 0 : p.total) || 0;
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
        useHead({ title: `${((_a = info.value) == null ? void 0 : _a.name) || "\u54C1\u724C"} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` });
      } catch {
        list.value = [];
      }
    }
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch([id, page], load);
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      const _component_NuxtLink = __nuxt_component_0;
      const _component_font = resolveComponent("font");
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "container" }, _attrs))} data-v-1fa4d551><div class="l-brand m-wrap clearfix" data-v-1fa4d551><div class="l-brand_side" data-v-1fa4d551><div class="brand_logo" data-v-1fa4d551>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "brand_logoImg",
        to: `/brand/${unref(id)}`
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          var _a2, _b, _c, _d, _e, _f, _g, _h;
          if (_push2) {
            if ((_a2 = unref(info)) == null ? void 0 : _a2.icon) {
              _push2(`<img${ssrRenderAttr("alt", (_b = unref(info)) == null ? void 0 : _b.name)}${ssrRenderAttr("src", (_c = unref(info)) == null ? void 0 : _c.icon)} data-v-1fa4d551${_scopeId}>`);
            } else {
              _push2(`<span class="brand-logo-ph" data-v-1fa4d551${_scopeId}>${ssrInterpolate((((_d = unref(info)) == null ? void 0 : _d.name) || "?").charAt(0))}</span>`);
            }
          } else {
            return [
              ((_e = unref(info)) == null ? void 0 : _e.icon) ? (openBlock(), createBlock("img", {
                key: 0,
                alt: (_f = unref(info)) == null ? void 0 : _f.name,
                src: (_g = unref(info)) == null ? void 0 : _g.icon
              }, null, 8, ["alt", "src"])) : (openBlock(), createBlock("span", {
                key: 1,
                class: "brand-logo-ph"
              }, toDisplayString((((_h = unref(info)) == null ? void 0 : _h.name) || "?").charAt(0)), 1))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: `/brand/${unref(id)}`
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          var _a2, _b, _c, _d;
          if (_push2) {
            _push2(`<p class="brand_logoTit" data-v-1fa4d551${_scopeId}>${ssrInterpolate(((_a2 = unref(info)) == null ? void 0 : _a2.name) || "\u54C1\u724C")}`);
            if ((_b = unref(info)) == null ? void 0 : _b.enname) {
              _push2(`<!--[-->(${ssrInterpolate(unref(info).enname)})<!--]-->`);
            } else {
              _push2(`<!---->`);
            }
            _push2(`</p>`);
          } else {
            return [
              createVNode("p", { class: "brand_logoTit" }, [
                createTextVNode(toDisplayString(((_c = unref(info)) == null ? void 0 : _c.name) || "\u54C1\u724C"), 1),
                ((_d = unref(info)) == null ? void 0 : _d.enname) ? (openBlock(), createBlock(Fragment, { key: 0 }, [
                  createTextVNode("(" + toDisplayString(unref(info).enname) + ")", 1)
                ], 64)) : createCommentVNode("", true)
              ])
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "brand_link is-active",
        "data-page": "home",
        to: `/brand/${unref(id)}`
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u5173\u4E8E\u54C1\u724C<i class="iconfont icon-arr-r" data-v-1fa4d551${_scopeId}></i>`);
          } else {
            return [
              createTextVNode("\u5173\u4E8E\u54C1\u724C"),
              createVNode("i", { class: "iconfont icon-arr-r" })
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="l-brand_main" data-v-1fa4d551><div class="brand_intro" data-v-1fa4d551><h2 data-v-1fa4d551>\u54C1\u724C\u4ECB\u7ECD</h2><div class="brand_introWrd" data-v-1fa4d551><div class="info" data-v-1fa4d551><p data-v-1fa4d551>${ssrInterpolate((_a = unref(info)) == null ? void 0 : _a.desc)}</p>`);
      if (!unref(info)) {
        _push(`<p style="${ssrRenderStyle({ "color": "#999" })}" data-v-1fa4d551>\u54C1\u724C\u4E0D\u5B58\u5728\u6216\u5DF2\u5220\u9664</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div class="brand_introMr" style="${ssrRenderStyle({ "display": "none" })}" data-v-1fa4d551><a class="look-more" href="javascript:" data-v-1fa4d551><span data-v-1fa4d551>\u5C55\u5F00\u66F4\u591A</span><i class="iconfont icon-arr-d" data-v-1fa4d551></i></a></div></div><div class="brand_pros" data-v-1fa4d551><form id="filter_form" data-v-1fa4d551><div id="filter_params" style="${ssrRenderStyle({ "height": "0" })}" data-v-1fa4d551></div><div class="listHd_wrp" id="listHd_wrp" data-v-1fa4d551><div class="listHd" style="${ssrRenderStyle({ "width": "948px" })}" data-v-1fa4d551><div class="listHd_rgt fr" data-v-1fa4d551><div class="listSrh" data-v-1fa4d551><input id="filter-keyword-input"${ssrRenderAttr("value", unref(keyword))} placeholder="\u4ECE\u7ED3\u679C\u4E2D\u641C\u7D22" type="text" data-v-1fa4d551><button class="iconfont icon-sou" type="submit" data-v-1fa4d551></button></div><span class="fl" style="${ssrRenderStyle({ "vertical-align": "middle" })}" data-v-1fa4d551>\u5171 <em class="fs-14" list-total-num="" data-v-1fa4d551>${ssrInterpolate(unref(keyword) ? unref(filteredList).length : unref(total))}</em> \u6761</span></div></div><div class="listHd_fixH" style="${ssrRenderStyle({ "width": "968px" })}" data-v-1fa4d551><div class="listScroll-fix" id="list_sclTable_fix" data-v-1fa4d551><table class="listTable" id="list_table_fix" data-v-1fa4d551></table></div></div></div></form><div class="listCon" data-v-1fa4d551><div class="listScroll" id="list_sclTable" data-v-1fa4d551><table class="listTable" id="list_table" style="${ssrRenderStyle({ "width": "100%" })}" data-v-1fa4d551><thead id="list_thead" data-v-1fa4d551><tr data-v-1fa4d551><th class="js-nr-td" data-v-1fa4d551><div class="listPro_th" data-v-1fa4d551>\u56FE\u7247</div></th><th class="js-nr-td" data-v-1fa4d551><div class="listPro_th" data-v-1fa4d551>\u5546\u54C1</div></th><th class="js-nr-td" data-v-1fa4d551><div class="listPro_th" data-v-1fa4d551>\u63CF\u8FF0</div></th><th class="js-nr-td" data-v-1fa4d551><div class="listPro_th" data-v-1fa4d551>\u5355\u4EF7(\u542B\u7A0E)</div></th><th class="js-nr-td" data-v-1fa4d551><div class="js-nr-td" data-v-1fa4d551>\u5E93\u5B58</div></th></tr></thead><tbody id="list_tbody_list" data-v-1fa4d551><!--[-->`);
      ssrRenderList(unref(filteredList), (g) => {
        _push(`<tr data-v-1fa4d551><td class="js-nr-td" data-v-1fa4d551><div class="listPro_td is-img" data-v-1fa4d551><div class="listPro_tdCon" data-v-1fa4d551>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/goods/${g.id}`,
          target: "_blank"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<img width="100" height="100"${ssrRenderAttr("src", unref(firstImage)(g.slider_image) || noPic)}${ssrRenderAttr("alt", g.name)} data-v-1fa4d551${_scopeId}>`);
            } else {
              return [
                createVNode("img", {
                  width: "100",
                  height: "100",
                  src: unref(firstImage)(g.slider_image) || noPic,
                  alt: g.name
                }, null, 8, ["src", "alt"])
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</div></div></td><td class="js-nr-td" data-v-1fa4d551><div class="listPro_td listPro_td_flex" data-v-1fa4d551><div class="listPro_tdCon" data-v-1fa4d551>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "listPro_code preText",
          to: `/goods/${g.id}`,
          target: "_blank"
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
        _push(`</div></div></td><td class="js-nr-td" data-v-1fa4d551><div class="listPro_td" data-v-1fa4d551><div class="listPro_tdCon" data-v-1fa4d551><div class="listPro_desc" data-v-1fa4d551>${ssrInterpolate(g.sub_name || g.sku)}</div></div></div></td><td class="text-center js-nr-td" data-v-1fa4d551><div class="listPro_td" data-v-1fa4d551><div class="listPro_tdCon" data-v-1fa4d551><div class="listPris" data-v-1fa4d551><div data-v-1fa4d551>`);
        if (g.listprice && g.listprice.length) {
          _push(`<!--[-->`);
          ssrRenderList(g.listprice, (im, i) => {
            _push(`<table data-index="0" list_prilist="" data-v-1fa4d551><tbody data-v-1fa4d551><tr data-step="250" style="${ssrRenderStyle({ "display": "table-row" })}" data-v-1fa4d551><td class="text-right" data-v-1fa4d551>${ssrInterpolate(im.num)}+\uFF1A</td><td class="text-left" data-v-1fa4d551>\xA5${ssrInterpolate(im.price)}</td></tr></tbody></table>`);
          });
          _push(`<!--]-->`);
        } else {
          _push(ssrRenderComponent(_component_font, { style: { "color": "#ff0000" } }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\uFFE5${ssrInterpolate(g.price)}`);
              } else {
                return [
                  createTextVNode("\uFFE5" + toDisplayString(g.price), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        }
        _push(`</div></div></div></div></td><td class="text-center js-nr-td" data-v-1fa4d551><div class="listPro_td" style="${ssrRenderStyle({ "width": "160px" })}" data-v-1fa4d551><div class="listPro_tdCon" data-v-1fa4d551> \u5E93\u5B58\uFF1A ${ssrInterpolate(g.stock)} <br data-v-1fa4d551> MPQ\uFF1A${ssrInterpolate(g.moq)}</div></div></td></tr>`);
      });
      _push(`<!--]--></tbody></table></div></div>`);
      if (!unref(list).length) {
        _push(`<div class="no-jres" data-v-1fa4d551><div class="no-box" data-v-1fa4d551><span data-v-1fa4d551>\u8BE5\u54C1\u724C\u6682\u65E0\u5546\u54C1</span></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="pc-more-goods" data-v-1fa4d551>`);
      if (unref(lastPage) > 1) {
        _push(`<div class="list_pagination" id="list_pageWrp" data-v-1fa4d551><div class="pagination" id="list_pagination" data-v-1fa4d551><ul class="pagination" data-v-1fa4d551><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-1fa4d551><a href="javascript:;" data-v-1fa4d551>\u4E0A\u4E00\u9875</a></li><!--[-->`);
        ssrRenderList(unref(pageList), (p) => {
          _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}" data-v-1fa4d551><a href="javascript:;" data-v-1fa4d551>${ssrInterpolate(p)}</a></li>`);
        });
        _push(`<!--]--><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-1fa4d551><a href="javascript:;" data-v-1fa4d551>\u4E0B\u4E00\u9875</a></li></ul></div><div id="numData" data-v-1fa4d551></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/brand/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-1fa4d551"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-B4I7Sj8Y.mjs.map
