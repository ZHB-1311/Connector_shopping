import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, unref, withCtx, createTextVNode, toDisplayString, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrRenderComponent, ssrRenderList, ssrInterpolate, ssrRenderClass } from 'vue/server-renderer';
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
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("news", "gong");
    const route = useRoute();
    useRouter();
    const cid = computed(() => Number(route.query.cid || 0));
    const page = computed(() => Number(route.query.page || 1));
    const word = ref(String(route.query.word || ""));
    const clist = ref([]);
    const list = ref([]);
    const hlist = ref([]);
    const nlist = ref([]);
    const adv = ref([]);
    const lastPage = ref(1);
    const adFail = ref(false);
    const imgFail = ref({});
    const adImage = computed(() => {
      var _a;
      return !adFail.value && ((_a = adv.value[0]) == null ? void 0 : _a.pic) || "/statics/home/default/image/new.jpg";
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
      try {
        const d = await apiGet("/api/article/index", { cid: cid.value, page: page.value, word: word.value });
        clist.value = d.clist || [];
        const p = d.list;
        list.value = (p == null ? void 0 : p.data) || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
        hlist.value = d.hlist || [];
        nlist.value = d.nlist || [];
        adv.value = d.adv || [];
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u6587\u7AE0\u8D44\u8BAF - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(
      () => route.query,
      () => {
        word.value = String(route.query.word || "");
        load();
      }
    );
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "news-page" }, _attrs))} data-v-890fc968><div class="container" data-v-890fc968><div class="ad-banner" data-v-890fc968><img${ssrRenderAttr("src", unref(adImage))} alt="\u5E7F\u544A" class="img-fluid" data-v-890fc968></div><div class="row" data-v-890fc968><div class="col-lg-9" data-v-890fc968><ul class="nav news-tabs" id="newsTabs" data-v-890fc968><li class="nav-item" data-v-890fc968>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["nav-link", { active: unref(cid) === 0 }],
        to: "/article"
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
      _push(`</li><!--[-->`);
      ssrRenderList(unref(clist), (c) => {
        _push(`<li class="nav-item" data-v-890fc968>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: ["nav-link", { active: unref(cid) === c.id }],
          to: `/article?cid=${c.id}`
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
        _push(`</li>`);
      });
      _push(`<!--]--></ul><div class="news-category" data-v-890fc968><h3 class="category-title" data-v-890fc968>\u6700\u65B0\u65B0\u95FB</h3><!--[-->`);
      ssrRenderList(unref(list), (l) => {
        _push(`<div class="news-item" data-v-890fc968><div class="row" data-v-890fc968><div class="col-md-3" data-v-890fc968>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/article/${l.id}`,
          title: l.title
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<img${ssrRenderAttr("src", unref(imgFail)[l.id] ? noPic : l.img || noPic)} alt="\u65B0\u95FB\u56FE\u7247" class="news-image" loading="lazy" data-v-890fc968${_scopeId}>`);
            } else {
              return [
                createVNode("img", {
                  src: unref(imgFail)[l.id] ? noPic : l.img || noPic,
                  alt: "\u65B0\u95FB\u56FE\u7247",
                  class: "news-image",
                  loading: "lazy",
                  onError: ($event) => unref(imgFail)[l.id] = true
                }, null, 40, ["src", "onError"])
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</div><div class="col-md-9" data-v-890fc968>`);
        if (l.pos == 1) {
          _push(`<span class="news-label label-hot" data-v-890fc968>\u7F6E\u9876</span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<h4 data-v-890fc968>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/article/${l.id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(l.title)}`);
            } else {
              return [
                createTextVNode(toDisplayString(l.title), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</h4><div class="news-meta" data-v-890fc968><span data-v-890fc968><i class="layui-icon" data-v-890fc968>\uE60E</i> ${ssrInterpolate(l.create_time)}</span><span class="ms-3" data-v-890fc968><i class="layui-icon" data-v-890fc968>\uE756</i> <span class="num" data-v-890fc968>${ssrInterpolate(l.views)}</span></span></div><p class="news-summary" data-v-890fc968>${ssrInterpolate(l.desc)}</p></div></div></div>`);
      });
      _push(`<!--]-->`);
      if (!unref(list).length) {
        _push(`<div class="news-empty" data-v-890fc968>\u6682\u65E0\u76F8\u5173\u65B0\u95FB</div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(lastPage) > 1) {
        _push(`<div class="pages-pc" data-v-890fc968><ul class="pagination" data-v-890fc968><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-890fc968><a href="javascript:;" data-v-890fc968>\u4E0A\u4E00\u9875</a></li><!--[-->`);
        ssrRenderList(unref(pageList), (p) => {
          _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}" data-v-890fc968>`);
          if (p === unref(page)) {
            _push(`<span data-v-890fc968>${ssrInterpolate(p)}</span>`);
          } else {
            _push(`<a href="javascript:;" data-v-890fc968>${ssrInterpolate(p)}</a>`);
          }
          _push(`</li>`);
        });
        _push(`<!--]--><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-890fc968><a href="javascript:;" data-v-890fc968>\u4E0B\u4E00\u9875</a></li></ul></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div class="col-lg-3" data-v-890fc968><div class="cardx mb-4" data-v-890fc968><div class="input-group mb-3" data-v-890fc968><input${ssrRenderAttr("value", unref(word))} type="text" class="form-control" placeholder="\u641C\u7D22\u5185\u5BB9" data-v-890fc968><button class="btn btn-primary" type="button" data-v-890fc968>\u641C\u7D22</button></div></div><div class="hot-news" data-v-890fc968><h3 class="hot-news-title" data-v-890fc968><i class="bi bi-fire" data-v-890fc968></i> \u70ED\u95E8\u65B0\u95FB</h3><!--[-->`);
      ssrRenderList(unref(hlist), (l) => {
        _push(`<div class="hot-news-item" data-v-890fc968>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/article/${l.id}`,
          title: l.title
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(l.title)}`);
            } else {
              return [
                createTextVNode(toDisplayString(l.title), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</div>`);
      });
      _push(`<!--]--></div><div class="hot-news" data-v-890fc968><h3 class="hot-news-title" data-v-890fc968><i class="bi bi-fire" data-v-890fc968></i> \u6700\u65B0\u53D1\u5E03</h3><!--[-->`);
      ssrRenderList(unref(nlist), (l) => {
        _push(`<div class="hot-news-item" data-v-890fc968>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/article/${l.id}`,
          title: l.title
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(l.title)}`);
            } else {
              return [
                createTextVNode(toDisplayString(l.title), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</div>`);
      });
      _push(`<!--]--></div></div></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/article/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-890fc968"]]);

export { index as default };
//# sourceMappingURL=index-m8fbBP6N.mjs.map
