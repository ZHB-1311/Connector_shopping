import { defineComponent, ref, computed, withAsyncContext, watch, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrIncludeBooleanAttr, ssrRenderList, ssrRenderClass, ssrRenderAttr } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { e as _export_sfc, d as useHead, c as apiGet } from './server.mjs';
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
  __name: "note",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const type = ref("all");
    const kw = ref("");
    const list = ref([]);
    const current = ref(null);
    const tabs = [
      { label: "\u5168\u90E8\u6D88\u606F", value: "all" },
      { label: "\u672A\u8BFB", value: "unread" },
      { label: "\u5DF2\u8BFB", value: "read" }
    ];
    const isUnread = (m) => (m == null ? void 0 : m.is_read) == 0 || (m == null ? void 0 : m.is_read) == null;
    const unreadCount = computed(() => list.value.filter(isUnread).length);
    const filtered = computed(() => {
      let arr = list.value;
      if (type.value === "unread") arr = arr.filter(isUnread);
      else if (type.value === "read") arr = arr.filter((m) => m.is_read == 1);
      if (kw.value) {
        const k = kw.value.toLowerCase();
        arr = arr.filter(
          (m) => String(m.title || "").toLowerCase().includes(k) || String(m.content || "").toLowerCase().includes(k)
        );
      }
      return arr;
    });
    async function load() {
      try {
        const d = await apiGet("/api/webMessage/list", { type: type.value });
        const p = d.list || d;
        list.value = (p == null ? void 0 : p.data) || (Array.isArray(p) ? p : []);
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u6211\u7684\u6D88\u606F - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(type, load);
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-94b2f2db><section class="uc-head" data-v-94b2f2db><div class="uc-head__txt" data-v-94b2f2db><h1 class="uc-head__ttl" data-v-94b2f2db>\u6D88\u606F\u4E2D\u5FC3</h1><p class="uc-head__sub" data-v-94b2f2db> \u5171 <b class="uc-num" data-v-94b2f2db>${ssrInterpolate(unref(list).length)}</b> \u6761\u6D88\u606F\uFF0C<b class="uc-num" data-v-94b2f2db>${ssrInterpolate(unref(unreadCount))}</b> \u6761\u672A\u8BFB </p></div><div class="uc-head__acts" data-v-94b2f2db><button class="u-btn" type="button"${ssrIncludeBooleanAttr(!unref(unreadCount)) ? " disabled" : ""} data-v-94b2f2db>\u5168\u90E8\u6807\u8BB0\u5DF2\u8BFB</button></div></section><section class="uc-card" data-v-94b2f2db><header class="uc-card__hd" data-v-94b2f2db><div class="uc-tabs" data-v-94b2f2db><!--[-->`);
      ssrRenderList(tabs, (t) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(type) === t.value }, "uc-tabs__btn"])}" data-v-94b2f2db>${ssrInterpolate(t.label)}`);
        if (t.value === "unread" && unref(unreadCount)) {
          _push(`<i data-v-94b2f2db>${ssrInterpolate(unref(unreadCount))}</i>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</button>`);
      });
      _push(`<!--]--></div><div class="nt-search" data-v-94b2f2db><svg class="nt-search__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-94b2f2db><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-94b2f2db></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-94b2f2db></path></svg><input${ssrRenderAttr("value", unref(kw))} type="text" placeholder="\u641C\u7D22\u6D88\u606F" autocomplete="off" data-v-94b2f2db>`);
      if (unref(kw)) {
        _push(`<button type="button" class="nt-search__clear" aria-label="\u6E05\u7A7A" data-v-94b2f2db><svg viewBox="0 0 24 24" aria-hidden="true" data-v-94b2f2db><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-94b2f2db></path></svg></button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></header><div class="uc-card__bd uc-card__bd--flush" data-v-94b2f2db>`);
      if (!unref(filtered).length) {
        _push(`<div class="uc-empty" data-v-94b2f2db><span class="uc-empty__ico" data-v-94b2f2db><svg viewBox="0 0 24 24" aria-hidden="true" data-v-94b2f2db><path d="M4.5 5.5h15v10h-9l-4 3.4v-3.4h-2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-94b2f2db></path></svg></span><p data-v-94b2f2db>${ssrInterpolate(unref(kw) ? "\u6CA1\u6709\u5339\u914D\u7684\u6D88\u606F" : "\u6682\u65E0\u6D88\u606F")}</p></div>`);
      } else {
        _push(`<div class="nt-body" data-v-94b2f2db><ul class="nt-list" data-v-94b2f2db><!--[-->`);
        ssrRenderList(unref(filtered), (m) => {
          var _a2;
          _push(`<li data-v-94b2f2db><button type="button" class="${ssrRenderClass([{ "is-on": ((_a2 = unref(current)) == null ? void 0 : _a2.id) === m.id, "is-unread": isUnread(m) }, "nt-item"])}" data-v-94b2f2db><span class="nt-item__hd" data-v-94b2f2db><span class="nt-item__from" data-v-94b2f2db>${ssrInterpolate(m.sender_id == 0 ? "\u7CFB\u7EDF\u7BA1\u7406\u5458" : m.sender_name || "\u2014")}</span><time class="nt-item__time" data-v-94b2f2db>${ssrInterpolate(m.created_at || m.create_time)}</time></span><span class="nt-item__ttl"${ssrRenderAttr("title", m.title)} data-v-94b2f2db>${ssrInterpolate(m.title)}</span><span class="nt-item__prev" data-v-94b2f2db>${ssrInterpolate(m.txt || m.content)}</span></button></li>`);
        });
        _push(`<!--]--></ul><div class="nt-detail" data-v-94b2f2db>`);
        if (unref(current)) {
          _push(`<!--[--><h3 class="nt-detail__ttl" data-v-94b2f2db>${ssrInterpolate(unref(current).title)}</h3><div class="nt-detail__meta" data-v-94b2f2db><span data-v-94b2f2db>${ssrInterpolate(unref(current).sender_id == 0 ? "\u7CFB\u7EDF\u7BA1\u7406\u5458" : unref(current).sender_name || "\u2014")}</span><span class="uc-muted uc-num" data-v-94b2f2db>${ssrInterpolate(unref(current).created_at || unref(current).create_time)}</span></div><div class="nt-detail__content" data-v-94b2f2db>${(_a = unref(current).content) != null ? _a : ""}</div><div class="nt-detail__acts" data-v-94b2f2db><button class="u-btn" type="button"${ssrIncludeBooleanAttr(!isUnread(unref(current))) ? " disabled" : ""} data-v-94b2f2db>\u6807\u8BB0\u4E3A\u5DF2\u8BFB</button><button class="u-btn nt-del" type="button" data-v-94b2f2db>\u5220\u9664</button></div><!--]-->`);
        } else {
          _push(`<div class="nt-detail__empty" data-v-94b2f2db><span class="uc-empty__ico" data-v-94b2f2db><svg viewBox="0 0 24 24" aria-hidden="true" data-v-94b2f2db><path d="M3.5 6.5h17v11h-17z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-94b2f2db></path><path d="m3.5 7.5 8.5 6 8.5-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-94b2f2db></path></svg></span><p data-v-94b2f2db>\u9009\u62E9\u5DE6\u4FA7\u4E00\u6761\u6D88\u606F\u67E5\u770B\u8BE6\u60C5</p></div>`);
        }
        _push(`</div></div>`);
      }
      _push(`</div></section></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/note.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const note = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-94b2f2db"]]);

export { note as default };
//# sourceMappingURL=note-BjLay5YA.mjs.map
