import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, ref, watch, withAsyncContext, mergeProps, withCtx, createTextVNode, unref, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderClass, ssrRenderAttr, ssrRenderList } from 'vue/server-renderer';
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

const perPage = 40;
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("journal", "viewer");
    const route = useRoute();
    useRouter();
    const id = computed(() => Number(route.params.id));
    const ord = computed(() => String(route.query.ord || "new"));
    const info = ref(null);
    const cate = ref(null);
    const cname = ref("");
    const page = ref(1);
    const imgFail = ref({});
    const lightbox = ref("");
    const address = computed(() => {
      var _a;
      return ((_a = info.value) == null ? void 0 : _a.address) || [];
    });
    const filteredAddress = computed(() => {
      const k = cname.value.trim().toLowerCase();
      if (!k) return address.value;
      return address.value.filter((it) => String(it.txt || "").toLowerCase().includes(k));
    });
    const lastPage = computed(() => Math.max(1, Math.ceil(filteredAddress.value.length / perPage)));
    const pagedAddress = computed(() => {
      const start = (page.value - 1) * perPage;
      return filteredAddress.value.slice(start, start + perPage);
    });
    const pageList = computed(() => {
      const last = lastPage.value;
      const cur = page.value;
      let start = Math.max(1, cur - 4);
      const end = Math.min(last, start + 8);
      start = Math.max(1, end - 8);
      const arr = [];
      for (let i = start; i <= end; i++) arr.push(i);
      return arr;
    });
    function stateOf(it) {
      const hasShop = !!(it == null ? void 0 : it.class);
      const hasGoods = !!(it == null ? void 0 : it.class1);
      if (!hasShop && !hasGoods) return "both";
      if (!hasShop) return "nourl";
      if (!hasGoods) return "nogoods";
      return "ok";
    }
    watch(cname, () => {
      page.value = 1;
    });
    async function load() {
      try {
        const d = await apiGet("/api/webJournal/info", { id: id.value, ord: ord.value });
        info.value = d.info;
        cate.value = d.cate;
        page.value = 1;
        cname.value = "";
      } catch {
        info.value = null;
      }
    }
    useHead(() => {
      var _a;
      return { title: `${((_a = info.value) == null ? void 0 : _a.name) || "\u671F\u520A"} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` };
    });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch([id, ord], load);
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "jv-page" }, _attrs))} data-v-54cac8d6><div class="jv-bar" data-v-54cac8d6><div class="container jv-bar__in" data-v-54cac8d6>`);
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
      _push(`<span class="jv-bar__sep" data-v-54cac8d6>&gt;</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: "/journal" }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u884C\u4E1A\u671F\u520A`);
          } else {
            return [
              createTextVNode("\u884C\u4E1A\u671F\u520A")
            ];
          }
        }),
        _: 1
      }, _parent));
      if (((_a = unref(cate)) == null ? void 0 : _a.id) > 0) {
        _push(`<!--[--><span class="jv-bar__sep" data-v-54cac8d6>&gt;</span>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/journal?cid=${unref(cate).id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(unref(cate).name)}`);
            } else {
              return [
                createTextVNode(toDisplayString(unref(cate).name), 1)
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<!--]-->`);
      } else {
        _push(`<!---->`);
      }
      if ((_b = unref(info)) == null ? void 0 : _b.name) {
        _push(`<!--[--><span class="jv-bar__sep" data-v-54cac8d6>&gt;</span><span class="jv-bar__cur" data-v-54cac8d6>${ssrInterpolate(unref(info).name)}</span><!--]-->`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div class="container jv-wrap" data-v-54cac8d6>`);
      if (!unref(info) || !unref(address).length) {
        _push(`<div class="jv-empty" data-v-54cac8d6><span class="jv-empty__ico" data-v-54cac8d6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-54cac8d6><path d="M6.5 3.5h8l4 4v13h-12z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-54cac8d6></path><path d="M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-54cac8d6></path></svg></span><p class="jv-empty__t" data-v-54cac8d6>${ssrInterpolate(unref(info) ? "\u8BE5\u671F\u520A\u4E3A\u7A7A\uFF0C\u8BF7\u67E5\u770B\u5176\u5B83\u671F\u520A" : "\u671F\u520A\u4E0D\u5B58\u5728")}</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "jv-empty__btn",
          to: "/journal"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u671F\u520A\u5217\u8868`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u671F\u520A\u5217\u8868")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      } else {
        _push(`<!--[--><header class="jv-hero" data-v-54cac8d6><div class="jv-hero__txt" data-v-54cac8d6><p class="jv-hero__eyebrow" data-v-54cac8d6>DIRECTORY</p><h1 class="jv-hero__ttl" data-v-54cac8d6>${ssrInterpolate(unref(info).name)}</h1>`);
        if (unref(info).desc1) {
          _push(`<p class="jv-hero__sub" data-v-54cac8d6>${ssrInterpolate(unref(info).desc1)}</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="jv-hero__side" data-v-54cac8d6><div class="jv-hero__stat" data-v-54cac8d6><b class="num" data-v-54cac8d6>${ssrInterpolate(unref(address).length)}</b><span data-v-54cac8d6>\u6536\u5F55\u4F01\u4E1A</span></div><button class="jv-sort" type="button" data-v-54cac8d6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-54cac8d6><path d="M7 4.5v15M4 16.5l3 3 3-3M17 19.5v-15M14 7.5l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-54cac8d6></path></svg> \u6309\u65F6\u95F4${ssrInterpolate(unref(ord) === "old" ? "\u6B63\u5E8F" : "\u5012\u5E8F")} <svg class="${ssrRenderClass([{ "is-up": unref(ord) === "old" }, "jv-sort__caret"])}" viewBox="0 0 24 24" aria-hidden="true" data-v-54cac8d6><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-54cac8d6></path></svg></button></div></header><div class="jv-legend" data-v-54cac8d6><span class="jv-legend__item jv-legend__item--ok" data-v-54cac8d6>\u9ED1\u8272\uFF1A\u6B63\u5E38\u5E97\u94FA</span><span class="jv-legend__item jv-legend__item--both" data-v-54cac8d6>\u7EFF\u8272\uFF1A\u65E0\u5E97\u94FA\u4E14\u65E0\u4EA7\u54C1</span><span class="jv-legend__item jv-legend__item--nogoods" data-v-54cac8d6>\u7EA2\u8272\uFF1A\u65E0\u4EA7\u54C1</span><span class="jv-legend__item jv-legend__item--nourl" data-v-54cac8d6>\u84DD\u8272\uFF1A\u65E0\u5E97\u94FA</span></div><div class="jv-grid" data-v-54cac8d6><aside class="jv-side" data-v-54cac8d6><div class="jv-side__hd" data-v-54cac8d6><h2 class="jv-side__ttl" data-v-54cac8d6> \u4F01\u4E1A\u540D\u5F55 <em class="num" data-v-54cac8d6>${ssrInterpolate(unref(address).length)}</em></h2></div><div class="jv-srh" data-v-54cac8d6><span class="jv-srh__ico" data-v-54cac8d6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-54cac8d6><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-54cac8d6></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-54cac8d6></path></svg></span><input${ssrRenderAttr("value", unref(cname))} class="jv-srh__input" type="text" maxlength="50" placeholder="\u8F93\u5165\u516C\u53F8\u540D\u79F0\u67E5\u627E" data-v-54cac8d6><button class="jv-srh__btn" type="button" data-v-54cac8d6>\u67E5\u627E</button></div><p class="jv-side__count" data-v-54cac8d6> \u5339\u914D <b class="num" data-v-54cac8d6>${ssrInterpolate(unref(filteredAddress).length)}</b> \u5BB6 `);
        if (unref(cname)) {
          _push(`<button class="jv-side__clear" type="button" data-v-54cac8d6>\u6E05\u9664</button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</p><ul class="jv-names" data-v-54cac8d6><!--[-->`);
        ssrRenderList(unref(filteredAddress), (img, key) => {
          _push(`<li class="jv-names__item" data-v-54cac8d6><button class="${ssrRenderClass([`is-${stateOf(img)}`, "jv-names__btn"])}" type="button"${ssrRenderAttr("title", img.txt || img.img)} data-v-54cac8d6><span class="jv-names__dot" data-v-54cac8d6></span><span class="jv-names__txt" data-v-54cac8d6>${ssrInterpolate(img.txt || img.img)}</span></button></li>`);
        });
        _push(`<!--]--></ul>`);
        if (!unref(filteredAddress).length) {
          _push(`<p class="jv-side__empty" data-v-54cac8d6>\u672A\u627E\u5230\u76F8\u5173\u516C\u53F8</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</aside><main class="jv-main" data-v-54cac8d6><ul class="jv-list" data-v-54cac8d6><!--[-->`);
        ssrRenderList(unref(pagedAddress), (l, key) => {
          _push(`<li class="jv-card" data-v-54cac8d6><button class="jv-card__pic" type="button" data-v-54cac8d6>`);
          if (l.oimg && !unref(imgFail)[key]) {
            _push(`<img${ssrRenderAttr("src", l.oimg)}${ssrRenderAttr("alt", l.txt)} loading="lazy" data-v-54cac8d6>`);
          } else {
            _push(`<span class="jv-card__ph" data-v-54cac8d6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-54cac8d6><path d="M4 9.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V9.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-54cac8d6></path><path d="M3 9.5 5.2 4.6A1.5 1.5 0 0 1 6.6 3.7h10.8a1.5 1.5 0 0 1 1.4.9L21 9.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-54cac8d6></path></svg></span>`);
          }
          if (l.seller_id) {
            _push(`<span class="jv-card__shop" data-v-54cac8d6>\u8FDB\u5165\u5E97\u94FA</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</button><div class="jv-card__body" data-v-54cac8d6><span class="jv-card__no num" data-v-54cac8d6>${ssrInterpolate((unref(page) - 1) * perPage + key + 1)}</span>`);
          if (l.seller_id) {
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: ["jv-card__name", `is-${stateOf(l)}`],
              target: "_blank",
              to: `/store/${l.seller_id}`,
              title: l.txt
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(l.txt || "\u2014")}`);
                } else {
                  return [
                    createTextVNode(toDisplayString(l.txt || "\u2014"), 1)
                  ];
                }
              }),
              _: 2
            }, _parent));
          } else {
            _push(`<span class="${ssrRenderClass([`is-${stateOf(l)}`, "jv-card__name"])}"${ssrRenderAttr("title", l.txt)} data-v-54cac8d6>${ssrInterpolate(l.txt || "\u2014")}</span>`);
          }
          _push(`</div></li>`);
        });
        _push(`<!--]--></ul>`);
        if (unref(lastPage) > 1) {
          _push(`<nav class="list_pagination" data-v-54cac8d6><ul class="pagination" data-v-54cac8d6><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-54cac8d6><a href="javascript:;" data-v-54cac8d6>\u9996\u9875</a></li><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-54cac8d6><a href="javascript:;" data-v-54cac8d6>\u4E0A\u4E00\u9875</a></li><!--[-->`);
          ssrRenderList(unref(pageList), (p) => {
            _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}" data-v-54cac8d6><a href="javascript:;" data-v-54cac8d6>${ssrInterpolate(p)}</a></li>`);
          });
          _push(`<!--]--><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-54cac8d6><a href="javascript:;" data-v-54cac8d6>\u4E0B\u4E00\u9875</a></li><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-54cac8d6><a href="javascript:;" data-v-54cac8d6>\u5C3E\u9875</a></li></ul></nav>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</main></div><!--]-->`);
      }
      if (unref(lightbox)) {
        _push(`<div class="jv-lb" data-v-54cac8d6><img${ssrRenderAttr("src", unref(lightbox))} alt="\u9884\u89C8" data-v-54cac8d6></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/journal/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-54cac8d6"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-L4U03Fag.mjs.map
