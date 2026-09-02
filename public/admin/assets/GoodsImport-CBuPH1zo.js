import { b as adminUpload, a as adminPost } from "./api-BAwx2C8h.js";
import { I as IconFileImport } from "./IconFileImport-C5oNQ8oq.js";
import { c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, y as normalizeClass, t as toDisplayString, e as createCommentVNode, F as Fragment, l as renderList, f as createTextVNode, g as ref, r as reactive, i as openBlock } from "./admin-BMc8BK93.js";
import "./createVueComponent-C73jNvs2.js";
const _hoisted_1 = { class: "p-6 max-w-6xl mx-auto" };
const _hoisted_2 = { class: "flex items-center gap-2 mb-5" };
const _hoisted_3 = { class: "flex items-center gap-3 mb-6 text-sm" };
const _hoisted_4 = { class: "border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-6" };
const _hoisted_5 = ["disabled"];
const _hoisted_6 = {
  key: 0,
  class: "mt-3 text-sm text-gray-600"
};
const _hoisted_7 = {
  key: 0,
  class: "mb-4 px-4 py-2 bg-red-50 text-red-600 rounded text-sm"
};
const _hoisted_8 = {
  key: 1,
  class: "mb-6"
};
const _hoisted_9 = { class: "flex items-center justify-between mb-2" };
const _hoisted_10 = { class: "text-sm text-gray-600" };
const _hoisted_11 = { class: "text-xs text-gray-400" };
const _hoisted_12 = { class: "overflow-auto border rounded max-h-96" };
const _hoisted_13 = { class: "min-w-full text-xs" };
const _hoisted_14 = { class: "bg-gray-50 sticky top-0" };
const _hoisted_15 = {
  key: 2,
  class: "flex gap-3"
};
const _hoisted_16 = ["disabled"];
const _hoisted_17 = {
  key: 3,
  class: "mt-6 p-4 bg-gray-50 rounded text-sm"
};
const _hoisted_18 = { class: "text-green-600 font-medium" };
const _sfc_main = {
  __name: "GoodsImport",
  setup(__props) {
    const fileInput = ref(null);
    const selectedFile = ref(null);
    const uploading = ref(false);
    const confirming = ref(false);
    const error = ref("");
    const step = ref(1);
    const preview = reactive({ import_id: "", columns: [], rows: [], count: 0 });
    const result = ref(null);
    const fileFields = ["goods_name", "cate_str", "code", "seller_id", "stock", "moq", "price", "original_price", "unit", "slider_image", "desc"];
    function onFileChange(e) {
      const f = e.target.files[0];
      if (!f) return;
      selectedFile.value = f;
      error.value = "";
      result.value = null;
      uploadFile();
    }
    async function uploadFile() {
      if (!selectedFile.value) return;
      uploading.value = true;
      error.value = "";
      try {
        const data = await adminUpload("/import/uploadExcel", selectedFile.value);
        preview.import_id = data.import_id || "";
        const cols = data.columns || fileFields.map((k) => ({ key: k, title: k }));
        preview.columns = cols.map((c) => typeof c === "string" ? { key: c, title: c } : c);
        preview.rows = data.preview || data.rows || [];
        preview.count = data.count || preview.rows.length;
        step.value = preview.rows.length ? 2 : 1;
      } catch (err) {
        error.value = err.message || "上传失败";
      } finally {
        uploading.value = false;
      }
    }
    async function confirmImport() {
      if (!preview.import_id) {
        error.value = "请先上传文件";
        return;
      }
      confirming.value = true;
      error.value = "";
      try {
        const data = await adminPost("/import/confirmImport", { import_id: preview.import_id, confirm: 1 });
        result.value = {
          success_count: data.success_count ?? 0,
          created_count: data.created_count ?? 0,
          updated_count: data.updated_count ?? 0
        };
        step.value = 3;
      } catch (err) {
        error.value = err.message || "导入失败";
      } finally {
        confirming.value = false;
      }
    }
    function resetAll() {
      selectedFile.value = null;
      preview.import_id = "";
      preview.columns = [];
      preview.rows = [];
      preview.count = 0;
      result.value = null;
      step.value = 1;
      if (fileInput.value) fileInput.value.value = "";
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createVNode(unref(IconFileImport), {
            class: "text-brand-600",
            size: 22
          }),
          _cache[1] || (_cache[1] = createBaseVNode("h2", { class: "text-lg font-semibold" }, "商品批量导入", -1))
        ]),
        createBaseVNode("div", _hoisted_3, [
          createBaseVNode("span", {
            class: normalizeClass([step.value >= 1 ? "bg-brand-600 text-white" : "bg-gray-200 text-gray-600", "px-3 py-1 rounded-full"])
          }, "1. 上传文件", 2),
          createBaseVNode("span", {
            class: normalizeClass([step.value >= 2 ? "bg-brand-600 text-white" : "bg-gray-200 text-gray-600", "px-3 py-1 rounded-full"])
          }, "2. 预览数据", 2),
          createBaseVNode("span", {
            class: normalizeClass([step.value >= 3 ? "bg-green-600 text-white" : "bg-gray-200 text-gray-600", "px-3 py-1 rounded-full"])
          }, "3. 确认导入", 2)
        ]),
        createBaseVNode("div", _hoisted_4, [
          createBaseVNode("input", {
            ref_key: "fileInput",
            ref: fileInput,
            type: "file",
            accept: ".xlsx,.xls",
            class: "hidden",
            onChange: onFileChange
          }, null, 544),
          createBaseVNode("button", {
            class: "px-5 py-2 bg-brand-600 text-white rounded hover:bg-brand-700",
            onClick: _cache[0] || (_cache[0] = ($event) => fileInput.value.click()),
            disabled: uploading.value
          }, toDisplayString(uploading.value ? "上传中…" : selectedFile.value ? "重新选择" : "选择 Excel 文件"), 9, _hoisted_5),
          selectedFile.value ? (openBlock(), createElementBlock("p", _hoisted_6, toDisplayString(selectedFile.value.name), 1)) : createCommentVNode("", true),
          _cache[2] || (_cache[2] = createBaseVNode("p", { class: "mt-2 text-xs text-gray-400" }, "支持 .xlsx / .xls，需包含表头行", -1))
        ]),
        error.value ? (openBlock(), createElementBlock("div", _hoisted_7, toDisplayString(error.value), 1)) : createCommentVNode("", true),
        preview.rows && preview.rows.length ? (openBlock(), createElementBlock("div", _hoisted_8, [
          createBaseVNode("div", _hoisted_9, [
            createBaseVNode("span", _hoisted_10, "共 " + toDisplayString(preview.count) + " 行数据，预览前 20 行", 1),
            createBaseVNode("span", _hoisted_11, "import_id: " + toDisplayString(preview.import_id), 1)
          ]),
          createBaseVNode("div", _hoisted_12, [
            createBaseVNode("table", _hoisted_13, [
              createBaseVNode("thead", _hoisted_14, [
                createBaseVNode("tr", null, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(preview.columns, (col) => {
                    return openBlock(), createElementBlock("th", {
                      key: col.key,
                      class: "px-3 py-2 text-left font-medium text-gray-700 border-b whitespace-nowrap"
                    }, toDisplayString(col.title), 1);
                  }), 128))
                ])
              ]),
              createBaseVNode("tbody", null, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(preview.rows.slice(0, 20), (row, i) => {
                  return openBlock(), createElementBlock("tr", {
                    key: i,
                    class: "even:bg-gray-50"
                  }, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(preview.columns, (col) => {
                      return openBlock(), createElementBlock("td", {
                        key: col.key,
                        class: "px-3 py-1.5 border-b text-gray-600 whitespace-nowrap"
                      }, toDisplayString(row[col.key]), 1);
                    }), 128))
                  ]);
                }), 128))
              ])
            ])
          ])
        ])) : createCommentVNode("", true),
        step.value >= 2 ? (openBlock(), createElementBlock("div", _hoisted_15, [
          createBaseVNode("button", {
            class: "px-5 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50",
            disabled: confirming.value,
            onClick: confirmImport
          }, toDisplayString(confirming.value ? "导入中…" : "确认导入"), 9, _hoisted_16),
          createBaseVNode("button", {
            class: "px-5 py-2 border rounded hover:bg-gray-50",
            onClick: resetAll
          }, "重新上传")
        ])) : createCommentVNode("", true),
        result.value ? (openBlock(), createElementBlock("div", _hoisted_17, [
          _cache[5] || (_cache[5] = createBaseVNode("p", { class: "font-medium mb-2" }, "导入结果", -1)),
          createBaseVNode("p", null, [
            _cache[3] || (_cache[3] = createTextVNode("成功：", -1)),
            createBaseVNode("span", _hoisted_18, toDisplayString(result.value.success_count), 1),
            _cache[4] || (_cache[4] = createTextVNode(" 条", -1))
          ]),
          createBaseVNode("p", null, "新增：" + toDisplayString(result.value.created_count) + " 条 ｜ 更新：" + toDisplayString(result.value.updated_count) + " 条", 1)
        ])) : createCommentVNode("", true)
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=GoodsImport-CBuPH1zo.js.map
