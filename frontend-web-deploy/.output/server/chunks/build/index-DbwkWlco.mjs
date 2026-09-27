import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, ref, reactive, withAsyncContext, watch, mergeProps, withCtx, createTextVNode, unref, toDisplayString, openBlock, createBlock, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrRenderList, ssrInterpolate, ssrRenderClass, ssrRenderStyle, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual } from 'vue/server-renderer';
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
    usePageCss("purchase");
    const route = useRoute();
    useRouter();
    const cid = computed(() => Number(route.query.cid || 0));
    const page = computed(() => Number(route.query.page || 1));
    const list = ref([]);
    const clist = ref([]);
    const lastPage = ref(1);
    const view = ref("card");
    const keyword = ref("");
    const showPublish = ref(false);
    const form = reactive({ title: "", details: "", parent_id: "", mobile: "" });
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
    function fmtDate(ts) {
      const n = Number(ts);
      if (!n) return "";
      const d = new Date(n * 1e3);
      return `${d.getFullYear()}\u5E74${d.getMonth() + 1}\u6708${d.getDate()}\u65E5`;
    }
    function isOpen(p) {
      return !!p.date && Number(p.status) === 1;
    }
    function products(p) {
      const raw = p == null ? void 0 : p.product;
      if (!raw) return [];
      try {
        const a = typeof raw === "string" ? JSON.parse(raw) : raw;
        return Array.isArray(a) ? a.filter(Boolean) : [];
      } catch {
        return [];
      }
    }
    async function load() {
      try {
        const d = await apiGet("/api/webPurchase/index", { cid: cid.value, page: page.value, limit: 20 });
        const p = d.list;
        list.value = (p == null ? void 0 : p.data) || p || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
        clist.value = d.clist || [];
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u6C42\u8D2D\u4FE1\u606F - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.query, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "pr-page" }, _attrs))} data-v-a4175009><div class="pr-bar" data-v-a4175009><div class="container pr-bar__in" data-v-a4175009>`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: "/" }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u9996\u9875`);
          } else {
            return [
              createTextVNode("\u9996\u9875")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<span class="pr-bar__sep" data-v-a4175009>&gt;</span><span class="pr-bar__cur" data-v-a4175009>\u6C42\u8D2D\u4FE1\u606F</span></div></div><div class="container pr-wrap" data-v-a4175009><header class="pr-hero" data-v-a4175009><div class="pr-hero__txt" data-v-a4175009><p class="pr-hero__eyebrow" data-v-a4175009>PURCHASE</p><h1 class="pr-hero__ttl" data-v-a4175009>\u6C42\u8D2D\u4FE1\u606F</h1><p class="pr-hero__sub" data-v-a4175009>\u6D77\u91CF\u771F\u5B9E\u91C7\u8D2D\u9700\u6C42 \xB7 \u4E00\u952E\u62A5\u4EF7 \xB7 \u5FEB\u901F\u5BF9\u63A5\u4E70\u5BB6</p></div><div class="pr-hero__side" data-v-a4175009><form class="pr-srh" data-v-a4175009><span class="pr-srh__ico" data-v-a4175009><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a4175009><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-a4175009></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-a4175009></path></svg></span><input${ssrRenderAttr("value", unref(keyword))} class="pr-srh__input" type="text" placeholder="\u641C\u7D22\u6C42\u8D2D\u6807\u9898 / \u578B\u53F7" data-v-a4175009><button class="pr-srh__btn" type="submit" data-v-a4175009>\u641C\u7D22</button></form><button class="pr-hero__btn" type="button" data-v-a4175009><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a4175009><path d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-a4175009></path></svg> \u514D\u8D39\u53D1\u5E03\u91C7\u8D2D\u9700\u6C42 </button></div></header><section class="pr-tools" data-v-a4175009><div class="pr-cates" data-v-a4175009>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["pr-chip", { "is-on": unref(cid) === 0 }],
        to: "/purchase"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u5168\u90E8`);
          } else {
            return [
              createTextVNode("\u5168\u90E8")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<!--[-->`);
      ssrRenderList(unref(clist), (c) => {
        _push(ssrRenderComponent(_component_NuxtLink, {
          key: c.id,
          class: ["pr-chip", { "is-on": unref(cid) === Number(c.id) }],
          to: `/purchase?cid=${c.id}`,
          title: c.name
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(c.name)}`);
            } else {
              return [
                createTextVNode(toDisplayString(c.name), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
      });
      _push(`<!--]--></div><div class="pr-view" data-v-a4175009><button class="${ssrRenderClass([{ "is-on": unref(view) === "card" }, "pr-view__btn"])}" type="button" data-v-a4175009><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a4175009><rect x="3.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a4175009></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a4175009></rect><rect x="3.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a4175009></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a4175009></rect></svg> \u5361\u7247 </button><button class="${ssrRenderClass([{ "is-on": unref(view) === "list" }, "pr-view__btn"])}" type="button" data-v-a4175009><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a4175009><path d="M4 6.5h16M4 12h16M4 17.5h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a4175009></path></svg> \u5217\u8868 </button></div></section>`);
      if (unref(list).length) {
        _push(`<ul class="${ssrRenderClass([`is-${unref(view)}`, "pr-list"])}" data-v-a4175009><!--[-->`);
        ssrRenderList(unref(list), (p) => {
          var _a;
          _push(`<li class="pr-item" data-v-a4175009><div class="pr-item__hd" data-v-a4175009><span class="pr-buyer" data-v-a4175009><span class="pr-buyer__tag" data-v-a4175009>\u533F\u540D\u91C7\u8D2D</span> ${ssrInterpolate(p.name)}** </span><span class="pr-item__date num" data-v-a4175009>${ssrInterpolate(p.ctime || fmtDate(p.creat_time))}</span></div><h3 class="pr-item__ttl" data-v-a4175009>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/purchase/${p.id}`,
            target: "_blank",
            title: p.title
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
          _push(`</h3><div class="pr-item__meta" data-v-a4175009><span class="pr-meta" data-v-a4175009><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a4175009><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a4175009></path><circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6" data-v-a4175009></circle></svg> ${ssrInterpolate(p.province || "--")} ${ssrInterpolate(p.city || "")}</span><span class="pr-meta" data-v-a4175009><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a4175009><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" data-v-a4175009></path><circle cx="10" cy="20" r="1.4" fill="currentColor" data-v-a4175009></circle><circle cx="17.5" cy="20" r="1.4" fill="currentColor" data-v-a4175009></circle></svg> \u91C7\u8D2D\u603B\u91CF <b class="num" data-v-a4175009>${ssrInterpolate(p.num)}</b></span><span class="pr-meta pr-meta--price" data-v-a4175009>\u76EE\u6807\u5355\u4EF7\uFF1A\u9762\u8BAE</span></div>`);
          if (products(p).length) {
            _push(`<ul class="pr-goods" data-v-a4175009><!--[-->`);
            ssrRenderList(products(p), (g, i) => {
              _push(`<li class="pr-goods__row" data-v-a4175009><span class="pr-goods__name"${ssrRenderAttr("title", g.productname)} data-v-a4175009>${ssrInterpolate(g.productname || "\u2014")}</span><span class="pr-goods__num num" data-v-a4175009>${ssrInterpolate(g.buynum)}${ssrInterpolate(g.unit || "")}</span></li>`);
            });
            _push(`<!--]--></ul>`);
          } else {
            _push(`<!---->`);
          }
          _push(`<div class="pr-item__ft" data-v-a4175009>`);
          if (isOpen(p)) {
            _push(`<span class="pr-count" data-v-a4175009> \u8DDD\u79BB\u62A5\u4EF7\u7ED3\u675F <em class="num" data-v-a4175009>${(_a = p.date) != null ? _a : ""}</em></span>`);
          } else {
            _push(`<span class="pr-count is-off" data-v-a4175009>\u62A5\u4EF7\u5DF2\u7ED3\u675F</span>`);
          }
          if (isOpen(p)) {
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "pr-item__go",
              to: `/purchase/${p.id}`,
              target: "_blank"
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(` \u7ACB\u5373\u62A5\u4EF7 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-a4175009${_scopeId}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-a4175009${_scopeId}></path></svg>`);
                } else {
                  return [
                    createTextVNode(" \u7ACB\u5373\u62A5\u4EF7 "),
                    (openBlock(), createBlock("svg", {
                      viewBox: "0 0 24 24",
                      "aria-hidden": "true"
                    }, [
                      createVNode("path", {
                        d: "M5 12h14M13 6l6 6-6 6",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.9",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      })
                    ]))
                  ];
                }
              }),
              _: 2
            }, _parent));
          } else {
            _push(`<span class="pr-item__go is-off" data-v-a4175009>\u5DF2\u7ED3\u675F</span>`);
          }
          _push(`</div></li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<p class="pr-empty" data-v-a4175009>\u6682\u65E0\u76F8\u5173\u6C42\u8D2D\u4FE1\u606F</p>`);
      }
      if (unref(lastPage) > 1) {
        _push(`<nav class="list_pagination" data-v-a4175009><ul class="pagination" data-v-a4175009><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-a4175009><a href="javascript:;" data-v-a4175009>\u4E0A\u4E00\u9875</a></li><!--[-->`);
        ssrRenderList(unref(pageList), (p) => {
          _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}" data-v-a4175009><a href="javascript:;" data-v-a4175009>${ssrInterpolate(p)}</a></li>`);
        });
        _push(`<!--]--><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-a4175009><a href="javascript:;" data-v-a4175009>\u4E0B\u4E00\u9875</a></li></ul></nav>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><div id="modal" class="modal-overlay pr-modal" style="${ssrRenderStyle({ display: unref(showPublish) ? "block" : "none" })}" data-v-a4175009><div class="modal-content pr-modal__box" data-v-a4175009><span class="modal-close pr-modal__close" data-v-a4175009>\xD7</span><h3 class="pr-modal__ttl" data-v-a4175009>\u53D1\u5E03\u9700\u6C42\u4FE1\u606F</h3><form autocomplete="off" data-v-a4175009><dl class="llj pr-form__row" data-v-a4175009><label class="lbl" data-v-a4175009>\u9700\u6C42\u6807\u9898</label><input${ssrRenderAttr("value", unref(form).title)} class="llinp pr-input" type="text" name="title" required data-v-a4175009></dl><dl class="llj pr-form__row" data-v-a4175009><label class="lbl" data-v-a4175009>\u9700\u6C42\u5185\u5BB9</label><textarea class="loi pr-textarea" name="details" required data-v-a4175009>${ssrInterpolate(unref(form).details)}</textarea></dl><dl class="llj pr-form__row" data-v-a4175009><label class="lbl" data-v-a4175009>\u9700\u6C42\u5206\u7C7B</label><select class="sle2 pr-select" name="parent_id" required data-v-a4175009><option value="" data-v-a4175009${ssrIncludeBooleanAttr(Array.isArray(unref(form).parent_id) ? ssrLooseContain(unref(form).parent_id, "") : ssrLooseEqual(unref(form).parent_id, "")) ? " selected" : ""}>\u8BF7\u9009\u62E9...</option><!--[-->`);
      ssrRenderList(unref(clist), (c) => {
        _push(`<option${ssrRenderAttr("value", c.id)} data-v-a4175009${ssrIncludeBooleanAttr(Array.isArray(unref(form).parent_id) ? ssrLooseContain(unref(form).parent_id, c.id) : ssrLooseEqual(unref(form).parent_id, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
      });
      _push(`<!--]--></select></dl><dl class="llj pr-form__row" data-v-a4175009><label class="lbl" data-v-a4175009>\u624B\u673A\u53F7<span class="pr-form__req" data-v-a4175009>\uFF08\u4FDD\u5BC6\uFF09</span></label><input${ssrRenderAttr("value", unref(form).mobile)} class="llinp pr-input" type="text" name="mobile" maxlength="11" placeholder="\u5BF9\u5916\u4FDD\u5BC6" required data-v-a4175009></dl><dl class="llj pr-form__row" data-v-a4175009><button type="submit" class="sub1 pr-submit" data-v-a4175009>\u63D0\u4EA4\u5BA1\u6838</button></dl></form></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/purchase/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-a4175009"]]);

export { index as default };
//# sourceMappingURL=index-DbwkWlco.mjs.map
