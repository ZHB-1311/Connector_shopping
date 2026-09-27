import { e as _export_sfc, d as useHead, a as useAuth, _ as __nuxt_component_0, m as money, c as apiGet } from './server.mjs';
import { defineComponent, withAsyncContext, computed, ref, reactive, watch, unref, withCtx, createVNode, toDisplayString, createTextVNode, openBlock, createBlock, resolveDynamicComponent, Fragment, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderList, ssrRenderClass, ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrRenderVNode, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual, ssrRenderStyle } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useSite } from './useSite-hHssm-K2.mjs';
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

const ICON_CHIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_USB = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="13" height="6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 10.5h3.4A1.6 1.6 0 0 1 21 12.1v.8a1.6 1.6 0 0 1-1.6 1.6H16" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.4 9V7.2M10 9V7.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_CARD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.6 6h4.8v4H9.6z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9 13.6h1.6M13.4 13.6H15M9 16.6h1.6M13.4 16.6H15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_DISPLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 10v3M10 10v3M14 10v3M17 10v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_NET = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 8V5.4M12 8V5.4M16 8V5.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M9 12.6h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_CABLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 7h6.8a3.5 3.5 0 0 1 0 7H9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3" y="4.6" width="3.6" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="5.6" y="11.6" width="3.6" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M15.5 10.5H20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_AUDIO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13.2v-1.2a7 7 0 0 1 14 0v1.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3" y="12.6" width="4" height="6.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="17" y="12.6" width="4" height="6.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const ICON_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="9.6" width="16" height="4.8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 9.6V5.6M11 9.6V5.6M14.5 9.6V5.6M18 9.6V5.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8 14.4v4M12 14.4v4M16 14.4v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_DSUB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 8.6h15.6A1.6 1.6 0 0 1 21.4 10.2v3.6a1.6 1.6 0 0 1-1.6 1.6H4.2a1.6 1.6 0 0 1-1.6-1.6v-3.6A1.6 1.6 0 0 1 4.2 8.6Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="7.4" cy="12" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="16.6" cy="12" r="1.1" fill="currentColor"/></svg>';
const ICON_POWER = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.2v4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const ICON_BATTERY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.6" y="7" width="17" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M21.4 10.6v2.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M6.4 10.4v3.2M9.8 10.4v3.2M13.2 10.4v3.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_SWITCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="8" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15.4" cy="12" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const ICON_HDD = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.6" cy="15" r="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 9h9M6 12h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_RF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-8.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M6 9.6a7 7 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8.7 12.1a4.5 4.5 0 0 1 6.6 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="14.4" r="1.4" fill="currentColor"/></svg>';
const noPic = "/statics/home/default/image/no-pic.jpg";
const HOT_MAX = 10;
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("index");
    useHead({ title: "\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6 - \u8FDE\u63A5\u5668\u73B0\u8D27\u4F9B\u5E94\u5E73\u53F0" });
    const { loggedIn, user } = useAuth();
    useSite();
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData("home", async () => {
      try {
        return await apiGet("/api/home/index");
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const cateAll = computed(
      () => {
        var _a;
        return (((_a = data.value) == null ? void 0 : _a.cate) || []).filter(
          (c) => String((c == null ? void 0 : c.name) || "").trim() && !/默认分类/.test(String(c.name))
        );
      }
    );
    const cateTop = computed(() => cateAll.value.slice(0, 10));
    ref(null);
    const cateFillCount = ref(0);
    const cateFill = computed(() => cateAll.value.slice(10, 10 + cateFillCount.value));
    const cateRest = computed(() => cateAll.value.slice(10 + cateFillCount.value));
    const cateShow = computed(() => [...cateTop.value, ...cateFill.value]);
    const CATE_ICON_RULES = [
      [/TYPE\s*-?\s*C|USB|MICRO|MINI|LIGHTNING|雷电/i, ICON_USB],
      [/卡座|SIM|TF|SD|记忆|卡槽/i, ICON_CARD],
      [/HDMI|高清|VGA|DVI|DISPLAY|DP|视频/i, ICON_DISPLAY],
      [/网络|网口|RJ45|水晶|LAN/i, ICON_NET],
      [/FPC|FFC|排线|线束|线材|连接线|CABLE/i, ICON_CABLE],
      [/耳机|音频|AUDIO|JACK|3\.5/i, ICON_AUDIO],
      [/wafer|排针|排母|针座|PIN|插针/i, ICON_PIN],
      [/D-?SUB|DSUB|DB\d|航空/i, ICON_DSUB],
      [/DC|电源|POWER/i, ICON_POWER],
      [/BAT|电池|纽扣/i, ICON_BATTERY],
      [/开关|按键|轻触|拨动/i, ICON_SWITCH],
      [/SATA|硬盘|硬盘座/i, ICON_HDD],
      [/SMA|BNC|射频|天线|RF|同轴/i, ICON_RF]
    ];
    function cateIcon(name) {
      const s = String(name || "");
      for (const [re, icon] of CATE_ICON_RULES) if (re.test(s)) return icon;
      return ICON_CHIP;
    }
    const banners = [
      {
        eyebrow: "CONNECTOR \xB7 IN STOCK \xB7 \u73B0\u8D27\u76F4\u53D1",
        title: "\u5168\u7403\u8FDE\u63A5\u5668<br />\u73B0\u8D27\u6781\u901F\u4EA4\u4ED8",
        desc: "2000+ \u578B\u53F7\u73B0\u8D27\u5E93\u5B58 \xB7 \u539F\u5382\u6B63\u54C1\u4FDD\u969C \xB7 \u5F53\u65E5\u4E0B\u5355\u5F53\u65E5\u53D1 \xB7 \u652F\u6301 BOM \u4E00\u952E\u914D\u5355",
        primaryText: "\u7ACB\u5373\u9009\u578B",
        primaryTo: "/cate/cates",
        ghostText: "\u4E0A\u4F20 BOM \u914D\u5355",
        ghostTo: "/bom",
        stats: [
          { num: "2000", sup: "+", label: "\u73B0\u8D27\u578B\u53F7" },
          { num: "45", sup: "+", label: "\u5408\u4F5C\u54C1\u724C" },
          { num: "24", sup: "h", label: "\u6781\u901F\u53D1\u8D27" }
        ]
      },
      {
        eyebrow: "BOM \xB7 \u667A\u80FD\u914D\u5355 \xB7 \u5728\u7EBF\u6BD4\u4EF7",
        title: "\u4E0A\u4F20 BOM \u6E05\u5355<br />\u667A\u80FD\u914D\u5355\u62A5\u4EF7",
        desc: "\u6574\u5355\u79D2\u7EA7\u89E3\u6790 \xB7 \u591A\u4ED3\u73B0\u8D27\u81EA\u52A8\u5339\u914D \xB7 \u7F3A\u6599\u667A\u80FD\u63A8\u8350\u66FF\u4EE3\u578B\u53F7 \xB7 \u62A5\u4EF7\u5355\u5728\u7EBF\u5BFC\u51FA",
        primaryText: "\u4E0A\u4F20 BOM",
        primaryTo: "/bom",
        ghostText: "\u6D4F\u89C8\u4EA7\u54C1\u76EE\u5F55",
        ghostTo: "/cate/cates",
        stats: [
          { num: "30", sup: "s", label: "\u6E05\u5355\u89E3\u6790" },
          { num: "98", sup: "%", label: "\u73B0\u8D27\u5339\u914D" },
          { num: "1", sup: "v1", label: "\u4E13\u5C5E\u62A5\u4EF7" }
        ]
      },
      {
        eyebrow: "ORIGINAL \xB7 \u539F\u5382\u6B63\u54C1 \xB7 \u5047\u4E00\u8D54\u5341",
        title: "45+ \u539F\u5382\u54C1\u724C<br />\u5168\u7A0B\u53EF\u6EAF\u6E90",
        desc: "\u539F\u5382\u6388\u6743\u6E20\u9053 \xB7 \u6570\u636E\u624B\u518C\u9F50\u5168 \xB7 \u6837\u54C1\u4E0E\u6279\u91CF\u540C\u4EF7 \xB7 \u652F\u6301\u4E00\u7AD9\u5F0F\u9009\u578B\u4E0E\u66FF\u4EE3",
        primaryText: "\u54C1\u724C\u4E13\u533A",
        primaryTo: "/store",
        ghostText: "\u884C\u4E1A\u671F\u520A",
        ghostTo: "/journal",
        stats: [
          { num: "45", sup: "+", label: "\u6388\u6743\u54C1\u724C" },
          { num: "100", sup: "%", label: "\u6B63\u54C1\u4FDD\u969C" },
          { num: "24", sup: "h", label: "\u5728\u7EBF\u54CD\u5E94" }
        ]
      }
    ];
    const bannerIdx = ref(0);
    const bannerPaused = ref(false);
    computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.flash) || [];
    });
    function resolveImg(u) {
      const s = String(u || "").trim();
      if (!s) return "";
      if (/^(https?:)?\/\//i.test(s) || s.startsWith("data:")) return s;
      return s.startsWith("/") ? s : "/" + s;
    }
    const bannerSlides = computed(() => {
      var _a;
      const list = (((_a = data.value) == null ? void 0 : _a.flash) || []).filter((f) => String((f == null ? void 0 : f.pic_url) || "").trim());
      if (list.length) {
        return list.map((f) => {
          const to = String(f.target_url || "").trim() || "/";
          return {
            kind: "image",
            img: resolveImg(f.pic_url),
            title: String(f.name || "").trim(),
            to,
            external: /^https?:\/\//i.test(to)
          };
        });
      }
      return banners.map((b) => ({ kind: "slogan", ...b }));
    });
    const hasPicSlides = computed(() => bannerSlides.value.some((b) => b.kind === "image"));
    const adv = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.adv) || [];
    });
    const news = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.news) || [];
    });
    const purlist = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.purlist) || [];
    });
    const suplist = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.suplist) || [];
    });
    const storelist = computed(() => {
      var _a;
      return (((_a = data.value) == null ? void 0 : _a.storelist) || []).filter((b) => String((b == null ? void 0 : b.name) || "").trim());
    });
    const brandlist = computed(() => {
      var _a;
      return (((_a = data.value) == null ? void 0 : _a.brandlist) || []).filter((b) => String((b == null ? void 0 : b.name) || "").trim());
    });
    const recent = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.array) || [];
    });
    function codeFrom(text) {
      const m = String(text || "").match(/HYC[\s\-_A-Za-z0-9]*/i);
      return m ? m[0].trim() : "";
    }
    function purSku(p) {
      const raw = p == null ? void 0 : p.product;
      if (raw) {
        try {
          const arr = typeof raw === "string" ? JSON.parse(raw) : raw;
          const first = Array.isArray(arr) ? arr[0] : null;
          const name = String((first == null ? void 0 : first.productname) || "").trim();
          if (name) return name;
        } catch {
        }
      }
      return codeFrom(p == null ? void 0 : p.title);
    }
    function supSku(p) {
      const code = codeFrom(p == null ? void 0 : p.title);
      if (code) return code;
      const m = String((p == null ? void 0 : p.title) || "").match(/[A-Za-z][A-Za-z0-9\-.]+/);
      return m ? m[0] : "\u2014";
    }
    function isUrgent(ctime) {
      const s = String(ctime || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
      const days = ((/* @__PURE__ */ new Date(`${s}T00:00:00`)).getTime() - Date.now()) / 864e5;
      return days >= 0 && days <= 7;
    }
    const dealList = computed(() => (recent.value || []).slice(0, 24));
    const dealLoop = computed(
      () => dealList.value.length > 1 ? [...dealList.value, ...dealList.value] : dealList.value
    );
    const dealDuration = computed(() => `${Math.max(16, dealList.value.length * 1.6)}s`);
    const hotbrand = computed(() => {
      var _a;
      return (((_a = data.value) == null ? void 0 : _a.hotbrand) || []).filter((b) => String((b == null ? void 0 : b.name) || "").trim());
    });
    const huoban = computed(() => {
      var _a;
      return (((_a = data.value) == null ? void 0 : _a.huoban) || []).filter((b) => String((b == null ? void 0 : b.name) || "").trim());
    });
    const companyNews = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.companyNews) || [];
    });
    const quickLinks = [
      {
        to: "/user/order",
        text: "\u6211\u7684\u8BA2\u5355",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 3.5h6v3H9z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
      },
      {
        to: "/seckill",
        text: "\u8D85\u503C\u6298\u6263",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3H4.6A1.6 1.6 0 0 0 3 4.6V11l9.4 9.4a1.6 1.6 0 0 0 2.3 0l6.5-6.5a1.6 1.6 0 0 0 0-2.3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="7.6" cy="7.6" r="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
      },
      {
        to: "/coupon",
        text: "\u4F18\u60E0\u5238",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5V6.5h18v2a2.5 2.5 0 0 0 0 5v2H3v-2a2.5 2.5 0 0 0 0-5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 8v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2.4" stroke-linecap="round"/></svg>'
      },
      {
        to: "/purchase",
        text: "\u610F\u5411\u5BA2\u6237",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.6" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.4 19.4c.5-3.2 2.9-5 5.6-5s5.1 1.8 5.6 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M16.4 6.4a3.2 3.2 0 0 1 0 6.4M18 19.4c-.2-1.6-.7-2.9-1.5-3.9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
      }
    ];
    const noticeList = computed(
      () => (news.value || []).filter((n) => String((n == null ? void 0 : n.title) || "").trim())
    );
    const brandFocus = ref(1);
    const marqueeA = computed(() => [...hotbrand.value, ...hotbrand.value]);
    const marqueeB = computed(() => [...huoban.value, ...huoban.value]);
    const BRAND_COLORS = {
      "3M": "#ff0000",
      LEMO: "#0057b8",
      AMPHENOL: "#e4002b",
      MOLEX: "#00a3e0",
      TE: "#f97316",
      JAE: "#005bac",
      HIROSE: "#e60012",
      JST: "#003d7c",
      "HUBER+SUHNER": "#e30613",
      PHOENIXCONTACT: "#009999",
      WAGO: "#f4a300",
      WEIDMULLER: "#e2001a",
      BELDEN: "#e4002b",
      ITT: "#0033a0",
      SMK: "#e60012",
      YAMAICHI: "#0068b7",
      GLENAIR: "#1b3a6b",
      CARLISLE: "#c8102e",
      "I-PEX": "#e60012",
      FUJIKURA: "#005bac",
      HOSIDEN: "#00447c",
      LOTES: "#0a5da6",
      LEAR: "#0f2a5c",
      DELPHI: "#005eb8",
      BIZLINK: "#0067b1",
      BEL: "#c8102e",
      COMMSCOPE: "#005eb8",
      "\u4EAC\u74F7": "#da0f1e",
      "\u5EB7\u666E": "#005eb8",
      "\u4E2D\u822A\u5149\u7535": "#005bac",
      "\u5F97\u6DA6\u7535\u5B50": "#005bac",
      "\u534E\u7855": "#00539b",
      "\u5BCC\u58EB\u5EB7": "#0066b3",
      "\u5E7F\u8FBE\u7535\u5B50": "#005bac",
      "\u540C\u6D32": "#1e5aa8",
      "\u5EB7\u51A0": "#c8102e",
      "\u822A\u76DB": "#0067b1",
      "\u5BCC\u58EB\u901A": "#e60012",
      "\u6D77\u5C14": "#0053a0",
      "GOSPELL": "#c8102e",
      "\u5C0F\u9738\u738B": "#d0202f",
      "TELTONIKA": "#0054a6",
      "\u89C6\u6E90\u80A1\u4EFD": "#005bac",
      "\u5149\u5B9D\u79D1\u6280": "#0067b1",
      "\u65B0\u5927\u9646\u96C6\u56E2": "#005bac",
      "TCL": "#e60012",
      "\u6D77\u4FE1": "#00843d",
      "\u7F8E\u7684": "#00a0e9"
    };
    function brandColor(name) {
      const key = String(name || "").trim().toUpperCase().replace(/\s+/g, "");
      if (BRAND_COLORS[key]) return BRAND_COLORS[key];
      let h = 0;
      for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 360;
      return `hsl(${h} 82% 56%)`;
    }
    const glow = reactive({ x: 50, y: 50 });
    const blobA = computed(() => ({
      transform: `translate3d(${(glow.x - 50) * 0.7}px, ${(glow.y - 50) * 0.5}px, 0)`
    }));
    const blobB = computed(() => ({
      transform: `translate3d(${(50 - glow.x) * 0.6}px, ${(50 - glow.y) * 0.55}px, 0)`
    }));
    const newsHero = computed(() => companyNews.value[0] || null);
    const newsSide = computed(() => companyNews.value.slice(1, 6));
    function fmtDate(v) {
      const s = String(v || "");
      return s.length >= 10 ? s.slice(5, 10) : s;
    }
    function onNewsImgError(e) {
      const el = e.target;
      if (el.dataset.fallback) {
        el.style.visibility = "hidden";
        return;
      }
      el.dataset.fallback = "1";
      el.src = noPic;
    }
    const cArray = computed(() => {
      var _a;
      const arr = (_a = data.value) == null ? void 0 : _a.c_array;
      if (!arr) return [];
      return Object.values(arr).filter((b) => {
        var _a2;
        return (_a2 = b == null ? void 0 : b.glist) == null ? void 0 : _a2.length;
      });
    });
    const activeCid = ref(0);
    const activeCate = ref(null);
    watch(cArray, (v) => {
      if (v.length && !activeCid.value) activeCid.value = v[0].cid;
    }, { immediate: true });
    const hotSort = ref("default");
    const activeHotGroup = computed(
      () => cArray.value.find((a) => a.cid === activeCid.value) || cArray.value[0]
    );
    const hotPick = computed(() => {
      var _a, _b;
      const cands = [];
      if (Array.isArray((_a = data.value) == null ? void 0 : _a.recommend)) cands.push(...data.value.recommend);
      if (Array.isArray((_b = data.value) == null ? void 0 : _b.pcList)) cands.push(...data.value.pcList);
      for (const g of cArray.value) if (Array.isArray(g == null ? void 0 : g.glist)) cands.push(...g.glist);
      const priced = cands.find((c) => Number(c == null ? void 0 : c.price) > 0);
      if (priced) return priced;
      return cands.find((c) => String((c == null ? void 0 : c.name) || "").trim()) || null;
    });
    const pickImgFailed = ref(false);
    watch(hotPick, () => {
      pickImgFailed.value = false;
    });
    function onPickImgError() {
      pickImgFailed.value = true;
    }
    const hotList = computed(() => {
      var _a;
      const list = [...((_a = activeHotGroup.value) == null ? void 0 : _a.glist) || []];
      const priceOf = (v) => {
        const n = Number(v);
        return Number.isFinite(n) && n > 0 ? n : null;
      };
      let sorted;
      switch (hotSort.value) {
        case "sales-desc":
          sorted = list.sort((a, b) => Number(b.sales || 0) - Number(a.sales || 0));
          break;
        case "price-asc":
          sorted = list.sort((a, b) => {
            var _a2, _b;
            return ((_a2 = priceOf(a.price)) != null ? _a2 : Infinity) - ((_b = priceOf(b.price)) != null ? _b : Infinity);
          });
          break;
        case "price-desc":
          sorted = list.sort((a, b) => {
            const av = priceOf(a.price);
            const bv = priceOf(b.price);
            if (av === null) return 1;
            if (bv === null) return -1;
            return bv - av;
          });
          break;
        default:
          sorted = list;
      }
      return sorted.slice(0, HOT_MAX);
    });
    function hotBadge(l) {
      const sales = Number(l.sales || 0);
      if (sales >= 5e3) return "\u70ED\u9500";
      if (sales > 0) return "\u73B0\u8D27";
      return "";
    }
    function onHotImgError(e) {
      const img2 = e.target;
      img2.style.display = "none";
    }
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<!--[--><section class="ix-hero" data-v-5f978745><div class="container ix-hero__grid" data-v-5f978745><nav class="ix-cats" data-v-5f978745><div class="ix-cats__head" data-v-5f978745><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-5f978745></path></svg><h2 data-v-5f978745>\u5168\u90E8\u5206\u7C7B</h2></div><ul class="ix-cats__list" data-v-5f978745><!--[-->`);
      ssrRenderList(unref(cateShow), (vo) => {
        _push(`<li class="${ssrRenderClass([{ "is-open": unref(activeCate) === vo.id }, "ix-cats__item"])}" data-v-5f978745>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ix-cats__link",
          to: `/cate/${vo.id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            var _a2;
            if (_push2) {
              _push2(`<span class="ix-cats__icon" data-v-5f978745${_scopeId}>${(_a2 = cateIcon(vo.name)) != null ? _a2 : ""}</span><span class="ix-cats__name" data-v-5f978745${_scopeId}>${ssrInterpolate(vo.name)}</span><span class="ix-cats__tag num" data-v-5f978745${_scopeId}>${ssrInterpolate(Number(vo.amount || 0))}</span>`);
            } else {
              return [
                createVNode("span", {
                  class: "ix-cats__icon",
                  innerHTML: cateIcon(vo.name)
                }, null, 8, ["innerHTML"]),
                createVNode("span", { class: "ix-cats__name" }, toDisplayString(vo.name), 1),
                createVNode("span", { class: "ix-cats__tag num" }, toDisplayString(Number(vo.amount || 0)), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        if (vo.children && vo.children.length) {
          _push(`<div class="ix-cats__menu" data-v-5f978745><div class="ix-cats__menuhead" data-v-5f978745>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/cate/${vo.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(vo.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(vo.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<span class="ix-cats__menucount" data-v-5f978745>${ssrInterpolate(Number(vo.amount || 0))} \u6B3E\u73B0\u8D27</span></div><ul class="ix-cats__sub" data-v-5f978745><!--[-->`);
          ssrRenderList(vo.children, (v) => {
            _push(`<li data-v-5f978745>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              to: `/cate/${v.id}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(v.name)}`);
                } else {
                  return [
                    createTextVNode(toDisplayString(v.name), 1)
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`</li>`);
          });
          _push(`<!--]--></ul></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</li>`);
      });
      _push(`<!--]--></ul>`);
      if (unref(cateRest).length) {
        _push(`<div class="ix-cats__more" data-v-5f978745>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ix-cats__morelink",
          to: "/cate/cates"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<span data-v-5f978745${_scopeId}>\u67E5\u770B\u66F4\u591A\u5206\u7C7B</span><span class="ix-cats__morecount num" data-v-5f978745${_scopeId}>+${ssrInterpolate(unref(cateRest).length)}</span><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
            } else {
              return [
                createVNode("span", null, "\u67E5\u770B\u66F4\u591A\u5206\u7C7B"),
                createVNode("span", { class: "ix-cats__morecount num" }, "+" + toDisplayString(unref(cateRest).length), 1),
                (openBlock(), createBlock("svg", {
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true"
                }, [
                  createVNode("path", {
                    d: "M5 12h13M13 6l6 6-6 6",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "2",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  })
                ]))
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<div class="ix-cats__all" data-v-5f978745><!--[-->`);
        ssrRenderList(unref(cateRest), (v) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: v.id,
            to: `/cate/${v.id}`,
            class: "ix-cats__allitem"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              var _a2;
              if (_push2) {
                _push2(`<span class="ix-cats__icon" data-v-5f978745${_scopeId}>${(_a2 = cateIcon(v.name)) != null ? _a2 : ""}</span><span class="ix-cats__name" data-v-5f978745${_scopeId}>${ssrInterpolate(v.name)}</span><span class="ix-cats__tag num" data-v-5f978745${_scopeId}>${ssrInterpolate(Number(v.amount || 0))}</span>`);
              } else {
                return [
                  createVNode("span", {
                    class: "ix-cats__icon",
                    innerHTML: cateIcon(v.name)
                  }, null, 8, ["innerHTML"]),
                  createVNode("span", { class: "ix-cats__name" }, toDisplayString(v.name), 1),
                  createVNode("span", { class: "ix-cats__tag num" }, toDisplayString(Number(v.amount || 0)), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]--></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</nav><div class="${ssrRenderClass([{ "is-pic": unref(hasPicSlides) }, "ix-bento"])}" data-v-5f978745><div class="${ssrRenderClass([{ "is-pic-mode": unref(hasPicSlides) }, "ix-banner"])}" data-v-5f978745>`);
      if (!unref(hasPicSlides)) {
        _push(`<div class="ix-banner__art" aria-hidden="true" data-v-5f978745><svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" data-v-5f978745><defs data-v-5f978745><linearGradient id="ixb-trace" x1="0" y1="0" x2="1" y2="1" data-v-5f978745><stop offset="0%" stop-color="#38bdf8" stop-opacity=".55" data-v-5f978745></stop><stop offset="60%" stop-color="#38bdf8" stop-opacity=".12" data-v-5f978745></stop><stop offset="100%" stop-color="#a78bfa" stop-opacity=".35" data-v-5f978745></stop></linearGradient><radialGradient id="ixb-glow" cx="50%" cy="50%" r="50%" data-v-5f978745><stop offset="0%" stop-color="#0ea5e9" stop-opacity=".55" data-v-5f978745></stop><stop offset="100%" stop-color="#0ea5e9" stop-opacity="0" data-v-5f978745></stop></radialGradient></defs><g stroke="url(#ixb-trace)" fill="none" stroke-width="1.6" stroke-linecap="round" data-v-5f978745><path d="M120 60h180l70 70h230" data-v-5f978745></path><path d="M120 140h120l60 60h300l60-60h180" data-v-5f978745></path><path d="M120 300h200l80-80h300" data-v-5f978745></path><path d="M120 420h160l90 70h340l90-70h160" data-v-5f978745></path><path d="M980 60v120l-70 70v130" data-v-5f978745></path><path d="M1080 120v160l-80 80v140" data-v-5f978745></path><path d="M120 500h260" data-v-5f978745></path><path d="M760 480h320" data-v-5f978745></path></g><g fill="#38bdf8" data-v-5f978745><circle cx="120" cy="60" r="4" data-v-5f978745></circle><circle cx="600" cy="130" r="4" data-v-5f978745></circle><circle cx="120" cy="300" r="4" data-v-5f978745></circle><circle cx="980" cy="60" r="4" data-v-5f978745></circle><circle cx="1080" cy="120" r="4" data-v-5f978745></circle><circle cx="380" cy="500" r="4" data-v-5f978745></circle></g><g stroke="url(#ixb-trace)" fill="none" stroke-width="1.4" data-v-5f978745><rect x="600" y="90" width="90" height="80" rx="8" data-v-5f978745></rect><rect x="470" y="380" width="120" height="90" rx="8" data-v-5f978745></rect><rect x="820" y="330" width="80" height="80" rx="8" data-v-5f978745></rect></g><circle cx="960" cy="180" r="260" fill="url(#ixb-glow)" data-v-5f978745></circle></svg></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="ix-banner__slides" data-v-5f978745><!--[-->`);
      ssrRenderList(unref(bannerSlides), (b, bi) => {
        _push(`<div class="${ssrRenderClass([{ "is-active": bi === unref(bannerIdx), "is-pic": b.kind === "image" }, "ix-banner__slide"])}"${ssrRenderAttr("aria-hidden", bi !== unref(bannerIdx))} data-v-5f978745>`);
        if (b.kind === "image") {
          _push(`<a class="ix-banner__pic"${ssrRenderAttr("href", b.to)}${ssrRenderAttr("target", b.external ? "_blank" : "_self")} rel="noopener" data-v-5f978745><img${ssrRenderAttr("src", b.img)}${ssrRenderAttr("alt", b.title || "\u8F6E\u64AD\u56FE")} loading="lazy" data-v-5f978745></a>`);
        } else {
          _push(`<div class="ix-banner__body" data-v-5f978745><span class="ix-banner__eyebrow" data-v-5f978745>${ssrInterpolate(b.eyebrow)}</span>`);
          ssrRenderVNode(_push, createVNode(resolveDynamicComponent(bi === 0 ? "h1" : "div"), { class: "ix-banner__title" }, null), _parent);
          _push(`<p class="ix-banner__desc" data-v-5f978745>${ssrInterpolate(b.desc)}</p><div class="ix-banner__cta" data-v-5f978745>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ix-btn ix-btn--primary",
            to: b.primaryTo
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(b.primaryText)} <svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
              } else {
                return [
                  createTextVNode(toDisplayString(b.primaryText) + " ", 1),
                  (openBlock(), createBlock("svg", {
                    viewBox: "0 0 24 24",
                    "aria-hidden": "true"
                  }, [
                    createVNode("path", {
                      d: "M5 12h13M13 6l6 6-6 6",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "2.2",
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round"
                    })
                  ]))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ix-btn ix-btn--ghost",
            to: b.ghostTo
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(b.ghostText)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(b.ghostText), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</div><div class="ix-banner__stats" data-v-5f978745><!--[-->`);
          ssrRenderList(b.stats, (s, si) => {
            _push(`<!--[-->`);
            if (si) {
              _push(`<span class="ix-stat__sep" aria-hidden="true" data-v-5f978745></span>`);
            } else {
              _push(`<!---->`);
            }
            _push(`<div class="ix-stat" data-v-5f978745><b class="num" data-v-5f978745>${ssrInterpolate(s.num)}<sup data-v-5f978745>${ssrInterpolate(s.sup)}</sup></b><span data-v-5f978745>${ssrInterpolate(s.label)}</span></div><!--]-->`);
          });
          _push(`<!--]--></div></div>`);
        }
        _push(`</div>`);
      });
      _push(`<!--]--></div><div class="ix-banner__ctrl" data-v-5f978745><div class="ix-banner__dots" data-v-5f978745><!--[-->`);
      ssrRenderList(unref(bannerSlides), (b, bi) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-active": bi === unref(bannerIdx), "is-paused": unref(bannerPaused) }, "ix-banner__dot"])}"${ssrRenderAttr("aria-label", `\u5207\u6362\u5230\u7B2C ${bi + 1} \u5C4F`)} data-v-5f978745></button>`);
      });
      _push(`<!--]--></div></div></div><div class="ix-aside" data-v-5f978745>`);
      if (unref(hotPick)) {
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ix-pick",
          to: `/goods/${unref(hotPick).id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<span class="ix-pick__label" data-v-5f978745${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg> \u4ECA\u65E5\u7206\u6B3E </span><span class="ix-pick__media" data-v-5f978745${_scopeId}>`);
              if (unref(hotPick).pic && !unref(pickImgFailed)) {
                _push2(`<img${ssrRenderAttr("src", unref(hotPick).pic)}${ssrRenderAttr("alt", unref(hotPick).name)} loading="lazy" data-v-5f978745${_scopeId}>`);
              } else {
                _push2(`<svg viewBox="0 0 100 100" aria-hidden="true" data-v-5f978745${_scopeId}><rect x="14" y="22" width="72" height="56" rx="8" fill="none" stroke="#cbd5e1" stroke-width="2" data-v-5f978745${_scopeId}></rect><circle cx="37" cy="43" r="6" fill="none" stroke="#cbd5e1" stroke-width="2" data-v-5f978745${_scopeId}></circle><path d="M20 70l18-18 12 12 11-11 19 19" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
              }
              _push2(`</span><span class="ix-pick__name"${ssrRenderAttr("title", unref(hotPick).name)} data-v-5f978745${_scopeId}>${ssrInterpolate(unref(hotPick).name)}</span><span class="ix-pick__sku sku" data-v-5f978745${_scopeId}>${ssrInterpolate(unref(hotPick).sku)}</span><span class="ix-pick__foot" data-v-5f978745${_scopeId}><span class="ix-pick__price num" data-v-5f978745${_scopeId}>`);
              if (Number(unref(hotPick).price) > 0) {
                _push2(`<!--[--><i data-v-5f978745${_scopeId}>\uFFE5</i>${ssrInterpolate(unref(hotPick).price)}<!--]-->`);
              } else {
                _push2(`<!--[-->\u9762\u8BAE<!--]-->`);
              }
              _push2(`</span><span class="ix-pick__go" data-v-5f978745${_scopeId}>\u67E5\u770B</span></span>`);
            } else {
              return [
                createVNode("span", { class: "ix-pick__label" }, [
                  (openBlock(), createBlock("svg", {
                    viewBox: "0 0 24 24",
                    "aria-hidden": "true"
                  }, [
                    createVNode("path", {
                      d: "M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "1.7",
                      "stroke-linejoin": "round"
                    })
                  ])),
                  createTextVNode(" \u4ECA\u65E5\u7206\u6B3E ")
                ]),
                createVNode("span", { class: "ix-pick__media" }, [
                  unref(hotPick).pic && !unref(pickImgFailed) ? (openBlock(), createBlock("img", {
                    key: 0,
                    src: unref(hotPick).pic,
                    alt: unref(hotPick).name,
                    loading: "lazy",
                    onError: onPickImgError
                  }, null, 40, ["src", "alt"])) : (openBlock(), createBlock("svg", {
                    key: 1,
                    viewBox: "0 0 100 100",
                    "aria-hidden": "true"
                  }, [
                    createVNode("rect", {
                      x: "14",
                      y: "22",
                      width: "72",
                      height: "56",
                      rx: "8",
                      fill: "none",
                      stroke: "#cbd5e1",
                      "stroke-width": "2"
                    }),
                    createVNode("circle", {
                      cx: "37",
                      cy: "43",
                      r: "6",
                      fill: "none",
                      stroke: "#cbd5e1",
                      "stroke-width": "2"
                    }),
                    createVNode("path", {
                      d: "M20 70l18-18 12 12 11-11 19 19",
                      fill: "none",
                      stroke: "#cbd5e1",
                      "stroke-width": "2",
                      "stroke-linejoin": "round"
                    })
                  ]))
                ]),
                createVNode("span", {
                  class: "ix-pick__name",
                  title: unref(hotPick).name
                }, toDisplayString(unref(hotPick).name), 9, ["title"]),
                createVNode("span", { class: "ix-pick__sku sku" }, toDisplayString(unref(hotPick).sku), 1),
                createVNode("span", { class: "ix-pick__foot" }, [
                  createVNode("span", { class: "ix-pick__price num" }, [
                    Number(unref(hotPick).price) > 0 ? (openBlock(), createBlock(Fragment, { key: 0 }, [
                      createVNode("i", null, "\uFFE5"),
                      createTextVNode(toDisplayString(unref(hotPick).price), 1)
                    ], 64)) : (openBlock(), createBlock(Fragment, { key: 1 }, [
                      createTextVNode("\u9762\u8BAE")
                    ], 64))
                  ]),
                  createVNode("span", { class: "ix-pick__go" }, "\u67E5\u770B")
                ])
              ];
            }
          }),
          _: 1
        }, _parent));
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="ix-trust" data-v-5f978745><span class="ix-trust__ico" data-v-5f978745><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-5f978745></path><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745></path></svg></span><span class="ix-trust__txt" data-v-5f978745><b data-v-5f978745>\u539F\u5382\u6B63\u54C1\u4FDD\u969C</b><em data-v-5f978745>\u5047\u4E00\u8D54\u5341 \xB7 \u5168\u7A0B\u53EF\u6EAF\u6E90</em></span></div></div></div><aside class="ix-side" data-v-5f978745><div class="ix-user" data-v-5f978745><div class="ix-user__top" data-v-5f978745><span class="ix-user__avatar" data-v-5f978745><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745><circle cx="12" cy="8.6" r="3.7" fill="none" stroke="currentColor" stroke-width="1.7" data-v-5f978745></circle><path d="M4.8 20c.6-3.6 3.7-5.6 7.2-5.6s6.6 2 7.2 5.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-5f978745></path></svg></span><span class="ix-user__info" data-v-5f978745><b data-v-5f978745>${ssrInterpolate(unref(loggedIn) ? ((_a = unref(user)) == null ? void 0 : _a.nickname) || ((_b = unref(user)) == null ? void 0 : _b.name) : "\u60A8\u597D\uFF0C\u6B22\u8FCE\u56DE\u6765")}</b><em data-v-5f978745>${ssrInterpolate(unref(loggedIn) ? "\u4F1A\u5458\u4E2D\u5FC3\u5DF2\u5C31\u7EEA" : "\u767B\u5F55\u540E\u4EAB\u4E13\u5C5E\u4EF7\u683C\u4E0E\u914D\u5355")}</em></span></div><div class="ix-user__acts" data-v-5f978745>`);
      if (unref(loggedIn)) {
        _push(`<!--[-->`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ix-ghost is-solid",
          to: "/user"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u7528\u6237\u4E2D\u5FC3`);
            } else {
              return [
                createTextVNode("\u7528\u6237\u4E2D\u5FC3")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<a class="ix-ghost" href="javascript:;" data-v-5f978745>\u9000\u51FA</a><!--]-->`);
      } else {
        _push(`<!--[-->`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ix-ghost is-solid",
          to: "/login"
        }, {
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
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ix-ghost",
          to: "/register"
        }, {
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
        _push(`<!--]-->`);
      }
      _push(`</div></div><ul class="ix-quick" data-v-5f978745><!--[-->`);
      ssrRenderList(quickLinks, (q) => {
        _push(`<li data-v-5f978745>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: q.to
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            var _a2;
            if (_push2) {
              _push2(`<span class="ix-quick__ico" data-v-5f978745${_scopeId}>${(_a2 = q.icon) != null ? _a2 : ""}</span><span class="ix-quick__txt" data-v-5f978745${_scopeId}>${ssrInterpolate(q.text)}</span>`);
            } else {
              return [
                createVNode("span", {
                  class: "ix-quick__ico",
                  innerHTML: q.icon
                }, null, 8, ["innerHTML"]),
                createVNode("span", { class: "ix-quick__txt" }, toDisplayString(q.text), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</li>`);
      });
      _push(`<!--]--></ul><div class="ix-notice" data-v-5f978745><div class="ix-notice__head" data-v-5f978745><span class="ix-notice__label" data-v-5f978745><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745><path d="M4 9.5v5A1.5 1.5 0 0 0 5.5 16H7l4.5 3.5v-15L7 8H5.5A1.5 1.5 0 0 0 4 9.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-5f978745></path><path d="M15.5 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-5f978745></path></svg> \u516C\u544A </span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "ix-notice__more",
        to: "/article"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`MORE<svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
          } else {
            return [
              createTextVNode("MORE"),
              (openBlock(), createBlock("svg", {
                viewBox: "0 0 24 24",
                "aria-hidden": "true"
              }, [
                createVNode("path", {
                  d: "M5 12h13M13 6l6 6-6 6",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2.2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="ix-notice__view" data-v-5f978745><ul class="ix-notice__track" data-v-5f978745><!--[-->`);
      ssrRenderList(unref(noticeList).slice(0, 3), (n) => {
        _push(`<li data-v-5f978745>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/article/${n.id}`,
          rel: "nofollow",
          title: n.title
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(n.title)}`);
            } else {
              return [
                createTextVNode(toDisplayString(n.title), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</li>`);
      });
      _push(`<!--]--></ul></div></div><div class="ix-cta" data-v-5f978745>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "ix-cta__card is-buyer",
        to: unref(loggedIn) ? "/user/purchase" : "/login"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span class="ix-cta__ico" data-v-5f978745${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path><circle cx="10" cy="20" r="1.5" fill="currentColor" data-v-5f978745${_scopeId}></circle><circle cx="17.5" cy="20" r="1.5" fill="currentColor" data-v-5f978745${_scopeId}></circle></svg></span><span class="ix-cta__txt" data-v-5f978745${_scopeId}><b data-v-5f978745${_scopeId}>\u6211\u662F\u91C7\u8D2D\u5546</b><em data-v-5f978745${_scopeId}>\u53D1\u5E03\u9700\u6C42\uFF0C\u5FEB\u901F\u6BD4\u4EF7</em></span><svg class="ix-cta__arrow" viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
          } else {
            return [
              createVNode("span", { class: "ix-cta__ico" }, [
                (openBlock(), createBlock("svg", {
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true"
                }, [
                  createVNode("path", {
                    d: "M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.8",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  }),
                  createVNode("circle", {
                    cx: "10",
                    cy: "20",
                    r: "1.5",
                    fill: "currentColor"
                  }),
                  createVNode("circle", {
                    cx: "17.5",
                    cy: "20",
                    r: "1.5",
                    fill: "currentColor"
                  })
                ]))
              ]),
              createVNode("span", { class: "ix-cta__txt" }, [
                createVNode("b", null, "\u6211\u662F\u91C7\u8D2D\u5546"),
                createVNode("em", null, "\u53D1\u5E03\u9700\u6C42\uFF0C\u5FEB\u901F\u6BD4\u4EF7")
              ]),
              (openBlock(), createBlock("svg", {
                class: "ix-cta__arrow",
                viewBox: "0 0 24 24",
                "aria-hidden": "true"
              }, [
                createVNode("path", {
                  d: "M5 12h13M13 6l6 6-6 6",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2.2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "ix-cta__card is-seller",
        target: "_blank",
        to: unref(loggedIn) ? "/user/supply" : "/login"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span class="ix-cta__ico" data-v-5f978745${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M12 3.5 20 8v8l-8 4.5L4 16V8z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-5f978745${_scopeId}></path><path d="M4 8l8 4.5L20 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-5f978745${_scopeId}></path><path d="M12 12.5V20" fill="none" stroke="currentColor" stroke-width="1.7" data-v-5f978745${_scopeId}></path></svg></span><span class="ix-cta__txt" data-v-5f978745${_scopeId}><b data-v-5f978745${_scopeId}>\u6211\u662F\u4F9B\u5E94\u5546</b><em data-v-5f978745${_scopeId}>\u5165\u9A7B\u5E73\u53F0\uFF0C\u76F4\u8FBE\u91C7\u8D2D\u65B9</em></span><svg class="ix-cta__arrow" viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
          } else {
            return [
              createVNode("span", { class: "ix-cta__ico" }, [
                (openBlock(), createBlock("svg", {
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true"
                }, [
                  createVNode("path", {
                    d: "M12 3.5 20 8v8l-8 4.5L4 16V8z",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.7",
                    "stroke-linejoin": "round"
                  }),
                  createVNode("path", {
                    d: "M4 8l8 4.5L20 8",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.7",
                    "stroke-linejoin": "round"
                  }),
                  createVNode("path", {
                    d: "M12 12.5V20",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.7"
                  })
                ]))
              ]),
              createVNode("span", { class: "ix-cta__txt" }, [
                createVNode("b", null, "\u6211\u662F\u4F9B\u5E94\u5546"),
                createVNode("em", null, "\u5165\u9A7B\u5E73\u53F0\uFF0C\u76F4\u8FBE\u91C7\u8D2D\u65B9")
              ]),
              (openBlock(), createBlock("svg", {
                class: "ix-cta__arrow",
                viewBox: "0 0 24 24",
                "aria-hidden": "true"
              }, [
                createVNode("path", {
                  d: "M5 12h13M13 6l6 6-6 6",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2.2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></aside></div></section><div class="clear" data-v-5f978745></div><section class="hot-rec" data-v-5f978745><div class="container" data-v-5f978745><header class="hot-rec__head" data-v-5f978745><div class="hot-rec__lead" data-v-5f978745><h2 class="hot-rec__title" data-v-5f978745>\u7206\u6B3E\u63A8\u8350</h2><div class="hot-rec__tabs" data-v-5f978745><!--[-->`);
      ssrRenderList(unref(cArray), (a) => {
        _push(`<button class="${ssrRenderClass([{ "is-active": unref(activeCid) === a.cid }, "hot-tab"])}" type="button" data-v-5f978745>${ssrInterpolate(a.name)}</button>`);
      });
      _push(`<!--]--></div></div><div class="hot-rec__sort" data-v-5f978745><label for="hot-sort" data-v-5f978745>\u6392\u5E8F</label><select id="hot-sort" data-v-5f978745><option value="default" data-v-5f978745${ssrIncludeBooleanAttr(Array.isArray(unref(hotSort)) ? ssrLooseContain(unref(hotSort), "default") : ssrLooseEqual(unref(hotSort), "default")) ? " selected" : ""}>\u9ED8\u8BA4</option><option value="sales-desc" data-v-5f978745${ssrIncludeBooleanAttr(Array.isArray(unref(hotSort)) ? ssrLooseContain(unref(hotSort), "sales-desc") : ssrLooseEqual(unref(hotSort), "sales-desc")) ? " selected" : ""}>\u9500\u91CF\u4F18\u5148</option><option value="price-asc" data-v-5f978745${ssrIncludeBooleanAttr(Array.isArray(unref(hotSort)) ? ssrLooseContain(unref(hotSort), "price-asc") : ssrLooseEqual(unref(hotSort), "price-asc")) ? " selected" : ""}>\u4EF7\u683C\u4ECE\u4F4E\u5230\u9AD8</option><option value="price-desc" data-v-5f978745${ssrIncludeBooleanAttr(Array.isArray(unref(hotSort)) ? ssrLooseContain(unref(hotSort), "price-desc") : ssrLooseEqual(unref(hotSort), "price-desc")) ? " selected" : ""}>\u4EF7\u683C\u4ECE\u9AD8\u5230\u4F4E</option></select></div></header>`);
      if (unref(hotList).length) {
        _push(`<div class="hot-grid" data-v-5f978745><!--[-->`);
        ssrRenderList(unref(hotList), (l) => {
          _push(`<div class="hot-card" data-v-5f978745>`);
          if (hotBadge(l)) {
            _push(`<span class="${ssrRenderClass([`is-${hotBadge(l) === "\u70ED\u9500" ? "hot" : "stock"}`, "hot-card__badge"])}" data-v-5f978745>${ssrInterpolate(hotBadge(l))}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "hot-card__media",
            to: `/goods/${l.id}`,
            title: l.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (l.pic) {
                  _push2(`<img${ssrRenderAttr("src", l.pic)}${ssrRenderAttr("alt", l.name)} loading="lazy" data-v-5f978745${_scopeId}>`);
                } else {
                  _push2(`<svg class="hot-card__ph" viewBox="0 0 100 100" aria-hidden="true" data-v-5f978745${_scopeId}><rect x="12" y="20" width="76" height="60" rx="8" fill="none" stroke="#cbd5e1" stroke-width="2" data-v-5f978745${_scopeId}></rect><circle cx="36" cy="42" r="7" fill="none" stroke="#cbd5e1" stroke-width="2" data-v-5f978745${_scopeId}></circle><path d="M18 72l20-20 14 14 12-12 20 20" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
                }
              } else {
                return [
                  l.pic ? (openBlock(), createBlock("img", {
                    key: 0,
                    src: l.pic,
                    alt: l.name,
                    loading: "lazy",
                    onError: onHotImgError
                  }, null, 40, ["src", "alt"])) : (openBlock(), createBlock("svg", {
                    key: 1,
                    class: "hot-card__ph",
                    viewBox: "0 0 100 100",
                    "aria-hidden": "true"
                  }, [
                    createVNode("rect", {
                      x: "12",
                      y: "20",
                      width: "76",
                      height: "60",
                      rx: "8",
                      fill: "none",
                      stroke: "#cbd5e1",
                      "stroke-width": "2"
                    }),
                    createVNode("circle", {
                      cx: "36",
                      cy: "42",
                      r: "7",
                      fill: "none",
                      stroke: "#cbd5e1",
                      "stroke-width": "2"
                    }),
                    createVNode("path", {
                      d: "M18 72l20-20 14 14 12-12 20 20",
                      fill: "none",
                      stroke: "#cbd5e1",
                      "stroke-width": "2",
                      "stroke-linejoin": "round"
                    })
                  ]))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="hot-card__body" data-v-5f978745>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "hot-card__name",
            to: `/goods/${l.id}`,
            title: l.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(l.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(l.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<p class="hot-card__sku sku" data-v-5f978745>${ssrInterpolate(l.sku)}</p></div><div class="hot-card__foot" data-v-5f978745><span class="hot-card__price num" data-v-5f978745>`);
          if (Number(l.price) > 0) {
            _push(`<!--[--><i data-v-5f978745>\uFFE5</i>${ssrInterpolate(l.price)}<!--]-->`);
          } else {
            _push(`<!--[-->\u9762\u8BAE<!--]-->`);
          }
          _push(`</span>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "hot-card__add",
            to: `/goods/${l.id}`,
            "aria-label": `\u67E5\u770B ${l.name}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path><circle cx="10" cy="20" r="1.6" fill="currentColor" data-v-5f978745${_scopeId}></circle><circle cx="17.5" cy="20" r="1.6" fill="currentColor" data-v-5f978745${_scopeId}></circle></svg>`);
              } else {
                return [
                  (openBlock(), createBlock("svg", {
                    viewBox: "0 0 24 24",
                    width: "18",
                    height: "18",
                    "aria-hidden": "true"
                  }, [
                    createVNode("path", {
                      d: "M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "1.8",
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round"
                    }),
                    createVNode("circle", {
                      cx: "10",
                      cy: "20",
                      r: "1.6",
                      fill: "currentColor"
                    }),
                    createVNode("circle", {
                      cx: "17.5",
                      cy: "20",
                      r: "1.6",
                      fill: "currentColor"
                    })
                  ]))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</div><div class="hot-card__ghost" data-v-5f978745>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "hot-ghost is-primary",
            to: `/goods/${l.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u67E5\u770B\u8BE6\u60C5`);
              } else {
                return [
                  createTextVNode("\u67E5\u770B\u8BE6\u60C5")
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "hot-ghost",
            to: `/goods/${l.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u67E5\u770B\u89C4\u683C\u4E66`);
              } else {
                return [
                  createTextVNode("\u67E5\u770B\u89C4\u683C\u4E66")
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</div></div>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<div class="hot-grid" data-v-5f978745><!--[-->`);
        ssrRenderList(5, (n) => {
          _push(`<div class="hot-card is-skeleton" data-v-5f978745><div class="skeleton hot-card__media" data-v-5f978745></div><div class="hot-card__body" data-v-5f978745><div class="skeleton" style="${ssrRenderStyle({ "height": "16px", "width": "80%" })}" data-v-5f978745></div><div class="skeleton" style="${ssrRenderStyle({ "height": "12px", "width": "50%", "margin-top": "8px" })}" data-v-5f978745></div></div></div>`);
        });
        _push(`<!--]--></div>`);
      }
      _push(`<div class="hot-rec__more" data-v-5f978745>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "hot-more-btn",
        to: "/cate/1"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u67E5\u770B\u66F4\u591A`);
          } else {
            return [
              createTextVNode("\u67E5\u770B\u66F4\u591A")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></div></section><div class="clear" data-v-5f978745></div><section class="mk-flow" data-v-5f978745><div class="container" data-v-5f978745><div class="mk-flow__grid" data-v-5f978745><div class="mk-col" data-v-5f978745><header class="mk-col__head" data-v-5f978745><div class="mk-col__ttl" data-v-5f978745><span class="mk-col__bar is-buy" data-v-5f978745></span><h2 data-v-5f978745>\u70ED\u95E8\u91C7\u8D2D</h2><span class="mk-col__cnt num" data-v-5f978745>${ssrInterpolate(unref(purlist).length)}</span></div>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "mk-col__pub",
        to: unref(loggedIn) ? "/user/purchase" : "/login"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` \u6211\u8981\u53D1\u5E03 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
          } else {
            return [
              createTextVNode(" \u6211\u8981\u53D1\u5E03 "),
              (openBlock(), createBlock("svg", {
                viewBox: "0 0 24 24",
                "aria-hidden": "true"
              }, [
                createVNode("path", {
                  d: "M5 12h13M13 6l6 6-6 6",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</header>`);
      if (unref(purlist).length) {
        _push(`<ul class="mk-list" data-v-5f978745><!--[-->`);
        ssrRenderList(unref(purlist).slice(0, 6), (p) => {
          _push(`<li class="mk-item" data-v-5f978745>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "mk-item__link",
            to: `/purchase/${p.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="mk-item__sku sku" data-v-5f978745${_scopeId}>${ssrInterpolate(purSku(p) || "\u6682\u65E0\u6599\u53F7")}</span><div class="mk-item__body" data-v-5f978745${_scopeId}><p class="mk-item__name"${ssrRenderAttr("title", p.title)} data-v-5f978745${_scopeId}>${ssrInterpolate(p.title)}</p><div class="mk-item__tags" data-v-5f978745${_scopeId}><span class="mk-tag" data-v-5f978745${_scopeId}>\u6570\u91CF <b class="num" data-v-5f978745${_scopeId}>${ssrInterpolate(p.num)}</b></span>`);
                if (p.ctime) {
                  _push2(`<span class="mk-tag" data-v-5f978745${_scopeId}>\u622A\u6B62 <b class="num" data-v-5f978745${_scopeId}>${ssrInterpolate(p.ctime)}</b></span>`);
                } else {
                  _push2(`<!---->`);
                }
                if (isUrgent(p.ctime)) {
                  _push2(`<span class="mk-tag mk-tag--urgent" data-v-5f978745${_scopeId}><i data-v-5f978745${_scopeId}></i>\u6025</span>`);
                } else {
                  _push2(`<!---->`);
                }
                _push2(`</div></div><span class="mk-item__act mk-item__act--quote" data-v-5f978745${_scopeId}> \u7ACB\u5373\u62A5\u4EF7 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg></span>`);
              } else {
                return [
                  createVNode("span", { class: "mk-item__sku sku" }, toDisplayString(purSku(p) || "\u6682\u65E0\u6599\u53F7"), 1),
                  createVNode("div", { class: "mk-item__body" }, [
                    createVNode("p", {
                      class: "mk-item__name",
                      title: p.title
                    }, toDisplayString(p.title), 9, ["title"]),
                    createVNode("div", { class: "mk-item__tags" }, [
                      createVNode("span", { class: "mk-tag" }, [
                        createTextVNode("\u6570\u91CF "),
                        createVNode("b", { class: "num" }, toDisplayString(p.num), 1)
                      ]),
                      p.ctime ? (openBlock(), createBlock("span", {
                        key: 0,
                        class: "mk-tag"
                      }, [
                        createTextVNode("\u622A\u6B62 "),
                        createVNode("b", { class: "num" }, toDisplayString(p.ctime), 1)
                      ])) : createCommentVNode("", true),
                      isUrgent(p.ctime) ? (openBlock(), createBlock("span", {
                        key: 1,
                        class: "mk-tag mk-tag--urgent"
                      }, [
                        createVNode("i"),
                        createTextVNode("\u6025")
                      ])) : createCommentVNode("", true)
                    ])
                  ]),
                  createVNode("span", { class: "mk-item__act mk-item__act--quote" }, [
                    createTextVNode(" \u7ACB\u5373\u62A5\u4EF7 "),
                    (openBlock(), createBlock("svg", {
                      viewBox: "0 0 24 24",
                      "aria-hidden": "true"
                    }, [
                      createVNode("path", {
                        d: "M7 17 17 7M9 7h8v8",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "2",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      })
                    ]))
                  ])
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<ul class="mk-list" data-v-5f978745><!--[-->`);
        ssrRenderList(6, (i) => {
          _push(`<li class="mk-item mk-item--skel" data-v-5f978745><span class="skeleton" data-v-5f978745></span></li>`);
        });
        _push(`<!--]--></ul>`);
      }
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "mk-more",
        to: "/purchase"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span data-v-5f978745${_scopeId}>\u67E5\u770B\u66F4\u591A\u91C7\u8D2D</span><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
          } else {
            return [
              createVNode("span", null, "\u67E5\u770B\u66F4\u591A\u91C7\u8D2D"),
              (openBlock(), createBlock("svg", {
                viewBox: "0 0 24 24",
                "aria-hidden": "true"
              }, [
                createVNode("path", {
                  d: "M5 12h13M13 6l6 6-6 6",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="mk-col" data-v-5f978745><header class="mk-col__head" data-v-5f978745><div class="mk-col__ttl" data-v-5f978745><span class="mk-col__bar is-sell" data-v-5f978745></span><h2 data-v-5f978745>\u70ED\u95E8\u4F9B\u5E94</h2><span class="mk-col__cnt num" data-v-5f978745>${ssrInterpolate(unref(suplist).length)}</span></div>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "mk-col__pub",
        to: unref(loggedIn) ? "/user/supply" : "/login"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` \u6211\u8981\u53D1\u5E03 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
          } else {
            return [
              createTextVNode(" \u6211\u8981\u53D1\u5E03 "),
              (openBlock(), createBlock("svg", {
                viewBox: "0 0 24 24",
                "aria-hidden": "true"
              }, [
                createVNode("path", {
                  d: "M5 12h13M13 6l6 6-6 6",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</header>`);
      if (unref(suplist).length) {
        _push(`<ul class="mk-list" data-v-5f978745><!--[-->`);
        ssrRenderList(unref(suplist).slice(0, 6), (p) => {
          _push(`<li class="mk-item" data-v-5f978745>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "mk-item__link",
            to: `/supply/${p.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="mk-item__sku sku" data-v-5f978745${_scopeId}>${ssrInterpolate(supSku(p))}</span><div class="mk-item__body" data-v-5f978745${_scopeId}><p class="mk-item__name"${ssrRenderAttr("title", p.title)} data-v-5f978745${_scopeId}>${ssrInterpolate(p.title)}</p><div class="mk-item__tags" data-v-5f978745${_scopeId}><span class="mk-tag" data-v-5f978745${_scopeId}>\u6570\u91CF <b class="num" data-v-5f978745${_scopeId}>${ssrInterpolate(p.num)}</b></span>`);
                if (Number(p.price) > 0) {
                  _push2(`<span class="mk-tag mk-tag--stock" data-v-5f978745${_scopeId}>\u73B0\u8D27</span>`);
                } else {
                  _push2(`<span class="mk-tag" data-v-5f978745${_scopeId}>\u671F\u8D27</span>`);
                }
                _push2(`</div></div><span class="mk-item__act" data-v-5f978745${_scopeId}>`);
                if (Number(p.price) > 0) {
                  _push2(`<span class="mk-price num" data-v-5f978745${_scopeId}><i data-v-5f978745${_scopeId}>\xA5</i>${ssrInterpolate(("money" in _ctx ? _ctx.money : unref(money))(p.price))}</span>`);
                } else {
                  _push2(`<span class="mk-price mk-price--ask" data-v-5f978745${_scopeId}>\u9762\u8BAE</span>`);
                }
                _push2(`<em data-v-5f978745${_scopeId}>\u67E5\u770B</em></span>`);
              } else {
                return [
                  createVNode("span", { class: "mk-item__sku sku" }, toDisplayString(supSku(p)), 1),
                  createVNode("div", { class: "mk-item__body" }, [
                    createVNode("p", {
                      class: "mk-item__name",
                      title: p.title
                    }, toDisplayString(p.title), 9, ["title"]),
                    createVNode("div", { class: "mk-item__tags" }, [
                      createVNode("span", { class: "mk-tag" }, [
                        createTextVNode("\u6570\u91CF "),
                        createVNode("b", { class: "num" }, toDisplayString(p.num), 1)
                      ]),
                      Number(p.price) > 0 ? (openBlock(), createBlock("span", {
                        key: 0,
                        class: "mk-tag mk-tag--stock"
                      }, "\u73B0\u8D27")) : (openBlock(), createBlock("span", {
                        key: 1,
                        class: "mk-tag"
                      }, "\u671F\u8D27"))
                    ])
                  ]),
                  createVNode("span", { class: "mk-item__act" }, [
                    Number(p.price) > 0 ? (openBlock(), createBlock("span", {
                      key: 0,
                      class: "mk-price num"
                    }, [
                      createVNode("i", null, "\xA5"),
                      createTextVNode(toDisplayString(("money" in _ctx ? _ctx.money : unref(money))(p.price)), 1)
                    ])) : (openBlock(), createBlock("span", {
                      key: 1,
                      class: "mk-price mk-price--ask"
                    }, "\u9762\u8BAE")),
                    createVNode("em", null, "\u67E5\u770B")
                  ])
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<ul class="mk-list" data-v-5f978745><!--[-->`);
        ssrRenderList(6, (i) => {
          _push(`<li class="mk-item mk-item--skel" data-v-5f978745><span class="skeleton" data-v-5f978745></span></li>`);
        });
        _push(`<!--]--></ul>`);
      }
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "mk-more",
        to: "/supply"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span data-v-5f978745${_scopeId}>\u67E5\u770B\u66F4\u591A\u4F9B\u5E94</span><svg viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
          } else {
            return [
              createVNode("span", null, "\u67E5\u770B\u66F4\u591A\u4F9B\u5E94"),
              (openBlock(), createBlock("svg", {
                viewBox: "0 0 24 24",
                "aria-hidden": "true"
              }, [
                createVNode("path", {
                  d: "M5 12h13M13 6l6 6-6 6",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></div></div></section><div class="clear" data-v-5f978745></div><section class="tw-wall" data-v-5f978745><div class="container" data-v-5f978745><div class="tw-wall__grid" data-v-5f978745><article class="tw-card tw-card--deal" data-v-5f978745><header class="tw-card__head" data-v-5f978745><h2 class="tw-card__ttl" data-v-5f978745><b data-v-5f978745>\u6700\u65B0\u6210\u4EA4</b><span data-v-5f978745>\u771F\u5B9E \xB7 \u8BDA\u4FE1 \xB7 \u53EF\u9760</span></h2><span class="tw-live" data-v-5f978745><i data-v-5f978745></i>\u5B9E\u65F6</span></header><div class="tw-marquee" data-v-5f978745><div class="tw-marquee__track" style="${ssrRenderStyle({ "--dur": unref(dealDuration) })}" data-v-5f978745><!--[-->`);
      ssrRenderList(unref(dealLoop), (b, k) => {
        _push(`<div class="tw-deal" data-v-5f978745><span class="tw-deal__tel sku" data-v-5f978745>${ssrInterpolate(b.tel)}</span><span class="tw-deal__mid" data-v-5f978745>\u521A\u521A\u91C7\u8D2D\u4E86 <b class="sku" data-v-5f978745>${ssrInterpolate(b.sku)}</b></span><span class="tw-deal__qty" data-v-5f978745>\u6570\u91CF <b class="num" data-v-5f978745>${ssrInterpolate(b.num)}</b> PCS</span><span class="tw-deal__amt num" data-v-5f978745>\xA5${ssrInterpolate(b.price)}</span></div>`);
      });
      _push(`<!--]--></div></div></article><article class="tw-card" data-v-5f978745><header class="tw-card__head" data-v-5f978745><h2 class="tw-card__ttl" data-v-5f978745><b data-v-5f978745>\u54C1\u724C\u5546</b></h2>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "tw-card__more",
        to: "/user/apply"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u6210\u4E3A\u5546\u5BB6`);
          } else {
            return [
              createTextVNode("\u6210\u4E3A\u5546\u5BB6")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</header>`);
      if (unref(storelist).length) {
        _push(`<ul class="tw-list" data-v-5f978745><!--[-->`);
        ssrRenderList(unref(storelist).slice(0, 7), (b) => {
          _push(`<li class="tw-row" data-v-5f978745>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "tw-row__link",
            to: `/store/${b.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="tw-row__logo" data-v-5f978745${_scopeId}>${ssrInterpolate((b.name || "\u5546").slice(0, 1))}</span><span class="tw-row__main" data-v-5f978745${_scopeId}><span class="tw-row__name"${ssrRenderAttr("title", b.name)} data-v-5f978745${_scopeId}>${ssrInterpolate(b.name)}</span><span class="tw-row__meta sku" data-v-5f978745${_scopeId}>\u5165\u9A7B ${ssrInterpolate(fmtDate(b.create_time))}</span></span><svg class="tw-row__go" viewBox="0 0 24 24" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
              } else {
                return [
                  createVNode("span", { class: "tw-row__logo" }, toDisplayString((b.name || "\u5546").slice(0, 1)), 1),
                  createVNode("span", { class: "tw-row__main" }, [
                    createVNode("span", {
                      class: "tw-row__name",
                      title: b.name
                    }, toDisplayString(b.name), 9, ["title"]),
                    createVNode("span", { class: "tw-row__meta sku" }, "\u5165\u9A7B " + toDisplayString(fmtDate(b.create_time)), 1)
                  ]),
                  (openBlock(), createBlock("svg", {
                    class: "tw-row__go",
                    viewBox: "0 0 24 24",
                    "aria-hidden": "true"
                  }, [
                    createVNode("path", {
                      d: "M9 6l6 6-6 6",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "2",
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round"
                    })
                  ]))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<div class="tw-empty" data-v-5f978745>\u6682\u65E0\u5165\u9A7B\u5546\u5BB6</div>`);
      }
      _push(`</article><article class="tw-card" data-v-5f978745><header class="tw-card__head" data-v-5f978745><h2 class="tw-card__ttl" data-v-5f978745><b data-v-5f978745>\u6700\u65B0\u5165\u9A7B\u4F1A\u5458</b></h2>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "tw-card__more",
        to: "/register"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u6210\u4E3A\u4F1A\u5458`);
          } else {
            return [
              createTextVNode("\u6210\u4E3A\u4F1A\u5458")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</header>`);
      if (unref(brandlist).length) {
        _push(`<ul class="tw-list" data-v-5f978745><!--[-->`);
        ssrRenderList(unref(brandlist).slice(0, 7), (b) => {
          _push(`<li class="tw-row" data-v-5f978745><span class="tw-row__link tw-row__link--static" data-v-5f978745><span class="tw-row__ava" data-v-5f978745>${ssrInterpolate((b.nickname || "\u4F1A").slice(0, 1))}</span><span class="tw-row__main" data-v-5f978745><span class="tw-row__name"${ssrRenderAttr("title", b.nickname)} data-v-5f978745>${ssrInterpolate(b.nickname)}</span><span class="tw-row__meta sku" data-v-5f978745>${ssrInterpolate(b.name)}</span></span></span></li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<div class="tw-empty" data-v-5f978745>\u6682\u65E0\u5165\u9A7B\u4F1A\u5458</div>`);
      }
      _push(`</article></div></div></section><div class="clear" data-v-5f978745></div>`);
      if (unref(adv)[4] && Number(unref(adv)[4].status) === 1) {
        _push(`<a${ssrRenderAttr("href", unref(adv)[4].target_url || "javascript:;")} target="_blank"${ssrRenderAttr("title", unref(adv)[4].name)} data-v-5f978745><img style="${ssrRenderStyle({ "margin": "30px auto 0 auto" })}"${ssrRenderAttr("src", unref(adv)[4].pic_url)}${ssrRenderAttr("alt", unref(adv)[4].name)} data-v-5f978745></a>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="clear" data-v-5f978745></div><section class="brand-flow" id="index6" style="${ssrRenderStyle({ "--gx": unref(glow).x + "%", "--gy": unref(glow).y + "%" })}" data-v-5f978745><div class="brand-flow__glow" aria-hidden="true" data-v-5f978745><span class="brand-flow__blob is-a" style="${ssrRenderStyle(unref(blobA))}" data-v-5f978745></span><span class="brand-flow__blob is-b" style="${ssrRenderStyle(unref(blobB))}" data-v-5f978745></span></div><div class="container brand-flow__inner" data-v-5f978745><header class="brand-flow__head" data-v-5f978745><div class="brand-flow__tabs" data-v-5f978745><button class="${ssrRenderClass([{ "is-active": unref(brandFocus) === 1 }, "brand-flow__tab"])}" type="button" data-v-5f978745>\u70ED\u95E8\u54C1\u724C</button><button class="${ssrRenderClass([{ "is-active": unref(brandFocus) === 2 }, "brand-flow__tab"])}" type="button" data-v-5f978745>\u5408\u4F5C\u4F19\u4F34</button></div>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "brand-flow__more",
        to: "/brand"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` MORE <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
          } else {
            return [
              createTextVNode(" MORE "),
              (openBlock(), createBlock("svg", {
                viewBox: "0 0 24 24",
                width: "15",
                height: "15",
                "aria-hidden": "true"
              }, [
                createVNode("path", {
                  d: "M5 12h13M13 6l6 6-6 6",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</header>`);
      if (unref(hotbrand).length) {
        _push(`<div class="${ssrRenderClass([{ "is-dim": unref(brandFocus) !== 1 }, "brand-row"])}" data-v-5f978745><div class="brand-track" data-v-5f978745><!--[-->`);
        ssrRenderList(unref(marqueeA), (b, i) => {
          _push(`<a class="brand-badge"${ssrRenderAttr("href", b.url || "javascript:;")} target="_blank" rel="noopener"${ssrRenderAttr("title", b.name)} style="${ssrRenderStyle({ "--brand": brandColor(b.name) })}" data-v-5f978745><img${ssrRenderAttr("src", b.pic)}${ssrRenderAttr("alt", b.name)} loading="lazy" data-v-5f978745></a>`);
        });
        _push(`<!--]--></div></div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(huoban).length) {
        _push(`<div class="${ssrRenderClass([{ "is-dim": unref(brandFocus) !== 2 }, "brand-row brand-row--reverse"])}" data-v-5f978745><div class="brand-track" data-v-5f978745><!--[-->`);
        ssrRenderList(unref(marqueeB), (b, i) => {
          _push(`<a class="brand-badge"${ssrRenderAttr("href", b.url || "javascript:;")} target="_blank" rel="noopener"${ssrRenderAttr("title", b.name)} style="${ssrRenderStyle({ "--brand": brandColor(b.name) })}" data-v-5f978745><img${ssrRenderAttr("src", b.pic)}${ssrRenderAttr("alt", b.name)} loading="lazy" data-v-5f978745></a>`);
        });
        _push(`<!--]--></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></section><div class="clear" data-v-5f978745></div><section class="news-mag" id="index7" data-v-5f978745><div class="container" data-v-5f978745><header class="news-mag__head" data-v-5f978745><h2 class="news-mag__title" data-v-5f978745>\u884C\u4E1A\u65B0\u95FB</h2>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "news-mag__more",
        to: "/article"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` MORE <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" data-v-5f978745${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-5f978745${_scopeId}></path></svg>`);
          } else {
            return [
              createTextVNode(" MORE "),
              (openBlock(), createBlock("svg", {
                viewBox: "0 0 24 24",
                width: "15",
                height: "15",
                "aria-hidden": "true"
              }, [
                createVNode("path", {
                  d: "M5 12h13M13 6l6 6-6 6",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</header>`);
      if (unref(newsHero)) {
        _push(`<div class="news-mag__grid" data-v-5f978745>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "news-hero",
          to: `/article/${unref(newsHero).id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<div class="news-hero__media" data-v-5f978745${_scopeId}><img${ssrRenderAttr("src", unref(newsHero).img || noPic)}${ssrRenderAttr("alt", unref(newsHero).title)} data-v-5f978745${_scopeId}><span class="news-hero__tag" data-v-5f978745${_scopeId}>\u5934\u6761</span></div><div class="news-hero__shade" data-v-5f978745${_scopeId}><h3 class="news-hero__title" data-v-5f978745${_scopeId}>${ssrInterpolate(unref(newsHero).title)}</h3><p class="news-hero__desc" data-v-5f978745${_scopeId}>${ssrInterpolate(unref(newsHero).desc)}</p><div class="news-hero__meta" data-v-5f978745${_scopeId}><span class="news-hero__cate" data-v-5f978745${_scopeId}>${ssrInterpolate(unref(newsHero).cate_name || "\u884C\u4E1A\u65B0\u95FB")}</span><time class="news-hero__time" data-v-5f978745${_scopeId}>${ssrInterpolate(fmtDate(unref(newsHero).create_time))}</time><span class="news-hero__src" data-v-5f978745${_scopeId}>\u6765\u6E90\uFF1A\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6</span></div></div>`);
            } else {
              return [
                createVNode("div", { class: "news-hero__media" }, [
                  createVNode("img", {
                    src: unref(newsHero).img || noPic,
                    alt: unref(newsHero).title,
                    onError: onNewsImgError
                  }, null, 40, ["src", "alt"]),
                  createVNode("span", { class: "news-hero__tag" }, "\u5934\u6761")
                ]),
                createVNode("div", { class: "news-hero__shade" }, [
                  createVNode("h3", { class: "news-hero__title" }, toDisplayString(unref(newsHero).title), 1),
                  createVNode("p", { class: "news-hero__desc" }, toDisplayString(unref(newsHero).desc), 1),
                  createVNode("div", { class: "news-hero__meta" }, [
                    createVNode("span", { class: "news-hero__cate" }, toDisplayString(unref(newsHero).cate_name || "\u884C\u4E1A\u65B0\u95FB"), 1),
                    createVNode("time", { class: "news-hero__time" }, toDisplayString(fmtDate(unref(newsHero).create_time)), 1),
                    createVNode("span", { class: "news-hero__src" }, "\u6765\u6E90\uFF1A\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6")
                  ])
                ])
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<ul class="news-side" data-v-5f978745><!--[-->`);
        ssrRenderList(unref(newsSide), (n) => {
          _push(`<li class="news-side__item" data-v-5f978745>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "news-side__link",
            to: `/article/${n.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="news-side__thumb" data-v-5f978745${_scopeId}><img${ssrRenderAttr("src", n.img || noPic)}${ssrRenderAttr("alt", n.title)} loading="lazy" data-v-5f978745${_scopeId}></span><span class="news-side__title"${ssrRenderAttr("title", n.title)} data-v-5f978745${_scopeId}>${ssrInterpolate(n.title)}</span><span class="news-side__cate" data-v-5f978745${_scopeId}>${ssrInterpolate(n.cate_name || "\u884C\u4E1A\u65B0\u95FB")}</span><time class="news-side__time" data-v-5f978745${_scopeId}>${ssrInterpolate(fmtDate(n.create_time))}</time>`);
              } else {
                return [
                  createVNode("span", { class: "news-side__thumb" }, [
                    createVNode("img", {
                      src: n.img || noPic,
                      alt: n.title,
                      loading: "lazy",
                      onError: onNewsImgError
                    }, null, 40, ["src", "alt"])
                  ]),
                  createVNode("span", {
                    class: "news-side__title",
                    title: n.title
                  }, toDisplayString(n.title), 9, ["title"]),
                  createVNode("span", { class: "news-side__cate" }, toDisplayString(n.cate_name || "\u884C\u4E1A\u65B0\u95FB"), 1),
                  createVNode("time", { class: "news-side__time" }, toDisplayString(fmtDate(n.create_time)), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul></div>`);
      } else {
        _push(`<div class="news-mag__empty" data-v-5f978745>\u6682\u65E0\u65B0\u95FB</div>`);
      }
      _push(`</div></section><div class="clear" data-v-5f978745></div><!--]-->`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-5f978745"]]);

export { index as default };
//# sourceMappingURL=index-B54xgPBR.mjs.map
