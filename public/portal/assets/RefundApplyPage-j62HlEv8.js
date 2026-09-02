import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, l as createTextVNode, F as Fragment, d as renderList, w as withDirectives, N as vModelSelect, v as vModelText, u as unref, k as withCtx, z as computed, m as ref, r as resolveComponent, A as useRouter, x as useRoute, o as openBlock, G as vModelCheckbox, n as normalizeClass, J as IconX } from "./index-E7JgOb0l.js";
import { u as userOrderApi, j as uploadFile, k as refundApi } from "./shop-Cq_HOzPE.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconCamera } from "./IconCamera-PWm_krAh.js";
import { I as IconClipboardList } from "./IconClipboardList-DCkc40yr.js";
import "./index-DkY0vqUR.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = {
  key: 1,
  class: "py-24 text-center text-sm text-ink-faint"
};
const _hoisted_4 = {
  key: 2,
  class: "grid gap-6 lg:grid-cols-[1fr_360px]"
};
const _hoisted_5 = { class: "space-y-6" };
const _hoisted_6 = { class: "reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_7 = ["onUpdate:modelValue"];
const _hoisted_8 = ["src", "alt"];
const _hoisted_9 = { class: "min-w-0 flex-1" };
const _hoisted_10 = { class: "line-clamp-2 text-sm font-medium text-ink" };
const _hoisted_11 = { class: "mt-1 text-xs text-ink-faint" };
const _hoisted_12 = {
  key: 0,
  class: "flex items-center gap-2"
};
const _hoisted_13 = ["disabled", "onClick"];
const _hoisted_14 = ["value", "max", "onChange"];
const _hoisted_15 = ["disabled", "onClick"];
const _hoisted_16 = {
  key: 1,
  class: "text-sm text-ink-soft"
};
const _hoisted_17 = { class: "reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_18 = { class: "mt-5 space-y-5" };
const _hoisted_19 = { class: "flex gap-3" };
const _hoisted_20 = ["onClick"];
const _hoisted_21 = { class: "block" };
const _hoisted_22 = { class: "mb-1.5 block text-sm text-ink-soft" };
const _hoisted_23 = ["value"];
const _hoisted_24 = { class: "block" };
const _hoisted_25 = { class: "flex flex-wrap gap-3" };
const _hoisted_26 = ["src"];
const _hoisted_27 = ["onClick"];
const _hoisted_28 = ["disabled"];
const _hoisted_29 = {
  class: "reveal h-fit rounded-3xl bg-white p-6 shadow-card ring-1 ring-line",
  style: { "transition-delay": "80ms" }
};
const _hoisted_30 = { class: "flex items-center gap-2 border-b border-line pb-5 font-bold text-ink" };
const _hoisted_31 = { class: "mt-5 space-y-3 text-sm" };
const _hoisted_32 = { class: "flex justify-between" };
const _hoisted_33 = { class: "text-ink" };
const _hoisted_34 = { class: "flex justify-between" };
const _hoisted_35 = { class: "text-ink" };
const _hoisted_36 = { class: "flex justify-between" };
const _hoisted_37 = { class: "text-ink" };
const _hoisted_38 = { class: "flex justify-between border-t border-line pt-3" };
const _hoisted_39 = { class: "font-display text-xl font-bold text-brand-600" };
const _hoisted_40 = ["disabled"];
const _sfc_main = {
  __name: "RefundApplyPage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const orderId = computed(() => route.query.order_id);
    const loading = ref(true);
    const error = ref("");
    const submitting = ref(false);
    const orderInfo = ref(null);
    const orderList = ref([]);
    const refundConf = ref({});
    const totalNum = ref(0);
    const canSelectNum = ref(false);
    const numMap = ref({});
    const selected = ref({});
    const refundType = ref(1);
    const reason = ref("");
    const remark = ref("");
    const imgs = ref([]);
    const uploading = ref(false);
    const fileInput = ref(null);
    const reasonOptions = computed(
      () => refundType.value === 2 ? refundConf.value.goods_refund || [] : refundConf.value.only_refund || []
    );
    const pickedList = computed(() => orderList.value.filter((d) => selected.value[d.id]));
    const pickedNum = computed(
      () => pickedList.value.reduce((s, d) => s + Number(numMap.value[d.id] || 0), 0)
    );
    const estimate = computed(() => {
      const o = orderInfo.value;
      if (!o || !Number(o.order_price)) return 0;
      let amount = 0;
      pickedList.value.forEach((d) => {
        amount += Number(d.price || 0) * Number(numMap.value[d.id] || 0);
      });
      return Math.round((Number(o.pay_price) - Number(o.pay_postage)) * (amount / Number(o.order_price)) * 100) / 100;
    });
    function ensureLogin() {
      if (localStorage.getItem("token")) return true;
      router.push(`/login?redirect=${encodeURIComponent(route.fullPath)}`);
      return false;
    }
    async function loadTrail() {
      loading.value = true;
      error.value = "";
      try {
        const d = await userOrderApi.detail(orderId.value);
        const o = d.order || null;
        if (!o) {
          error.value = "订单不存在";
          return;
        }
        orderInfo.value = o;
        const list = (o.detail || []).filter((g) => g.refunded_flag == 1);
        if (!list.length) {
          error.value = "该订单无可退商品";
          return;
        }
        const map = {};
        const sel = {};
        list.forEach((g) => {
          map[g.id] = g.cart_num;
          sel[g.id] = true;
        });
        numMap.value = map;
        selected.value = sel;
        await fetchTrail(list);
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    async function fetchTrail(list = pickedList.value.length ? orderList.value : []) {
      var _a, _b;
      const source = list.length ? list : orderList.value.length ? orderList.value : (((_a = orderInfo.value) == null ? void 0 : _a.detail) || []).filter((g) => g.refunded_flag == 1);
      const ids = source.map((d2) => d2.id).join(",");
      const numData = source.map((d2) => ({
        order_detail_id: d2.id,
        num: Number(numMap.value[d2.id] ?? d2.cart_num)
      }));
      const d = await refundApi.trail({
        order_id: Number(orderId.value),
        order_detail_id: ids,
        order_num_data: numData
      });
      orderList.value = d.orderList || [];
      refundConf.value = d.refundConf || {};
      totalNum.value = d.totalNum || 0;
      canSelectNum.value = !!d.canSelectNum;
      if (!reason.value) reason.value = (((_b = d.refundConf) == null ? void 0 : _b.only_refund) || [])[0] || "";
    }
    function pickFile() {
      var _a;
      if (imgs.value.length >= 3) return;
      (_a = fileInput.value) == null ? void 0 : _a.click();
    }
    async function onFileChange(e) {
      var _a;
      const file = (_a = e.target.files) == null ? void 0 : _a[0];
      if (!file) return;
      uploading.value = true;
      try {
        imgs.value.push(await uploadFile(file));
      } catch (err) {
        error.value = err.message;
      }
      uploading.value = false;
      e.target.value = "";
    }
    function removeImg(i) {
      imgs.value.splice(i, 1);
    }
    async function changeNum(d) {
      let n = Number(numMap.value[d.id] || 1);
      if (n < 1) n = 1;
      if (n > d.cart_num) n = d.cart_num;
      numMap.value[d.id] = n;
      try {
        await fetchTrail();
      } catch {
      }
    }
    async function submit() {
      if (!pickedList.value.length) return error.value = "请选择要售后的商品";
      if (!reason.value) return error.value = "请选择退款原因";
      if (pickedNum.value <= 0) return error.value = "退款数量需大于 0";
      const ids = pickedList.value.map((d) => d.id).join(",");
      const numData = pickedList.value.map((d) => ({
        order_detail_id: d.id,
        num: Number(numMap.value[d.id] || 0)
      }));
      error.value = "";
      submitting.value = true;
      try {
        await refundApi.apply({
          order_id: Number(orderId.value),
          order_detail_id: ids,
          refund_type: refundType.value,
          apply_refund_reason: reason.value,
          remark: remark.value,
          refund_num: pickedNum.value,
          refund_img: imgs.value.join(","),
          // 后端对申请参数做 json_decode，此处必须传字符串
          order_num_data: JSON.stringify(numData)
        });
        alert("售后申请已提交，请耐心等待审批");
        router.push("/user/refund");
      } catch (e) {
        error.value = e.message;
      }
      submitting.value = false;
    }
    useReveal();
    onMounted(() => {
      if (!orderId.value) {
        error.value = "缺少订单参数";
        loading.value = false;
        return;
      }
      if (ensureLogin()) loadTrail();
    });
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "申请售后",
          desc: "选择需要售后的商品并填写原因",
          crumbs: [{ label: "首页", to: "/" }, { label: "售后退款", to: "/user/refund" }, { label: "申请售后" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : orderInfo.value ? (openBlock(), createElementBlock("div", _hoisted_4, [
            createBaseVNode("div", _hoisted_5, [
              createBaseVNode("section", _hoisted_6, [
                _cache[2] || (_cache[2] = createBaseVNode("h3", { class: "flex items-center gap-2 border-b border-line pb-5 font-bold text-ink" }, [
                  createBaseVNode("span", { class: "h-4 w-1 rounded-full bg-brand-500" }),
                  createTextVNode(" 选择售后商品 ")
                ], -1)),
                (openBlock(true), createElementBlock(Fragment, null, renderList(orderList.value, (d) => {
                  return openBlock(), createElementBlock("div", {
                    key: d.id,
                    class: "mt-5 flex flex-wrap items-center gap-4 border-b border-surface-2 pb-5 last:border-0 last:pb-0"
                  }, [
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": ($event) => selected.value[d.id] = $event,
                      type: "checkbox",
                      class: "h-4 w-4 accent-brand-600"
                    }, null, 8, _hoisted_7), [
                      [vModelCheckbox, selected.value[d.id]]
                    ]),
                    createBaseVNode("img", {
                      src: unref(imgUrl)(d.logo),
                      alt: d.goods_name,
                      class: "h-16 w-16 rounded-xl bg-surface object-cover"
                    }, null, 8, _hoisted_8),
                    createBaseVNode("div", _hoisted_9, [
                      createBaseVNode("p", _hoisted_10, toDisplayString(d.goods_name), 1),
                      createBaseVNode("p", _hoisted_11, " 单价 ¥" + toDisplayString(Number(d.price || 0).toFixed(2)) + " · 可退 " + toDisplayString(d.cart_num) + " 件 ", 1)
                    ]),
                    canSelectNum.value && selected.value[d.id] ? (openBlock(), createElementBlock("div", _hoisted_12, [
                      createBaseVNode("button", {
                        class: "flex h-7 w-7 items-center justify-center rounded-lg ring-1 ring-line text-ink-soft transition-colors hover:text-brand-600 disabled:opacity-40",
                        disabled: Number(numMap.value[d.id]) <= 1,
                        onClick: ($event) => {
                          numMap.value[d.id] = Math.max(1, Number(numMap.value[d.id]) - 1);
                          changeNum(d);
                        }
                      }, " - ", 8, _hoisted_13),
                      createBaseVNode("input", {
                        value: numMap.value[d.id],
                        type: "number",
                        min: "1",
                        max: d.cart_num,
                        class: "h-7 w-14 rounded-lg border border-line bg-surface text-center text-sm text-ink outline-none",
                        onChange: ($event) => changeNum(d)
                      }, null, 40, _hoisted_14),
                      createBaseVNode("button", {
                        class: "flex h-7 w-7 items-center justify-center rounded-lg ring-1 ring-line text-ink-soft transition-colors hover:text-brand-600 disabled:opacity-40",
                        disabled: Number(numMap.value[d.id]) >= d.cart_num,
                        onClick: ($event) => {
                          numMap.value[d.id] = Math.min(d.cart_num, Number(numMap.value[d.id]) + 1);
                          changeNum(d);
                        }
                      }, " + ", 8, _hoisted_15)
                    ])) : (openBlock(), createElementBlock("span", _hoisted_16, "× " + toDisplayString(d.cart_num), 1))
                  ]);
                }), 128))
              ]),
              createBaseVNode("section", _hoisted_17, [
                _cache[6] || (_cache[6] = createBaseVNode("h3", { class: "flex items-center gap-2 border-b border-line pb-5 font-bold text-ink" }, [
                  createBaseVNode("span", { class: "h-4 w-1 rounded-full bg-brand-500" }),
                  createTextVNode(" 售后信息 ")
                ], -1)),
                createBaseVNode("div", _hoisted_18, [
                  createBaseVNode("div", null, [
                    _cache[3] || (_cache[3] = createBaseVNode("span", { class: "mb-2 block text-sm text-ink-soft" }, "服务类型", -1)),
                    createBaseVNode("div", _hoisted_19, [
                      (openBlock(), createElementBlock(Fragment, null, renderList([{ v: 1, l: "仅退款" }, { v: 2, l: "退货退款" }], (t) => {
                        return createBaseVNode("button", {
                          key: t.v,
                          class: normalizeClass(["rounded-xl px-5 py-2.5 text-sm font-medium transition-colors", refundType.value === t.v ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"]),
                          onClick: ($event) => {
                            refundType.value = t.v;
                            reason.value = reasonOptions.value[0] || "";
                          }
                        }, toDisplayString(t.l), 11, _hoisted_20);
                      }), 64))
                    ])
                  ]),
                  createBaseVNode("label", _hoisted_21, [
                    createBaseVNode("span", _hoisted_22, toDisplayString(refundType.value === 2 ? "退货原因" : "退款原因"), 1),
                    withDirectives(createBaseVNode("select", {
                      "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => reason.value = $event),
                      class: "w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none focus:border-brand-400"
                    }, [
                      (openBlock(true), createElementBlock(Fragment, null, renderList(reasonOptions.value, (r) => {
                        return openBlock(), createElementBlock("option", {
                          key: r,
                          value: r
                        }, toDisplayString(r), 9, _hoisted_23);
                      }), 128))
                    ], 512), [
                      [vModelSelect, reason.value]
                    ])
                  ]),
                  createBaseVNode("label", _hoisted_24, [
                    _cache[4] || (_cache[4] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "退款说明（选填，最多 200 字）", -1)),
                    withDirectives(createBaseVNode("textarea", {
                      "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => remark.value = $event),
                      rows: "3",
                      maxlength: "200",
                      placeholder: "补充说明问题情况",
                      class: "w-full resize-none rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none focus:border-brand-400"
                    }, null, 512), [
                      [vModelText, remark.value]
                    ])
                  ]),
                  createBaseVNode("div", null, [
                    _cache[5] || (_cache[5] = createBaseVNode("span", { class: "mb-2 block text-sm text-ink-soft" }, "上传凭证（选填，最多 3 张）", -1)),
                    createBaseVNode("div", _hoisted_25, [
                      (openBlock(true), createElementBlock(Fragment, null, renderList(imgs.value, (im, i) => {
                        return openBlock(), createElementBlock("div", {
                          key: i,
                          class: "relative h-20 w-20 overflow-hidden rounded-xl bg-surface ring-1 ring-line"
                        }, [
                          createBaseVNode("img", {
                            src: unref(imgUrl)(im),
                            class: "h-full w-full object-cover"
                          }, null, 8, _hoisted_26),
                          createBaseVNode("button", {
                            class: "absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink/60 text-white",
                            onClick: ($event) => removeImg(i)
                          }, [
                            createVNode(unref(IconX), { size: 12 })
                          ], 8, _hoisted_27)
                        ]);
                      }), 128)),
                      imgs.value.length < 3 ? (openBlock(), createElementBlock("button", {
                        key: 0,
                        class: "flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line text-xs text-ink-faint transition-colors hover:border-brand-300 hover:text-brand-600",
                        disabled: uploading.value,
                        onClick: pickFile
                      }, [
                        createVNode(unref(IconCamera), { size: 18 }),
                        createTextVNode(" " + toDisplayString(uploading.value ? "上传中" : "上传"), 1)
                      ], 8, _hoisted_28)) : createCommentVNode("", true)
                    ]),
                    createBaseVNode("input", {
                      ref_key: "fileInput",
                      ref: fileInput,
                      type: "file",
                      accept: "image/*",
                      class: "hidden",
                      onChange: onFileChange
                    }, null, 544)
                  ])
                ])
              ])
            ]),
            createBaseVNode("aside", _hoisted_29, [
              createBaseVNode("h3", _hoisted_30, [
                createVNode(unref(IconClipboardList), { size: 18 }),
                _cache[7] || (_cache[7] = createTextVNode(" 申请汇总 ", -1))
              ]),
              createBaseVNode("div", _hoisted_31, [
                createBaseVNode("div", _hoisted_32, [
                  _cache[8] || (_cache[8] = createBaseVNode("span", { class: "text-ink-faint" }, "订单号", -1)),
                  createBaseVNode("span", _hoisted_33, toDisplayString(orderInfo.value.order_no), 1)
                ]),
                createBaseVNode("div", _hoisted_34, [
                  _cache[9] || (_cache[9] = createBaseVNode("span", { class: "text-ink-faint" }, "订单实付", -1)),
                  createBaseVNode("span", _hoisted_35, "¥" + toDisplayString(Number(orderInfo.value.pay_price || 0).toFixed(2)), 1)
                ]),
                createBaseVNode("div", _hoisted_36, [
                  _cache[10] || (_cache[10] = createBaseVNode("span", { class: "text-ink-faint" }, "申请件数", -1)),
                  createBaseVNode("span", _hoisted_37, toDisplayString(pickedNum.value) + " 件", 1)
                ]),
                createBaseVNode("div", _hoisted_38, [
                  _cache[11] || (_cache[11] = createBaseVNode("span", { class: "text-ink-soft" }, "预估退款", -1)),
                  createBaseVNode("b", _hoisted_39, "¥" + toDisplayString(estimate.value.toFixed(2)), 1)
                ]),
                _cache[12] || (_cache[12] = createBaseVNode("p", { class: "text-xs text-ink-faint" }, "最终退款金额以商家审批结果为准", -1))
              ]),
              createBaseVNode("button", {
                class: "mt-6 w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50",
                disabled: submitting.value,
                onClick: submit
              }, toDisplayString(submitting.value ? "提交中…" : "提交申请"), 9, _hoisted_40),
              createVNode(_component_RouterLink, {
                to: "/user/refund",
                class: "mt-3 block text-center text-sm text-ink-faint transition-colors hover:text-ink"
              }, {
                default: withCtx(() => [..._cache[13] || (_cache[13] = [
                  createTextVNode(" 取消 ", -1)
                ])]),
                _: 1
              })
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
//# sourceMappingURL=RefundApplyPage-j62HlEv8.js.map
