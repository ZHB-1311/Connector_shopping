import { e as _export_sfc, _ as __nuxt_component_0$1 } from './server.mjs';
import { defineComponent, computed, ref, watch, mergeProps, withCtx, createTextVNode, toDisplayString, unref, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderList, ssrRenderComponent, ssrInterpolate, ssrRenderClass, ssrRenderAttr, ssrRenderStyle } from 'vue/server-renderer';

const perPage = 40;
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "JournalInfo",
  __ssrInlineRender: true,
  props: {
    info: {},
    crumbs: {},
    ord: {},
    clist: {},
    zs: {}
  },
  emits: ["sort"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const address = computed(() => {
      var _a;
      return ((_a = props.info) == null ? void 0 : _a.address) || [];
    });
    const cname = ref("");
    const appliedKw = ref("");
    const page = ref(1);
    const lightboxIdx = ref(-1);
    const filteredAddress = computed(() => {
      const k = appliedKw.value.trim().toLowerCase();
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
    const lbImg = computed(() => {
      var _a;
      return String(((_a = address.value[lightboxIdx.value]) == null ? void 0 : _a.img) || "");
    });
    const lbTitle = computed(() => {
      const it = address.value[lightboxIdx.value] || {};
      return [it.cate_name, it.txt || it.img].filter(Boolean).join("-");
    });
    const lbScale = ref(1);
    const lbAngle = ref(0);
    const lbOffset = ref({ x: 0, y: 0 });
    const lbImgStyle = computed(() => ({
      transform: `translate(${lbOffset.value.x}px, ${lbOffset.value.y}px) rotate(${lbAngle.value}deg) scale(${lbScale.value})`
    }));
    function stateClass(it) {
      const cls = [];
      if (!(it == null ? void 0 : it.class)) cls.push("nourl");
      if (!(it == null ? void 0 : it.class1)) cls.push("nogoods");
      if (!(it == null ? void 0 : it.class) && !(it == null ? void 0 : it.class1)) cls.push("nourlgoods");
      return cls.join(" ");
    }
    function indexOf(it) {
      return address.value.indexOf(it);
    }
    function escapeHtml(s) {
      return String(s != null ? s : "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function hl(text) {
      const safe = escapeHtml(String(text != null ? text : ""));
      const k = appliedKw.value.trim();
      if (!k) return safe;
      const re = new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      return safe.replace(re, (m) => `<span class="search-highlight">${m}</span>`);
    }
    watch(() => props.info, () => {
      page.value = 1;
      lightboxIdx.value = -1;
      cname.value = "";
      appliedKw.value = "";
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c;
      const _component_NuxtLink = __nuxt_component_0$1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "jouinfo" }, _attrs))} data-v-d646cb01><div class="container" data-v-d646cb01><div class="jou-top" data-v-d646cb01><!--[-->`);
      ssrRenderList(__props.crumbs, (c, i) => {
        _push(`<!--[-->`);
        if (i > 0) {
          _push(`<span data-v-d646cb01> &gt; </span>`);
        } else {
          _push(`<!---->`);
        }
        if (c.to && i < __props.crumbs.length - 1) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: c.to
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
        } else {
          _push(`<!--[-->${ssrInterpolate(c.label)}<!--]-->`);
        }
        _push(`<!--]-->`);
      });
      _push(`<!--]--></div><div class="clear" data-v-d646cb01></div><nav class="journal-filter-nav" aria-label="\u671F\u520A\u5206\u7C7B\u7B5B\u9009" data-v-d646cb01><h2 class="journal-title__text" data-v-d646cb01>\u671F\u520A\u5206\u7C7B</h2><div class="clear" data-v-d646cb01></div><div class="journal-filter-container" data-v-d646cb01><ul class="journal-filter-list" data-v-d646cb01><li class="journal-filter-item" data-v-d646cb01>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/journal",
        class: "journal-filter-link",
        title: "\u5168\u90E8\u671F\u520A"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u5168\u90E8(${ssrInterpolate(__props.zs)})`);
          } else {
            return [
              createTextVNode("\u5168\u90E8(" + toDisplayString(__props.zs) + ")", 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</li><!--[-->`);
      ssrRenderList(__props.clist, (c) => {
        _push(`<li class="journal-filter-item" data-v-d646cb01>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/journal?cid=${c.id}`,
          class: "journal-filter-link",
          title: `${c.name}(${c.count})`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(c.name)} (${ssrInterpolate(c.count)}) `);
            } else {
              return [
                createTextVNode(toDisplayString(c.name) + " (" + toDisplayString(c.count) + ") ", 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</li>`);
      });
      _push(`<!--]--></ul></div></nav>`);
      if (unref(address).length) {
        _push(`<!--[--><div class="sel-tit" data-v-d646cb01><div class="tbbx" data-v-d646cb01><span class="tv0" data-v-d646cb01>\u9ED1\u8272\uFF1A\u6B63\u5E38\u5E97\u94FA</span> | <span class="tv1" data-v-d646cb01>\u7EFF\u8272\uFF1A\u5373\u65E0\u5E97\u94FA\u4E5F\u65E0\u4EA7\u54C1</span> | <span class="tv2" data-v-d646cb01>\u7EA2\u8272\uFF1A\u65E0\u4EA7\u54C1</span> | <span class="tv3" data-v-d646cb01>\u84DD\u8272\uFF1A\u65E0\u5E97\u94FA</span></div><button class="sort-btn" type="button" data-v-d646cb01><span data-v-d646cb01>\u6309\u65F6\u95F4\u6392\u5E8F <i class="${ssrRenderClass([__props.ord === "old" ? "layui-icon-up" : "layui-icon-down", "layui-icon icon-asc"])}" data-v-d646cb01></i></span></button></div><div class="title-desc" data-v-d646cb01>${ssrInterpolate((_a = __props.info) == null ? void 0 : _a.desc1)}</div><div class="j_cate" data-v-d646cb01><div class="j_cate_li" data-v-d646cb01><a href="javascript:;" data-v-d646cb01><div class="title"${ssrRenderAttr("title", `${(_b = __props.info) == null ? void 0 : _b.name}(${unref(address).length})`)} data-v-d646cb01>${ssrInterpolate((_c = __props.info) == null ? void 0 : _c.name)} (${ssrInterpolate(unref(address).length)}) </div></a><div class="search-b" data-v-d646cb01><input${ssrRenderAttr("value", unref(cname))} placeholder="\u8F93\u5165\u516C\u53F8\u540D\u79F0\u67E5\u627E" maxlength="50" class="inp" type="text" data-v-d646cb01><span class="ant-input-suffix" data-v-d646cb01><i class="layui-icon" data-v-d646cb01>\uE615</i></span></div><ul class="plist" data-v-d646cb01><!--[-->`);
        ssrRenderList(unref(filteredAddress), (img, key) => {
          var _a2;
          _push(`<li style="${ssrRenderStyle({ "text-indent": "0" })}"${ssrRenderAttr("title", img.txt || img.img)} data-v-d646cb01><a href="javascript:;"${ssrRenderAttr("data-index", indexOf(img))}${ssrRenderAttr("data-herf", img.img)} class="${ssrRenderClass(stateClass(img))}" data-v-d646cb01>${(_a2 = hl(img.txt || img.img)) != null ? _a2 : ""}</a></li>`);
        });
        _push(`<!--]--></ul></div></div><div class="no-results" style="${ssrRenderStyle(!unref(filteredAddress).length ? null : { display: "none" })}" data-v-d646cb01><i class="layui-icon layui-icon-face-cry" style="${ssrRenderStyle({ "font-size": "48px", "margin-bottom": "10px" })}" data-v-d646cb01></i><p data-v-d646cb01>\u672A\u627E\u5230\u76F8\u5173\u516C\u53F8</p></div><div class="jou-list" style="${ssrRenderStyle(unref(filteredAddress).length ? null : { display: "none" })}" data-v-d646cb01><ul class="image-list" data-v-d646cb01><!--[-->`);
        ssrRenderList(unref(pagedAddress), (l, key) => {
          var _a2;
          _push(`<li data-v-d646cb01><div class="img-container img" data-v-d646cb01><div class="loading-spinner" data-v-d646cb01></div><a${ssrRenderAttr("data-index", indexOf(l))} href="javascript:;"${ssrRenderAttr("data-herf", l.img)} data-v-d646cb01><img${ssrRenderAttr("src", l.oimg)}${ssrRenderAttr("alt", l.txt)} loading="lazy" data-v-d646cb01></a>`);
          if (l.seller_id) {
            _push(ssrRenderComponent(_component_NuxtLink, {
              target: "_blank",
              class: "store-a",
              to: `/store/${l.seller_id}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`\u5E97\u94FA`);
                } else {
                  return [
                    createTextVNode("\u5E97\u94FA")
                  ];
                }
              }),
              _: 2
            }, _parent));
          } else {
            _push(`<!---->`);
          }
          _push(`</div><div class="name" data-v-d646cb01>`);
          if (l.seller_id) {
            _push(ssrRenderComponent(_component_NuxtLink, {
              target: "_blank",
              to: `/store/${l.seller_id}`,
              class: stateClass(l)
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                var _a3;
                if (_push2) {
                  _push2(`<span data-v-d646cb01${_scopeId}>${(_a3 = hl(l.txt)) != null ? _a3 : ""}</span>`);
                } else {
                  return [
                    createVNode("span", {
                      innerHTML: hl(l.txt)
                    }, null, 8, ["innerHTML"])
                  ];
                }
              }),
              _: 2
            }, _parent));
          } else {
            _push(`<a href="javascript:;" class="${ssrRenderClass(stateClass(l))}" data-v-d646cb01>${(_a2 = hl(l.txt)) != null ? _a2 : ""}</a>`);
          }
          _push(`</div></li>`);
        });
        _push(`<!--]--></ul>`);
        if (unref(lastPage) > 1) {
          _push(`<div class="pagination1" data-v-d646cb01><a href="javascript:;" class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-d646cb01>\u9996\u9875</a><a href="javascript:;" class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-d646cb01>\u4E0A\u4E00\u9875</a><!--[-->`);
          ssrRenderList(unref(pageList), (p) => {
            _push(`<a href="javascript:;" class="${ssrRenderClass({ active: p === unref(page) })}" data-v-d646cb01>${ssrInterpolate(p)}</a>`);
          });
          _push(`<!--]--><a href="javascript:;" class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-d646cb01>\u4E0B\u4E00\u9875</a><a href="javascript:;" class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-d646cb01>\u5C3E\u9875</a></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><!--]-->`);
      } else {
        _push(`<div class="no-jres" data-v-d646cb01><div class="no-box" data-v-d646cb01><span data-v-d646cb01>\u8BE5\u671F\u520A\u4E3A\u7A7A\uFF0C\u8BF7\u67E5\u770B\u5176\u5B83\u671F\u520A</span></div></div>`);
      }
      _push(`<div class="clear" data-v-d646cb01></div></div>`);
      if (unref(lightboxIdx) >= 0) {
        _push(`<div class="viewer-container" data-v-d646cb01><div class="viewer-canvas" data-v-d646cb01><img${ssrRenderAttr("src", unref(lbImg))} alt="" class="viewer-move" style="${ssrRenderStyle(unref(lbImgStyle))}" draggable="false" data-v-d646cb01></div><div class="viewer-footer" data-v-d646cb01><div class="viewer-title" data-v-d646cb01>${ssrInterpolate(unref(lbTitle))} ( ${ssrInterpolate(unref(lightboxIdx) + 1)} / ${ssrInterpolate(unref(address).length)} )</div><ul class="viewer-toolbar" data-v-d646cb01><li class="viewer-prev" data-action="prev" title="\u4E0A\u4E00\u5F20" data-v-d646cb01><svg viewBox="0 0 30 30" data-v-d646cb01><path d="M20,3L8,15l12,12" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-v-d646cb01></path></svg></li><li class="viewer-next" data-action="next" title="\u4E0B\u4E00\u5F20" data-v-d646cb01><svg viewBox="0 0 30 30" data-v-d646cb01><path d="M10,27,22,15,10,3" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-v-d646cb01></path></svg></li><li class="viewer-zoom-in" data-action="zoom-in" title="\u653E\u5927" data-v-d646cb01><svg viewBox="0 0 50 50" data-v-d646cb01><path d="M24,33h0a9,9,0,0,1-9-9h0a9,9,0,0,1,9-9h0a9,9,0,0,1,9,9h0A9,9,0,0,1,24,33Zm5.92-2.08L34,35M21,24h6m-3-3v6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-v-d646cb01></path></svg></li><li class="viewer-zoom-out" data-action="zoom-out" title="\u7F29\u5C0F" data-v-d646cb01><svg viewBox="0 0 50 50" data-v-d646cb01><path d="M24,33h0a9,9,0,0,1-9-9h0a9,9,0,0,1,9-9h0a9,9,0,0,1,9,9h0A9,9,0,0,1,24,33Zm-3-9h6m7,11-4.08-4.08" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-v-d646cb01></path></svg></li><li class="viewer-one-to-one" data-action="one-to-one" title="\u539F\u59CB\u5C3A\u5BF8" data-v-d646cb01><svg viewBox="0 0 50 50" data-v-d646cb01><path d="M15,20V16a1,1,0,0,1,1-1h4m14,5V16a1,1,0,0,0-1-1H29M15,29v4a1,1,0,0,0,1,1h4m9,0h4a1,1,0,0,0,1-1V29" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-v-d646cb01></path><rect x="21" y="21" width="7" height="7" rx="1" fill="currentColor" data-v-d646cb01></rect></svg></li><li class="viewer-rotate-left" data-action="rotate-left" title="\u5DE6\u65CB\u8F6C" data-v-d646cb01><svg viewBox="0 0 50 50" data-v-d646cb01><path d="M16.05,21.79a6.79,6.79,0,0,1,.85-2A9.06,9.06,0,0,1,24.83,15h0A9.34,9.34,0,0,1,34,24.5h0A9.34,9.34,0,0,1,24.83,34h0a9.15,9.15,0,0,1-8.72-6.52M15,18v4.42h4.28" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-v-d646cb01></path></svg></li><li class="viewer-rotate-right" data-action="rotate-right" title="\u53F3\u65CB\u8F6C" data-v-d646cb01><svg viewBox="0 0 50 50" data-v-d646cb01><path d="M32.89,27.48A9.15,9.15,0,0,1,24.17,34h0A9.34,9.34,0,0,1,15,24.5h0A9.34,9.34,0,0,1,24.17,15h0a9.06,9.06,0,0,1,7.93,4.75,6.79,6.79,0,0,1,.85,2m-3.23.67H34V18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-v-d646cb01></path></svg></li></ul></div><div class="viewer-button viewer-close" data-action="mix" title="\u5173\u95ED" data-v-d646cb01></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/JournalInfo.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-d646cb01"]]);

export { __nuxt_component_0 as _ };
//# sourceMappingURL=JournalInfo-DO1ZdxMX.mjs.map
