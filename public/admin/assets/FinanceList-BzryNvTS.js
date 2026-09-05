import { c as createElementBlock, a as createBaseVNode, F as Fragment, l as renderList, b as createVNode, u as unref, d as withDirectives, v as vModelText, z as withKeys, B as vModelSelect, E as createStaticVNode, e as createCommentVNode, t as toDisplayString, g as ref, m as computed, i as openBlock, y as normalizeClass, C as vModelCheckbox } from "./admin-DFq5Fams.js";
import { a as adminPost } from "./api-CDqXkMXI.js";
import { I as IconSearch } from "./IconSearch-BfFHyCxQ.js";
import "./createVueComponent-S6BqwvDO.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex flex-wrap items-center gap-2" };
const _hoisted_3 = ["onClick"];
const _hoisted_4 = { class: "flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_5 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white" };
const _hoisted_6 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_7 = { class: "w-full text-sm" };
const _hoisted_8 = { class: "px-4 py-3 font-mono text-xs text-ink" };
const _hoisted_9 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_10 = { class: "px-4 py-3 font-semibold text-brand-600" };
const _hoisted_11 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_12 = { class: "px-4 py-3" };
const _hoisted_13 = { class: "inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft" };
const _hoisted_14 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_15 = { key: 0 };
const _hoisted_16 = { class: "flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_17 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white" };
const _hoisted_18 = ["disabled"];
const _hoisted_19 = ["disabled"];
const _hoisted_20 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_21 = { class: "w-full text-sm" };
const _hoisted_22 = { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" };
const _hoisted_23 = { class: "px-4 py-3.5 font-medium" };
const _hoisted_24 = ["checked"];
const _hoisted_25 = { class: "px-4 py-3" };
const _hoisted_26 = ["value", "disabled"];
const _hoisted_27 = { class: "px-4 py-3 font-mono text-xs text-ink" };
const _hoisted_28 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_29 = { class: "px-4 py-3 font-semibold text-brand-600" };
const _hoisted_30 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_31 = { class: "px-4 py-3" };
const _hoisted_32 = { class: "inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft" };
const _hoisted_33 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_34 = { class: "px-4 py-3" };
const _hoisted_35 = {
  key: 0,
  class: "flex gap-2"
};
const _hoisted_36 = ["onClick"];
const _hoisted_37 = ["onClick"];
const _hoisted_38 = {
  key: 1,
  class: "text-xs text-ink-faint"
};
const _hoisted_39 = { key: 0 };
const _hoisted_40 = {
  key: 2,
  class: "flex items-center justify-center gap-4"
};
const _hoisted_41 = ["disabled"];
const _hoisted_42 = { class: "text-sm text-ink-soft" };
const _hoisted_43 = ["disabled"];
const _sfc_main = {
  __name: "FinanceList",
  setup(__props) {
    const tabs = [
      { value: "recharge", label: "余额充值" },
      { value: "withdraw", label: "商家提现" }
    ];
    const tab = ref("recharge");
    const rows = ref([]);
    const total = ref(0);
    const lastPage = ref(1);
    const page = ref(1);
    const kw = ref("");
    const status = ref("");
    const picked = ref([]);
    async function load(p = 1) {
      page.value = p;
      picked.value = [];
      try {
        const param = { limit: 10, page: p };
        if (kw.value) param.keywords = kw.value;
        if (status.value) param.status = status.value;
        const url = tab.value === "recharge" ? "/financelog/index" : "/financelog/withdraw";
        const d = await adminPost(url, param);
        rows.value = d.data || [];
        total.value = d.total || 0;
        lastPage.value = d.last_page || 1;
      } catch (e) {
        alert(e.message);
      }
    }
    function rechargeStatus(s) {
      return { 1: "待支付", 2: "支付成功", 3: "支付失败", 4: "超时关闭" }[s] || "未知";
    }
    function withdrawStatus(s) {
      return { 1: "待审核", 2: "打款中", 3: "打款完成", 4: "审核失败" }[s] || "未知";
    }
    const allPicked = computed(() => rows.value.length > 0 && rows.value.every((r) => picked.value.includes(r.id)));
    function toggleAll(e) {
      picked.value = e.target.checked ? rows.value.filter((r) => r.status == 1).map((r) => r.id) : [];
    }
    async function single(id, s) {
      await doCheck([id], s);
    }
    async function batch(s) {
      if (!picked.value.length) return;
      await doCheck([...picked.value], s);
    }
    async function doCheck(ids, s) {
      const remark = s == 4 ? prompt("拒绝原因") : "";
      if (s == 4 && remark === null) return;
      try {
        await adminPost("/financelog/check", { ids, status: s, remark: remark || "" });
        alert("审核成功");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    load();
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          (openBlock(), createElementBlock(Fragment, null, renderList(tabs, (t) => {
            return createBaseVNode("button", {
              key: t.value,
              onClick: ($event) => {
                tab.value = t.value;
                load(1);
              },
              class: normalizeClass([
                "rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all",
                tab.value === t.value ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"
              ])
            }, toDisplayString(t.label), 11, _hoisted_3);
          }), 64))
        ]),
        tab.value === "recharge" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
          createBaseVNode("div", _hoisted_4, [
            createBaseVNode("div", _hoisted_5, [
              createVNode(unref(IconSearch), {
                size: 15,
                class: "text-ink-faint"
              }),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => kw.value = $event),
                onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
                type: "text",
                placeholder: "用户名 / 充值单号",
                class: "h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint"
              }, null, 544), [
                [vModelText, kw.value]
              ])
            ]),
            withDirectives(createBaseVNode("select", {
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => status.value = $event),
              onChange: _cache[3] || (_cache[3] = ($event) => load(1)),
              class: "h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none"
            }, [..._cache[15] || (_cache[15] = [
              createStaticVNode('<option value="">全部状态</option><option value="1">待支付</option><option value="2">支付成功</option><option value="3">支付失败</option><option value="4">超时关闭</option>', 5)
            ])], 544), [
              [vModelSelect, status.value]
            ]),
            createBaseVNode("button", {
              onClick: _cache[4] || (_cache[4] = ($event) => load(1)),
              class: "rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95"
            }, "查询")
          ]),
          createBaseVNode("div", _hoisted_6, [
            createBaseVNode("table", _hoisted_7, [
              _cache[17] || (_cache[17] = createBaseVNode("thead", null, [
                createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" }, [
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "充值单号"),
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "用户"),
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "金额"),
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "支付方式"),
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "状态"),
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "创建时间")
                ])
              ], -1)),
              createBaseVNode("tbody", null, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (r) => {
                  return openBlock(), createElementBlock("tr", {
                    key: r.id,
                    class: "border-t border-line transition-colors hover:bg-surface-2/40"
                  }, [
                    createBaseVNode("td", _hoisted_8, toDisplayString(r.recharge_no), 1),
                    createBaseVNode("td", _hoisted_9, toDisplayString(r.username), 1),
                    createBaseVNode("td", _hoisted_10, "¥" + toDisplayString(Number(r.amount || 0).toFixed(2)), 1),
                    createBaseVNode("td", _hoisted_11, toDisplayString(r.pay_way == 2 ? "支付宝" : "微信"), 1),
                    createBaseVNode("td", _hoisted_12, [
                      createBaseVNode("span", _hoisted_13, toDisplayString(rechargeStatus(r.status)), 1)
                    ]),
                    createBaseVNode("td", _hoisted_14, toDisplayString(r.create_time), 1)
                  ]);
                }), 128)),
                !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_15, [..._cache[16] || (_cache[16] = [
                  createBaseVNode("td", {
                    colspan: "6",
                    class: "px-4 py-16 text-center text-sm text-ink-faint"
                  }, "暂无充值记录", -1)
                ])])) : createCommentVNode("", true)
              ])
            ])
          ])
        ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
          createBaseVNode("div", _hoisted_16, [
            createBaseVNode("div", _hoisted_17, [
              createVNode(unref(IconSearch), {
                size: 15,
                class: "text-ink-faint"
              }),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => kw.value = $event),
                onKeyup: _cache[6] || (_cache[6] = withKeys(($event) => load(1), ["enter"])),
                type: "text",
                placeholder: "商家名 / 提现单号",
                class: "h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint"
              }, null, 544), [
                [vModelText, kw.value]
              ])
            ]),
            withDirectives(createBaseVNode("select", {
              "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => status.value = $event),
              onChange: _cache[8] || (_cache[8] = ($event) => load(1)),
              class: "h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none"
            }, [..._cache[18] || (_cache[18] = [
              createStaticVNode('<option value="">全部状态</option><option value="1">待审核</option><option value="2">打款中</option><option value="3">打款完成</option><option value="4">审核失败</option>', 5)
            ])], 544), [
              [vModelSelect, status.value]
            ]),
            createBaseVNode("button", {
              onClick: _cache[9] || (_cache[9] = ($event) => load(1)),
              class: "rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95"
            }, "查询"),
            createBaseVNode("button", {
              onClick: _cache[10] || (_cache[10] = ($event) => batch(2)),
              disabled: !picked.value.length,
              class: "rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20 disabled:opacity-40"
            }, "批量打款", 8, _hoisted_18),
            createBaseVNode("button", {
              onClick: _cache[11] || (_cache[11] = ($event) => batch(4)),
              disabled: !picked.value.length,
              class: "rounded-xl bg-danger/10 px-4 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/20 disabled:opacity-40"
            }, "批量拒绝", 8, _hoisted_19)
          ]),
          createBaseVNode("div", _hoisted_20, [
            createBaseVNode("table", _hoisted_21, [
              createBaseVNode("thead", null, [
                createBaseVNode("tr", _hoisted_22, [
                  createBaseVNode("th", _hoisted_23, [
                    createBaseVNode("input", {
                      type: "checkbox",
                      checked: allPicked.value,
                      onChange: toggleAll
                    }, null, 40, _hoisted_24)
                  ]),
                  _cache[19] || (_cache[19] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "提现单号", -1)),
                  _cache[20] || (_cache[20] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "商家", -1)),
                  _cache[21] || (_cache[21] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "金额", -1)),
                  _cache[22] || (_cache[22] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "收款账户", -1)),
                  _cache[23] || (_cache[23] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "状态", -1)),
                  _cache[24] || (_cache[24] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "申请时间", -1)),
                  _cache[25] || (_cache[25] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作", -1))
                ])
              ]),
              createBaseVNode("tbody", null, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (w) => {
                  return openBlock(), createElementBlock("tr", {
                    key: w.id,
                    class: "border-t border-line transition-colors hover:bg-surface-2/40"
                  }, [
                    createBaseVNode("td", _hoisted_25, [
                      withDirectives(createBaseVNode("input", {
                        type: "checkbox",
                        value: w.id,
                        "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => picked.value = $event),
                        disabled: w.status != 1
                      }, null, 8, _hoisted_26), [
                        [vModelCheckbox, picked.value]
                      ])
                    ]),
                    createBaseVNode("td", _hoisted_27, toDisplayString(w.order_no), 1),
                    createBaseVNode("td", _hoisted_28, toDisplayString(w.sellerInfo && w.sellerInfo.name), 1),
                    createBaseVNode("td", _hoisted_29, "¥" + toDisplayString(Number(w.amount || 0).toFixed(2)), 1),
                    createBaseVNode("td", _hoisted_30, toDisplayString(w.bank_name) + " " + toDisplayString(w.bank_no), 1),
                    createBaseVNode("td", _hoisted_31, [
                      createBaseVNode("span", _hoisted_32, toDisplayString(withdrawStatus(w.status)), 1)
                    ]),
                    createBaseVNode("td", _hoisted_33, toDisplayString(w.create_time), 1),
                    createBaseVNode("td", _hoisted_34, [
                      w.status == 1 ? (openBlock(), createElementBlock("div", _hoisted_35, [
                        createBaseVNode("button", {
                          onClick: ($event) => single(w.id, 2),
                          class: "rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20"
                        }, "打款", 8, _hoisted_36),
                        createBaseVNode("button", {
                          onClick: ($event) => single(w.id, 4),
                          class: "rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"
                        }, "拒绝", 8, _hoisted_37)
                      ])) : (openBlock(), createElementBlock("span", _hoisted_38, toDisplayString(w.remark || "—"), 1))
                    ])
                  ]);
                }), 128)),
                !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_39, [..._cache[26] || (_cache[26] = [
                  createBaseVNode("td", {
                    colspan: "8",
                    class: "px-4 py-16 text-center text-sm text-ink-faint"
                  }, "暂无提现申请", -1)
                ])])) : createCommentVNode("", true)
              ])
            ])
          ])
        ], 64)),
        lastPage.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_40, [
          createBaseVNode("button", {
            disabled: page.value <= 1,
            onClick: _cache[13] || (_cache[13] = ($event) => load(page.value - 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "上一页", 8, _hoisted_41),
          createBaseVNode("span", _hoisted_42, toDisplayString(page.value) + " / " + toDisplayString(lastPage.value), 1),
          createBaseVNode("button", {
            disabled: page.value >= lastPage.value,
            onClick: _cache[14] || (_cache[14] = ($event) => load(page.value + 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "下一页", 8, _hoisted_43)
        ])) : createCommentVNode("", true)
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=FinanceList-BzryNvTS.js.map
