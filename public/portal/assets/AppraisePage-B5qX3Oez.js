import { o as onMounted, e as createElementBlock, g as createVNode, f as createBaseVNode, t as toDisplayString, s as createCommentVNode, u as unref, F as Fragment, i as renderList, y as withDirectives, z as vModelText, h as createTextVNode, r as ref, E as useRouter, B as useRoute, D as computed, d as openBlock, k as normalizeClass, M as IconX } from "./index-CqVPCBTs.js";
import { u as userOrderApi, j as uploadFile } from "./shop-Cf-38YbF.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-CmyZXzLq.js";
import { u as useReveal } from "./useReveal-DvErJ29Q.js";
import { I as IconCamera } from "./IconCamera-CsaRHhad.js";
import { I as IconStar } from "./IconStar-B-MxHurO.js";
import "./index-DkY0vqUR.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "mx-auto mb-4 max-w-2xl rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = {
  key: 1,
  class: "py-24 text-center text-sm text-ink-faint"
};
const _hoisted_4 = {
  key: 2,
  class: "mx-auto max-w-2xl space-y-6"
};
const _hoisted_5 = { class: "reveal flex items-center gap-4 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_6 = ["src", "alt"];
const _hoisted_7 = { class: "min-w-0 flex-1" };
const _hoisted_8 = { class: "line-clamp-2 text-sm font-medium text-ink" };
const _hoisted_9 = {
  key: 0,
  class: "mt-1 text-xs text-ink-faint"
};
const _hoisted_10 = { class: "mt-1.5 text-sm text-tech-500" };
const _hoisted_11 = { class: "reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8" };
const _hoisted_12 = { class: "flex gap-3" };
const _hoisted_13 = ["onClick"];
const _hoisted_14 = { class: "mt-7 space-y-5 border-t border-line pt-6" };
const _hoisted_15 = { class: "w-20 text-sm text-ink-soft" };
const _hoisted_16 = { class: "flex items-center gap-1" };
const _hoisted_17 = ["aria-label", "onClick"];
const _hoisted_18 = { class: "text-sm text-ink-faint" };
const _hoisted_19 = { class: "mt-7 block border-t border-line pt-6" };
const _hoisted_20 = { class: "mt-5" };
const _hoisted_21 = { class: "flex flex-wrap gap-3" };
const _hoisted_22 = ["src"];
const _hoisted_23 = ["onClick"];
const _hoisted_24 = ["disabled"];
const _hoisted_25 = ["disabled"];
const _sfc_main = {
  __name: "AppraisePage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const orderId = computed(() => route.query.order_id);
    const detailId = computed(() => route.query.order_detail_id);
    const info = ref(null);
    const loading = ref(true);
    const error = ref("");
    const submitting = ref(false);
    const uploading = ref(false);
    const fileInput = ref(null);
    const type = ref(1);
    const typeMap = [
      { v: 1, l: "好评" },
      { v: 2, l: "中评" },
      { v: 3, l: "差评" }
    ];
    const scores = ref({ desc_match: 5, seller_service: 5, express_service: 5 });
    const scoreItems = [
      { k: "desc_match", l: "描述相符" },
      { k: "seller_service", l: "服务态度" },
      { k: "express_service", l: "物流服务" }
    ];
    const content = ref("");
    const pictures = ref([]);
    function ensureLogin() {
      if (localStorage.getItem("token")) return true;
      router.push(`/login?redirect=${encodeURIComponent(route.fullPath)}`);
      return false;
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await userOrderApi.appraiseInfo(orderId.value, detailId.value);
        info.value = d.info || null;
        if (!info.value) error.value = "该商品不可评价";
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    function pickFile() {
      var _a;
      if (pictures.value.length >= 3) return;
      (_a = fileInput.value) == null ? void 0 : _a.click();
    }
    async function onFileChange(e) {
      var _a;
      const file = (_a = e.target.files) == null ? void 0 : _a[0];
      if (!file) return;
      uploading.value = true;
      try {
        pictures.value.push(await uploadFile(file));
      } catch (err) {
        error.value = err.message;
      }
      uploading.value = false;
      e.target.value = "";
    }
    function removePic(i) {
      pictures.value.splice(i, 1);
    }
    async function submit() {
      if (!content.value.trim()) return error.value = "请填写评价内容";
      error.value = "";
      submitting.value = true;
      try {
        await userOrderApi.appraise({
          order_id: Number(orderId.value),
          order_detail_id: Number(detailId.value),
          type: type.value,
          desc_match: scores.value.desc_match,
          seller_service: scores.value.seller_service,
          express_service: scores.value.express_service,
          content: content.value,
          pictures: pictures.value.join(",")
        });
        alert("评价成功，感谢您的反馈");
        router.push(`/user/orders/${orderId.value}`);
      } catch (e) {
        error.value = e.message;
      }
      submitting.value = false;
    }
    useReveal();
    onMounted(() => {
      if (ensureLogin()) load();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "订单评价",
          desc: "您的评价将帮助其他采购商做决策",
          crumbs: [{ label: "首页", to: "/" }, { label: "我的订单", to: "/user/orders" }, { label: "订单评价" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : info.value ? (openBlock(), createElementBlock("div", _hoisted_4, [
            createBaseVNode("section", _hoisted_5, [
              createBaseVNode("img", {
                src: unref(imgUrl)(info.value.logo),
                alt: info.value.goods_name,
                class: "h-20 w-20 rounded-xl bg-surface object-cover"
              }, null, 8, _hoisted_6),
              createBaseVNode("div", _hoisted_7, [
                createBaseVNode("p", _hoisted_8, toDisplayString(info.value.goods_name), 1),
                info.value.rule ? (openBlock(), createElementBlock("p", _hoisted_9, toDisplayString(info.value.rule), 1)) : createCommentVNode("", true),
                createBaseVNode("p", _hoisted_10, "¥" + toDisplayString(Number(info.value.price || 0).toFixed(2)) + " × " + toDisplayString(info.value.cart_num), 1)
              ])
            ]),
            createBaseVNode("section", _hoisted_11, [
              createBaseVNode("div", null, [
                _cache[1] || (_cache[1] = createBaseVNode("span", { class: "mb-3 block text-sm text-ink-soft" }, "总体评价", -1)),
                createBaseVNode("div", _hoisted_12, [
                  (openBlock(), createElementBlock(Fragment, null, renderList(typeMap, (t) => {
                    return createBaseVNode("button", {
                      key: t.v,
                      class: normalizeClass(["flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors", type.value === t.v ? "bg-tech-500 text-white shadow-tech-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-tech-500"]),
                      onClick: ($event) => type.value = t.v
                    }, [
                      createVNode(unref(IconStar), { size: 15 }),
                      createTextVNode(" " + toDisplayString(t.l), 1)
                    ], 10, _hoisted_13);
                  }), 64))
                ])
              ]),
              createBaseVNode("div", _hoisted_14, [
                (openBlock(), createElementBlock(Fragment, null, renderList(scoreItems, (s) => {
                  return createBaseVNode("div", {
                    key: s.k,
                    class: "flex flex-wrap items-center gap-4"
                  }, [
                    createBaseVNode("span", _hoisted_15, toDisplayString(s.l), 1),
                    createBaseVNode("div", _hoisted_16, [
                      (openBlock(), createElementBlock(Fragment, null, renderList(5, (n) => {
                        return createBaseVNode("button", {
                          key: n,
                          class: normalizeClass(["transition-colors", n <= scores.value[s.k] ? "text-amber-400" : "text-line"]),
                          "aria-label": `${s.l} ${n} 分`,
                          onClick: ($event) => scores.value[s.k] = n
                        }, [
                          createVNode(unref(IconStar), {
                            size: 22,
                            fill: n <= scores.value[s.k] ? "currentColor" : "none"
                          }, null, 8, ["fill"])
                        ], 10, _hoisted_17);
                      }), 64))
                    ]),
                    createBaseVNode("span", _hoisted_18, toDisplayString(scores.value[s.k]) + ".0 分", 1)
                  ]);
                }), 64))
              ]),
              createBaseVNode("label", _hoisted_19, [
                _cache[2] || (_cache[2] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "评价内容", -1)),
                withDirectives(createBaseVNode("textarea", {
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => content.value = $event),
                  rows: "4",
                  maxlength: "200",
                  placeholder: "说说商品质量、发货速度、服务体验…",
                  class: "w-full resize-none rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-tech-300"
                }, null, 512), [
                  [vModelText, content.value]
                ])
              ]),
              createBaseVNode("div", _hoisted_20, [
                _cache[3] || (_cache[3] = createBaseVNode("span", { class: "mb-2 block text-sm text-ink-soft" }, "上传图片（选填，最多 3 张）", -1)),
                createBaseVNode("div", _hoisted_21, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(pictures.value, (p, i) => {
                    return openBlock(), createElementBlock("div", {
                      key: i,
                      class: "relative h-20 w-20 overflow-hidden rounded-xl bg-surface ring-1 ring-line"
                    }, [
                      createBaseVNode("img", {
                        src: unref(imgUrl)(p),
                        class: "h-full w-full object-cover"
                      }, null, 8, _hoisted_22),
                      createBaseVNode("button", {
                        class: "absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink/60 text-white",
                        onClick: ($event) => removePic(i)
                      }, [
                        createVNode(unref(IconX), { size: 12 })
                      ], 8, _hoisted_23)
                    ]);
                  }), 128)),
                  pictures.value.length < 3 ? (openBlock(), createElementBlock("button", {
                    key: 0,
                    class: "flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line text-xs text-ink-faint transition-colors hover:border-tech-300 hover:text-tech-500",
                    disabled: uploading.value,
                    onClick: pickFile
                  }, [
                    createVNode(unref(IconCamera), { size: 18 }),
                    createTextVNode(" " + toDisplayString(uploading.value ? "上传中" : "上传"), 1)
                  ], 8, _hoisted_24)) : createCommentVNode("", true)
                ]),
                createBaseVNode("input", {
                  ref_key: "fileInput",
                  ref: fileInput,
                  type: "file",
                  accept: "image/*",
                  class: "hidden",
                  onChange: onFileChange
                }, null, 544)
              ]),
              createBaseVNode("button", {
                class: "mt-7 w-full rounded-xl bg-tech-500 py-3 text-sm font-semibold text-white shadow-tech-glow transition-colors hover:bg-tech-400 disabled:opacity-50",
                disabled: submitting.value,
                onClick: submit
              }, toDisplayString(submitting.value ? "提交中…" : "发布评价"), 9, _hoisted_25)
            ])
          ])) : createCommentVNode("", true)
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=AppraisePage-B5qX3Oez.js.map
