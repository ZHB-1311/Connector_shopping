import { e as _export_sfc, u as useRoute, a as useAuth, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, withAsyncContext, ref, reactive, unref, withCtx, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderComponent, ssrInterpolate, ssrRenderStyle, ssrRenderList, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual } from 'vue/server-renderer';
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

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("purchase");
    const route = useRoute();
    const id = computed(() => Number(route.params.id));
    const loginUrl = computed(() => `/login?redirect=${encodeURIComponent(`/purchase/${id.value}`)}`);
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`purchase-${id.value}`, async () => {
      try {
        return await apiGet("/api/webPurchase/info", { id: id.value });
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const info = computed(() => {
      var _a;
      return (_a = data.value) == null ? void 0 : _a.info;
    });
    const products = computed(() => {
      var _a;
      const p = (_a = info.value) == null ? void 0 : _a.product;
      if (!p) return [];
      if (Array.isArray(p)) return p;
      try {
        return JSON.parse(p);
      } catch {
        return [];
      }
    });
    const related = computed(() => {
      var _a;
      return Object.values(((_a = data.value) == null ? void 0 : _a.lists) || {});
    });
    const fapiaoText = computed(() => {
      var _a;
      const f = Number((_a = info.value) == null ? void 0 : _a.fapiao);
      if (f === 1) return "\u589E\u503C\u7A0E\u4E13\u7528\u53D1\u7968";
      if (f === 2) return "\u589E\u503C\u7A0E\u666E\u901A\u53D1\u7968";
      return "\u4E0D\u9700\u8981\u53D1\u7968";
    });
    const { loggedIn } = useAuth();
    const quoteOpen = ref(false);
    const submitting = ref(false);
    const quoteMsg = ref("");
    const quoteForm = reactive({
      quotation_no: "",
      supplier_name: "",
      supplier_contact: "",
      supplier_phone: "",
      supplier_email: "",
      tax: 1,
      freight: 1,
      payment_terms: "",
      valid_until: "",
      delivery_days: 7,
      remarks: ""
    });
    const quoteLines = ref([]);
    const quoteTotal = computed(
      () => quoteLines.value.reduce((s, l) => s + Number(l.quantity || 0) * Number(l.unit_price || 0), 0).toFixed(2)
    );
    useHead(() => {
      var _a;
      return { title: `${((_a = info.value) == null ? void 0 : _a.title) || "\u6C42\u8D2D\u8BE6\u60C5"} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` };
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<!--[-->`);
      if (!unref(info)) {
        _push(`<div class="detail-empty" data-v-f67d6c8f><div class="detail-empty__box" data-v-f67d6c8f><p data-v-f67d6c8f>\u8BE5\u6C42\u8D2D\u4FE1\u606F\u4E0D\u5B58\u5728\u6216\u5DF2\u5220\u9664</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, { to: "/purchase" }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u6C42\u8D2D\u5217\u8868`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u6C42\u8D2D\u5217\u8868")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
      } else {
        _push(`<div class="procurement-system" data-v-f67d6c8f><div class="path-navigation" data-v-f67d6c8f>`);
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
        _push(` &gt; \u6C42\u8D2D\u4FE1\u606F </div><div class="layout-container" data-v-f67d6c8f><div class="main-section" data-v-f67d6c8f><div class="content-box" data-v-f67d6c8f><input id="end_time" type="hidden" value="29" data-v-f67d6c8f><div class="box-header" data-v-f67d6c8f><h2 data-v-f67d6c8f><span class="box-title secret" data-v-f67d6c8f>${ssrInterpolate((_a = unref(info)) == null ? void 0 : _a.title)}</span><em class="new-tag" style="${ssrRenderStyle({ "display": "none" })}" data-v-f67d6c8f></em></h2><p class="box-meta" data-v-f67d6c8f>\u62A5\u4EF7\u622A\u6B62\u65E5\u671F\uFF1A${ssrInterpolate((_b = unref(info)) == null ? void 0 : _b.ctime)} <span class="view-count" data-prompt="lookMan" data-v-f67d6c8f></span></p><div class="notice-bar" data-v-f67d6c8f>`);
        if ((_c = unref(info)) == null ? void 0 : _c.date) {
          _push(`<!--[-->`);
          if (Number((_d = unref(info)) == null ? void 0 : _d.status) === 2) {
            _push(`<!--[--><p class="note" data-v-f67d6c8f>\u5DF2\u6210\u4EA4</p><p data-v-f67d6c8f><a href="javascript:;" class="cta-button-1" data-v-f67d6c8f>\u7981\u6B62\u62A5\u4EF7</a></p><!--]-->`);
          } else {
            _push(`<!--[--><p class="note-v" data-v-f67d6c8f>\u8DDD\u79BB\u62A5\u4EF7\u7ED3\u675F\u8FD8\u5269<span data-v-f67d6c8f>${(_f = (_e = unref(info)) == null ? void 0 : _e.date) != null ? _f : ""}</span></p>`);
            if (!unref(loggedIn)) {
              _push(`<p data-v-f67d6c8f>`);
              _push(ssrRenderComponent(_component_NuxtLink, {
                to: unref(loginUrl),
                class: "cta-button"
              }, {
                default: withCtx((_, _push2, _parent2, _scopeId) => {
                  if (_push2) {
                    _push2(`\u767B\u5F55\u540E\u62A5\u4EF7`);
                  } else {
                    return [
                      createTextVNode("\u767B\u5F55\u540E\u62A5\u4EF7")
                    ];
                  }
                }),
                _: 1
              }, _parent));
              _push(`</p>`);
            } else {
              _push(`<p data-v-f67d6c8f><a href="javascript:;" class="cta-button" data-v-f67d6c8f>\u5728\u7EBF\u62A5\u4EF7</a></p>`);
            }
            _push(`<!--]-->`);
          }
          _push(`<!--]-->`);
        } else {
          _push(`<!--[--><p class="note" data-v-f67d6c8f>\u62A5\u4EF7\u5DF2\u7ED3\u675F</p><p data-v-f67d6c8f><a href="javascript:;" class="cta-button-1" data-v-f67d6c8f>\u7981\u6B62\u62A5\u4EF7</a></p><!--]-->`);
        }
        _push(`</div></div><div class="content-section" data-v-f67d6c8f><div class="section-heading" data-v-f67d6c8f><span data-v-f67d6c8f>\u8BE2\u4EF7\u610F\u5411</span></div><div class="table-wrapper" data-v-f67d6c8f>`);
        if (Number((_g = unref(info)) == null ? void 0 : _g.uid) > 0) {
          _push(`<table class="info-table" data-v-f67d6c8f><thead data-v-f67d6c8f><tr data-v-f67d6c8f><th data-v-f67d6c8f>\u8BE2\u4EF7\u7269\u54C1</th><th data-v-f67d6c8f>\u91C7\u8D2D\u603B\u91CF</th><th data-v-f67d6c8f>\u76EE\u6807\u5355\u4EF7\uFF08\u5143\uFF09</th><th data-v-f67d6c8f>\u6240\u5C5E\u884C\u4E1A</th><th data-v-f67d6c8f>\u5176\u4ED6\u5907\u6CE8</th></tr></thead><tbody data-v-f67d6c8f><!--[-->`);
          ssrRenderList(unref(products), (p, i) => {
            _push(`<tr data-v-f67d6c8f><td data-v-f67d6c8f><div class="text-ellipsis secret" data-v-f67d6c8f>${ssrInterpolate(p.productname)}</div></td><td data-v-f67d6c8f>${ssrInterpolate(p.buynum)}</td><td data-v-f67d6c8f>${ssrInterpolate(Number(p.unitprice) === 0 ? "\u9762\u8BAE" : p.unitprice)}</td><td data-v-f67d6c8f><div class="text-ellipsis" data-v-f67d6c8f>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              to: `/cate/${p.cid}`,
              class: "text-link",
              "data-scode": "53408",
              target: "_blank"
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(p.cname)}`);
                } else {
                  return [
                    createTextVNode(toDisplayString(p.cname), 1)
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`</div></td><td data-v-f67d6c8f>${ssrInterpolate(p.remarks || "--")}</td></tr>`);
          });
          _push(`<!--]--></tbody></table>`);
        } else {
          _push(`<div class="infocont" data-v-f67d6c8f>${(_i = (_h = unref(info)) == null ? void 0 : _h.content) != null ? _i : ""}</div>`);
        }
        _push(`</div><div class="content-section" data-v-f67d6c8f><div class="section-heading" data-v-f67d6c8f><span data-v-f67d6c8f>\u91C7\u8D2D\u8981\u6C42</span></div><div class="requirements-container" data-v-f67d6c8f><table class="requirements-wrapper" data-v-f67d6c8f><tr data-v-f67d6c8f><td class="field-label" data-v-f67d6c8f>\u6536\u8D27\u5730\uFF1A</td><td data-v-f67d6c8f>${ssrInterpolate((_j = unref(info)) == null ? void 0 : _j.province)}\xA0${ssrInterpolate((_k = unref(info)) == null ? void 0 : _k.city)}</td></tr><tr data-v-f67d6c8f><td class="field-label" data-v-f67d6c8f>\u91C7\u8D2D\u7C7B\u578B\uFF1A</td><td data-v-f67d6c8f>${ssrInterpolate(Number((_l = unref(info)) == null ? void 0 : _l.type) === 1 ? "\u5168\u65B0" : "\u4E8C\u624B")}</td></tr><tr data-v-f67d6c8f><td class="field-label" data-v-f67d6c8f>\u53D1\u7968\u8981\u6C42\uFF1A</td><td data-v-f67d6c8f>${ssrInterpolate(unref(fapiaoText))}</td></tr><tr data-v-f67d6c8f><td class="field-label" data-v-f67d6c8f>\u8865\u5145\u8BF4\u660E\uFF1A</td><td class="secret" data-v-f67d6c8f><div class="text-content" data-v-f67d6c8f>${ssrInterpolate(((_m = unref(info)) == null ? void 0 : _m.note) || "--")}</div></td></tr></table></div></div><div class="contact-notice" data-v-f67d6c8f><p class="contact-message" data-v-f67d6c8f>\u8BF7\u4E3B\u52A8\u8054\u7CFB\u6211\uFF0C\u8054\u7CFB\u65F6\u8BF7\u8BF4\u660E\u662F\u5728&quot;<span data-v-f67d6c8f>\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6</span>&quot;\u770B\u5230\u7684\uFF0C\u8C22\u8C22\uFF01</p><div id="SOHUCS"${ssrRenderAttr("sid", String(((_n = unref(info)) == null ? void 0 : _n.id) || ""))} data-v-f67d6c8f></div></div></div></div><div class="disclaimer-box" data-v-f67d6c8f><ul class="disclaimer-list" data-v-f67d6c8f><li data-v-f67d6c8f><span data-v-f67d6c8f>\u514D\u8D23\u58F0\u660E\uFF1A</span><p data-v-f67d6c8f>\u4EE5\u4E0A\u6240\u5C55\u793A\u7684\u4FE1\u606F\u7531\u91C7\u8D2D\u5546\u81EA\u884C\u63D0\u4F9B\uFF0C\u5185\u5BB9\u7684\u771F\u5B9E\u6027\u3001\u51C6\u786E\u6027\u548C\u5408\u6CD5\u6027\u7531\u53D1\u5E03\u6B64\u4FE1\u606F\u7684\u91C7\u8D2D\u5546\u8D1F\u8D23\uFF0C\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6\u5BF9\u6B64\u4E0D\u627F\u62C5\u4EFB\u4F55\u4FDD\u8BC1\u8D23\u4EFB\u3002</p></li><li data-v-f67d6c8f><span data-v-f67d6c8f>\u53CB\u60C5\u63D0\u9192\uFF1A</span><p data-v-f67d6c8f>\u6211\u4EEC\u5EFA\u8BAE\u60A8\u5728\u8DDF\u91C7\u8D2D\u5546\u53D1\u751F\u4EFB\u4F55\u4EA4\u6613\u4E4B\u524D\uFF0C\u52A1\u5FC5\u5148\u786E\u8BA4\u8BE5\u5546\u5BB6\u7684\u8D44\u8D28\uFF0C\u82E5\u662F\u5927\u6279\u91CF\u91C7\u8D2D\u9700\u5148\u7B7E\u7F72\u6B63\u89C4\u5408\u540C\u3002\u8BF7\u8C28\u614E\u4EA4\u6613\uFF0C\u8C28\u9632\u6B3A\u8BC8\u884C\u4E3A\u3002</p></li></ul></div></div><div class="aside-section" data-v-f67d6c8f><div class="profile-box" data-v-f67d6c8f><div class="profile-header" data-v-f67d6c8f><div class="supplier-name" data-v-f67d6c8f><span class="anonymous-label" data-v-f67d6c8f>\u533F\u540D\u91C7\u8D2D</span></div><div class="detail-list" data-v-f67d6c8f><ul data-v-f67d6c8f><li class="detail-item" data-v-f67d6c8f><span class="detail-key" data-v-f67d6c8f>\u91C7\u8D2D\u5546\uFF1A</span><span data-v-f67d6c8f>${ssrInterpolate((_o = unref(info)) == null ? void 0 : _o.name)}**</span></li><li class="detail-item" data-v-f67d6c8f><span class="detail-key" data-v-f67d6c8f>\u7535\u8BDD\uFF1A</span><span data-v-f67d6c8f>${ssrInterpolate((_p = unref(info)) == null ? void 0 : _p.tel)}</span></li><li class="detail-item" data-v-f67d6c8f><span class="detail-key" data-v-f67d6c8f>IP\u5C5E\u5730\uFF1A</span><span data-v-f67d6c8f>******</span></li></ul></div><a href="javascript:;" class="view-button" data-v-f67d6c8f>\u67E5\u770B\u8054\u7CFB\u65B9\u5F0F</a></div></div>`);
        if (unref(related).length) {
          _push(`<div class="related-procurement" data-v-f67d6c8f><ul class="related-tabs" data-v-f67d6c8f><li class="active" data-v-f67d6c8f>\u76F8\u5173\u91C7\u8D2D</li></ul><div class="related-content" data-v-f67d6c8f><ul class="related-list" data-v-f67d6c8f><!--[-->`);
          ssrRenderList(unref(related), (p) => {
            _push(`<li class="text-ellipsis secret" data-v-f67d6c8f>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              to: `/purchase/${p.id}`,
              target: "_blank",
              "data-scode": "53409"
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
            _push(`</li>`);
          });
          _push(`<!--]--></ul></div></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div></div>`);
      }
      if (unref(quoteOpen)) {
        _push(`<div style="${ssrRenderStyle({ "position": "fixed", "inset": "0", "background": "rgba(0,0,0,.45)", "z-index": "9999", "overflow": "auto" })}" data-v-f67d6c8f><div style="${ssrRenderStyle({ "width": "920px", "max-width": "94vw", "margin": "40px auto", "background": "#fff", "border-radius": "6px", "padding": "20px" })}" data-v-f67d6c8f><div style="${ssrRenderStyle({ "display": "flex", "align-items": "center", "justify-content": "space-between", "border-bottom": "1px solid #eee", "padding-bottom": "10px" })}" data-v-f67d6c8f><h3 style="${ssrRenderStyle({ "margin": "0", "font-size": "18px" })}" data-v-f67d6c8f>\u5728\u7EBF\u62A5\u4EF7\u5355</h3><a href="javascript:;" style="${ssrRenderStyle({ "font-size": "20px", "color": "#999" })}" data-v-f67d6c8f>\xD7</a></div><div style="${ssrRenderStyle({ "display": "grid", "grid-template-columns": "1fr 1fr", "gap": "12px", "margin": "16px 0" })}" data-v-f67d6c8f><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u62A5\u4EF7\u5355\u53F7</span><input${ssrRenderAttr("value", unref(quoteForm).quotation_no)} readonly data-v-f67d6c8f></label><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u4F9B\u5E94\u5546\u540D\u79F0</span><input${ssrRenderAttr("value", unref(quoteForm).supplier_name)} data-v-f67d6c8f></label><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u8054\u7CFB\u4EBA</span><input${ssrRenderAttr("value", unref(quoteForm).supplier_contact)} data-v-f67d6c8f></label><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u8054\u7CFB\u7535\u8BDD</span><input${ssrRenderAttr("value", unref(quoteForm).supplier_phone)} data-v-f67d6c8f></label><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u90AE\u7BB1</span><input${ssrRenderAttr("value", unref(quoteForm).supplier_email)} data-v-f67d6c8f></label><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u4ED8\u6B3E\u65B9\u5F0F</span><input${ssrRenderAttr("value", unref(quoteForm).payment_terms)} data-v-f67d6c8f></label><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u542B\u7A0E</span><select data-v-f67d6c8f><option${ssrRenderAttr("value", 1)} data-v-f67d6c8f${ssrIncludeBooleanAttr(Array.isArray(unref(quoteForm).tax) ? ssrLooseContain(unref(quoteForm).tax, 1) : ssrLooseEqual(unref(quoteForm).tax, 1)) ? " selected" : ""}>\u542B\u7A0E</option><option${ssrRenderAttr("value", 0)} data-v-f67d6c8f${ssrIncludeBooleanAttr(Array.isArray(unref(quoteForm).tax) ? ssrLooseContain(unref(quoteForm).tax, 0) : ssrLooseEqual(unref(quoteForm).tax, 0)) ? " selected" : ""}>\u4E0D\u542B\u7A0E</option></select></label><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u542B\u8FD0\u8D39</span><select data-v-f67d6c8f><option${ssrRenderAttr("value", 1)} data-v-f67d6c8f${ssrIncludeBooleanAttr(Array.isArray(unref(quoteForm).freight) ? ssrLooseContain(unref(quoteForm).freight, 1) : ssrLooseEqual(unref(quoteForm).freight, 1)) ? " selected" : ""}>\u542B\u8FD0\u8D39</option><option${ssrRenderAttr("value", 0)} data-v-f67d6c8f${ssrIncludeBooleanAttr(Array.isArray(unref(quoteForm).freight) ? ssrLooseContain(unref(quoteForm).freight, 0) : ssrLooseEqual(unref(quoteForm).freight, 0)) ? " selected" : ""}>\u4E0D\u542B\u8FD0\u8D39</option></select></label><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u6709\u6548\u671F\u81F3</span><input${ssrRenderAttr("value", unref(quoteForm).valid_until)} type="date" data-v-f67d6c8f></label><label class="qf-row" data-v-f67d6c8f><span data-v-f67d6c8f>\u4EA4\u8D27\u5929\u6570</span><input${ssrRenderAttr("value", unref(quoteForm).delivery_days)} type="number" min="0" data-v-f67d6c8f></label></div><table style="${ssrRenderStyle({ "width": "100%", "border-collapse": "collapse", "font-size": "13px" })}" data-v-f67d6c8f><thead data-v-f67d6c8f><tr style="${ssrRenderStyle({ "background": "#f7f7f7" })}" data-v-f67d6c8f><th style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "6px" })}" data-v-f67d6c8f>\u4EA7\u54C1\u540D\u79F0</th><th style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "6px", "width": "130px" })}" data-v-f67d6c8f>\u5206\u7C7B</th><th style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "6px", "width": "70px" })}" data-v-f67d6c8f>\u5355\u4F4D</th><th style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "6px", "width": "80px" })}" data-v-f67d6c8f>\u6570\u91CF</th><th style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "6px", "width": "100px" })}" data-v-f67d6c8f>\u5355\u4EF7</th><th style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "6px", "width": "100px" })}" data-v-f67d6c8f>\u91D1\u989D</th><th style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "6px", "width": "40px" })}" data-v-f67d6c8f></th></tr></thead><tbody data-v-f67d6c8f><!--[-->`);
        ssrRenderList(unref(quoteLines), (l, i) => {
          _push(`<tr data-v-f67d6c8f><td style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "4px" })}" data-v-f67d6c8f><input${ssrRenderAttr("value", l.product_name)} style="${ssrRenderStyle({ "width": "100%", "border": "0" })}" data-v-f67d6c8f></td><td style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "4px" })}" data-v-f67d6c8f><input${ssrRenderAttr("value", l.category_name)} style="${ssrRenderStyle({ "width": "100%", "border": "0" })}" data-v-f67d6c8f></td><td style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "4px" })}" data-v-f67d6c8f><input${ssrRenderAttr("value", l.unit)} style="${ssrRenderStyle({ "width": "100%", "border": "0" })}" data-v-f67d6c8f></td><td style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "4px" })}" data-v-f67d6c8f><input${ssrRenderAttr("value", l.quantity)} type="number" min="1" style="${ssrRenderStyle({ "width": "100%", "border": "0" })}" data-v-f67d6c8f></td><td style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "4px" })}" data-v-f67d6c8f><input${ssrRenderAttr("value", l.unit_price)} type="number" min="0" step="0.01" style="${ssrRenderStyle({ "width": "100%", "border": "0" })}" data-v-f67d6c8f></td><td style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "4px", "text-align": "right" })}" data-v-f67d6c8f>\uFFE5${ssrInterpolate((Number(l.quantity || 0) * Number(l.unit_price || 0)).toFixed(2))}</td><td style="${ssrRenderStyle({ "border": "1px solid #eee", "padding": "4px", "text-align": "center" })}" data-v-f67d6c8f><a href="javascript:;" style="${ssrRenderStyle({ "color": "#e93323" })}" data-v-f67d6c8f>\u5220</a></td></tr>`);
        });
        _push(`<!--]--></tbody></table><div style="${ssrRenderStyle({ "margin-top": "8px" })}" data-v-f67d6c8f><a href="javascript:;" class="cta-button" style="${ssrRenderStyle({ "font-size": "13px" })}" data-v-f67d6c8f>+ \u65B0\u589E\u660E\u7EC6</a><span style="${ssrRenderStyle({ "float": "right", "font-size": "15px" })}" data-v-f67d6c8f>\u5408\u8BA1\uFF1A<b style="${ssrRenderStyle({ "color": "#e93323" })}" data-v-f67d6c8f>\uFFE5${ssrInterpolate(unref(quoteTotal))}</b></span></div><label class="qf-row" style="${ssrRenderStyle({ "margin-top": "12px" })}" data-v-f67d6c8f><span data-v-f67d6c8f>\u5907\u6CE8</span><textarea rows="2" data-v-f67d6c8f>${ssrInterpolate(unref(quoteForm).remarks)}</textarea></label>`);
        if (unref(quoteMsg)) {
          _push(`<p style="${ssrRenderStyle({ "color": "#e93323", "margin-top": "8px" })}" data-v-f67d6c8f>${ssrInterpolate(unref(quoteMsg))}</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div style="${ssrRenderStyle({ "text-align": "right", "margin-top": "16px" })}" data-v-f67d6c8f><button class="cta-button"${ssrIncludeBooleanAttr(unref(submitting)) ? " disabled" : ""} data-v-f67d6c8f>${ssrInterpolate(unref(submitting) ? "\u63D0\u4EA4\u4E2D..." : "\u63D0\u4EA4\u62A5\u4EF7\u5355")}</button></div></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<!--]-->`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/purchase/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-f67d6c8f"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-Cf68lsCT.mjs.map
