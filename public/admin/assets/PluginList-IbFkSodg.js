import { c as adminGet, a as adminPost } from "./api-B3xCBu0J.js";
import { o as onMounted, c as createElementBlock, a as createBaseVNode, t as toDisplayString, F as Fragment, l as renderList, y as normalizeClass, e as createCommentVNode, g as ref, i as openBlock } from "./admin-CYug8jfL.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "text-sm text-ink-soft" };
const _hoisted_4 = { class: "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" };
const _hoisted_5 = { class: "flex items-start justify-between gap-3" };
const _hoisted_6 = { class: "text-base font-bold text-ink" };
const _hoisted_7 = { class: "mt-1 text-xs text-ink-soft" };
const _hoisted_8 = { class: "mt-3 line-clamp-3 flex-1 text-sm text-ink-soft" };
const _hoisted_9 = { class: "mt-4 flex flex-wrap gap-2" };
const _hoisted_10 = ["onClick", "disabled"];
const _hoisted_11 = ["onClick", "disabled"];
const _hoisted_12 = ["onClick", "disabled"];
const _hoisted_13 = ["onClick", "disabled"];
const _sfc_main = {
  __name: "PluginList",
  setup(__props) {
    const list = ref([]);
    const total = ref(0);
    const busy = ref("");
    const msg = ref("");
    const ok = ref(true);
    async function load() {
      try {
        const d = await adminGet("/plugin/index");
        list.value = d.rows || [];
        total.value = d.total || list.value.length;
      } catch (e) {
        msg.value = e.message;
        ok.value = false;
      }
    }
    async function act(type, p) {
      busy.value = p.addon;
      msg.value = "";
      try {
        if (type === "pack") {
          await adminPost("/plugin/pack", { name: p.addon });
        } else {
          await adminPost("/plugin/" + type, { id: p.id, addon: p.addon });
        }
        msg.value = "操作成功";
        ok.value = true;
        await load();
      } catch (e) {
        msg.value = e.message;
        ok.value = false;
      } finally {
        busy.value = "";
      }
    }
    onMounted(load);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          _cache[0] || (_cache[0] = createBaseVNode("h2", { class: "text-lg font-bold text-ink" }, "插件管理", -1)),
          createBaseVNode("span", _hoisted_3, "共 " + toDisplayString(total.value) + " 个插件", 1)
        ]),
        createBaseVNode("div", _hoisted_4, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (p) => {
            return openBlock(), createElementBlock("div", {
              key: p.addon || p.id,
              class: "flex flex-col rounded-2xl bg-white p-5 shadow-card ring-1 ring-line"
            }, [
              createBaseVNode("div", _hoisted_5, [
                createBaseVNode("div", null, [
                  createBaseVNode("h3", _hoisted_6, toDisplayString(p.name || p.addon), 1),
                  createBaseVNode("p", _hoisted_7, "标识：" + toDisplayString(p.addon) + " · v" + toDisplayString(p.version || "1.0.0"), 1)
                ]),
                createBaseVNode("span", {
                  class: normalizeClass(["shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold", p.status === 1 ? "bg-success/10 text-success" : "bg-line text-ink-soft"])
                }, toDisplayString(p.status === 1 ? "已安装" : "未安装"), 3)
              ]),
              createBaseVNode("p", _hoisted_8, toDisplayString(p.desc || "暂无描述"), 1),
              createBaseVNode("div", _hoisted_9, [
                p.status !== 1 ? (openBlock(), createElementBlock("button", {
                  key: 0,
                  onClick: ($event) => act("install", p),
                  disabled: busy.value === p.addon,
                  class: "rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-500 disabled:opacity-50"
                }, "安装", 8, _hoisted_10)) : (openBlock(), createElementBlock("button", {
                  key: 1,
                  onClick: ($event) => act("uninstall", p),
                  disabled: busy.value === p.addon,
                  class: "rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-line hover:text-danger disabled:opacity-50"
                }, "卸载", 8, _hoisted_11)),
                createBaseVNode("button", {
                  onClick: ($event) => act("pack", p),
                  disabled: busy.value === p.addon,
                  class: "rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-line hover:text-brand-600 disabled:opacity-50"
                }, "打包", 8, _hoisted_12),
                createBaseVNode("button", {
                  onClick: ($event) => act("del", p),
                  disabled: busy.value === p.addon,
                  class: "rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-line hover:text-danger disabled:opacity-50"
                }, "删除", 8, _hoisted_13)
              ])
            ]);
          }), 128))
        ]),
        msg.value ? (openBlock(), createElementBlock("p", {
          key: 0,
          class: normalizeClass(["text-sm", ok.value ? "text-success" : "text-danger"])
        }, toDisplayString(msg.value), 3)) : createCommentVNode("", true)
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=PluginList-IbFkSodg.js.map
