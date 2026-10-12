import { defineComponent, ref, reactive, computed, watch, nextTick, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderClass, ssrInterpolate, ssrRenderAttr, ssrRenderStyle, ssrRenderList, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual, ssrRenderComponent } from 'vue/server-renderer';
import { e as _export_sfc, d as useHead } from './server.mjs';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useSite } from './useSite-hHssm-K2.mjs';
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

const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "PosterBody",
  __ssrInlineRender: true,
  props: {
    form: {},
    groups: {},
    price: {},
    cuname: {},
    headerBackground: {},
    headerTextColor: {},
    headerTextShadow: {},
    headerDividerColor: {},
    footerBackground: {},
    footerTextColor: {},
    footerDividerColor: {},
    getGlmNumber: { type: Function }
  },
  setup(__props) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<!--[--><div class="top" style="${ssrRenderStyle({ background: __props.headerBackground, padding: "40px", color: __props.headerTextColor, height: __props.form.topHeight + "px" })}" data-v-4c2ba1d4><div class="header-content" style="${ssrRenderStyle({ "max-width": "90%", "margin": "0 auto", "text-align": "center" })}" data-v-4c2ba1d4><div class="name" style="${ssrRenderStyle({ fontSize: __props.form.titleFontSize + "px", marginBottom: "20px", textShadow: __props.headerTextShadow })}" data-v-4c2ba1d4>${ssrInterpolate(__props.form.name || "\u6DF1\u5733\u5E02\u534E\u5B87\u521B\u7CBE\u5BC6\u7535\u5B50\u6709\u9650\u516C\u53F8")}</div><div class="title" style="${ssrRenderStyle({ fontSize: __props.form.subtitleFontSize + "px", lineHeight: "1.5", marginBottom: "20px" })}" data-v-4c2ba1d4>${ssrInterpolate(__props.form.subtitle || "\u4E13\u6CE8\u7535\u5B50\u8FDE\u63A5\u5668\u4E8C\u5341\u5E74\uFF0C\u7528\u5FC3\u505A\u597D\u6BCF\u4E00\u6B3E\u4EA7\u54C1")}</div><div class="header-divider" style="${ssrRenderStyle({ height: "2px", width: "100px", background: __props.headerDividerColor, margin: "0 auto 20px" })}" data-v-4c2ba1d4></div><div class="contact-info" style="${ssrRenderStyle({ "display": "flex", "justify-content": "center", "gap": "30px", "flex-wrap": "wrap", "font-size": "16px" })}" data-v-4c2ba1d4><div style="${ssrRenderStyle({ fontSize: __props.form.lianxisize + "px" })}" data-v-4c2ba1d4><i class="layui-icon layui-icon-cellphone" style="${ssrRenderStyle({ fontSize: __props.form.lianxisize + "px" })}" data-v-4c2ba1d4></i> \u7535\u8BDD: ${ssrInterpolate(__props.form.phone || "")}</div><div style="${ssrRenderStyle({ fontSize: __props.form.lianxisize + "px" })}" data-v-4c2ba1d4><i class="layui-icon layui-icon-email" style="${ssrRenderStyle({ fontSize: __props.form.lianxisize + "px" })}" data-v-4c2ba1d4></i> \u90AE\u7BB1: ${ssrInterpolate(__props.form.email || "")}</div><div style="${ssrRenderStyle({ fontSize: __props.form.lianxisize + "px" })}" data-v-4c2ba1d4><i class="layui-icon layui-icon-website" style="${ssrRenderStyle({ fontSize: __props.form.lianxisize + "px" })}" data-v-4c2ba1d4></i> \u7F51\u5740: ${ssrInterpolate(__props.form.website || "")}</div></div></div></div><div class="content" style="${ssrRenderStyle({
        "grid-template-columns": `repeat(${__props.form.columns}, 1fr)`,
        gap: __props.form.gap + "px",
        padding: "30px",
        height: __props.form.contentHeight + "px"
      })}" data-v-4c2ba1d4><!--[-->`);
      ssrRenderList(__props.groups, (group) => {
        _push(`<!--[--><div class="cate-header" style="${ssrRenderStyle({ "grid-column": `1 / span ${__props.form.columns}` })}" data-v-4c2ba1d4><span class="name" data-v-4c2ba1d4>${ssrInterpolate(group.cate_name || __props.cuname)}</span><span class="let" data-v-4c2ba1d4></span></div><!--[-->`);
        ssrRenderList(group.products, (product, index) => {
          _push(`<div class="plist"${ssrRenderAttr("data-id", product.id)} style="${ssrRenderStyle({ height: __props.form.productHeight + "px" })}" data-v-4c2ba1d4><div class="pimg" data-v-4c2ba1d4><span class="tag" data-v-4c2ba1d4>${ssrInterpolate(__props.getGlmNumber(product.id))}</span>`);
          if (__props.price == 2) {
            _push(`<span class="tag-price" data-v-4c2ba1d4>\uFFE5${ssrInterpolate(product.price)}</span>`);
          } else {
            _push(`<!---->`);
          }
          if (__props.price == 3) {
            _push(`<span class="tag-price3" data-v-4c2ba1d4>\uFFE5${ssrInterpolate(product.price)}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`<img style="${ssrRenderStyle({ height: __props.form.imageHeight + "px" })}"${ssrRenderAttr("src", product.image || "")}${ssrRenderAttr("alt", product.name)} crossorigin="anonymous" data-v-4c2ba1d4>`);
          if (product.bzs) {
            _push(`<div class="pbzd" data-v-4c2ba1d4>${ssrInterpolate(product.bzs)}\u4E2A/${ssrInterpolate(product.bzdw)}</div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div><span class="psku" style="${ssrRenderStyle({ fontSize: __props.form.skuFontSize + "px" })}" data-v-4c2ba1d4>${ssrInterpolate(product.sku || "SKU\u672A\u8BBE\u7F6E")}</span><span class="pname" style="${ssrRenderStyle({ fontSize: __props.form.nameFontSize + "px" })}" data-v-4c2ba1d4>${ssrInterpolate(product.name || "SKU\u672A\u8BBE\u7F6E")}</span></div>`);
        });
        _push(`<!--]--><!--]-->`);
      });
      _push(`<!--]--></div><div class="bom" style="${ssrRenderStyle({
        background: __props.footerBackground,
        color: __props.footerTextColor,
        padding: "30px",
        textAlign: "center",
        height: __props.form.bottomHeight + "px"
      })}" data-v-4c2ba1d4><div class="footer-content" style="${ssrRenderStyle({ "max-width": "90%", "margin": "0 auto" })}" data-v-4c2ba1d4><div class="footer-logo" style="${ssrRenderStyle({ "font-size": "40px", "font-weight": "bold", "margin-bottom": "15px", "display": "flex", "align-items": "center", "justify-content": "center", "gap": "10px" })}" data-v-4c2ba1d4><i class="layui-icon layui-icon-home" data-v-4c2ba1d4></i><span data-v-4c2ba1d4>${ssrInterpolate(__props.form.name || "\u534E\u5B87\u521B\u7CBE\u5BC6\u7535\u5B50")}</span></div><div class="footer-divider" style="${ssrRenderStyle({ height: "1px", width: "200px", background: __props.footerDividerColor, margin: "0 auto 15px" })}" data-v-4c2ba1d4></div><div class="footer-info" style="${ssrRenderStyle({ fontSize: __props.form.footerFontSize + "px", lineHeight: "1.6" })}" data-v-4c2ba1d4><div style="${ssrRenderStyle({ "margin-bottom": "10px" })}" data-v-4c2ba1d4>${ssrInterpolate(__props.form.address || "")}</div><div style="${ssrRenderStyle({ "display": "flex", "justify-content": "center", "gap": "20px", "flex-wrap": "wrap" })}" data-v-4c2ba1d4><div data-v-4c2ba1d4>\u7535\u8BDD: ${ssrInterpolate(__props.form.phone || "")}</div><div data-v-4c2ba1d4>\u624B\u673A: ${ssrInterpolate(__props.form.mobile || "")}</div><div data-v-4c2ba1d4>\u90AE\u7BB1: ${ssrInterpolate(__props.form.email || "")}</div></div></div>`);
      if (__props.form.qrCode) {
        _push(`<div class="footer-qrcode" style="${ssrRenderStyle({ "margin-top": "20px" })}" data-v-4c2ba1d4><div style="${ssrRenderStyle({ "display": "inline-block", "background": "#fff", "padding": "10px", "border-radius": "5px" })}" data-v-4c2ba1d4><img${ssrRenderAttr("src", __props.form.qrCode)} alt="\u4E8C\u7EF4\u7801" style="${ssrRenderStyle({ "width": "80px", "height": "80px" })}" crossorigin="anonymous" data-v-4c2ba1d4></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><!--]-->`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/PosterBody.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-4c2ba1d4"]]);
const PREVIEW_COL_W = 380;
const CARD_PAD = 14;
const STAGE_PAD = 12;
const STAGE_MAX_H = 420;
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "poster",
  __ssrInlineRender: true,
  setup(__props) {
    usePageCss("poster");
    useSite();
    useHead({ title: "\u6D77\u62A5\u751F\u6210\u9875\u9762 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const activeTab = ref("products");
    const loading = ref(false);
    const batchGenerateLoading = ref(false);
    ref(null);
    const selectedList = ref(null);
    const categories = ref([]);
    const categoryL1 = ref(0);
    const categoryL2 = ref(0);
    const seller = ref([]);
    const sellerId = ref(0);
    const currentPage = ref(1);
    const pageSize = ref(72);
    const price = ref(1);
    const cuname = ref("\u6D77\u62A5\u4EA7\u54C1");
    const totalProducts = ref(0);
    ref([]);
    const categoryProducts = ref([]);
    const selectedProducts = ref([]);
    ref([]);
    const currentPosterPage = ref(1);
    const skuSearchTerm = ref("");
    const priceEditDialogVisible = ref(false);
    const currentEditProduct = ref({});
    ref(-1);
    const modalActive = ref(false);
    const modalHtml = ref("");
    const form = reactive({
      style: "style9",
      name: "\u6DF1\u5733\u5E02\u534E\u5B87\u521B\u7CBE\u5BC6\u7535\u5B50\u6709\u9650\u516C\u53F8",
      subtitle: "\u4E13\u6CE8\u7535\u5B50\u8FDE\u63A5\u5668\u4E8C\u5341\u5E74\uFF0C\u7528\u5FC3\u505A\u597D\u6BCF\u4E00\u6B3E\u4EA7\u54C1 \u6B22\u8FCE\u4EE3\u7406\u5546|\u751F\u4EA7\u5DE5\u5382|\u540C\u884C\u6765\u7535\u5408\u4F5C",
      columns: 6,
      gap: 18,
      productHeight: 324,
      imageHeight: 300,
      posterWidth: 2480,
      posterHeight: 3588,
      topHeight: 426,
      contentHeight: 2988,
      bottomHeight: 300,
      footer: "\u516C\u53F8\u5730\u5740\uFF1A\u6DF1\u5733\u5E02\u5B9D\u5B89\u533A\u897F\u4E61\u8857\u9053\u6C34\u5E93\u8DEF111\u53F7\u661F\u5B8F\u79D1\u6280\u56EDA\u680B | \u7535\u8BDD\uFF1A0755-27575531  | \u90AE\u7BB1\uFF1Atwhoau@163.com",
      titleFontSize: 72,
      skuFontSize: 16,
      nameFontSize: 14,
      subtitleFontSize: 48,
      lianxisize: 40,
      footerFontSize: 32,
      qrCode: "",
      phone: "",
      email: "",
      website: "",
      mobile: "",
      address: ""
    });
    const styles = ref([
      { value: "style9", label: "\u6A21\u677F\u4E00", preview: "linear-gradient(135deg, #ff7d00 0%, #c98f1a 100%)" },
      { value: "style0", label: "\u6A21\u677F\u4E8C", preview: "linear-gradient(135deg, #6fbcff 0%, #1a6fc9 100%)" },
      { value: "style2", label: "\u4F9B\u5E94\u5546\u6A21\u677F", preview: "linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%)" }
    ]);
    const stageMaxW = PREVIEW_COL_W - CARD_PAD * 2 - STAGE_PAD * 2;
    const miniScale = computed(() => Math.min(stageMaxW / form.posterWidth, STAGE_MAX_H / form.posterHeight));
    const stageW = computed(() => Math.round(form.posterWidth * miniScale.value));
    const stageH = computed(() => Math.round(form.posterHeight * miniScale.value));
    function toast(msg) {
      const el = (void 0).createElement("div");
      el.textContent = msg;
      el.style.cssText = "position:fixed;left:50%;top:18%;transform:translateX(-50%);background:rgba(17,24,39,.86);color:#fff;padding:11px 20px;border-radius:8px;z-index:99999;font-size:14px;max-width:80%;box-shadow:0 10px 30px rgba(0,0,0,.25)";
      (void 0).body.appendChild(el);
      setTimeout(() => el.remove(), 2e3);
    }
    const subCategories = computed(() => {
      const c = categories.value.find((x) => x.id === categoryL1.value);
      return (c == null ? void 0 : c.children) || [];
    });
    const currentPageProducts = computed(() => {
      const start = (currentPage.value - 1) * pageSize.value;
      return categoryProducts.value.slice(start, start + pageSize.value);
    });
    function isProductSelected(product) {
      return selectedProducts.value.some((p) => p.id === product.id);
    }
    const groupedProducts = computed(() => {
      if (!selectedProducts.value || selectedProducts.value.length === 0) return [];
      const groups = {};
      selectedProducts.value.forEach((product) => {
        const key = product.cate_id + (product.is_main_category ? "_main" : "");
        if (!groups[key]) groups[key] = { cate_name: product.cate_name, products: [], is_main_category: !!product.is_main_category, product_count: 0 };
        groups[key].products.push(product);
        groups[key].product_count++;
      });
      return Object.values(groups).sort((a, b) => {
        if (!a.is_main_category && b.is_main_category) return 1;
        if (a.is_main_category && !b.is_main_category) return -1;
        return b.product_count - a.product_count;
      });
    });
    const productsPerPosterPage = computed(() => {
      const columns = form.columns;
      const rowHeight = form.productHeight + form.gap;
      const availableHeight = form.contentHeight - 60;
      const rows = Math.max(1, Math.floor(availableHeight / rowHeight));
      return columns * rows;
    });
    const totalPosterPages = computed(() => {
      const columns = form.columns;
      if (selectedProducts.value.length === 0) return 1;
      const perPage = productsPerPosterPage.value;
      const threshold = Math.floor(perPage * 1);
      let totalPages = 0;
      let currentPageCount = 0;
      let currentPageGroups = [];
      let currentPageGroupCount = 0;
      const processGroup = (group) => {
        let remaining = [...group.products];
        while (remaining.length > 0) {
          if (currentPageGroupCount >= 3) {
            totalPages++;
            currentPageCount = 0;
            currentPageGroups = [];
            currentPageGroupCount = 0;
            continue;
          }
          const capacity = perPage - currentPageCount;
          if (capacity <= 0) {
            totalPages++;
            currentPageCount = 0;
            currentPageGroups = [];
            currentPageGroupCount = 0;
            continue;
          }
          let takeCount = Math.min(capacity, remaining.length);
          if (currentPageCount > 0 && currentPageCount + takeCount > threshold && remaining.length > takeCount) {
            const remainingInRow = columns - currentPageCount % columns;
            if (remainingInRow < columns && takeCount > remainingInRow) takeCount = remainingInRow;
          }
          if (takeCount > 0 && !currentPageGroups.includes(group.cate_name)) {
            currentPageGroupCount++;
            currentPageGroups.push(group.cate_name);
          }
          currentPageCount += takeCount;
          remaining = remaining.slice(takeCount);
          if (remaining.length === 0) break;
          if (currentPageCount >= perPage || currentPageCount >= threshold && remaining.length > 0) {
            totalPages++;
            currentPageCount = 0;
            currentPageGroups = [];
            currentPageGroupCount = 0;
          }
        }
      };
      for (const group of groupedProducts.value) processGroup(group);
      if (currentPageCount > 0) totalPages++;
      return Math.max(1, totalPages);
    });
    const currentPosterGroups = computed(() => {
      if (groupedProducts.value.length === 0) return [];
      const perPage = productsPerPosterPage.value;
      const threshold = Math.floor(perPage * 1);
      const columns = form.columns;
      const maxGroupsPerPage = 3;
      if (selectedProducts.value.length <= perPage && groupedProducts.value.length <= maxGroupsPerPage) {
        return groupedProducts.value.map((g) => ({ cate_name: g.cate_name, products: g.products }));
      }
      const allPages = [];
      let currentPageGroups = [];
      let currentPageProductCount = 0;
      let currentPageGroupCount = 0;
      for (const group of groupedProducts.value) {
        let remaining = [...group.products];
        while (remaining.length > 0) {
          if (currentPageGroupCount >= maxGroupsPerPage) {
            allPages.push([...currentPageGroups]);
            currentPageGroups = [];
            currentPageProductCount = 0;
            currentPageGroupCount = 0;
          }
          if (currentPageProductCount >= perPage) {
            allPages.push([...currentPageGroups]);
            currentPageGroups = [];
            currentPageProductCount = 0;
            currentPageGroupCount = 0;
          }
          const remainingCapacity = perPage - currentPageProductCount;
          if (currentPageProductCount >= threshold && currentPageProductCount > 0) {
            allPages.push([...currentPageGroups]);
            currentPageGroups = [];
            currentPageProductCount = 0;
            currentPageGroupCount = 0;
            continue;
          }
          let takeCount = Math.min(remainingCapacity, remaining.length);
          if (currentPageProductCount > 0) {
            const pos = currentPageProductCount % columns;
            if (pos > 0) {
              const remainingInRow = columns - pos;
              if (remainingCapacity <= remainingInRow) {
                allPages.push([...currentPageGroups]);
                currentPageGroups = [];
                currentPageProductCount = 0;
                currentPageGroupCount = 0;
                continue;
              }
              takeCount = Math.min(takeCount, remainingCapacity - remainingInRow);
            }
          }
          if (takeCount === 0) {
            allPages.push([...currentPageGroups]);
            currentPageGroups = [];
            currentPageProductCount = 0;
            currentPageGroupCount = 0;
            continue;
          }
          const forPage = remaining.slice(0, takeCount);
          const isNew = !currentPageGroups.some((g) => g.cate_name === group.cate_name);
          if (isNew) {
            currentPageGroupCount++;
            currentPageGroups.push({ cate_name: group.cate_name, products: forPage });
          } else {
            const existing = currentPageGroups.find((g) => g.cate_name === group.cate_name);
            if (existing) existing.products.push(...forPage);
          }
          currentPageProductCount += forPage.length;
          remaining = remaining.slice(takeCount);
          if (remaining.length === 0) break;
          if (currentPageProductCount >= threshold && remaining.length > 0) {
            allPages.push([...currentPageGroups]);
            currentPageGroups = [];
            currentPageProductCount = 0;
            currentPageGroupCount = 0;
          }
        }
      }
      if (currentPageGroups.length > 0) allPages.push(currentPageGroups);
      if (allPages.length === 0) allPages.push([]);
      const idx = Math.min(currentPosterPage.value - 1, allPages.length - 1);
      return allPages[idx] || [];
    });
    const currentPosterProducts = computed(() => currentPosterGroups.value.flatMap((g) => g.products));
    const glmGroupedProducts = computed(() => {
      if (!selectedProducts.value || selectedProducts.value.length === 0) return [];
      const groups = {};
      selectedProducts.value.forEach((product) => {
        const glm = product.glm || "";
        if (glm === "") {
          groups[`empty_glm_${product.id}`] = { glm: "", products: [product], count: 1 };
        } else {
          if (!groups[glm]) groups[glm] = { glm, products: [], count: 0 };
          groups[glm].products.push(product);
          groups[glm].count++;
        }
      });
      return Object.values(groups);
    });
    const glmNumberMap = computed(() => {
      const map = {};
      let groupIndex = 1;
      glmGroupedProducts.value.forEach((group) => {
        if (group.products.length === 1) map[group.products[0].id] = `${groupIndex}`;
        else group.products.forEach((p, i) => map[p.id] = `${groupIndex}-${i + 1}`);
        groupIndex++;
      });
      return map;
    });
    function getGlmNumber(id) {
      return glmNumberMap.value[id] || "0-0";
    }
    const headerBackground = computed(() => {
      switch (form.style) {
        case "style0":
          return "#1c4b83";
        case "style1":
          return "linear-gradient(135deg, #0f4c81 0%, #1a6fc9 100%)";
        case "style2":
          return "#ffffff";
        default:
          return "#0f4c81";
      }
    });
    const headerTextColor = computed(() => ["style1"].includes(form.style) ? "#fff" : "#333");
    const headerTextShadow = computed(() => ["style1"].includes(form.style) ? "2px 2px 4px rgba(0,0,0,0.3)" : "none");
    const headerDividerColor = computed(() => ["style1"].includes(form.style) ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.1)");
    const footerBackground = computed(() => {
      switch (form.style) {
        case "style1":
          return "rgba(0,0,0,0.8)";
        case "style2":
          return "#ffffff";
        default:
          return "rgba(0,0,0,0.8)";
      }
    });
    const footerTextColor = computed(() => ["style1"].includes(form.style) ? "#fff" : "#333");
    const footerDividerColor = computed(() => ["style1"].includes(form.style) ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.1)");
    let sortable = null;
    let previewSortable = null;
    async function initSortable() {
      if (!selectedList.value) return;
      const { default: Sortable } = await import('sortablejs');
      if (sortable) sortable.destroy();
      sortable = new Sortable(selectedList.value, {
        animation: 150,
        ghostClass: "sortable-ghost",
        handle: ".item-handle",
        onEnd: (evt) => {
          const item = selectedProducts.value[evt.oldIndex];
          selectedProducts.value.splice(evt.oldIndex, 1);
          selectedProducts.value.splice(evt.newIndex, 0, item);
        }
      });
    }
    async function initPreviewSortable() {
      const content = (void 0).querySelector(".ps-stage .content");
      if (!content) return;
      const { default: Sortable } = await import('sortablejs');
      if (previewSortable) previewSortable.destroy();
      previewSortable = new Sortable(content, {
        animation: 150,
        ghostClass: "sortable-ghost",
        handle: ".plist",
        filter: ".cate-header",
        draggable: ".plist",
        onEnd: (evt) => {
          if (evt.oldIndex === evt.newIndex) return;
          const pageBefore = currentPosterPage.value;
          const els = Array.from(content.querySelectorAll(".plist"));
          const ids = els.map((el) => parseInt(el.getAttribute("data-id") || "0"));
          const perPage = productsPerPosterPage.value;
          const start = (pageBefore - 1) * perPage;
          const end = start + ids.length;
          const all = [...selectedProducts.value];
          const original = all.slice(start, end);
          const reordered = [];
          ids.forEach((id) => {
            const p = original.find((x) => x.id === id);
            if (p) reordered.push(p);
          });
          original.forEach((p) => {
            if (!reordered.find((x) => x.id === p.id)) reordered.push(p);
          });
          all.splice(start, reordered.length, ...reordered);
          selectedProducts.value = all;
          currentPosterPage.value = pageBefore;
          toast(`\u7B2C${pageBefore}\u9875\u4EA7\u54C1\u987A\u5E8F\u5DF2\u66F4\u65B0`);
        }
      });
    }
    watch(
      selectedProducts,
      () => {
        currentPosterPage.value = 1;
        nextTick(() => {
          initSortable();
          initPreviewSortable();
        });
      },
      { deep: true }
    );
    watch(totalPosterPages, (n) => {
      if (currentPosterPage.value > n) currentPosterPage.value = Math.max(1, n);
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      const _component_PosterBody = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "ps-page" }, _attrs))} data-v-809c2fee><div class="${ssrRenderClass([{ active: unref(modalActive) }, "preview-modal"])}" data-v-809c2fee><div class="preview-modal-content" data-v-809c2fee><div class="preview-modal-header" data-v-809c2fee><div class="preview-modal-title" data-v-809c2fee>\u6D77\u62A5\u9884\u89C8</div><button class="preview-modal-close" data-v-809c2fee>\xD7</button></div><div class="preview-modal-body" data-v-809c2fee><div class="preview-modal-poster" data-v-809c2fee>${(_a = unref(modalHtml)) != null ? _a : ""}</div></div></div></div>`);
      if (unref(priceEditDialogVisible)) {
        _push(`<div class="ps-mask" data-v-809c2fee><div class="ps-dialog" data-v-809c2fee><div class="ps-dialog-title" data-v-809c2fee>\u7F16\u8F91\u4EA7\u54C1\u4EF7\u683C</div><div class="ps-dialog-body" data-v-809c2fee><div class="ps-drow" data-v-809c2fee><label data-v-809c2fee>\u4EA7\u54C1\u540D\u79F0</label><span data-v-809c2fee>${ssrInterpolate(unref(currentEditProduct).name)}</span></div><div class="ps-drow" data-v-809c2fee><label data-v-809c2fee>SKU</label><span data-v-809c2fee>${ssrInterpolate(unref(currentEditProduct).sku)}</span></div><div class="ps-drow" data-v-809c2fee><label data-v-809c2fee>\u4EF7\u683C</label><input${ssrRenderAttr("value", unref(currentEditProduct).price)} type="number" min="0" step="0.01" class="ps-input" data-v-809c2fee></div></div><div class="ps-dialog-footer" data-v-809c2fee><button class="ps-btn" data-v-809c2fee>\u53D6\u6D88</button><button class="ps-btn ps-btn-primary" data-v-809c2fee>\u786E\u8BA4</button></div></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="container ps-wrap" data-v-809c2fee><div class="ps-head" data-v-809c2fee><div class="ps-head-l" data-v-809c2fee><h1 data-v-809c2fee>\u667A\u80FD\u6D77\u62A5\u751F\u6210\u5668</h1><p data-v-809c2fee>\u9009\u62E9\u5206\u7C7B\u6216\u4F9B\u5E94\u5546\u6279\u91CF\u6311\u56FE\uFF0C\u62D6\u52A8\u6392\u5E8F\u540E\u4E00\u952E\u751F\u6210\u4E0B\u8F7D</p></div><div class="ps-head-r" data-v-809c2fee><span class="ps-stat" data-v-809c2fee><b data-v-809c2fee>${ssrInterpolate(unref(selectedProducts).length)}</b> \u5DF2\u9009\u4EA7\u54C1</span><span class="ps-stat" data-v-809c2fee><b data-v-809c2fee>${ssrInterpolate(unref(totalPosterPages))}</b> \u6D77\u62A5\u9875\u6570</span></div></div><div class="ps-layout" data-v-809c2fee><aside class="ps-config" data-v-809c2fee><div class="ps-tabs" data-v-809c2fee><button type="button" class="${ssrRenderClass([{ on: unref(activeTab) === "basic" }, "ps-tab"])}" data-v-809c2fee>\u57FA\u672C\u914D\u7F6E</button><button type="button" class="${ssrRenderClass([{ on: unref(activeTab) === "products" }, "ps-tab"])}" data-v-809c2fee>\u4EA7\u54C1\u9009\u62E9</button></div><div class="ps-panes" data-v-809c2fee><div class="ps-pane ps-pane-basic" style="${ssrRenderStyle(unref(activeTab) === "basic" ? null : { display: "none" })}" data-v-809c2fee><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u753B\u5E03\u5C3A\u5BF8</div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u5BBD\u5EA6</label><input${ssrRenderAttr("value", unref(form).posterWidth)} type="range" min="600" max="2480" step="50" class="ps-range" data-v-809c2fee><input${ssrRenderAttr("value", unref(form).posterWidth)} type="number" class="ps-num" data-v-809c2fee><span class="ps-unit" data-v-809c2fee>px</span></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u9AD8\u5EA6</label><input${ssrRenderAttr("value", unref(form).posterHeight)} type="range" min="800" max="3588" step="50" class="ps-range" data-v-809c2fee><input${ssrRenderAttr("value", unref(form).posterHeight)} type="number" class="ps-num" data-v-809c2fee><span class="ps-unit" data-v-809c2fee>px</span></div></div><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u6D77\u62A5\u6A21\u677F</div><div class="ps-styles" data-v-809c2fee><!--[-->`);
      ssrRenderList(unref(styles), (s) => {
        _push(`<div class="${ssrRenderClass([{ on: unref(form).style === s.value }, "ps-style"])}" style="${ssrRenderStyle({ background: s.preview })}" data-v-809c2fee><span data-v-809c2fee>${ssrInterpolate(s.label)}</span></div>`);
      });
      _push(`<!--]--></div></div><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u6587\u6848</div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u4E3B\u6807\u9898</label><input${ssrRenderAttr("value", unref(form).name)} type="text" class="ps-input" placeholder="\u8F93\u5165\u6D77\u62A5\u6807\u9898" data-v-809c2fee></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u526F\u6807\u9898</label><input${ssrRenderAttr("value", unref(form).subtitle)} type="text" class="ps-input" placeholder="\u8F93\u5165\u526F\u6807\u9898" data-v-809c2fee></div></div><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u5B57\u4F53\u5927\u5C0F</div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u4E3B\u6807\u9898</label><input${ssrRenderAttr("value", unref(form).titleFontSize)} type="range" min="12" max="72" step="2" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).titleFontSize)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u526F\u6807\u9898</label><input${ssrRenderAttr("value", unref(form).subtitleFontSize)} type="range" min="10" max="48" step="2" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).subtitleFontSize)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u5934\u90E8\u8054\u7CFB</label><input${ssrRenderAttr("value", unref(form).lianxisize)} type="range" min="10" max="48" step="2" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).lianxisize)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u5E95\u90E8\u4FE1\u606F</label><input${ssrRenderAttr("value", unref(form).footerFontSize)} type="range" min="8" max="36" step="2" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).footerFontSize)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u6599\u53F7</label><input${ssrRenderAttr("value", unref(form).skuFontSize)} type="range" min="14" max="30" step="1" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).skuFontSize)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u4EA7\u54C1\u540D</label><input${ssrRenderAttr("value", unref(form).nameFontSize)} type="range" min="14" max="30" step="1" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).nameFontSize)}</b></div></div><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u7248\u5F0F\u4E0E\u4EA7\u54C1\u533A</div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u5934\u90E8\u9AD8\u5EA6</label><input${ssrRenderAttr("value", unref(form).topHeight)} type="range" min="100" max="580" step="10" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).topHeight)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u5185\u5BB9\u9AD8\u5EA6</label><input${ssrRenderAttr("value", unref(form).contentHeight)} type="range" min="500" max="2988" step="10" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).contentHeight)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u5E95\u90E8\u9AD8\u5EA6</label><input${ssrRenderAttr("value", unref(form).bottomHeight)} type="range" min="100" max="640" step="10" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).bottomHeight)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u6BCF\u884C\u4EA7\u54C1</label><input${ssrRenderAttr("value", unref(form).columns)} type="range" min="2" max="7" step="1" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).columns)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u4EA7\u54C1\u95F4\u8DDD</label><input${ssrRenderAttr("value", unref(form).gap)} type="range" min="5" max="60" step="5" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).gap)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u4EA7\u54C1\u9AD8\u5EA6</label><input${ssrRenderAttr("value", unref(form).productHeight)} type="range" min="100" max="900" step="10" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).productHeight)}</b></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u56FE\u7247\u9AD8\u5EA6</label><input${ssrRenderAttr("value", unref(form).imageHeight)} type="range" min="50" max="1400" step="10" class="ps-range" data-v-809c2fee><b class="ps-val" data-v-809c2fee>${ssrInterpolate(unref(form).imageHeight)}</b></div></div><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u5E95\u90E8\u4E0E\u4E8C\u7EF4\u7801</div><div class="ps-row ps-row-col" data-v-809c2fee><label data-v-809c2fee>\u5E95\u90E8\u4FE1\u606F</label><textarea rows="3" class="ps-textarea" placeholder="\u8F93\u5165\u5E95\u90E8\u8054\u7CFB\u4FE1\u606F" data-v-809c2fee>${ssrInterpolate(unref(form).footer)}</textarea></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u4E8C\u7EF4\u7801</label><label class="ps-file" data-v-809c2fee><input type="file" accept="image/*" data-v-809c2fee><span data-v-809c2fee>\u9009\u62E9\u56FE\u7247</span></label>`);
      if (unref(form).qrCode) {
        _push(`<button class="ps-btn ps-btn-sm" data-v-809c2fee>\u6E05\u9664</button>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(form).qrCode) {
        _push(`<img${ssrRenderAttr("src", unref(form).qrCode)} class="ps-qr" data-v-809c2fee>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div></div><div class="ps-pane ps-pane-products" style="${ssrRenderStyle(unref(activeTab) === "products" ? null : { display: "none" })}" data-v-809c2fee><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u5546\u54C1\u8303\u56F4</div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u4E00\u7EA7\u5206\u7C7B</label><select class="ps-input" data-v-809c2fee><option${ssrRenderAttr("value", 0)} data-v-809c2fee${ssrIncludeBooleanAttr(Array.isArray(unref(categoryL1)) ? ssrLooseContain(unref(categoryL1), 0) : ssrLooseEqual(unref(categoryL1), 0)) ? " selected" : ""}>\u8BF7\u9009\u62E9\u4E00\u7EA7\u5206\u7C7B</option><!--[-->`);
      ssrRenderList(unref(categories), (c) => {
        _push(`<option${ssrRenderAttr("value", c.id)} data-v-809c2fee${ssrIncludeBooleanAttr(Array.isArray(unref(categoryL1)) ? ssrLooseContain(unref(categoryL1), c.id) : ssrLooseEqual(unref(categoryL1), c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
      });
      _push(`<!--]--></select></div>`);
      if (unref(subCategories).length) {
        _push(`<div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u5B50\u5206\u7C7B</label><select class="ps-input" data-v-809c2fee><option${ssrRenderAttr("value", 0)} data-v-809c2fee${ssrIncludeBooleanAttr(Array.isArray(unref(categoryL2)) ? ssrLooseContain(unref(categoryL2), 0) : ssrLooseEqual(unref(categoryL2), 0)) ? " selected" : ""}>\uFF08\u5F53\u524D\u4E00\u7EA7\u5206\u7C7B\uFF09</option><!--[-->`);
        ssrRenderList(unref(subCategories), (c) => {
          _push(`<option${ssrRenderAttr("value", c.id)} data-v-809c2fee${ssrIncludeBooleanAttr(Array.isArray(unref(categoryL2)) ? ssrLooseContain(unref(categoryL2), c.id) : ssrLooseEqual(unref(categoryL2), c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
        });
        _push(`<!--]--></select></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u6309\u4F9B\u5E94\u5546</label><select class="ps-input" data-v-809c2fee><option${ssrRenderAttr("value", 0)} data-v-809c2fee${ssrIncludeBooleanAttr(Array.isArray(unref(sellerId)) ? ssrLooseContain(unref(sellerId), 0) : ssrLooseEqual(unref(sellerId), 0)) ? " selected" : ""}>\u8BF7\u9009\u62E9\u4F9B\u5E94\u5546</option><!--[-->`);
      ssrRenderList(unref(seller), (s) => {
        _push(`<option${ssrRenderAttr("value", s.id)} data-v-809c2fee${ssrIncludeBooleanAttr(Array.isArray(unref(sellerId)) ? ssrLooseContain(unref(sellerId), s.id) : ssrLooseEqual(unref(sellerId), s.id)) ? " selected" : ""}>${ssrInterpolate(s.name)}</option>`);
      });
      _push(`<!--]--></select></div></div><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u53D6\u6570\u4E0E\u4EF7\u683C</div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u6BCF\u9875\u6570\u91CF</label><input${ssrRenderAttr("value", unref(pageSize))} type="number" min="1" max="100" class="ps-num" data-v-809c2fee><button class="ps-btn ps-btn-sm" data-v-809c2fee>\u83B7\u53D6\u6240\u6709\u4EA7\u54C1</button></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u6807\u9898</label><input${ssrRenderAttr("value", unref(cuname))} type="text" class="ps-input" placeholder="\u9ED8\u8BA4\u300C\u6D77\u62A5\u4EA7\u54C1\u300D" data-v-809c2fee></div><div class="ps-row" data-v-809c2fee><label data-v-809c2fee>\u4EF7\u683C\u663E\u793A</label><div class="ps-pills" data-v-809c2fee><button type="button" class="${ssrRenderClass([{ on: unref(price) === 1 }, "ps-pill"])}" data-v-809c2fee>\u4E0D\u663E\u793A</button><button type="button" class="${ssrRenderClass([{ on: unref(price) === 3 }, "ps-pill"])}" data-v-809c2fee>\u6A21\u5F0F\u4E00</button><button type="button" class="${ssrRenderClass([{ on: unref(price) === 2 }, "ps-pill"])}" data-v-809c2fee>\u6A21\u5F0F\u4E8C</button></div></div></div>`);
      if (unref(categoryProducts).length > 0) {
        _push(`<div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee> \u9009\u62E9\u4EA7\u54C1 <span class="ps-sec-sub" data-v-809c2fee>\u5DF2\u9009 ${ssrInterpolate(unref(selectedProducts).length)}</span></div><div class="product-grid" data-v-809c2fee><!--[-->`);
        ssrRenderList(unref(currentPageProducts), (product) => {
          _push(`<div class="${ssrRenderClass([{ selected: isProductSelected(product) }, "product-card"])}" data-v-809c2fee><div class="product-image" data-v-809c2fee><img${ssrRenderAttr("src", product.image || "")}${ssrRenderAttr("alt", product.name)} data-v-809c2fee></div><div class="product-info" data-v-809c2fee><div class="product-name" data-v-809c2fee>${ssrInterpolate(product.name)}</div><div class="product-sku" data-v-809c2fee>SKU: ${ssrInterpolate(product.sku)}</div>`);
          if (unref(price) != 1) {
            _push(`<div class="product-price" data-v-809c2fee><span data-v-809c2fee>\uFFE5${ssrInterpolate(product.price || 0)}</span><span class="price-edit-btn" data-v-809c2fee>\u7F16\u8F91</span></div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div><div class="remove-btn" data-v-809c2fee>\xD7</div></div>`);
        });
        _push(`<!--]--></div><div class="ps-pager" data-v-809c2fee><button class="ps-btn ps-btn-sm"${ssrIncludeBooleanAttr(unref(currentPage) <= 1) ? " disabled" : ""} data-v-809c2fee>\u4E0A\u4E00\u9875</button><span data-v-809c2fee>${ssrInterpolate(unref(currentPage))} / ${ssrInterpolate(Math.max(1, Math.ceil(unref(totalProducts) / unref(pageSize))))}</span><button class="ps-btn ps-btn-sm"${ssrIncludeBooleanAttr(unref(currentPage) >= Math.ceil(unref(totalProducts) / unref(pageSize))) ? " disabled" : ""} data-v-809c2fee>\u4E0B\u4E00\u9875</button></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u6279\u91CF\u64CD\u4F5C</div><div class="ps-actions" data-v-809c2fee><button class="ps-btn ps-btn-sm" data-v-809c2fee>\u6DFB\u52A0\u672C\u9875\u5168\u90E8</button><button class="ps-btn ps-btn-sm" data-v-809c2fee>\u6DFB\u52A0\u5206\u7C7B\u5168\u90E8</button><button class="ps-btn ps-btn-sm" data-v-809c2fee>\u5168\u90E8\u5408\u5E76\u53E0\u5C42</button>`);
      if (unref(sellerId)) {
        _push(`<button class="ps-btn ps-btn-sm" data-v-809c2fee>\u6DFB\u52A0\u4F9B\u5E94\u5546\u5168\u90E8</button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<button class="ps-btn ps-btn-sm ps-btn-danger" data-v-809c2fee>\u6E05\u7A7A\u5DF2\u9009</button></div></div><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee> \u5DF2\u9009\u4EA7\u54C1 <span class="ps-sec-sub" data-v-809c2fee>\u5171 ${ssrInterpolate(unref(selectedProducts).length)} \u4E2A \xB7 \u53EF\u62D6\u52A8\u6392\u5E8F</span></div><div class="ps-search" data-v-809c2fee><input${ssrRenderAttr("value", unref(skuSearchTerm))} type="text" class="ps-input" placeholder="\u8F93\u5165 SKU \u5B9A\u4F4D\u4EA7\u54C1..." data-v-809c2fee><button class="ps-btn ps-btn-sm" data-v-809c2fee>\u5B9A\u4F4D</button></div><div class="selected-list" data-v-809c2fee><!--[-->`);
      ssrRenderList(unref(selectedProducts), (product, index) => {
        _push(`<div class="selected-item"${ssrRenderAttr("data-id", product.id)} data-v-809c2fee><div class="item-handle" data-v-809c2fee><i class="layui-icon layui-icon-shrink-right" data-v-809c2fee></i></div><div class="item-info" data-v-809c2fee><div class="product-name" data-v-809c2fee>${ssrInterpolate(product.name)}</div><div class="product-sku" data-v-809c2fee>SKU: ${ssrInterpolate(product.sku)}</div>`);
        if (unref(price) != 1) {
          _push(`<div class="product-price" data-v-809c2fee><span data-v-809c2fee>\uFFE5${ssrInterpolate(product.price || 0)}</span><span class="price-edit-btn" data-v-809c2fee>\u7F16\u8F91</span></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="remove-btn" data-v-809c2fee>\xD7</div></div>`);
      });
      _push(`<!--]-->`);
      if (!unref(selectedProducts).length) {
        _push(`<div class="ps-empty" data-v-809c2fee>\u8FD8\u6CA1\u6709\u9009\u62E9\u4EA7\u54C1</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div class="ps-sec" data-v-809c2fee><div class="ps-sec-title" data-v-809c2fee>\u5DF2\u4FDD\u5B58\u7684\u4EA7\u54C1</div><div class="ps-actions" data-v-809c2fee><button class="ps-btn ps-btn-sm" data-v-809c2fee>\u83B7\u53D6\u5DF2\u4FDD\u5B58\u4EA7\u54C1</button><button class="ps-btn ps-btn-sm ps-btn-danger" data-v-809c2fee>\u6E05\u7A7A\u5DF2\u4FDD\u5B58</button></div></div></div></div></aside><section class="ps-preview" data-v-809c2fee><div class="ps-preview-card" data-v-809c2fee><div class="ps-preview-head" data-v-809c2fee><h3 data-v-809c2fee>\u6D77\u62A5\u9884\u89C8</h3><span data-v-809c2fee>\u7B2C ${ssrInterpolate(unref(currentPosterPage))} / ${ssrInterpolate(unref(totalPosterPages))} \u9875 \xB7 ${ssrInterpolate(unref(currentPosterProducts).length)} \u4E2A\u4EA7\u54C1</span></div><div class="ps-stage" data-v-809c2fee><div class="ps-stage-inner" style="${ssrRenderStyle({ width: unref(stageW) + "px", height: unref(stageH) + "px" })}" data-v-809c2fee><div class="${ssrRenderClass([unref(form).style, "mini-poster"])}" style="${ssrRenderStyle({
        transform: "scale(" + unref(miniScale) + ")",
        transformOrigin: "top left",
        width: unref(form).posterWidth + "px",
        height: unref(form).posterHeight + "px",
        position: "absolute",
        top: 0,
        left: 0
      })}" data-v-809c2fee>`);
      _push(ssrRenderComponent(_component_PosterBody, {
        form: unref(form),
        groups: unref(currentPosterGroups),
        price: unref(price),
        cuname: unref(cuname),
        "header-background": unref(headerBackground),
        "header-text-color": unref(headerTextColor),
        "header-text-shadow": unref(headerTextShadow),
        "header-divider-color": unref(headerDividerColor),
        "footer-background": unref(footerBackground),
        "footer-text-color": unref(footerTextColor),
        "footer-divider-color": unref(footerDividerColor),
        "get-glm-number": getGlmNumber
      }, null, _parent));
      _push(`</div></div></div>`);
      if (unref(totalPosterPages) > 1) {
        _push(`<div class="ps-pager" data-v-809c2fee><button class="ps-btn ps-btn-sm"${ssrIncludeBooleanAttr(unref(currentPosterPage) <= 1) ? " disabled" : ""} data-v-809c2fee>\u4E0A\u4E00\u9875</button><span data-v-809c2fee>${ssrInterpolate(unref(currentPosterPage))} / ${ssrInterpolate(unref(totalPosterPages))}</span><button class="ps-btn ps-btn-sm"${ssrIncludeBooleanAttr(unref(currentPosterPage) >= unref(totalPosterPages)) ? " disabled" : ""} data-v-809c2fee>\u4E0B\u4E00\u9875</button></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="ps-toolbar" data-v-809c2fee><button class="ps-btn ps-btn-primary ps-btn-lg ps-btn-block"${ssrIncludeBooleanAttr(unref(loading)) ? " disabled" : ""} data-v-809c2fee><i class="layui-icon layui-icon-download-circle" data-v-809c2fee></i>${ssrInterpolate(unref(loading) ? "\u751F\u6210\u4E2D..." : "\u4E0B\u8F7D\u5F53\u524D\u9875")}</button><div class="ps-toolbar-row" data-v-809c2fee><button class="ps-btn" data-v-809c2fee><i class="layui-icon layui-icon-search" data-v-809c2fee></i>\u5927\u56FE\u9884\u89C8</button><button class="ps-btn ps-btn-dark"${ssrIncludeBooleanAttr(unref(batchGenerateLoading)) ? " disabled" : ""} data-v-809c2fee><i class="layui-icon layui-icon-file-zip" data-v-809c2fee></i>${ssrInterpolate(unref(batchGenerateLoading) ? "\u751F\u6210\u4E2D..." : "\u6279\u91CF\u751F\u6210")}</button></div></div><div class="preview-container" data-v-809c2fee><div class="${ssrRenderClass([unref(form).style, "poster"])}" style="${ssrRenderStyle({ width: unref(form).posterWidth + "px", height: unref(form).posterHeight + "px" })}" data-v-809c2fee>`);
      _push(ssrRenderComponent(_component_PosterBody, {
        form: unref(form),
        groups: unref(currentPosterGroups),
        price: unref(price),
        cuname: unref(cuname),
        "header-background": unref(headerBackground),
        "header-text-color": unref(headerTextColor),
        "header-text-shadow": unref(headerTextShadow),
        "header-divider-color": unref(headerDividerColor),
        "footer-background": unref(footerBackground),
        "footer-text-color": unref(footerTextColor),
        "footer-divider-color": unref(footerDividerColor),
        "get-glm-number": getGlmNumber
      }, null, _parent));
      _push(`</div></div></div></section></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/poster.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const poster = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-809c2fee"]]);

export { poster as default };
//# sourceMappingURL=poster-DFopYWlK.mjs.map
