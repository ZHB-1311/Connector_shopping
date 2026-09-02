import { c as createVueComponent, s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, l as createTextVNode, t as toDisplayString, u as unref, p as createCommentVNode, F as Fragment, d as renderList, J as IconX, w as withDirectives, v as vModelText, G as vModelCheckbox, m as ref, z as computed, A as useRouter, o as openBlock, n as normalizeClass } from "./index-E7JgOb0l.js";
import { d as addressApi } from "./shop-Cq_HOzPE.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconPlus } from "./IconPlus-B9nmGQLG.js";
import { I as IconMapPin } from "./IconMapPin-B9iKiUeY.js";
import { I as IconPencil } from "./IconPencil-W3D-wW3o.js";
import { I as IconTrash } from "./IconTrash-Byu5VOGl.js";
import "./index-DkY0vqUR.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconCheck = createVueComponent("outline", "check", "Check", [["path", { "d": "M5 12l5 5l10 -10", "key": "svg-0" }]]);
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "mb-6 flex items-center justify-between" };
const _hoisted_3 = { class: "text-sm text-ink-soft" };
const _hoisted_4 = { class: "text-ink" };
const _hoisted_5 = {
  key: 0,
  class: "mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_6 = {
  key: 1,
  class: "py-24 text-center text-sm text-ink-faint"
};
const _hoisted_7 = {
  key: 2,
  class: "rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
};
const _hoisted_8 = { class: "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint" };
const _hoisted_9 = {
  key: 3,
  class: "grid gap-4 sm:grid-cols-2"
};
const _hoisted_10 = { class: "flex items-start justify-between gap-3" };
const _hoisted_11 = { class: "min-w-0" };
const _hoisted_12 = { class: "flex items-center gap-2" };
const _hoisted_13 = { class: "font-display text-base font-bold text-ink" };
const _hoisted_14 = { class: "text-sm text-ink-soft" };
const _hoisted_15 = { class: "mt-2 text-sm leading-relaxed text-ink-soft" };
const _hoisted_16 = {
  key: 0,
  class: "shrink-0 rounded-lg bg-brand-600/10 px-2 py-1 text-xs font-semibold text-brand-600"
};
const _hoisted_17 = { class: "mt-5 flex items-center gap-3 border-t border-line pt-4 text-sm" };
const _hoisted_18 = ["onClick"];
const _hoisted_19 = ["onClick"];
const _hoisted_20 = ["onClick"];
const _hoisted_21 = {
  key: 4,
  class: "mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8"
};
const _hoisted_22 = { class: "flex items-center justify-between font-bold text-ink" };
const _hoisted_23 = { class: "mt-6 space-y-5" };
const _hoisted_24 = { class: "grid gap-5 sm:grid-cols-2" };
const _hoisted_25 = { class: "block" };
const _hoisted_26 = { class: "block" };
const _hoisted_27 = { class: "grid gap-3 sm:grid-cols-3" };
const _hoisted_28 = ["value"];
const _hoisted_29 = ["value"];
const _hoisted_30 = ["value", "disabled"];
const _hoisted_31 = ["value"];
const _hoisted_32 = ["value", "disabled"];
const _hoisted_33 = ["value"];
const _hoisted_34 = { class: "block" };
const _hoisted_35 = { class: "flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft" };
const _hoisted_36 = { class: "flex gap-3 pt-2" };
const _hoisted_37 = ["disabled"];
const _sfc_main = {
  __name: "AddressPage",
  setup(__props) {
    const router = useRouter();
    const list = ref([]);
    const loading = ref(true);
    const error = ref("");
    const areaTree = ref([]);
    const provinces = computed(() => areaTree.value || []);
    const cities = computed(() => {
      var _a;
      return ((_a = currentProvince.value) == null ? void 0 : _a.children) || [];
    });
    const counties = computed(() => {
      var _a;
      return ((_a = currentCity.value) == null ? void 0 : _a.children) || [];
    });
    const currentProvince = ref(null);
    const currentCity = ref(null);
    const currentCounty = ref(null);
    const editing = ref(false);
    const form = ref(blankForm());
    const saving = ref(false);
    function blankForm() {
      return {
        id: 0,
        real_name: "",
        phone: "",
        province: "",
        city: "",
        county: "",
        detail: "",
        is_default: 2
      };
    }
    function ensureLogin() {
      if (localStorage.getItem("token")) return true;
      const path = router.currentRoute.value.fullPath;
      router.push(`/login?redirect=${encodeURIComponent(path)}`);
      return false;
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        list.value = await addressApi.list() || [];
      } catch (e) {
        if (String(e.message).includes("登录")) {
          localStorage.removeItem("token");
          router.push("/login?redirect=/user/address");
          return;
        }
        error.value = e.message;
      }
      loading.value = false;
    }
    async function loadArea() {
      try {
        areaTree.value = await addressApi.area() || [];
      } catch {
        areaTree.value = [];
      }
    }
    function openAdd() {
      if (!ensureLogin()) return;
      form.value = blankForm();
      currentProvince.value = null;
      currentCity.value = null;
      currentCounty.value = null;
      editing.value = true;
    }
    function openEdit(item) {
      if (!ensureLogin()) return;
      form.value = {
        id: item.id,
        real_name: item.real_name || "",
        phone: item.phone || "",
        province: item.province || "",
        city: item.city || "",
        county: item.county || "",
        detail: item.detail || "",
        is_default: item.is_default || 2
      };
      currentProvince.value = provinces.value.find((p) => p.name === item.province) || null;
      currentCity.value = cities.value.find((c) => c.name === item.city) || null;
      currentCounty.value = counties.value.find((c) => c.name === item.county) || null;
      editing.value = true;
    }
    function pickProvince(p) {
      currentProvince.value = p;
      currentCity.value = null;
      currentCounty.value = null;
      form.value.province = p.name;
      form.value.city = "";
      form.value.county = "";
    }
    function pickCity(c) {
      currentCity.value = c;
      currentCounty.value = null;
      form.value.city = c.name;
      form.value.county = "";
    }
    function pickCounty(c) {
      currentCounty.value = c;
      form.value.county = c.name;
    }
    async function submit() {
      const f = form.value;
      if (!f.real_name.trim()) return error.value = "请填写收件人";
      if (!/^1[3-9]\d{9}$/.test(f.phone)) return error.value = "请填写正确的手机号";
      if (!f.province || !f.city) return error.value = "请选择所在地区";
      if (!f.detail.trim()) return error.value = "请填写详细地址";
      error.value = "";
      saving.value = true;
      try {
        const payload = {
          real_name: f.real_name,
          phone: f.phone,
          province: f.province,
          city: f.city,
          county: f.county || "",
          detail: f.detail,
          is_default: f.is_default
        };
        if (f.id) {
          await addressApi.edit({ id: f.id, ...payload });
        } else {
          await addressApi.add(payload);
        }
        editing.value = false;
        await load();
      } catch (e) {
        error.value = e.message;
      }
      saving.value = false;
    }
    async function remove(item) {
      if (!confirm(`确定删除「${item.real_name}」的收货地址吗？`)) return;
      try {
        await addressApi.remove(item.id);
        await load();
      } catch (e) {
        alert(e.message);
      }
    }
    async function setDefault(item) {
      try {
        await addressApi.setDefault(item.id);
        await load();
      } catch (e) {
        alert(e.message);
      }
    }
    useReveal();
    onMounted(() => {
      if (!ensureLogin()) return;
      load();
      loadArea();
    });
    return (_ctx, _cache) => {
      var _a, _b, _c;
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "收货地址",
          desc: "管理您的收货地址，下单时可快速选择",
          crumbs: [{ label: "首页", to: "/" }, { label: "用户中心", to: "/user" }, { label: "收货地址" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("p", _hoisted_3, [
              _cache[9] || (_cache[9] = createTextVNode(" 共 ", -1)),
              createBaseVNode("b", _hoisted_4, toDisplayString(list.value.length), 1),
              _cache[10] || (_cache[10] = createTextVNode(" 个收货地址 ", -1))
            ]),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500",
              onClick: openAdd
            }, [
              createVNode(unref(IconPlus), { size: 16 }),
              _cache[11] || (_cache[11] = createTextVNode(" 新增地址 ", -1))
            ])
          ]),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_5, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_6, "加载中…")) : !editing.value && !list.value.length ? (openBlock(), createElementBlock("div", _hoisted_7, [
            createBaseVNode("span", _hoisted_8, [
              createVNode(unref(IconMapPin), { size: 30 })
            ]),
            _cache[12] || (_cache[12] = createBaseVNode("p", { class: "mt-5 text-sm text-ink-soft" }, "还没有收货地址", -1)),
            createBaseVNode("button", {
              class: "mt-6 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500",
              onClick: openAdd
            }, " 添加第一个地址 ")
          ])) : !editing.value ? (openBlock(), createElementBlock("div", _hoisted_9, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (a) => {
              return openBlock(), createElementBlock("div", {
                key: a.id,
                class: normalizeClass(["reveal relative rounded-2xl bg-white p-6 shadow-card ring-1 transition-all hover:ring-brand-200", a.is_default == 1 ? "ring-2 ring-brand-400" : "ring-line"])
              }, [
                createBaseVNode("div", _hoisted_10, [
                  createBaseVNode("div", _hoisted_11, [
                    createBaseVNode("div", _hoisted_12, [
                      createBaseVNode("span", _hoisted_13, toDisplayString(a.real_name), 1),
                      createBaseVNode("span", _hoisted_14, toDisplayString(a.phone), 1)
                    ]),
                    createBaseVNode("p", _hoisted_15, toDisplayString(a.province) + " " + toDisplayString(a.city) + " " + toDisplayString(a.county) + " " + toDisplayString(a.detail), 1)
                  ]),
                  a.is_default == 1 ? (openBlock(), createElementBlock("span", _hoisted_16, " 默认 ")) : createCommentVNode("", true)
                ]),
                createBaseVNode("div", _hoisted_17, [
                  a.is_default != 1 ? (openBlock(), createElementBlock("button", {
                    key: 0,
                    class: "inline-flex items-center gap-1 text-ink-faint transition-colors hover:text-brand-600",
                    onClick: ($event) => setDefault(a)
                  }, [
                    createVNode(unref(IconCheck), { size: 15 }),
                    _cache[13] || (_cache[13] = createTextVNode(" 设为默认 ", -1))
                  ], 8, _hoisted_18)) : createCommentVNode("", true),
                  createBaseVNode("button", {
                    class: "inline-flex items-center gap-1 text-ink-faint transition-colors hover:text-brand-600",
                    onClick: ($event) => openEdit(a)
                  }, [
                    createVNode(unref(IconPencil), { size: 15 }),
                    _cache[14] || (_cache[14] = createTextVNode(" 编辑 ", -1))
                  ], 8, _hoisted_19),
                  createBaseVNode("button", {
                    class: "inline-flex items-center gap-1 text-ink-faint transition-colors hover:text-danger",
                    onClick: ($event) => remove(a)
                  }, [
                    createVNode(unref(IconTrash), { size: 15 }),
                    _cache[15] || (_cache[15] = createTextVNode(" 删除 ", -1))
                  ], 8, _hoisted_20)
                ])
              ], 2);
            }), 128))
          ])) : (openBlock(), createElementBlock("div", _hoisted_21, [
            createBaseVNode("h3", _hoisted_22, [
              createTextVNode(toDisplayString(form.value.id ? "编辑地址" : "新增地址") + " ", 1),
              createBaseVNode("button", {
                class: "text-ink-faint transition-colors hover:text-ink",
                onClick: _cache[0] || (_cache[0] = ($event) => editing.value = false)
              }, [
                createVNode(unref(IconX), { size: 20 })
              ])
            ]),
            createBaseVNode("div", _hoisted_23, [
              createBaseVNode("div", _hoisted_24, [
                createBaseVNode("label", _hoisted_25, [
                  _cache[16] || (_cache[16] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "收件人", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.value.real_name = $event),
                    placeholder: "请输入收件人姓名",
                    class: "w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.value.real_name]
                  ])
                ]),
                createBaseVNode("label", _hoisted_26, [
                  _cache[17] || (_cache[17] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "手机号", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.value.phone = $event),
                    maxlength: "11",
                    placeholder: "请输入手机号",
                    class: "w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.value.phone]
                  ])
                ])
              ]),
              createBaseVNode("div", null, [
                _cache[21] || (_cache[21] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "所在地区", -1)),
                createBaseVNode("div", _hoisted_27, [
                  createBaseVNode("select", {
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-brand-400",
                    value: ((_a = currentProvince.value) == null ? void 0 : _a.id) || "",
                    onChange: _cache[3] || (_cache[3] = ($event) => pickProvince(provinces.value.find((p) => p.id == $event.target.value)))
                  }, [
                    _cache[18] || (_cache[18] = createBaseVNode("option", { value: "" }, "请选择省", -1)),
                    (openBlock(true), createElementBlock(Fragment, null, renderList(provinces.value, (p) => {
                      return openBlock(), createElementBlock("option", {
                        key: p.id,
                        value: p.id
                      }, toDisplayString(p.name), 9, _hoisted_29);
                    }), 128))
                  ], 40, _hoisted_28),
                  createBaseVNode("select", {
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-brand-400",
                    value: ((_b = currentCity.value) == null ? void 0 : _b.id) || "",
                    disabled: !currentProvince.value,
                    onChange: _cache[4] || (_cache[4] = ($event) => pickCity(cities.value.find((c) => c.id == $event.target.value)))
                  }, [
                    _cache[19] || (_cache[19] = createBaseVNode("option", { value: "" }, "请选择市", -1)),
                    (openBlock(true), createElementBlock(Fragment, null, renderList(cities.value, (c) => {
                      return openBlock(), createElementBlock("option", {
                        key: c.id,
                        value: c.id
                      }, toDisplayString(c.name), 9, _hoisted_31);
                    }), 128))
                  ], 40, _hoisted_30),
                  createBaseVNode("select", {
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-brand-400",
                    value: ((_c = currentCounty.value) == null ? void 0 : _c.id) || "",
                    disabled: !currentCity.value,
                    onChange: _cache[5] || (_cache[5] = ($event) => pickCounty(counties.value.find((c) => c.id == $event.target.value)))
                  }, [
                    _cache[20] || (_cache[20] = createBaseVNode("option", { value: "" }, "请选择区", -1)),
                    (openBlock(true), createElementBlock(Fragment, null, renderList(counties.value, (c) => {
                      return openBlock(), createElementBlock("option", {
                        key: c.id,
                        value: c.id
                      }, toDisplayString(c.name), 9, _hoisted_33);
                    }), 128))
                  ], 40, _hoisted_32)
                ])
              ]),
              createBaseVNode("label", _hoisted_34, [
                _cache[22] || (_cache[22] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "详细地址", -1)),
                withDirectives(createBaseVNode("textarea", {
                  "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => form.value.detail = $event),
                  rows: "3",
                  placeholder: "街道、门牌号等",
                  class: "w-full resize-none rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.value.detail]
                ])
              ]),
              createBaseVNode("label", _hoisted_35, [
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => form.value.is_default = $event),
                  type: "checkbox",
                  "true-value": "1",
                  "false-value": "2",
                  class: "h-4 w-4 rounded border-line accent-brand-600"
                }, null, 512), [
                  [vModelCheckbox, form.value.is_default]
                ]),
                _cache[23] || (_cache[23] = createTextVNode(" 设为默认收货地址 ", -1))
              ]),
              createBaseVNode("div", _hoisted_36, [
                createBaseVNode("button", {
                  class: "flex-1 rounded-xl border border-line py-3 text-sm font-medium text-ink-soft transition-colors hover:text-ink",
                  onClick: _cache[8] || (_cache[8] = ($event) => editing.value = false)
                }, " 取消 "),
                createBaseVNode("button", {
                  class: "flex-1 rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50",
                  disabled: saving.value,
                  onClick: submit
                }, toDisplayString(saving.value ? "保存中…" : "保存地址"), 9, _hoisted_37)
              ])
            ])
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=AddressPage-U-pOdSTf.js.map
