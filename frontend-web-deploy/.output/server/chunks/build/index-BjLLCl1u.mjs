import { e as _export_sfc, u as useRoute, h as useRouter, a as useAuth, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, ref, reactive, withAsyncContext, watch, unref, mergeProps, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderStyle, ssrRenderAttr, ssrRenderComponent, ssrInterpolate, ssrRenderClass, ssrRenderList, ssrIncludeBooleanAttr, ssrLooseContain } from 'vue/server-renderer';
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
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("bom");
    const route = useRoute();
    useRouter();
    const { loggedIn } = useAuth();
    useCart();
    const img = (n) => `/statics/home/default/image/${n}`;
    const bom = computed(() => String(route.query.bom || ""));
    const bomCode = ref("");
    const bomData = ref(null);
    const list = ref([]);
    const count = ref(0);
    const nocount = ref(0);
    const tcount = ref(0);
    const error = ref("");
    const uploadMsg = ref("");
    const selected = ref([]);
    const qty = reactive({});
    const replaceOpen = ref(false);
    const searchKey = ref("");
    const searchList = ref([]);
    async function loadBom() {
      var _a;
      error.value = "";
      try {
        const d = await apiGet("/api/webBom/detail", { bom: bom.value });
        bomData.value = d.bomData || null;
        list.value = d.list || [];
        count.value = d.count || 0;
        nocount.value = d.nocount || 0;
        tcount.value = d.tcount || 0;
        selected.value = [];
        for (const c of list.value) {
          if ((_a = c == null ? void 0 : c.list) == null ? void 0 : _a.id) qty[c.keys] = Number(c.list.goods_num || c.list.moq || 1);
        }
      } catch (e) {
        error.value = (e == null ? void 0 : e.message) || "BOM \u67E5\u8BE2\u5931\u8D25";
        list.value = [];
      }
    }
    function rowTotal(c) {
      var _a, _b, _c, _d;
      const unit = Number(((_a = c == null ? void 0 : c.list) == null ? void 0 : _a.cprice) || 0);
      const n = Number((_d = (_c = qty[c.keys]) != null ? _c : (_b = c == null ? void 0 : c.list) == null ? void 0 : _b.goods_num) != null ? _d : 0);
      return (unit * n).toFixed(2);
    }
    const selectedTotal = computed(() => {
      var _a, _b;
      let sum = 0;
      for (const c of list.value) {
        if (((_a = c == null ? void 0 : c.list) == null ? void 0 : _a.id) && selected.value.includes(c.list.id)) sum += Number(c.list.cprice || 0) * Number((_b = qty[c.keys]) != null ? _b : 1);
      }
      return sum.toFixed(2);
    });
    ref(null);
    useHead({ title: "BOM\u914D\u5355 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    if (bom.value) [__temp, __restore] = withAsyncContext(() => loadBom()), await __temp, __restore();
    watch(bom, (v) => {
      if (v) loadBom();
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b;
      const _component_NuxtLink = __nuxt_component_0;
      if (!unref(bom)) {
        _push(`<div${ssrRenderAttrs(mergeProps({ class: "replace" }, _attrs))} data-v-5a5452d4><div class="rep-ban ban-bgimg" data-v-5a5452d4><div class="container rep" style="${ssrRenderStyle({ "display": "none" })}" data-v-5a5452d4><div class="message-div" data-v-5a5452d4><h2 style="${ssrRenderStyle({ "color": "#fff" })}" data-v-5a5452d4>BOM\u667A\u80FD\u914D\u5355\uFF0C\u7ED9\u60A8\u6700\u4F18\u7684\u9009\u62E9\uFF0C\u4E00\u952E\u4E0B\u5355</h2><p data-v-5a5452d4><span data-v-5a5452d4><img${ssrRenderAttr("src", img("new_pic01.c11a3fc9.png"))} data-v-5a5452d4></span>\u6D77\u91CF\u73B0\u8D27\u5E93\u5B58\uFF0C\u4E00\u7AD9\u5F0F\u914D\u5355</p><p data-v-5a5452d4><span data-v-5a5452d4><img${ssrRenderAttr("src", img("new_pic02.dbb22caf.png"))} data-v-5a5452d4></span>\u667A\u80FD\u63A8\u8350\uFF0C\u4F18\u5148\u4FDD\u8BC1\u73B0\u8D27\u4E0E\u4F4E\u4EF7\uFF0C\u7701\u65F6\u7701\u529B</p><p data-v-5a5452d4><span data-v-5a5452d4><img${ssrRenderAttr("src", img("new_pic03.c12acd62.png"))} data-v-5a5452d4></span>\u968F\u610F\u5207\u6362\u641C\u7D22\u6761\u4EF6\uFF0C\u5FEB\u901F\u540C\u6B65\u5339\u914D\u7ED3\u679C</p></div></div></div><div class="container rep" data-v-5a5452d4><div class="rep-box bbbm" data-v-5a5452d4><div class="rep-form" data-v-5a5452d4>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "manage-bom",
          to: "/user/bom"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u7BA1\u7406BOM\u5217\u8868`);
            } else {
              return [
                createTextVNode("\u7BA1\u7406BOM\u5217\u8868")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<form id="allProjectFrom" name="allProjectFrom" action="#" method="post" data-v-5a5452d4><div class="upload-div" data-v-5a5452d4><div class="upload-wrapper" data-v-5a5452d4><div class="layui-col-md12" data-v-5a5452d4><div class="layui-card" data-v-5a5452d4><div class="layui-card-body" data-v-5a5452d4><div id="test-upload-drag" class="layui-upload-drag" data-v-5a5452d4><span class="bombnt" data-v-5a5452d4>\u4E0A\u4F20BOM\u8868</span><p data-v-5a5452d4>\u70B9\u51FB\u6216\u5C06EXCEL\u6587\u4EF6\u62D6\u62FD\u5230\u6B64\u5904</p></div></div></div></div></div><div class="require" data-v-5a5452d4><p data-v-5a5452d4>\u8981\u6C42\uFF1A <i class="icontwo icon-wenjian" data-v-5a5452d4></i><a href="/statics/excel/bom.xlsx" class="download-bom" data-v-5a5452d4>\u4E0B\u8F7DBOM\u8868\u6A21\u7248</a></p><p data-v-5a5452d4>\u6587\u4EF6\u5FC5\u987B\u662Fxls\u3001xlsx\u3001csv\u683C\u5F0F</p><p data-v-5a5452d4>\u6587\u4EF6\u5927\u5C0F\u5FC5\u987B\u5C0F\u4E8E4MB</p><p data-v-5a5452d4>\u652F\u6301\u7535\u5B50\u5143\u4EF6\u4E4B\u5BB6\u7684\u5546\u54C1\u7F16\u53F7\u7CBE\u786E\u641C\u7D22</p><p data-v-5a5452d4>\u4E3A\u4E86\u83B7\u5F97\u66F4\u597D\u7684BOM\u641C\u7D22\u4F53\u9A8C\uFF0C\u60A8\u53EF\u4EE5\u53C2\u8003\u6A21\u677F\u4FEE\u6539</p></div></div></form><input type="file" accept=".xls,.xlsx,.csv" style="${ssrRenderStyle({ "display": "none" })}" data-v-5a5452d4><div class="rep-code" style="${ssrRenderStyle({ "margin-top": "16px" })}" data-v-5a5452d4><input${ssrRenderAttr("value", unref(bomCode))} class="layui-input inp" placeholder="\u6216\u8F93\u5165BOM\u7F16\u53F7\u67E5\u8BE2" data-v-5a5452d4><span class="ser" data-v-5a5452d4>\u67E5\u8BE2</span></div>`);
        if (unref(uploadMsg)) {
          _push(`<p class="muted" style="${ssrRenderStyle({ "margin-top": "10px" })}" data-v-5a5452d4>${ssrInterpolate(unref(uploadMsg))}</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="clear" data-v-5a5452d4></div></div></div></div></div>`);
      } else {
        _push(`<div${ssrRenderAttrs(mergeProps({ class: "bomRes" }, _attrs))} data-v-5a5452d4><div class="bomHdPos" data-v-5a5452d4><div class="bomHd" style="${ssrRenderStyle(unref(loggedIn) ? {} : { background: "#c9c9c9" })}" data-v-5a5452d4><div class="container bomHdCon" data-v-5a5452d4><h1 class="bomHdCap" data-v-5a5452d4><span data-v-5a5452d4>${ssrInterpolate((_a = unref(bomData)) == null ? void 0 : _a.name)}</span><i class="iconfont icon-bianji2" data-v-5a5452d4></i></h1><div class="progress-bar is-show" data-v-5a5452d4>BOM\u7F16\u53F7\uFF1A<span id="bom" data-v-5a5452d4>${ssrInterpolate((_b = unref(bomData)) == null ? void 0 : _b.bh)}</span></div><button id="bom_export" class="fr btn btn-default ft" data-v-5a5452d4><i class="layui-icon" data-v-5a5452d4>\uE61E</i>\u5BFC\u51FA\u62A5\u4EF7\u7ED3\u679C</button><button id="reuplaod" class="fr btn btn-default ft" data-v-5a5452d4><i class="layui-icon" data-v-5a5452d4>\uE681</i> \u91CD\u65B0\u4E0A\u4F20BOM</button>`);
        if (!unref(loggedIn)) {
          _push(`<div class="noLogin onLogin" data-v-5a5452d4>\u767B\u9646\u540E\uFF0C\u67E5\u770B\u6240\u6709</div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div></div><input type="file" accept=".xls,.xlsx,.csv" style="${ssrRenderStyle({ "display": "none" })}" data-v-5a5452d4>`);
        if (unref(error)) {
          _push(`<p class="text-danger" style="${ssrRenderStyle({ "padding": "12px 0" })}" data-v-5a5452d4>${ssrInterpolate(unref(error))}</p>`);
        } else {
          _push(`<!---->`);
        }
        if (!unref(loggedIn)) {
          _push(`<div class="ovfHide" data-v-5a5452d4></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="bomLst" data-v-5a5452d4><div class="bomLst_hd" style="${ssrRenderStyle({ "width": "100%" })}" data-v-5a5452d4><table data-v-5a5452d4><tbody data-v-5a5452d4><tr data-v-5a5452d4><td class="filtrate-td" style="${ssrRenderStyle({ "display": "none" })}" data-v-5a5452d4><label class="m-radio is-checked" data-v-5a5452d4><input name="matching" type="radio" value="0" data-v-5a5452d4><span data-v-5a5452d4>\xA0\u5E93\u5B58\u4F18\u5148\u5339\u914D</span></label><label class="m-radio" data-v-5a5452d4><input name="matching" type="radio" value="1" data-v-5a5452d4><span data-v-5a5452d4>\xA0\u4EF7\u683C\u4F18\u5148\u5339\u914D</span></label><button class="btn btn-default" type="button" data-v-5a5452d4>\u91CD\u65B0\u5339\u914D </button></td><td data-v-5a5452d4></td><td class="is-nbr" style="${ssrRenderStyle({ "text-align": "right" })}" data-v-5a5452d4> \u5DF2\u9009\u62E9<span class="text-warning" id="onum" data-v-5a5452d4>${ssrInterpolate(unref(selected).length)}</span>\u4EF6 \xA0\xA0 \u603B\u4EF7\uFF1A<span class="text-danger" data-v-5a5452d4>\uFFE5<em class="fs-18 text-bold" id="oprice" data-v-5a5452d4>${ssrInterpolate(unref(selectedTotal))}</em></span> \xA0\xA0 <button class="${ssrRenderClass([{ onLogin: !unref(loggedIn) }, "btn btn-warning bomRes_add"])}" data-v-5a5452d4>\u52A0\u5165\u8D2D\u7269\u8F66</button></td></tr></tbody></table></div><div class="table-tab" data-v-5a5452d4><table data-v-5a5452d4><tbody data-v-5a5452d4><tr data-v-5a5452d4><td data-v-5a5452d4><ul class="bomTabs" data-v-5a5452d4><li class="is-active" data-v-5a5452d4>\u5168\u90E8\u5143\u4EF6(<em data-v-5a5452d4>${ssrInterpolate(unref(count))}</em>)</li><li style="${ssrRenderStyle({ "cursor": "text", "display": "none" })}" data-v-5a5452d4>\u63A8\u8350\u5546\u54C1(<em data-v-5a5452d4>${ssrInterpolate(unref(tcount))}</em>)</li><li style="${ssrRenderStyle({ "cursor": "text", "display": "none" })}" data-v-5a5452d4>\u65E0\u6CD5\u5339\u914D(<em data-v-5a5452d4>${ssrInterpolate(unref(nocount))}</em>)</li><li style="${ssrRenderStyle({ "cursor": "text", "display": "none" })}" data-v-5a5452d4>\u5E93\u5B58\u4E0D\u8DB3(<em data-v-5a5452d4>0</em>)</li><li style="${ssrRenderStyle({ "cursor": "text", "display": "none" })}" data-v-5a5452d4>\u8D77\u8BA2\u91CF\u9650\u5236(<em data-v-5a5452d4>0</em>)</li></ul></td><td style="${ssrRenderStyle({ "text-align": "right", "float": "right", "margin-top": "10px", "font-size": "14px" })}" data-v-5a5452d4><a class="operation-btn editNum" href="javascript:" style="${ssrRenderStyle({ "display": "none" })}" data-v-5a5452d4><i class="layui-icon" data-v-5a5452d4>\uE6B2</i>\u4FEE\u6539\u91C7\u8D2D\u6570\u91CF<span data-v-5a5452d4></span></a><a class="operation-btn" href="javascript:" data-v-5a5452d4><i class="layui-icon" data-v-5a5452d4>\uE654</i>\u65B0\u589E\u7269\u6599</a></td></tr></tbody></table></div><table class="bomLstTab" cellpadding="0" cellspacing="0" data-v-5a5452d4><thead data-v-5a5452d4><tr data-v-5a5452d4><th width="60" data-v-5a5452d4>#</th><th width="300" data-v-5a5452d4><div class="bomLstTab_th is-chk" style="${ssrRenderStyle({ "max-width": "280px" })}" data-v-5a5452d4><h2 data-v-5a5452d4>\u9700\u6C42\u578B\u53F7/\u53C2\u6570</h2></div></th><th width="75" data-v-5a5452d4>\u9700\u6C42\u54C1\u724C</th><th width="80" data-v-5a5452d4><div class="bomLstTab_th" style="${ssrRenderStyle({ "width": "80px" })}" data-v-5a5452d4><h2 data-v-5a5452d4>\u9700\u6C42\u6570\u91CF</h2></div></th><th class="orange-th orange-left" width="180" data-v-5a5452d4>\u63A8\u8350\u5546\u54C1</th><th class="orange-th" width="360" data-v-5a5452d4>\u53C2\u6570</th><th class="orange-th" width="100" data-v-5a5452d4>\u8D2D\u4E70\u6570\u91CF</th><th class="orange-th" width="80" data-v-5a5452d4>\u8D77\u8BA2\u91CF</th><th class="orange-th" width="110" data-v-5a5452d4>\u5355\u4EF7</th><th class="orange-th" data-v-5a5452d4>\u5C0F\u8BA1</th><th class="orange-th" width="180" data-v-5a5452d4>\u64CD\u4F5C</th><th class="orange-th" width="80" data-v-5a5452d4>\u7ED3\u679C</th></tr></thead><tbody id="bomLstTbody" data-v-5a5452d4><!--[-->`);
        ssrRenderList(unref(list), (c) => {
          var _a2, _b2, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r;
          _push(`<tr${ssrRenderAttr("id", `o${c.keys}`)} data-v-5a5452d4><td class="v1" data-v-5a5452d4>${ssrInterpolate(c.keys)} `);
          if (c.list && c.list.id) {
            _push(`<input${ssrRenderAttr("id", `che${c.keys}`)}${ssrIncludeBooleanAttr(Array.isArray(unref(selected)) ? ssrLooseContain(unref(selected), c.list.id) : unref(selected)) ? " checked" : ""} type="checkbox"${ssrRenderAttr("data-key", c.keys)}${ssrRenderAttr("data-match", c.match === 1 ? 1 : 0)} class="ckOrder"${ssrRenderAttr("data-id", c.list.id)}${ssrRenderAttr("value", c.list.id)} data-v-5a5452d4>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</td><td class="v2" style="${ssrRenderStyle({ "position": "relative" })}" data-v-5a5452d4><div class="bomLst_ky" data-v-5a5452d4><span data-v-5a5452d4>${ssrInterpolate((_a2 = c.cont) == null ? void 0 : _a2.sku)} ${ssrInterpolate((_b2 = c.cont) == null ? void 0 : _b2.arr)}</span><br data-v-5a5452d4><i class="layui-icon icon-xiugai"${ssrRenderAttr("data-id", c.keys)} title="\u4FEE\u6539\u9700\u6C42" data-v-5a5452d4>\uE642</i></div></td><td class="v3" data-v-5a5452d4><div style="${ssrRenderStyle({ "word-break": "break-all" })}" data-v-5a5452d4>${ssrInterpolate((_c = c.cont) == null ? void 0 : _c.brand)}</div></td><td class="not-match v4" data-v-5a5452d4><p class="request-number" style="${ssrRenderStyle({ "word-break": "break-all" })}" data-v-5a5452d4>${ssrInterpolate((_d = c.cont) == null ? void 0 : _d.num)}</p></td>`);
          if (c.isn === 1) {
            _push(`<!--[--><td class="orange-left" style="${ssrRenderStyle({ "position": "relative" })}" data-v-5a5452d4><div class="bomLstTd_pro" style="${ssrRenderStyle({ "width": "150px" })}" data-v-5a5452d4><a class="sname" href="javascript:void(0);" data-v-5a5452d4><span class="${ssrRenderClass({ rednote: c.match !== 1 })}" data-v-5a5452d4>${ssrInterpolate((_e = c.list) == null ? void 0 : _e.sku)}</span></a><br data-v-5a5452d4><p class="text-ellipsis sbrand" data-v-5a5452d4><span data-v-5a5452d4>${ssrInterpolate((_f = c.list) == null ? void 0 : _f.brandname)}</span></p></div></td><td data-v-5a5452d4><div class="bomLstTd_attr" data-v-5a5452d4><div class="${ssrRenderClass({ rednote: c.match !== 1 })}" data-v-5a5452d4>${ssrInterpolate((_g = c.list) == null ? void 0 : _g.rule)}</div></div></td><td class="lstock" data-v-5a5452d4><div style="${ssrRenderStyle({ "width": "100px" })}" data-v-5a5452d4><input${ssrRenderAttr("id", `cnum${c.keys}`)}${ssrRenderAttr("value", unref(qty)[c.keys])}${ssrRenderAttr("data-price", (_h = c.list) == null ? void 0 : _h.cprice)}${ssrRenderAttr("data-key", c.keys)} class="form-control input-sm text-center count-input" type="text" data-v-5a5452d4><span class="stock" data-v-5a5452d4>\u5E93\u5B58: <em data-v-5a5452d4>${ssrInterpolate((_i = c.list) == null ? void 0 : _i.stock)}</em></span><br data-v-5a5452d4><span class="rnote" data-v-5a5452d4>${ssrInterpolate((_j = c.list) == null ? void 0 : _j.stocknote)}</span></div></td><td data-v-5a5452d4><div style="${ssrRenderStyle({ "width": "80px" })}" data-v-5a5452d4><span class="moqs" data-v-5a5452d4><em data-v-5a5452d4>${ssrInterpolate((_k = c.list) == null ? void 0 : _k.moq)}</em></span><br data-v-5a5452d4><span class="rnote" data-v-5a5452d4>${ssrInterpolate((_l = c.list) == null ? void 0 : _l.moqnote)}</span></div></td><td class="cprice" data-v-5a5452d4><div style="${ssrRenderStyle({ "width": "auto", "white-space": "nowrap" })}" data-v-5a5452d4><span class="text-warning" data-v-5a5452d4>\uFFE5${ssrInterpolate((_m = c.list) == null ? void 0 : _m.cprice)}</span><div class="proTriTable--hide" data-v-5a5452d4><i class="layui-icon" data-v-5a5452d4>\uE65E</i><div class="_priCon" data-v-5a5452d4><span class="caret--top is-empty" data-v-5a5452d4></span><table data-v-5a5452d4><thead data-v-5a5452d4><tr data-v-5a5452d4><th data-v-5a5452d4>\u9636\u68AF</th><th data-v-5a5452d4>\u5355\u4EF7</th></tr></thead><tbody data-v-5a5452d4><!--[-->`);
            ssrRenderList(((_n = c.list) == null ? void 0 : _n.listprice) || [], (pr, i) => {
              _push(`<tr data-v-5a5452d4><td data-v-5a5452d4>${ssrInterpolate(pr.num)}\uFF1A</td><td data-v-5a5452d4><span class="text-warning" data-v-5a5452d4>\uFFE5${ssrInterpolate(pr.price)}</span></td></tr>`);
            });
            _push(`<!--]--></tbody></table></div></div></div></td><td class="zprice" data-v-5a5452d4><span class="text-warning" style="${ssrRenderStyle({ "white-space": "nowrap" })}" data-v-5a5452d4>\uFFE5<i${ssrRenderAttr("id", `price${c.keys}`)} data-v-5a5452d4>${ssrInterpolate(rowTotal(c))}</i></span></td><td class="moq" data-v-5a5452d4><div class="bomLst_opbox" style="${ssrRenderStyle({ "white-space": "nowrap" })}" data-v-5a5452d4><a class="iconfont icon-replace" href="javascript:"${ssrRenderAttr("data-brand", (_o = c.cont) == null ? void 0 : _o.brand)}${ssrRenderAttr("data-arr", (_p = c.cont) == null ? void 0 : _p.arr)}${ssrRenderAttr("data-id", c.keys)}${ssrRenderAttr("data-sku", (_q = c.cont) == null ? void 0 : _q.sku)}${ssrRenderAttr("data-num", (_r = c.cont) == null ? void 0 : _r.num)} data-v-5a5452d4>\u66FF\u6362\u4EA7\u54C1 </a><button class="iconfont icon-delete" data-v-5a5452d4><i class="layui-icon" data-v-5a5452d4>\uE640</i></button></div></td><td class="matchres" data-v-5a5452d4>`);
            if (c.match !== 1) {
              _push(`<i class="layui-icon color-red" data-v-5a5452d4>\u1007</i>`);
            } else {
              _push(`<i class="layui-icon color-green" data-v-5a5452d4>\u1005</i>`);
            }
            _push(`</td><!--]-->`);
          } else {
            _push(`<!--[--><td class="orange-left" colspan="6" data-v-5a5452d4><div class="clearfix" data-v-5a5452d4><p style="${ssrRenderStyle({ "line-height": "54px" })}" data-v-5a5452d4><span class="fl text-danger" data-v-5a5452d4>\u65E0\u6CD5\u5339\u914D\u578B\u53F7\uFF0C</span><a class="fl" href="javascript:" data-v-5a5452d4>\u8BF7\u4FEE\u6539\u9700\u6C42\u578B\u53F7/\u53C2\u6570</a></p></div></td><td class="moq" data-v-5a5452d4><div class="bomLst_opbox" style="${ssrRenderStyle({ "white-space": "nowrap" })}" data-v-5a5452d4><button class="iconfont icon-delete" data-v-5a5452d4><i class="layui-icon" data-v-5a5452d4>\uE640</i></button></div></td><!--]-->`);
          }
          _push(`</tr>`);
        });
        _push(`<!--]--></tbody></table></div><div class="com-diaBg" style="${ssrRenderStyle({ display: unref(replaceOpen) ? "block" : "none" })}" data-v-5a5452d4><div class="bomProDia" data-v-5a5452d4><a class="com-diaClose icon-x iconfont" href="javascript:void(0);" data-v-5a5452d4><i class="layui-icon" data-v-5a5452d4>\u1006</i></a><h1 data-v-5a5452d4>\u66FF\u6362\u5546\u54C1</h1><div class="bomProDia_con" data-v-5a5452d4><div class="text-center" data-v-5a5452d4><div class="bomProDia_srh" data-v-5a5452d4><input id="searchKey"${ssrRenderAttr("value", unref(searchKey))} placeholder="\u8BF7\u8F93\u5165\u4EA7\u54C1\u578B\u53F7\u6216\u76F8\u5173\u4FE1\u606F" type="text" data-v-5a5452d4><button id="searchBnt" type="button" data-v-5a5452d4>\u641C\u7D22</button></div></div><div class="bomProDia_wrp" data-v-5a5452d4><table class="c-table-pro is-dia" data-v-5a5452d4><thead data-v-5a5452d4><tr data-v-5a5452d4><th style="${ssrRenderStyle({ "text-align": "center" })}" width="216" data-v-5a5452d4>\u63A8\u8350\u5546\u54C1</th><th style="${ssrRenderStyle({ "text-align": "center" })}" width="336" data-v-5a5452d4>\u53C2\u6570</th><th style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>\u5E93\u5B58</th><th style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>\u5355\u4EF7</th><th style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>\u8D77\u8BA2\u91CF</th><th style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>\u7ED3\u679C</th><th style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>\u64CD\u4F5C</th></tr></thead><tbody id="searchBody" data-v-5a5452d4><!--[-->`);
        ssrRenderList(unref(searchList), (r, i) => {
          _push(`<tr data-v-5a5452d4><td style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>${ssrInterpolate(r.sku)}</td><td style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>${ssrInterpolate(r.rule)}</td><td style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>${ssrInterpolate(r.stock)}</td><td style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>\uFFE5${ssrInterpolate(r.cprice)}</td><td style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>${ssrInterpolate(r.moq)}</td><td style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4>`);
          if (r.match !== 1) {
            _push(`<i class="layui-icon color-red" data-v-5a5452d4>\u1007</i>`);
          } else {
            _push(`<i class="layui-icon color-green" data-v-5a5452d4>\u1005</i>`);
          }
          _push(`</td><td style="${ssrRenderStyle({ "text-align": "center" })}" data-v-5a5452d4><a href="javascript:;" data-v-5a5452d4>\u66FF\u6362</a></td></tr>`);
        });
        _push(`<!--]--></tbody></table></div></div></div></div></div>`);
      }
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/bom/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-5a5452d4"]]);

export { index as default };
//# sourceMappingURL=index-BjLLCl1u.mjs.map
