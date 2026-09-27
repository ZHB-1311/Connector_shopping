import { e as _export_sfc, u as useRoute, a as useAuth, d as useHead, _ as __nuxt_component_0, f as firstImage, c as apiGet } from './server.mjs';
import { defineComponent, computed, withAsyncContext, ref, watch, reactive, unref, withCtx, createTextVNode, toDisplayString, createVNode, useSSRContext } from 'vue';
import { ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrRenderList, ssrRenderClass, ssrRenderStyle } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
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

const noPic = "/statics/home/default/image/no-pic.jpg";
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("supply");
    const route = useRoute();
    const id = computed(() => Number(route.params.id));
    const img = (n) => `/statics/home/default/image/${n}`;
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`supply-${id.value}`, async () => {
      try {
        return await apiGet("/api/webSupply/info", { id: id.value });
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const info = computed(() => {
      var _a;
      return (_a = data.value) == null ? void 0 : _a.info;
    });
    const sinfo = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.sinfo) || {};
    });
    const uinfo = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.uinfo) || null;
    });
    const slist = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.slist) || [];
    });
    const lists = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.lists) || [];
    });
    const pics = computed(() => {
      var _a;
      const p = (_a = info.value) == null ? void 0 : _a.pics;
      return Array.isArray(p) ? p : [];
    });
    const activePic = ref("");
    watch(pics, (v) => {
      if (v.length) activePic.value = v[0];
    }, { immediate: true });
    const num = ref(1);
    const miaoshuHtml = computed(() => {
      var _a;
      return String(((_a = info.value) == null ? void 0 : _a.miaoshu) || "").replace(/\n/g, "<br>");
    });
    function fmtDateTime(ts) {
      const n = Number(ts);
      if (!n) return "";
      const d = new Date(n * 1e3);
      const p = (x) => String(x).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    }
    useAuth();
    const priceOpen = ref(false);
    const priceForm = reactive({ title: "", buyamount: 1, phone: "" });
    const consultOpen = ref(false);
    const consultForm = reactive({ name: "", phone: "", message: "" });
    useHead(() => {
      var _a;
      return { title: `${((_a = info.value) == null ? void 0 : _a.title) || "\u4F9B\u8D27\u8BE6\u60C5"} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` };
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _A, _B, _C, _D, _E, _F, _G, _H, _I, _J, _K, _L, _M, _N, _O, _P, _Q, _R, _S, _T, _U, _V, _W, _X, _Y;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<!--[-->`);
      if (!unref(info)) {
        _push(`<div class="detail-empty" data-v-e07f0220><div class="detail-empty__box" data-v-e07f0220><p data-v-e07f0220>\u8BE5\u4F9B\u8D27\u4FE1\u606F\u4E0D\u5B58\u5728\u6216\u5DF2\u5220\u9664</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, { to: "/supply" }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u4F9B\u5E94\u5217\u8868`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u4F9B\u5E94\u5217\u8868")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
      } else {
        _push(`<div class="product-page" data-v-e07f0220><nav class="product-breadcrumb" data-v-e07f0220>`);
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
        if ((_a = unref(info)) == null ? void 0 : _a.catename) {
          _push(`<!--[--><i class="layui-icon" data-v-e07f0220>\uE602</i>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/supply?cid=${((_b = unref(info)) == null ? void 0 : _b.cate_id) || ""}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(unref(info).catename)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(unref(info).catename), 1)
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`<!--]-->`);
        } else {
          _push(`<!---->`);
        }
        if ((_c = unref(info)) == null ? void 0 : _c.title) {
          _push(`<!--[--><i class="layui-icon" data-v-e07f0220>\uE602</i><span data-v-e07f0220>${ssrInterpolate(unref(info).title)}</span><!--]-->`);
        } else {
          _push(`<!---->`);
        }
        _push(`</nav><section class="product-display" data-v-e07f0220><div class="product-images" data-v-e07f0220><figure class="featured-image" data-v-e07f0220><img${ssrRenderAttr("src", unref(activePic) || noPic)}${ssrRenderAttr("alt", (_d = unref(info)) == null ? void 0 : _d.title)} data-v-e07f0220></figure><div class="image-thumbnails" data-v-e07f0220><!--[-->`);
        ssrRenderList(unref(pics), (pic, i) => {
          var _a2;
          _push(`<div class="${ssrRenderClass([{ active: (unref(activePic) || unref(pics)[0]) === pic }, "thumbnail"])}" data-v-e07f0220><img${ssrRenderAttr("src", pic || noPic)}${ssrRenderAttr("alt", (_a2 = unref(info)) == null ? void 0 : _a2.title)} data-v-e07f0220></div>`);
        });
        _push(`<!--]--></div></div><div class="product-summary" data-v-e07f0220><header class="product-header" data-v-e07f0220><h1 data-v-e07f0220>${ssrInterpolate((_e = unref(info)) == null ? void 0 : _e.title)}</h1><p class="product-subtitle" data-v-e07f0220>${ssrInterpolate((_f = unref(info)) == null ? void 0 : _f.title)}</p></header><div class="product-pricing" data-v-e07f0220><div class="price-info" data-v-e07f0220><span class="price-label" data-v-e07f0220>\u4EF7\u683C</span><span class="price-amount" data-v-e07f0220>${ssrInterpolate(Number((_g = unref(info)) == null ? void 0 : _g.price) > 0 ? `\uFFE5${(_h = unref(info)) == null ? void 0 : _h.price}` : "\u9762\u8BAE")}</span></div><div class="inventory-info" data-v-e07f0220><span class="inventory-label" data-v-e07f0220>\u4F9B\u8D27\u91CF</span><span class="inventory-amount" data-v-e07f0220>${ssrInterpolate((_i = unref(info)) == null ? void 0 : _i.num)}${ssrInterpolate((_j = unref(info)) == null ? void 0 : _j.unit)}</span></div></div><ul class="product-attributes" data-v-e07f0220><li data-v-e07f0220><span class="attribute-name" data-v-e07f0220>\u53D1\u8D27\u5730:</span><span class="attribute-value" data-v-e07f0220>${ssrInterpolate(((_k = unref(info)) == null ? void 0 : _k.province) || "--")} ${ssrInterpolate(((_l = unref(info)) == null ? void 0 : _l.city) || "--")}</span></li><li data-v-e07f0220><span class="attribute-name" data-v-e07f0220>\u53D1\u8D27\u671F\u9650:</span><span class="attribute-value" data-v-e07f0220>1\u5929\u5185\u53D1\u8D27</span></li><li data-v-e07f0220><span class="attribute-name" data-v-e07f0220>\u4F9B\u8D27\u603B\u91CF:</span><span class="attribute-value" data-v-e07f0220>${ssrInterpolate((_m = unref(info)) == null ? void 0 : _m.num)}${ssrInterpolate((_n = unref(info)) == null ? void 0 : _n.unit)}</span></li></ul><div class="product-overview" data-v-e07f0220>${(_o = unref(miaoshuHtml)) != null ? _o : ""}</div><div class="product-bnt2" data-v-e07f0220><div class="addnum" data-v-e07f0220><span class="nump" data-v-e07f0220>\u6570\u91CF:</span><button type="button" class="detailAdd_minus" data-v-e07f0220>-</button><input${ssrRenderAttr("value", unref(num))} class="detailAdd_num" name="currentNum"${ssrRenderAttr("data-max", (_p = unref(info)) == null ? void 0 : _p.num)} type="text" data-v-e07f0220><button type="button" class="detailAdd_add" data-v-e07f0220>+</button></div>`);
        if (Number((_q = unref(info)) == null ? void 0 : _q.price) > 0) {
          _push(`<a href="javascript:;" id="buy"${ssrRenderAttr("data-id", (_r = unref(info)) == null ? void 0 : _r.id)} data-v-e07f0220>\u76F4\u63A5\u8D2D\u4E70</a>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<a id="openConsultBtn2" href="javascript:;" class="top-online-contact" data-v-e07f0220>\u5728\u7EBF\u7559\u8A00</a><a class="top-n-p" href="javascript:;" style="${ssrRenderStyle({ "cursor": "pointer" })}" data-v-e07f0220>\u83B7\u53D6\u6700\u4F4E\u62A5\u4EF7</a></div></div></section><div class="leftm" data-v-e07f0220><div class="fl-clr mt_20" data-v-e07f0220><div class="column_left" data-v-e07f0220><div class="business-card" data-v-e07f0220><div class="title-level xmt" data-v-e07f0220><span data-v-e07f0220>${ssrInterpolate(Number((_s = unref(sinfo)) == null ? void 0 : _s.type_id) === 2 ? "\u4F01\u4E1A\u7528\u6237" : "\u4E2A\u4EBA\u7528\u6237")}</span></div><div class="company-info" data-v-e07f0220><span class="company-name" data-v-e07f0220>${ssrInterpolate((_t = unref(sinfo)) == null ? void 0 : _t.name)}</span><span class="company-cert" data-v-e07f0220>\u6CE8\u518C\u65F6\u95F4 \u7B2C<i data-v-e07f0220>1</i>\u5E74</span><ul data-v-e07f0220><li class="zizhi" data-v-e07f0220>${ssrInterpolate(Number((_u = unref(sinfo)) == null ? void 0 : _u.type_id) === 2 ? "\u5DF2\u6838\u9A8C\u4F01\u4E1A\u8425\u4E1A\u6267\u7167" : "\u5DF2\u5B9E\u540D\u8BA4\u8BC1")}</li></ul></div><div class="company-contact" data-v-e07f0220><ul data-v-e07f0220><li class="fl-clr" data-v-e07f0220><label data-v-e07f0220>\u8054\u7CFB\u4EBA\uFF1A</label><span data-v-e07f0220><em data-v-e07f0220>${ssrInterpolate(((_v = unref(uinfo)) == null ? void 0 : _v.contacts) || ((_w = unref(sinfo)) == null ? void 0 : _w.contacts))}</em></span></li><li class="fl-clr" data-v-e07f0220><label data-v-e07f0220>\u6240\u5728\u5730\u533A\uFF1A</label><span data-v-e07f0220>${ssrInterpolate((_x = unref(sinfo)) == null ? void 0 : _x.address)}</span></li><li class="fl-clr" data-v-e07f0220><label data-v-e07f0220>\u7B80\u4ECB\uFF1A</label><span data-v-e07f0220>${ssrInterpolate((_y = unref(sinfo)) == null ? void 0 : _y.desc)}</span></li></ul></div><div class="btn-box" data-v-e07f0220><a href="javascript:;" style="${ssrRenderStyle({ "cursor": "pointer", "color": "#fff" })}" data-v-e07f0220>\u83B7\u53D6\u6700\u4F4E\u62A5\u4EF7</a><a id="openConsultBtn" href="javascript:;" class="online-contact" data-v-e07f0220>\u5728\u7EBF\u7559\u8A00</a></div></div><div class="column_box mt_10" data-v-e07f0220><div class="column_title" data-v-e07f0220>\u4EA7\u54C1\u5206\u7C7B</div><ul class="supply_ul" data-v-e07f0220><!--[-->`);
        ssrRenderList(unref(slist), (s) => {
          _push(`<li data-v-e07f0220><div class="t hover" data-v-e07f0220><span data-v-e07f0220></span>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            rel: "Nofollow",
            to: `/supply?cid=${s.id}`,
            title: s.name,
            "data-scode": "60638"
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
          _push(`</div></li>`);
        });
        _push(`<!--]--></ul></div><div class="column_box mt_10" data-v-e07f0220><div class="column_title" data-v-e07f0220>\u4EA7\u54C1\u63A8\u8350</div><ul class="recommend_ul" data-v-e07f0220><!--[-->`);
        ssrRenderList(unref(lists), (p) => {
          _push(`<li data-v-e07f0220>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/supply/${p.id}`,
            target: "_blank",
            title: p.title,
            "data-scode": "60639"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<img class="img lazy-load"${ssrRenderAttr("src", ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(p.pics) || p.pic || noPic)}${ssrRenderAttr("alt", p.title)} style="${ssrRenderStyle({ "display": "inline" })}" data-v-e07f0220${_scopeId}><i class="video-icon" data-v-e07f0220${_scopeId}></i>`);
              } else {
                return [
                  createVNode("img", {
                    class: "img lazy-load",
                    src: ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(p.pics) || p.pic || noPic,
                    alt: p.title,
                    style: { "display": "inline" }
                  }, null, 8, ["src", "alt"]),
                  createVNode("i", { class: "video-icon" })
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<p class="jg" data-v-e07f0220>${ssrInterpolate(Number(p.price) > 0 ? `\uFFE5${p.price}` : "\u9762\u8BAE")}</p><p class="wz" data-v-e07f0220>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/supply/${p.id}`,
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
          _push(`</p></li>`);
        });
        _push(`<!--]--></ul></div><div class="column_box mt_10" data-v-e07f0220><div class="column_txt" data-v-e07f0220> \u672C\u9875\u4FE1\u606F\u4E3A${ssrInterpolate((_z = unref(sinfo)) == null ? void 0 : _z.name)}\u4E3A\u60A8\u63D0\u4F9B\u7684&quot;<a href="javascript:;"${ssrRenderAttr("title", (_A = unref(info)) == null ? void 0 : _A.title)} data-v-e07f0220>${ssrInterpolate((_B = unref(info)) == null ? void 0 : _B.title)}\u53EF\u63D0\u4F9B\u62A5\u5173\u5355</a>&quot;\u4EA7\u54C1\u4FE1\u606F\uFF0C\u5982\u60A8\u60F3\u4E86\u89E3\u66F4\u591A\u5173\u4E8E&quot;<span class="f-bold" data-v-e07f0220><a href="javascript:;"${ssrRenderAttr("title", (_C = unref(info)) == null ? void 0 : _C.title)} data-v-e07f0220>${ssrInterpolate((_D = unref(info)) == null ? void 0 : _D.title)}\u53EF\u63D0\u4F9B\u62A5\u5173\u5355</a></span>&quot;\u4EF7\u683C\u3001\u578B\u53F7\u3001\u5382\u5BB6\u8BF7\u8054\u7CFB\u5382\u5BB6\uFF0C\u6216\u7ED9\u5382\u5BB6\u7559\u8A00\u3002 </div></div></div><div class="column_right pt_60" data-v-e07f0220><div class="product_nav fl-clr float_nav" data-v-e07f0220><div class="sign_left xmt_big" data-v-e07f0220><i data-v-e07f0220></i></div><div id="menu" class="nav_box" data-v-e07f0220><a class="menu_a hover" href="#a1" name="a1" title="\u4EA7\u54C1\u4FE1\u606F" data-v-e07f0220>\u4EA7\u54C1\u4FE1\u606F<span data-v-e07f0220></span></a><a class="menu_a" href="#a2" name="a2" title="\u4F9B\u5E94\u5546\u4FE1\u606F" data-v-e07f0220>\u4F9B\u5E94\u5546\u4FE1\u606F<span data-v-e07f0220></span></a><a class="menu_a" href="#a3" name="a3" title="\u8054\u7CFB\u65B9\u5F0F" data-v-e07f0220>\u8054\u7CFB\u65B9\u5F0F<span data-v-e07f0220></span></a></div><span class="Update_time" data-v-e07f0220>\u66F4\u65B0\u65F6\u95F4 : ${ssrInterpolate(fmtDateTime((_E = unref(info)) == null ? void 0 : _E.up_time))}</span></div><div id="content_a" class="column_r_box" data-v-e07f0220><div class="category_an" data-v-e07f0220><a id="a1" class="name_a" data-v-e07f0220></a><div class="specifications" data-v-e07f0220><table class="spec-table" data-v-e07f0220><tr data-v-e07f0220><td class="spec-item" data-v-e07f0220><span class="spec-title" data-v-e07f0220>\u662F\u5426\u8FDB\u53E3\uFF1A</span><span class="spec-desc" data-v-e07f0220>\u5426</span></td><td class="spec-item" data-v-e07f0220><span class="spec-title" data-v-e07f0220>\u4EA7\u5730\uFF1A</span><span class="spec-desc" data-v-e07f0220>${ssrInterpolate(((_F = unref(info)) == null ? void 0 : _F.chandi) || "---")}</span></td></tr><tr data-v-e07f0220><td class="spec-item" data-v-e07f0220><span class="spec-title" data-v-e07f0220>\u578B\u53F7\uFF1A</span><span class="spec-desc" data-v-e07f0220>${ssrInterpolate(((_G = unref(info)) == null ? void 0 : _G.sku) || "---")}</span></td><td class="spec-item" data-v-e07f0220><span class="spec-title" data-v-e07f0220>\u54C1\u724C\uFF1A</span><span class="spec-desc" data-v-e07f0220>${ssrInterpolate(((_H = unref(info)) == null ? void 0 : _H.brand) || "---")}</span></td></tr><tr data-v-e07f0220><td class="spec-item" data-v-e07f0220><span class="spec-title" data-v-e07f0220>\u8BA2\u8D27\u53F7\uFF1A</span><span class="spec-desc" data-v-e07f0220>${ssrInterpolate(((_I = unref(info)) == null ? void 0 : _I.dhh) || "---")}</span></td><td class="spec-item" data-v-e07f0220><span class="spec-title" data-v-e07f0220>\u8D27\u53F7\uFF1A</span><span class="spec-desc" data-v-e07f0220>${ssrInterpolate(((_J = unref(info)) == null ? void 0 : _J.hh) || "---")}</span></td></tr></table></div><div class="intro fl-clr" data-v-e07f0220>${(_L = (_K = unref(info)) == null ? void 0 : _K.content) != null ? _L : ""}</div></div><div class="category_title" data-v-e07f0220><span data-v-e07f0220>\u4F9B\u5E94\u5546\u4FE1\u606F<em data-v-e07f0220></em></span><i data-v-e07f0220></i></div><div class="category_an" data-v-e07f0220><a id="a2" class="name_a" data-v-e07f0220></a><div class="vendor_show" data-v-e07f0220><img class="ing lazy-load-other"${ssrRenderAttr("src", ((_M = unref(sinfo)) == null ? void 0 : _M.shop_logo) || img("cs4.jpg"))} data-v-e07f0220><div class="vendor_title" data-v-e07f0220><span data-v-e07f0220><a href="javascript:;" target="_blank"${ssrRenderAttr("title", (_N = unref(sinfo)) == null ? void 0 : _N.name)} data-scode="60630" data-v-e07f0220>${ssrInterpolate((_O = unref(sinfo)) == null ? void 0 : _O.name)}</a></span></div><div class="vendor_txt" data-v-e07f0220><h3 data-v-e07f0220>${ssrInterpolate((_P = unref(sinfo)) == null ? void 0 : _P.desc)}</h3></div><a href="javascript:;" class="more_a" style="${ssrRenderStyle({ "display": "none" })}" title="\u67E5\u770B\u66F4\u591A" data-v-e07f0220>\u67E5\u770B\u66F4\u591A &gt;</a></div></div><div class="category_title" data-v-e07f0220><span data-v-e07f0220>\u8054\u7CFB\u65B9\u5F0F<em data-v-e07f0220></em></span><i data-v-e07f0220></i></div><div class="category_an fl-clr" data-v-e07f0220><a id="a3" class="name_a" data-v-e07f0220></a><div class="contact_left" data-v-e07f0220><div class="personal_xx" data-v-e07f0220><div class="txx_img" data-v-e07f0220><img class="lazy-load-other"${ssrRenderAttr("src", (_Q = unref(sinfo)) == null ? void 0 : _Q.shop_logo)} data-v-e07f0220></div><div class="personal_top" data-v-e07f0220><div class="tinfo" data-v-e07f0220><span data-v-e07f0220><p data-v-e07f0220>\u8054\u7CFB\u4EBA\uFF1A</p>${ssrInterpolate(((_R = unref(uinfo)) == null ? void 0 : _R.contacts) || ((_S = unref(sinfo)) == null ? void 0 : _S.contacts))}</span><br data-v-e07f0220><span data-v-e07f0220><p data-v-e07f0220>\u7535\u8BDD\uFF1A</p>${ssrInterpolate(((_T = unref(uinfo)) == null ? void 0 : _T.phone) || ((_U = unref(sinfo)) == null ? void 0 : _U.phone))}</span><br data-v-e07f0220><span data-v-e07f0220><p data-v-e07f0220>\u5730\u5740\uFF1A</p>${ssrInterpolate((_V = unref(sinfo)) == null ? void 0 : _V.address)}</span></div></div><i data-v-e07f0220></i></div></div></div></div><div class="product_tj product_tjright mt_20" data-v-e07f0220><div class="t" data-v-e07f0220>\u4EA7\u54C1\u63A8\u8350</div><ul class="ul fl-clr" data-v-e07f0220><!--[-->`);
        ssrRenderList(unref(lists), (p) => {
          _push(`<li data-v-e07f0220>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/supply/${p.id}`,
            target: "_blank",
            title: p.title,
            "data-scode": "60635"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<img class="img lazy-load"${ssrRenderAttr("src", ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(p.pics) || p.pic || noPic)}${ssrRenderAttr("alt", p.title)} data-v-e07f0220${_scopeId}><i class="video-icon" data-v-e07f0220${_scopeId}></i>`);
              } else {
                return [
                  createVNode("img", {
                    class: "img lazy-load",
                    src: ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(p.pics) || p.pic || noPic,
                    alt: p.title
                  }, null, 8, ["src", "alt"]),
                  createVNode("i", { class: "video-icon" })
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<p class="jg" data-v-e07f0220>\uFFE5<span data-v-e07f0220>${ssrInterpolate(p.price)}</span></p><p class="wz" data-v-e07f0220>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/supply/${p.id}`,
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
          _push(`</p></li>`);
        });
        _push(`<!--]--></ul></div></div></div></div><div class="warn_wrap mt_10" data-v-e07f0220><div class="warn fl-clr" data-v-e07f0220><div class="warn-pic fl-left" data-v-e07f0220></div><div class="warn-detail-rig fl-right fl-clr" data-v-e07f0220><dl class="fl-clr" data-v-e07f0220><dt data-v-e07f0220>\u514D\u8D23\u58F0\u660E\uFF1A</dt><dd data-v-e07f0220>\u672C\u9875\u9762\u6240\u5C55\u73B0\u7684 <a href="javascript:;"${ssrRenderAttr("title", (_W = unref(info)) == null ? void 0 : _W.title)} data-v-e07f0220>${ssrInterpolate((_X = unref(info)) == null ? void 0 : _X.title)}\u53EF\u63D0\u4F9B\u62A5\u5173\u5355</a> \u4FE1\u606F\u53CA\u5176\u4ED6\u76F8\u5173\u63A8\u8350\u4FE1\u606F\uFF0C\u5747\u6765\u6E90\u4E8E\u5176\u5BF9\u5E94\u7684\u5546\u94FA\uFF0C\u4FE1\u606F\u7684\u771F\u5B9E\u6027\u3001\u51C6\u786E\u6027\u548C\u5408\u6CD5\u6027\u7531\u8BE5\u4FE1\u606F\u7684\u6765\u6E90\u5546\u94FA\u6240\u5C5E\u4F01\u4E1A\u5B8C\u5168\u8D1F\u8D23\u3002\u4F9B\u5E94\u5546\u7F51\u5BF9\u6B64\u4E0D\u627F\u62C5\u4EFB\u4F55\u4FDD\u8BC1\u8D23\u4EFB\u3002</dd></dl><dl class="fl-clr" data-v-e07f0220><dt data-v-e07f0220>\u53CB\u60C5\u63D0\u9192\uFF1A</dt><dd data-v-e07f0220>\u5EFA\u8BAE\u60A8\u5728\u8D2D\u4E70\u76F8\u5173\u4EA7\u54C1\u524D\u52A1\u5FC5\u786E\u8BA4\u4F9B\u5E94\u5546\u8D44\u8D28\u53CA\u4EA7\u54C1\u8D28\u91CF\uFF0C\u8FC7\u4F4E\u7684\u4EF7\u683C\u6709\u53EF\u80FD\u662F\u865A\u5047\u4FE1\u606F\uFF0C\u8BF7\u8C28\u614E\u5BF9\u5F85\uFF0C\u8C28\u9632\u6B3A\u8BC8\u884C\u4E3A\u3002</dd></dl></div></div></div></div>`);
      }
      _push(`<div id="priceModalOverlay" class="price-modal-overlay" style="${ssrRenderStyle({ display: unref(priceOpen) ? "block" : "none" })}" data-v-e07f0220></div><div id="priceModalContainer" class="price-modal-container" style="${ssrRenderStyle({ display: unref(priceOpen) ? "block" : "none" })}" data-v-e07f0220><div class="price-modal-content" data-v-e07f0220><div class="price-modal-header" data-v-e07f0220><p class="price-modal-title" data-v-e07f0220>\u83B7\u53D6\u6700\u4F4E\u62A5\u4EF7</p><span id="priceModalCloser" class="price-modal-closer" data-v-e07f0220>\xD7</span></div><div class="price-modal-body" data-v-e07f0220><form id="getPrice_form" name="getPrice_form" data-v-e07f0220><ul style="${ssrRenderStyle({ "list-style": "none", "padding": "0" })}" data-v-e07f0220><li style="${ssrRenderStyle({ "margin-bottom": "15px" })}" data-v-e07f0220><label data-v-e07f0220>\u91C7\u8D2D\u4EA7\u54C1</label><input id="proname"${ssrRenderAttr("value", unref(priceForm).title)} class="txt" name="title" type="text" placeholder="\u8BF7\u8F93\u5165\u4EA7\u54C1\u6807\u9898" data-v-e07f0220></li><li style="${ssrRenderStyle({ "margin-bottom": "15px" })}" data-v-e07f0220><label data-v-e07f0220>\u91C7\u8D2D\u6570\u91CF</label><input id="proamount"${ssrRenderAttr("value", unref(priceForm).buyamount)} class="txt" name="buyamount" type="text" placeholder="\u8BF7\u9009\u62E9\u91C7\u8D2D\u4EA7\u54C1\u6570" data-v-e07f0220></li><li style="${ssrRenderStyle({ "margin-bottom": "15px" })}" data-v-e07f0220><label data-v-e07f0220>\u8054\u7CFB\u7535\u8BDD</label><input id="phonenum"${ssrRenderAttr("value", unref(priceForm).phone)} class="txt" name="phone" type="text" placeholder="\u8BF7\u586B\u5199\u8054\u7CFB\u7535\u8BDD\u65B9\u4FBF\u5546\u5BB6\u8054\u7CFB\u60A8" data-v-e07f0220></li></ul></form></div><div class="price-modal-footer" data-v-e07f0220><div data-v-e07f0220><button type="button" class="price-modal-btn price-modal-btn-default" data-v-e07f0220>\u6682\u4E0D\u9700\u8981</button><button type="button" class="price-modal-btn price-modal-btn-primary" data-v-e07f0220>\u83B7\u53D6\u62A5\u4EF7</button></div><div class="terms-wrap" data-v-e07f0220><div data-v-e07f0220><label class="check-box checked" data-v-e07f0220><input id="termsCheckbox" type="checkbox" checked data-v-e07f0220>\xA0\xA0\u540C\u610F </label>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "terms-link",
        to: "/article/help",
        target: "_blank"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u300A\u670D\u52A1\u6761\u6B3E\u300B`);
          } else {
            return [
              createTextVNode("\u300A\u670D\u52A1\u6761\u6B3E\u300B")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`\u5E76\u5141\u8BB8\u63A8\u8350\u66F4\u591A\u4F9B\u5E94\u5546\u4E3A\u60A8\u670D\u52A1 </div></div></div></div></div><div id="consultOverlay" class="consult-overlay" style="${ssrRenderStyle({ display: unref(consultOpen) ? "block" : "none" })}" data-v-e07f0220></div><div id="consultContainer" class="consult-container" style="${ssrRenderStyle({ display: unref(consultOpen) ? "block" : "none" })}" data-v-e07f0220><div class="consult-content" data-v-e07f0220><div class="consult-header" data-v-e07f0220><div class="consult-title" data-v-e07f0220>\u5728\u7EBF\u7559\u8A00\u54A8\u8BE2</div><div id="consultClose" class="consult-close" data-v-e07f0220>\xD7</div><input id="entityId2" type="hidden" name="entityId"${ssrRenderAttr("value", (_Y = unref(info)) == null ? void 0 : _Y.id)} data-v-e07f0220></div><form id="consultForm" data-v-e07f0220><div class="form-group" data-v-e07f0220><label class="form-label" data-v-e07f0220>\u60A8\u7684\u59D3\u540D</label><input id="userName"${ssrRenderAttr("value", unref(consultForm).name)} class="form-input" type="text" data-v-e07f0220></div><div class="form-group" data-v-e07f0220><label class="form-label" data-v-e07f0220>\u8054\u7CFB\u7535\u8BDD</label><input id="userPhone"${ssrRenderAttr("value", unref(consultForm).phone)} class="form-input" type="text" data-v-e07f0220></div><div class="form-group" data-v-e07f0220><label class="form-label" data-v-e07f0220>\u7559\u8A00\u5185\u5BB9</label><textarea id="message" class="form-input" data-v-e07f0220>${ssrInterpolate(unref(consultForm).message)}</textarea></div><div class="button-group" data-v-e07f0220><button type="button" class="btn btn-default" data-v-e07f0220>\u53D6\u6D88</button><button type="submit" class="btn btn-primary" data-v-e07f0220>\u63D0\u4EA4\u7559\u8A00</button></div></form></div></div><!--]-->`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/supply/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-e07f0220"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-CSGOdspd.mjs.map
