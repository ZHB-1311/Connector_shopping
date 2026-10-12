import { e as _export_sfc, d as useHead, u as useRoute, h as useRouter, a as useAuth, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, withCtx, createTextVNode, unref, toDisplayString, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderClass, ssrIncludeBooleanAttr, ssrRenderAttr, ssrRenderList, ssrRenderTeleport } from 'vue/server-renderer';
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
    usePageCss("integral");
    useHead({ title: "\u79EF\u5206\u5546\u57CE - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const route = useRoute();
    useRouter();
    const { user, loggedIn } = useAuth();
    const cid = computed(() => Number(route.query.cid || 0));
    const intv = computed(() => Number(route.query.int || 0));
    const order = computed(() => String(route.query.order || "default"));
    const page = computed(() => Number(route.query.page || 1));
    const list = ref([]);
    const clist = ref([]);
    const pageHtml = ref("");
    const isq = ref(0);
    const integral = computed(() => {
      var _a, _b;
      return (_b = (_a = user.value) == null ? void 0 : _a.integral) != null ? _b : 0;
    });
    const showModal = ref(false);
    const current = ref(null);
    const addresses = ref([]);
    const selectedAddress = ref(null);
    const avatarFail = ref(false);
    async function load() {
      try {
        const d = await apiGet("/api/webIntegral/index", {
          cid: cid.value,
          int: intv.value,
          order: order.value,
          page: page.value
        });
        const p = d == null ? void 0 : d.list;
        list.value = (p == null ? void 0 : p.data) || (Array.isArray(p) ? p : []);
        pageHtml.value = (d == null ? void 0 : d.page) || "";
        clist.value = (d == null ? void 0 : d.clist) || [];
        isq.value = Number((d == null ? void 0 : d.isq) || 0);
      } catch {
        list.value = [];
      }
    }
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.query, load);
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d, _e, _f, _g, _h;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "in-page" }, _attrs))} data-v-f524ff2f><div class="in-bar" data-v-f524ff2f><div class="container in-bar__in" data-v-f524ff2f>`);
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
      _push(`<span class="in-bar__sep" data-v-f524ff2f>&gt;</span><span class="in-bar__cur" data-v-f524ff2f>\u79EF\u5206\u5546\u57CE</span></div></div><div class="container in-wrap" data-v-f524ff2f><header class="in-hero" data-v-f524ff2f><div class="in-hero__art" aria-hidden="true" data-v-f524ff2f></div><div class="in-hero__head" data-v-f524ff2f><div data-v-f524ff2f><p class="in-hero__eyebrow" data-v-f524ff2f>POINTS MALL</p><h1 class="in-hero__ttl" data-v-f524ff2f>\u79EF\u5206\u5546\u57CE</h1></div><span class="in-hero__vip" data-v-f524ff2f><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f524ff2f><path d="M4 8.5 7.5 11 12 5.5 16.5 11 20 8.5l-1.4 9.2H5.4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-f524ff2f></path></svg> \u767B\u5F55\u4EAB\u4F1A\u5458\u4E13\u5C5E\u6298\u6263 </span></div><div class="in-hero__grid" data-v-f524ff2f><div class="in-tile" data-v-f524ff2f><span class="in-tile__k" data-v-f524ff2f>\u5F53\u524D\u79EF\u5206</span><span class="in-tile__v num" data-v-f524ff2f>${ssrInterpolate(unref(loggedIn) ? unref(integral) : "******")}</span>`);
      if (unref(loggedIn)) {
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "in-tile__link",
          to: "/user/integral"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u67E5\u770B\u8BB0\u5F55 \u2192`);
            } else {
              return [
                createTextVNode("\u67E5\u770B\u8BB0\u5F55 \u2192")
              ];
            }
          }),
          _: 1
        }, _parent));
      } else {
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "in-tile__link",
          to: `/login?redirect=${encodeURIComponent("/integral")}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u767B\u5F55\u540E\u67E5\u770B\u5B8C\u6574\u79EF\u5206 \u2192`);
            } else {
              return [
                createTextVNode("\u767B\u5F55\u540E\u67E5\u770B\u5B8C\u6574\u79EF\u5206 \u2192")
              ];
            }
          }),
          _: 1
        }, _parent));
      }
      _push(`</div><div class="in-tile" data-v-f524ff2f><span class="in-tile__k" data-v-f524ff2f>\u5151\u6362\u8BB0\u5F55</span><span class="in-tile__v in-tile__v--sm" data-v-f524ff2f>\u6211\u7684\u5151\u6362</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "in-tile__link",
        to: "/user/order"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u7ACB\u5373\u67E5\u770B \u2192`);
          } else {
            return [
              createTextVNode("\u7ACB\u5373\u67E5\u770B \u2192")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="in-tile in-tile--sign" data-v-f524ff2f><span class="in-tile__k" data-v-f524ff2f>\u6BCF\u65E5\u7B7E\u5230</span><span class="in-tile__v in-tile__v--sm" data-v-f524ff2f>+10 \u79EF\u5206</span><button class="${ssrRenderClass([{ "is-done": !unref(loggedIn) || unref(isq) == 1 }, "in-sign"])}" type="button"${ssrIncludeBooleanAttr(!unref(loggedIn) || unref(isq) == 1) ? " disabled" : ""} data-v-f524ff2f>${ssrInterpolate(!unref(loggedIn) ? "\u767B\u5F55\u540E\u7B7E\u5230" : unref(isq) == 1 ? "\u4ECA\u65E5\u5DF2\u7B7E\u5230" : "\u7ACB\u5373\u7B7E\u5230")}</button></div><div class="in-tile in-tile--user" data-v-f524ff2f>`);
      if (unref(loggedIn)) {
        _push(`<!--[--><span class="in-userrow" data-v-f524ff2f><span class="in-avatar-wrap" data-v-f524ff2f><span class="in-avatar in-avatar--ph" data-v-f524ff2f>${ssrInterpolate((((_a = unref(user)) == null ? void 0 : _a.nickname) || ((_b = unref(user)) == null ? void 0 : _b.phone) || "U").slice(0, 1).toUpperCase())}</span>`);
        if (((_c = unref(user)) == null ? void 0 : _c.avatar) && !unref(avatarFail)) {
          _push(`<img class="in-avatar in-avatar--img"${ssrRenderAttr("src", unref(user).avatar)} alt="" data-v-f524ff2f>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</span><span class="in-uname"${ssrRenderAttr("title", ((_d = unref(user)) == null ? void 0 : _d.nickname) || ((_e = unref(user)) == null ? void 0 : _e.phone))} data-v-f524ff2f>\u60A8\u597D\uFF0C${ssrInterpolate(((_f = unref(user)) == null ? void 0 : _f.nickname) || ((_g = unref(user)) == null ? void 0 : _g.phone))}</span></span><a class="in-out" href="javascript:;" data-v-f524ff2f>\u9000\u51FA\u767B\u5F55</a><!--]-->`);
      } else {
        _push(`<!--[--><span class="in-tile__k" data-v-f524ff2f>\u8FD8\u672A\u767B\u5F55</span><span class="in-tile__v in-tile__v--sm" data-v-f524ff2f>\u767B\u5F55\u540E\u5373\u53EF\u5151\u6362</span><div class="in-auth" data-v-f524ff2f>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "in-auth__login",
          to: `/login?redirect=${encodeURIComponent("/integral")}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u7ACB\u5373\u767B\u5F55`);
            } else {
              return [
                createTextVNode("\u7ACB\u5373\u767B\u5F55")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "in-auth__reg",
          to: `/register?redirect=${encodeURIComponent("/integral")}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u6CE8\u518C\u8D26\u53F7`);
            } else {
              return [
                createTextVNode("\u6CE8\u518C\u8D26\u53F7")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div><!--]-->`);
      }
      _push(`</div></div></header><section class="in-filter" data-v-f524ff2f><div class="in-filter__row" data-v-f524ff2f><h2 class="in-filter__k" data-v-f524ff2f>\u5546\u54C1\u5206\u7C7B</h2><div class="in-filter__tags" data-v-f524ff2f>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["in-tag", { "is-on": unref(cid) == 0 }],
        to: "/integral"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u4E0D\u9650`);
          } else {
            return [
              createTextVNode("\u4E0D\u9650")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<!--[-->`);
      ssrRenderList(unref(clist), (c) => {
        _push(ssrRenderComponent(_component_NuxtLink, {
          key: c.value,
          class: ["in-tag", { "is-on": unref(cid) == c.value }],
          to: `/integral?cid=${c.value}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(c.label)}`);
            } else {
              return [
                createTextVNode(toDisplayString(c.label), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
      });
      _push(`<!--]--></div></div><div class="in-filter__row" data-v-f524ff2f><h2 class="in-filter__k" data-v-f524ff2f>\u79EF\u5206\u8303\u56F4</h2><div class="in-filter__tags" data-v-f524ff2f>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["in-tag", { "is-on": unref(intv) == 0 }],
        to: "/integral"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u4E0D\u9650`);
          } else {
            return [
              createTextVNode("\u4E0D\u9650")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["in-tag", { "is-on": unref(intv) == 1 }],
        to: `/integral?int=1`
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`0-5\u4E07`);
          } else {
            return [
              createTextVNode("0-5\u4E07")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["in-tag", { "is-on": unref(intv) == 2 }],
        to: `/integral?int=2`
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`5\u4E07-10\u4E07`);
          } else {
            return [
              createTextVNode("5\u4E07-10\u4E07")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["in-tag", { "is-on": unref(intv) == 3 }],
        to: `/integral?int=3`
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`10\u4E07-20\u4E07`);
          } else {
            return [
              createTextVNode("10\u4E07-20\u4E07")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["in-tag", { "is-on": unref(intv) == 4 }],
        to: `/integral?int=4`
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`20\u4E07\u4EE5\u4E0A`);
          } else {
            return [
              createTextVNode("20\u4E07\u4EE5\u4E0A")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></div><div class="in-filter__row in-filter__row--end" data-v-f524ff2f><h2 class="in-filter__k" data-v-f524ff2f>\u6392\u5E8F\u65B9\u5F0F</h2><div class="in-sort" data-v-f524ff2f><select class="in-sort__sel"${ssrRenderAttr("value", unref(order))} data-v-f524ff2f><option value="default" data-v-f524ff2f>\u9ED8\u8BA4\u6392\u5E8F</option><option value="asc" data-v-f524ff2f>\u79EF\u5206\u4ECE\u4F4E\u5230\u9AD8</option><option value="desc" data-v-f524ff2f>\u79EF\u5206\u4ECE\u9AD8\u5230\u4F4E</option></select></div></div></section><section class="in-sec" data-v-f524ff2f><header class="in-sec__hd" data-v-f524ff2f><h2 class="u-section-title" data-v-f524ff2f>\u79EF\u5206\u597D\u793C</h2><span class="in-sec__hint" data-v-f524ff2f>\u5171 ${ssrInterpolate(unref(list).length)} \u4EF6\u53EF\u5151\u6362\u5546\u54C1</span></header>`);
      if (unref(list).length) {
        _push(`<div class="in-grid" data-v-f524ff2f><!--[-->`);
        ssrRenderList(unref(list), (l) => {
          _push(`<article class="in-card" data-v-f524ff2f><span class="in-card__badge" data-v-f524ff2f>\u70ED\u5356</span><div class="in-card__pic" data-v-f524ff2f>`);
          if (l.image) {
            _push(`<img${ssrRenderAttr("src", l.image)}${ssrRenderAttr("alt", l.name)} loading="lazy" data-v-f524ff2f>`);
          } else {
            _push(`<span class="in-card__ph" data-v-f524ff2f><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f524ff2f><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" data-v-f524ff2f></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" data-v-f524ff2f></path></svg></span>`);
          }
          _push(`</div><div class="in-card__body" data-v-f524ff2f><h3 class="in-card__name"${ssrRenderAttr("title", l.name)} data-v-f524ff2f>${ssrInterpolate(l.name)}</h3><p class="in-card__desc" data-v-f524ff2f>${ssrInterpolate(l.sdesc || "\u79EF\u5206\u5151\u6362\u597D\u793C\uFF0C\u6570\u91CF\u6709\u9650\u5148\u5230\u5148\u5F97")}</p><div class="in-card__meta" data-v-f524ff2f><span class="in-card__stock" data-v-f524ff2f>\u5269\u4F59 ${ssrInterpolate(l.stock)} \u4EF6</span><span class="in-card__pt" data-v-f524ff2f><b class="num" data-v-f524ff2f>${ssrInterpolate(l.integral)}</b> \u79EF\u5206</span></div>`);
          if (!unref(loggedIn)) {
            _push(`<button class="in-card__btn is-disabled" type="button" disabled data-v-f524ff2f>\u767B\u5F55\u540E\u5151\u6362</button>`);
          } else {
            _push(`<button class="in-card__btn" type="button" data-v-f524ff2f>\u7ACB\u5373\u5151\u6362</button>`);
          }
          _push(`</div></article>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<p class="in-empty" data-v-f524ff2f>\u6682\u65E0\u79EF\u5206\u5546\u54C1\uFF0C\u656C\u8BF7\u671F\u5F85</p>`);
      }
      _push(`<div class="in-pagebar" data-v-f524ff2f>${(_h = unref(pageHtml)) != null ? _h : ""}</div></section></div>`);
      ssrRenderTeleport(_push, (_push2) => {
        var _a2, _b2, _c2, _d2, _e2, _f2, _g2;
        if (unref(showModal)) {
          _push2(`<div class="in-modal" data-v-f524ff2f><div class="in-modal__card" data-v-f524ff2f><header class="in-modal__hd" data-v-f524ff2f><h3 class="in-modal__ttl" data-v-f524ff2f>\u79EF\u5206\u5151\u6362</h3><button class="in-modal__close" type="button" aria-label="\u5173\u95ED" data-v-f524ff2f><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f524ff2f><path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-f524ff2f></path></svg></button></header><div class="in-modal__body" data-v-f524ff2f><div class="in-prod" data-v-f524ff2f><span class="in-prod__pic" data-v-f524ff2f>`);
          if ((_a2 = unref(current)) == null ? void 0 : _a2.image) {
            _push2(`<img${ssrRenderAttr("src", unref(current).image)}${ssrRenderAttr("alt", (_b2 = unref(current)) == null ? void 0 : _b2.name)} data-v-f524ff2f>`);
          } else {
            _push2(`<span class="in-prod__ph" data-v-f524ff2f><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f524ff2f><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" data-v-f524ff2f></rect></svg></span>`);
          }
          _push2(`</span><div class="in-prod__info" data-v-f524ff2f><h4 class="in-prod__name" data-v-f524ff2f>${ssrInterpolate((_c2 = unref(current)) == null ? void 0 : _c2.name)}</h4><p class="in-prod__desc" data-v-f524ff2f>${ssrInterpolate((_d2 = unref(current)) == null ? void 0 : _d2.sdesc)}</p><div class="in-prod__meta" data-v-f524ff2f><span class="in-prod__pt" data-v-f524ff2f><b class="num" data-v-f524ff2f>${ssrInterpolate((_e2 = unref(current)) == null ? void 0 : _e2.integral)}</b> \u79EF\u5206</span><span class="in-prod__stock" data-v-f524ff2f>\u5269\u4F59 ${ssrInterpolate((_f2 = unref(current)) == null ? void 0 : _f2.stock)} \u4EF6</span></div></div></div><ol class="in-steps" data-v-f524ff2f><li class="in-step is-done" data-v-f524ff2f><b data-v-f524ff2f>1</b><span data-v-f524ff2f>\u9009\u62E9\u5546\u54C1</span></li><li class="in-step is-on" data-v-f524ff2f><b data-v-f524ff2f>2</b><span data-v-f524ff2f>\u786E\u8BA4\u5730\u5740</span></li><li class="in-step" data-v-f524ff2f><b data-v-f524ff2f>3</b><span data-v-f524ff2f>\u5B8C\u6210\u5151\u6362</span></li></ol><div class="in-addrsec" data-v-f524ff2f><h4 class="in-addrsec__ttl" data-v-f524ff2f><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f524ff2f><path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-f524ff2f></path><circle cx="12" cy="10.6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6" data-v-f524ff2f></circle></svg> \u9009\u62E9\u6536\u8D27\u5730\u5740 </h4><div class="in-addrlist" data-v-f524ff2f><!--[-->`);
          ssrRenderList(unref(addresses), (a) => {
            var _a3;
            _push2(`<button type="button" class="${ssrRenderClass([{ "is-on": ((_a3 = unref(selectedAddress)) == null ? void 0 : _a3.id) === a.id }, "in-addr"])}" data-v-f524ff2f><span class="in-addr__radio" data-v-f524ff2f></span><span class="in-addr__body" data-v-f524ff2f><span class="in-addr__top" data-v-f524ff2f><b data-v-f524ff2f>${ssrInterpolate(a.real_name)}</b><em class="num" data-v-f524ff2f>${ssrInterpolate(a.phone)}</em></span><span class="in-addr__txt" data-v-f524ff2f>${ssrInterpolate(a.province)} ${ssrInterpolate(a.city)} ${ssrInterpolate(a.county)} ${ssrInterpolate(a.detail)}</span></span></button>`);
          });
          _push2(`<!--]-->`);
          _push2(ssrRenderComponent(_component_NuxtLink, {
            class: "in-addr__add",
            to: "/user/address"
          }, {
            default: withCtx((_, _push3, _parent2, _scopeId) => {
              if (_push3) {
                _push3(`<span class="in-addr__addico" data-v-f524ff2f${_scopeId}>+</span><span data-v-f524ff2f${_scopeId}>\u6DFB\u52A0\u65B0\u5730\u5740</span>`);
              } else {
                return [
                  createVNode("span", { class: "in-addr__addico" }, "+"),
                  createVNode("span", null, "\u6DFB\u52A0\u65B0\u5730\u5740")
                ];
              }
            }),
            _: 1
          }, _parent));
          _push2(`</div></div><div class="in-confirm" data-v-f524ff2f><div class="in-confirm__row" data-v-f524ff2f><span data-v-f524ff2f>\u5546\u54C1\u79EF\u5206</span><span class="in-confirm__v" data-v-f524ff2f><b class="num" data-v-f524ff2f>${ssrInterpolate((_g2 = unref(current)) == null ? void 0 : _g2.integral)}</b> \u79EF\u5206</span></div><div class="in-confirm__row" data-v-f524ff2f><span data-v-f524ff2f>\u5F53\u524D\u79EF\u5206</span><span class="in-confirm__v num" data-v-f524ff2f>${ssrInterpolate(unref(integral))} \u79EF\u5206</span></div><div class="in-confirm__acts" data-v-f524ff2f><button class="in-btn" type="button" data-v-f524ff2f>\u53D6\u6D88</button><button class="in-btn is-primary" type="button" data-v-f524ff2f>\u786E\u8BA4\u5151\u6362</button></div></div></div></div></div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/integral/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-f524ff2f"]]);

export { index as default };
//# sourceMappingURL=index-DxZEA5sG.mjs.map
