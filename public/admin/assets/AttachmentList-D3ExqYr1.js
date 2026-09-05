import { c as adminUpload } from "./api-DYmTN_U9.js";
import { c as createVueComponent } from "./createVueComponent-BiXrjRhz.js";
import { I as IconPhoto } from "./IconPhoto-CdYsaXb_.js";
import { I as IconCheck } from "./IconCheck-9nEgH7O6.js";
import { c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, F as Fragment, l as renderList, e as createCommentVNode, g as ref, i as openBlock, q as createBlock, t as toDisplayString, y as normalizeClass, f as createTextVNode } from "./admin-pKi0Eqkp.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconFile = createVueComponent("outline", "file", "File", [["path", { "d": "M14 3v4a1 1 0 0 0 1 1h4", "key": "svg-0" }], ["path", { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2", "key": "svg-1" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconUpload = createVueComponent("outline", "upload", "Upload", [["path", { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2", "key": "svg-0" }], ["path", { "d": "M7 9l5 -5l5 5", "key": "svg-1" }], ["path", { "d": "M12 4l0 12", "key": "svg-2" }]]);
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "rounded-2xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_3 = {
  key: 0,
  class: "rounded-2xl bg-white shadow-card ring-1 ring-line"
};
const _hoisted_4 = { class: "grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4" };
const _hoisted_5 = { class: "flex h-32 items-center justify-center bg-surface-2" };
const _hoisted_6 = ["src"];
const _hoisted_7 = { class: "p-3" };
const _hoisted_8 = ["title"];
const _hoisted_9 = ["onClick"];
const _sfc_main = {
  __name: "AttachmentList",
  setup(__props) {
    const fileInput = ref(null);
    const uploading = ref(false);
    const results = ref([]);
    async function onUpload(e) {
      var _a;
      const files = e.target.files;
      if (!files.length) return;
      uploading.value = true;
      try {
        for (const f of files) {
          try {
            const r = await adminUpload("/attachment/upload", f);
            const url = ((_a = r.data) == null ? void 0 : _a.url) || r.url || "";
            results.value.unshift({ name: f.name, size: f.size, url, ok: true });
          } catch (err) {
            results.value.unshift({ name: f.name, size: f.size, url: "", ok: false, err: err.message });
          }
        }
      } finally {
        uploading.value = false;
      }
      e.target.value = "";
    }
    function fmtSize(bytes) {
      if (!bytes) return "—";
      if (bytes > 1048576) return (bytes / 1048576).toFixed(2) + " MB";
      if (bytes > 1024) return (bytes / 1024).toFixed(1) + " KB";
      return bytes + " B";
    }
    function isImage(name) {
      return /\.(png|jpe?g|gif|webp|bmp|svg|ico)$/i.test(name);
    }
    function copyUrl(u) {
      var _a;
      (_a = navigator.clipboard) == null ? void 0 : _a.writeText(u);
      alert("已复制链接");
    }
    function trigger() {
      var _a;
      (_a = fileInput.value) == null ? void 0 : _a.click();
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", {
            onClick: trigger,
            class: "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-surface/50 py-14 text-center transition-colors hover:border-brand-400 hover:bg-brand-50/30"
          }, [
            createVNode(unref(IconUpload), {
              size: 40,
              class: "text-ink-faint"
            }),
            _cache[0] || (_cache[0] = createBaseVNode("p", { class: "mt-3 text-sm font-medium text-ink" }, "点击上传附件 / 图片", -1)),
            _cache[1] || (_cache[1] = createBaseVNode("p", { class: "mt-1 text-xs text-ink-faint" }, "支持图片、文件，可一次选择多个", -1))
          ]),
          createBaseVNode("input", {
            ref_key: "fileInput",
            ref: fileInput,
            type: "file",
            multiple: "",
            class: "hidden",
            onChange: onUpload
          }, null, 544)
        ]),
        results.value.length || uploading.value ? (openBlock(), createElementBlock("div", _hoisted_3, [
          _cache[3] || (_cache[3] = createBaseVNode("div", { class: "border-b border-line/70 px-4 py-3" }, [
            createBaseVNode("span", { class: "text-sm font-semibold text-ink" }, "本次上传记录")
          ], -1)),
          createBaseVNode("div", _hoisted_4, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(results.value, (r, i) => {
              return openBlock(), createElementBlock("div", {
                key: i,
                class: "overflow-hidden rounded-xl ring-1 ring-line"
              }, [
                createBaseVNode("div", _hoisted_5, [
                  r.ok && isImage(r.name) && r.url ? (openBlock(), createElementBlock("img", {
                    key: 0,
                    src: r.url,
                    class: "h-full w-full object-cover"
                  }, null, 8, _hoisted_6)) : r.ok && r.url ? (openBlock(), createBlock(unref(IconPhoto), {
                    key: 1,
                    size: 32,
                    class: "text-ink-faint"
                  })) : (openBlock(), createBlock(unref(IconFile), {
                    key: 2,
                    size: 32,
                    class: "text-danger"
                  }))
                ]),
                createBaseVNode("div", _hoisted_7, [
                  createBaseVNode("p", {
                    class: "truncate text-sm text-ink",
                    title: r.name
                  }, toDisplayString(r.name), 9, _hoisted_8),
                  createBaseVNode("p", {
                    class: normalizeClass(["mt-1 text-xs", r.ok ? "text-success" : "text-danger"])
                  }, toDisplayString(r.ok ? fmtSize(r.size) : r.err || "上传失败"), 3),
                  r.ok && r.url ? (openBlock(), createElementBlock("button", {
                    key: 0,
                    onClick: ($event) => copyUrl(r.url),
                    class: "mt-2 inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600 hover:bg-brand-100"
                  }, [
                    createVNode(unref(IconCheck), { size: 13 }),
                    _cache[2] || (_cache[2] = createTextVNode(" 复制链接", -1))
                  ], 8, _hoisted_9)) : createCommentVNode("", true)
                ])
              ]);
            }), 128))
          ])
        ])) : createCommentVNode("", true)
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=AttachmentList-D3ExqYr1.js.map
