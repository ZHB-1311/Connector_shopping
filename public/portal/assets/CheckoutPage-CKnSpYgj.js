import { c as createVueComponent, s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, k as withCtx, u as unref, l as createTextVNode, F as Fragment, d as renderList, p as createCommentVNode, B as withModifiers, w as withDirectives, v as vModelText, G as vModelCheckbox, m as ref, r as resolveComponent, z as computed, x as useRoute, A as useRouter, o as openBlock, n as normalizeClass, e as createBlock, f as resolveDynamicComponent } from "./index-E7JgOb0l.js";
import { a as cartApi, d as addressApi, o as orderApi } from "./shop-Cq_HOzPE.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { I as IconMapPin } from "./IconMapPin-B9iKiUeY.js";
import { I as IconPlus } from "./IconPlus-B9nmGQLG.js";
import { I as IconShieldCheck } from "./IconShieldCheck-B6vNaeKg.js";
import { I as IconWallet } from "./IconWallet-qdugw6Y8.js";
import "./index-DkY0vqUR.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconBrandAlipay = createVueComponent("outline", "brand-alipay", "BrandAlipay", [["path", { "d": "M19 3h-14a2 2 0 0 0 -2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2 -2v-14a2 2 0 0 0 -2 -2", "key": "svg-0" }], ["path", { "d": "M7 7h10", "key": "svg-1" }], ["path", { "d": "M12 3v7", "key": "svg-2" }], ["path", { "d": "M21 17.314c-2.971 -1.923 -15 -8.779 -15 -1.864c0 1.716 1.52 2.55 2.985 2.55c3.512 0 6.814 -5.425 6.814 -8h-6.604", "key": "svg-3" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconBrandWechat = createVueComponent("outline", "brand-wechat", "BrandWechat", [["path", { "d": "M16.5 10c3.038 0 5.5 2.015 5.5 4.5c0 1.397 -.778 2.645 -2 3.47l0 2.03l-1.964 -1.178a6.649 6.649 0 0 1 -1.536 .178c-3.038 0 -5.5 -2.015 -5.5 -4.5s2.462 -4.5 5.5 -4.5", "key": "svg-0" }], ["path", { "d": "M11.197 15.698c-.69 .196 -1.43 .302 -2.197 .302a8.008 8.008 0 0 1 -2.612 -.432l-2.388 1.432v-2.801c-1.237 -1.082 -2 -2.564 -2 -4.199c0 -3.314 3.134 -6 7 -6c3.782 0 6.863 2.57 7 5.785l0 .233", "key": "svg-1" }], ["path", { "d": "M10 8h.01", "key": "svg-2" }], ["path", { "d": "M7 8h.01", "key": "svg-3" }], ["path", { "d": "M15 14h.01", "key": "svg-4" }], ["path", { "d": "M18 14h.01", "key": "svg-5" }]]);
const _hoisted_1 = { class: "container-px py-10" };
const _hoisted_2 = {
  key: 0,
  class: "flex justify-center py-24"
};
const _hoisted_3 = {
  key: 1,
  class: "mx-auto max-w-md rounded-3xl bg-white py-16 text-center shadow-card ring-1 ring-line"
};
const _hoisted_4 = { class: "text-ink-soft" };
const _hoisted_5 = {
  key: 2,
  class: "grid gap-6 lg:grid-cols-[1fr_380px]"
};
const _hoisted_6 = { class: "space-y-6" };
const _hoisted_7 = { class: "rounded-2xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_8 = { class: "mb-4 flex items-center justify-between" };
const _hoisted_9 = { class: "flex items-center gap-2 font-display text-base font-bold text-ink" };
const _hoisted_10 = {
  key: 0,
  class: "rounded-xl bg-surface-2 px-4 py-8 text-center text-sm text-ink-faint"
};
const _hoisted_11 = {
  key: 1,
  class: "grid gap-3 sm:grid-cols-2"
};
const _hoisted_12 = ["onClick"];
const _hoisted_13 = { class: "flex items-center gap-2" };
const _hoisted_14 = { class: "text-sm font-semibold text-ink" };
const _hoisted_15 = { class: "font-mono text-xs text-ink-soft" };
const _hoisted_16 = {
  key: 0,
  class: "rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700"
};
const _hoisted_17 = { class: "mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft" };
const _hoisted_18 = { class: "rounded-2xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_19 = {
  key: 0,
  class: "py-6 text-center text-sm text-ink-faint"
};
const _hoisted_20 = {
  key: 1,
  class: "divide-y divide-line"
};
const _hoisted_21 = ["src", "alt"];
const _hoisted_22 = {
  key: 1,
  class: "flex h-full items-center justify-center text-lg font-bold text-brand-200"
};
const _hoisted_23 = { class: "min-w-0 flex-1" };
const _hoisted_24 = { class: "truncate text-sm font-semibold text-ink" };
const _hoisted_25 = {
  key: 0,
  class: "mt-0.5 text-xs text-ink-faint"
};
const _hoisted_26 = { class: "mt-0.5 text-xs text-ink-faint" };
const _hoisted_27 = { class: "text-sm font-bold text-ink" };
const _hoisted_28 = { class: "h-fit space-y-4 lg:sticky lg:top-24" };
const _hoisted_29 = { class: "rounded-2xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_30 = { class: "space-y-2.5" };
const _hoisted_31 = ["onClick"];
const _hoisted_32 = { class: "flex-1 text-sm font-semibold text-ink" };
const _hoisted_33 = {
  key: 0,
  class: "text-xs text-ink-faint"
};
const _hoisted_34 = { class: "rounded-2xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_35 = { class: "space-y-2.5 text-sm" };
const _hoisted_36 = { class: "flex justify-between text-ink-soft" };
const _hoisted_37 = { class: "text-ink" };
const _hoisted_38 = { class: "flex justify-between text-ink-soft" };
const _hoisted_39 = { class: "text-ink" };
const _hoisted_40 = {
  key: 0,
  class: "flex justify-between text-ink-soft"
};
const _hoisted_41 = { class: "text-danger" };
const _hoisted_42 = { class: "flex items-end justify-between" };
const _hoisted_43 = { class: "font-display text-2xl font-bold text-brand-600" };
const _hoisted_44 = ["disabled"];
const _hoisted_45 = {
  key: 0,
  class: "mt-3 text-center text-xs text-danger"
};
const _hoisted_46 = { class: "flex items-center justify-center gap-1.5 text-xs text-ink-faint" };
const _hoisted_47 = { class: "w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_48 = { class: "grid grid-cols-2 gap-4" };
const _hoisted_49 = { class: "col-span-1 flex items-center gap-2" };
const _hoisted_50 = { class: "mt-5 flex justify-end gap-3" };
const _hoisted_51 = ["disabled"];
const _sfc_main = {
  __name: "CheckoutPage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const loading = ref(true);
    const submitting = ref(false);
    const goods = ref([]);
    const cartId = ref("");
    const title = ref("确认订单");
    const addresses = ref([]);
    const selectedAddrId = ref(null);
    const showAddrForm = ref(false);
    const addrForm = ref({ name: "", tel: "", province: "", city: "", district: "", address: "", is_default: true });
    const addrSaving = ref(false);
    const payConf = ref({ config: {}, balance: 0 });
    const payWay = ref("balance");
    const payMethods = computed(() => {
      const c = payConf.value.config || {};
      const list = [];
      if (String(c.wechat_pay) === "1") list.push({ key: "wechat_pay", label: "微信支付", icon: IconBrandWechat });
      if (String(c.alipay) === "1") list.push({ key: "alipay", label: "支付宝", icon: IconBrandAlipay });
      if (String(c.balance_pay) === "1") list.push({ key: "balance", label: "余额支付", icon: IconWallet });
      if (!list.find((m) => m.key === payWay.value) && list.length) payWay.value = list[0].key;
      return list;
    });
    const trial = ref(null);
    const trialError = ref("");
    const totalAmount = computed(() => {
      var _a;
      return Number(((_a = trial.value) == null ? void 0 : _a.total_amount) || 0);
    });
    const totalPostage = computed(() => {
      var _a;
      return Number(((_a = trial.value) == null ? void 0 : _a.total_postage) || 0);
    });
    const couponDiscount = computed(() => {
      var _a;
      return Number(((_a = trial.value) == null ? void 0 : _a.coupon_discount) || 0);
    });
    const totalRealPay = computed(() => {
      var _a;
      return Number(((_a = trial.value) == null ? void 0 : _a.total_real_pay) || 0);
    });
    const payLabel = computed(() => {
      const m = payMethods.value.find((x) => x.key === payWay.value);
      return m ? m.label : "余额支付";
    });
    function buildGoodsFromCart(items) {
      return items.map((i) => ({
        goods_id: i.goods_id,
        rule_id: Number(i.rule_id || 0),
        num: Number(i.goods_num),
        pinname: "",
        wprice: 0
      }));
    }
    const trialGoods = computed(() => {
      var _a;
      const list = [];
      const orders = ((_a = trial.value) == null ? void 0 : _a.order_list) || [];
      orders.forEach((o) => {
        (o.goodsList || []).forEach((g) => list.push(g));
      });
      return list;
    });
    function buildTrailParam() {
      return {
        goods: goods.value,
        cart_id: cartId.value,
        address_id: selectedAddrId.value,
        orderType: 1,
        pay_way: payWay.value,
        platform_coupon: "",
        remark: [],
        seller_coupon: [{ seller_id: 0, coupon: "" }],
        useIntegral: false
      };
    }
    async function load() {
      loading.value = true;
      try {
        const cartIds = String(route.query.cart_ids || "");
        if (cartIds) {
          const ids = cartIds.split(",").map(Number);
          const d = await cartApi.list(100);
          const items = (d.data || []).filter((i) => ids.includes(Number(i.id)));
          if (!items.length) throw new Error("购物车商品不存在，请重新选择");
          goods.value = buildGoodsFromCart(items);
          cartId.value = ids.join(",");
          title.value = `确认订单（${items.length} 件商品）`;
        } else if (route.query.goods_id) {
          goods.value = [
            {
              goods_id: Number(route.query.goods_id),
              rule_id: Number(route.query.rule_id || 0),
              num: Math.max(1, Number(route.query.num || 1)),
              pinname: "",
              wprice: 0
            }
          ];
          cartId.value = "";
          title.value = "确认订单（立即购买）";
        } else {
          throw new Error("缺少结算参数");
        }
        const addrData = await addressApi.list();
        addresses.value = addrData || [];
        const def = addresses.value.find((a) => String(a.is_default) === "1") || addresses.value[0];
        selectedAddrId.value = def ? Number(def.id) : null;
        const pc = await orderApi.payConf();
        payConf.value = { config: pc.config || {}, balance: Number(pc.balance || 0) };
        await doTrail();
      } catch (e) {
        trialError.value = e.message || "加载失败";
      }
      loading.value = false;
    }
    async function doTrail() {
      trialError.value = "";
      if (!selectedAddrId.value) {
        trial.value = null;
        return;
      }
      try {
        const d = await orderApi.trail(buildTrailParam());
        trial.value = d;
      } catch (e) {
        trialError.value = e.message || "试算失败";
        trial.value = null;
      }
    }
    function pickAddr(id) {
      selectedAddrId.value = Number(id);
      doTrail();
    }
    async function saveAddr() {
      const f = addrForm.value;
      if (!f.name || !f.tel) {
        alert("请填写收货人和手机号");
        return;
      }
      if (!/^1\d{10}$/.test(f.tel)) {
        alert("手机号格式不正确");
        return;
      }
      if (!f.province || !f.city || !f.district || !f.address) {
        alert("请填写完整的中文省市区和详细地址");
        return;
      }
      addrSaving.value = true;
      try {
        const addr = await addressApi.add({ ...f });
        addresses.value = addresses.value.concat([addr]);
        selectedAddrId.value = Number(addr.id);
        showAddrForm.value = false;
        doTrail();
      } catch (e) {
        alert(e.message || "保存地址失败");
      }
      addrSaving.value = false;
    }
    async function submit() {
      if (!selectedAddrId.value) {
        alert("请先选择收货地址");
        return;
      }
      if (!trial.value) {
        alert("请先完成金额试算");
        return;
      }
      if (payWay.value === "balance" && totalRealPay.value > Number(payConf.value.balance || 0)) {
        alert(`余额不足：需支付 ¥${totalRealPay.value.toFixed(2)}，当前余额 ¥${Number(payConf.value.balance || 0).toFixed(2)}`);
        return;
      }
      submitting.value = true;
      try {
        const res = await orderApi.create(buildTrailParam());
        const orderNo = res.msg || "";
        router.push({
          path: "/order-result",
          query: { no: orderNo, amount: totalRealPay.value.toFixed(2), pay_way: payLabel.value }
        });
      } catch (e) {
        alert(e.message || "下单失败");
      }
      submitting.value = false;
    }
    onMounted(load);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: title.value,
          desc: "核对商品与收货信息后提交订单",
          crumbs: [{ label: "首页", to: "/" }, { label: "确认订单" }]
        }, null, 8, ["title"]),
        createBaseVNode("div", _hoisted_1, [
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_2, [..._cache[10] || (_cache[10] = [
            createBaseVNode("div", { class: "h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" }, null, -1)
          ])])) : trialError.value && !goods.value.length ? (openBlock(), createElementBlock("div", _hoisted_3, [
            createBaseVNode("p", _hoisted_4, toDisplayString(trialError.value), 1),
            createVNode(_component_RouterLink, {
              to: "/goods",
              class: "mt-6 inline-block rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white hover:bg-brand-500"
            }, {
              default: withCtx(() => [..._cache[11] || (_cache[11] = [
                createTextVNode("去逛逛", -1)
              ])]),
              _: 1
            })
          ])) : (openBlock(), createElementBlock("div", _hoisted_5, [
            createBaseVNode("div", _hoisted_6, [
              createBaseVNode("section", _hoisted_7, [
                createBaseVNode("div", _hoisted_8, [
                  createBaseVNode("h2", _hoisted_9, [
                    createVNode(unref(IconMapPin), {
                      size: 18,
                      class: "text-brand-600"
                    }),
                    _cache[12] || (_cache[12] = createTextVNode(" 收货地址 ", -1))
                  ]),
                  createBaseVNode("button", {
                    class: "flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-500",
                    onClick: _cache[0] || (_cache[0] = ($event) => showAddrForm.value = true)
                  }, [
                    createVNode(unref(IconPlus), { size: 15 }),
                    _cache[13] || (_cache[13] = createTextVNode(" 新增地址 ", -1))
                  ])
                ]),
                !addresses.value.length ? (openBlock(), createElementBlock("div", _hoisted_10, " 还没有收货地址，请点击右上角新增 ")) : (openBlock(), createElementBlock("div", _hoisted_11, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(addresses.value, (a) => {
                    return openBlock(), createElementBlock("button", {
                      key: a.id,
                      class: normalizeClass(["relative rounded-xl border p-4 text-left transition-all", Number(a.id) === Number(selectedAddrId.value) ? "border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20" : "border-line hover:border-brand-300"]),
                      onClick: ($event) => pickAddr(a.id)
                    }, [
                      createBaseVNode("div", _hoisted_13, [
                        createBaseVNode("span", _hoisted_14, toDisplayString(a.name), 1),
                        createBaseVNode("span", _hoisted_15, toDisplayString(a.tel), 1),
                        String(a.is_default) === "1" ? (openBlock(), createElementBlock("span", _hoisted_16, "默认")) : createCommentVNode("", true)
                      ]),
                      createBaseVNode("p", _hoisted_17, toDisplayString(a.province) + toDisplayString(a.city) + toDisplayString(a.district) + " " + toDisplayString(a.address), 1)
                    ], 10, _hoisted_12);
                  }), 128))
                ]))
              ]),
              createBaseVNode("section", _hoisted_18, [
                _cache[14] || (_cache[14] = createBaseVNode("h2", { class: "mb-4 font-display text-base font-bold text-ink" }, "商品清单", -1)),
                !trialGoods.value.length ? (openBlock(), createElementBlock("div", _hoisted_19, "正在加载商品信息…")) : (openBlock(), createElementBlock("div", _hoisted_20, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(trialGoods.value, (g, gi) => {
                    return openBlock(), createElementBlock("div", {
                      key: gi,
                      class: "flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                    }, [
                      createVNode(_component_RouterLink, {
                        to: `/goods/${g.goods_id}`,
                        class: "block h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-2 ring-1 ring-line"
                      }, {
                        default: withCtx(() => [
                          g.pic ? (openBlock(), createElementBlock("img", {
                            key: 0,
                            src: unref(imgUrl)(g.pic),
                            alt: g.name,
                            class: "h-full w-full object-cover"
                          }, null, 8, _hoisted_21)) : (openBlock(), createElementBlock("span", _hoisted_22, toDisplayString(String(g.name || "?").charAt(0)), 1))
                        ]),
                        _: 2
                      }, 1032, ["to"]),
                      createBaseVNode("div", _hoisted_23, [
                        createBaseVNode("p", _hoisted_24, toDisplayString(g.name || `商品 #${g.goods_id}`), 1),
                        g.rule ? (openBlock(), createElementBlock("p", _hoisted_25, toDisplayString(g.rule), 1)) : createCommentVNode("", true),
                        createBaseVNode("p", _hoisted_26, "数量 × " + toDisplayString(g.num), 1)
                      ]),
                      createBaseVNode("div", _hoisted_27, "¥" + toDisplayString((Number(g.price || 0) * Number(g.num)).toFixed(2)), 1)
                    ]);
                  }), 128))
                ]))
              ]),
              _cache[15] || (_cache[15] = createBaseVNode("section", { class: "rounded-2xl bg-white p-6 shadow-card ring-1 ring-line" }, [
                createBaseVNode("h2", { class: "mb-3 font-display text-base font-bold text-ink" }, "订单备注"),
                createBaseVNode("textarea", {
                  class: "w-full resize-none rounded-xl border border-line bg-surface-1 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-brand-400",
                  rows: "2",
                  placeholder: "选填，可备注对商品的特殊要求"
                })
              ], -1))
            ]),
            createBaseVNode("aside", _hoisted_28, [
              createBaseVNode("div", _hoisted_29, [
                _cache[16] || (_cache[16] = createBaseVNode("h2", { class: "mb-4 font-display text-base font-bold text-ink" }, "支付方式", -1)),
                createBaseVNode("div", _hoisted_30, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(payMethods.value, (m) => {
                    return openBlock(), createElementBlock("button", {
                      key: m.key,
                      class: normalizeClass(["flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all", payWay.value === m.key ? "border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20" : "border-line hover:border-brand-300"]),
                      onClick: ($event) => {
                        payWay.value = m.key;
                        doTrail();
                      }
                    }, [
                      (openBlock(), createBlock(resolveDynamicComponent(m.icon), {
                        size: 20,
                        class: "text-brand-600"
                      })),
                      createBaseVNode("span", _hoisted_32, toDisplayString(m.label), 1),
                      m.key === "balance" ? (openBlock(), createElementBlock("span", _hoisted_33, "余额 ¥" + toDisplayString(Number(payConf.value.balance || 0).toFixed(2)), 1)) : createCommentVNode("", true),
                      createBaseVNode("span", {
                        class: normalizeClass(["h-4 w-4 rounded-full border-2 transition-colors", payWay.value === m.key ? "border-brand-600 bg-brand-600" : "border-line"])
                      }, null, 2)
                    ], 10, _hoisted_31);
                  }), 128))
                ])
              ]),
              createBaseVNode("div", _hoisted_34, [
                _cache[22] || (_cache[22] = createBaseVNode("h2", { class: "mb-4 font-display text-base font-bold text-ink" }, "金额明细", -1)),
                createBaseVNode("div", _hoisted_35, [
                  createBaseVNode("div", _hoisted_36, [
                    _cache[17] || (_cache[17] = createBaseVNode("span", null, "商品总额", -1)),
                    createBaseVNode("span", _hoisted_37, "¥" + toDisplayString(totalAmount.value.toFixed(2)), 1)
                  ]),
                  createBaseVNode("div", _hoisted_38, [
                    _cache[18] || (_cache[18] = createBaseVNode("span", null, "运费", -1)),
                    createBaseVNode("span", _hoisted_39, toDisplayString(totalPostage.value ? "¥" + totalPostage.value.toFixed(2) : "免运费"), 1)
                  ]),
                  couponDiscount.value > 0 ? (openBlock(), createElementBlock("div", _hoisted_40, [
                    _cache[19] || (_cache[19] = createBaseVNode("span", null, "优惠", -1)),
                    createBaseVNode("span", _hoisted_41, "-¥" + toDisplayString(couponDiscount.value.toFixed(2)), 1)
                  ])) : createCommentVNode("", true),
                  _cache[21] || (_cache[21] = createBaseVNode("div", { class: "my-2 border-t border-dashed border-line" }, null, -1)),
                  createBaseVNode("div", _hoisted_42, [
                    _cache[20] || (_cache[20] = createBaseVNode("span", { class: "text-sm text-ink-soft" }, "应付金额", -1)),
                    createBaseVNode("span", _hoisted_43, "¥" + toDisplayString(totalRealPay.value.toFixed(2)), 1)
                  ])
                ]),
                createBaseVNode("button", {
                  class: "mt-5 w-full rounded-xl bg-brand-600 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
                  disabled: submitting.value || !trial.value,
                  onClick: submit
                }, toDisplayString(submitting.value ? "提交中…" : `提交订单 · ¥${totalRealPay.value.toFixed(2)}`), 9, _hoisted_44),
                trialError.value ? (openBlock(), createElementBlock("p", _hoisted_45, toDisplayString(trialError.value), 1)) : createCommentVNode("", true)
              ]),
              createBaseVNode("p", _hoisted_46, [
                createVNode(unref(IconShieldCheck), { size: 14 }),
                _cache[23] || (_cache[23] = createTextVNode(" 提交即表示同意平台交易规则 ", -1))
              ])
            ])
          ]))
        ]),
        showAddrForm.value ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm",
          onClick: _cache[9] || (_cache[9] = withModifiers(($event) => showAddrForm.value = false, ["self"]))
        }, [
          createBaseVNode("div", _hoisted_47, [
            _cache[25] || (_cache[25] = createBaseVNode("h3", { class: "mb-5 font-display text-lg font-bold text-ink" }, "新增收货地址", -1)),
            createBaseVNode("div", _hoisted_48, [
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => addrForm.value.name = $event),
                placeholder: "收货人姓名 *",
                class: "col-span-1 rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, addrForm.value.name]
              ]),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => addrForm.value.tel = $event),
                placeholder: "手机号 *",
                class: "col-span-1 rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, addrForm.value.tel]
              ]),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => addrForm.value.province = $event),
                placeholder: "省份（中文，如 广东省）*",
                class: "rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, addrForm.value.province]
              ]),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => addrForm.value.city = $event),
                placeholder: "城市（中文，如 深圳市）*",
                class: "rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, addrForm.value.city]
              ]),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => addrForm.value.district = $event),
                placeholder: "区县（中文，如 南山区）*",
                class: "rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, addrForm.value.district]
              ]),
              createBaseVNode("div", _hoisted_49, [
                withDirectives(createBaseVNode("input", {
                  id: "addr-default",
                  "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => addrForm.value.is_default = $event),
                  type: "checkbox",
                  class: "h-4 w-4 accent-brand-600"
                }, null, 512), [
                  [vModelCheckbox, addrForm.value.is_default]
                ]),
                _cache[24] || (_cache[24] = createBaseVNode("label", {
                  for: "addr-default",
                  class: "text-sm text-ink-soft"
                }, "设为默认地址", -1))
              ]),
              withDirectives(createBaseVNode("textarea", {
                "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => addrForm.value.address = $event),
                placeholder: "详细地址（街道、门牌号）*",
                rows: "2",
                class: "col-span-2 resize-none rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, addrForm.value.address]
              ])
            ]),
            createBaseVNode("div", _hoisted_50, [
              createBaseVNode("button", {
                class: "rounded-xl border border-line px-6 py-2.5 text-sm font-medium text-ink-soft hover:bg-surface-2",
                onClick: _cache[8] || (_cache[8] = ($event) => showAddrForm.value = false)
              }, "取消"),
              createBaseVNode("button", {
                class: "rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-500",
                disabled: addrSaving.value,
                onClick: saveAddr
              }, toDisplayString(addrSaving.value ? "保存中…" : "保存地址"), 9, _hoisted_51)
            ])
          ])
        ])) : createCommentVNode("", true)
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=CheckoutPage-CKnSpYgj.js.map
