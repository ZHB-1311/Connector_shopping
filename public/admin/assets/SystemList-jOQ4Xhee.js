import { o as onMounted, j as watch, i as openBlock, c as createElementBlock, u as unref, F as Fragment, l as renderList, a as createBaseVNode, t as toDisplayString, d as withDirectives, v as vModelText, D as vModelDynamic, e as createCommentVNode, y as normalizeClass, r as reactive, g as ref, q as createBlock, b as createVNode, z as withKeys, w as withModifiers, f as createTextVNode, B as vModelSelect, m as computed } from "./admin-DMcTYM_r.js";
import { c as adminGet, a as adminPost } from "./api-BAwx2C8h.js";
import { I as IconSearch } from "./IconSearch-OXsnsyJa.js";
import "./createVueComponent-CZaUjQIu.js";
const _hoisted_1$1 = { class: "space-y-5" };
const _hoisted_2$1 = {
  key: 0,
  class: "space-y-7"
};
const _hoisted_3$1 = { class: "border-b border-line px-5 py-3.5 text-sm font-bold text-ink" };
const _hoisted_4$1 = { class: "grid grid-cols-1 gap-x-6 gap-y-4 p-5 md:grid-cols-2" };
const _hoisted_5$1 = { class: "mb-1.5 block text-xs font-medium text-ink-soft" };
const _hoisted_6$1 = ["onUpdate:modelValue"];
const _hoisted_7$1 = ["onUpdate:modelValue", "type"];
const _hoisted_8$1 = {
  key: 1,
  class: "rounded-2xl bg-white p-5 shadow-card ring-1 ring-line"
};
const _hoisted_9$1 = { class: "grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2" };
const _hoisted_10$1 = { class: "mb-1.5 block text-xs font-medium text-ink-soft" };
const _hoisted_11$1 = ["onUpdate:modelValue"];
const _hoisted_12$1 = ["onUpdate:modelValue", "type"];
const _hoisted_13$1 = {
  key: 2,
  class: "space-y-6"
};
const _hoisted_14$1 = { class: "mb-3 text-sm font-bold text-ink" };
const _hoisted_15$1 = ["onUpdate:modelValue", "placeholder"];
const _hoisted_16$1 = {
  key: 3,
  class: "space-y-6"
};
const _hoisted_17$1 = { class: "mb-3 text-sm font-bold text-ink" };
const _hoisted_18$1 = ["onUpdate:modelValue"];
const _hoisted_19$1 = ["onUpdate:modelValue"];
const _hoisted_20$1 = { class: "flex items-center gap-3" };
const _hoisted_21$1 = ["disabled"];
const _sfc_main$1 = {
  __name: "SystemConfig",
  props: { cfg: { type: String, required: true } },
  setup(__props) {
    const props = __props;
    const groupTitle = {
      base: "基础信息",
      shop_base: "商城基础",
      shop_user_level: "会员等级",
      shop_refund: "售后退款",
      alipay: "支付宝",
      wechat: "微信支付",
      balance: "余额支付",
      store: "存储方式",
      aliyun: "阿里云 OSS",
      qiniu: "七牛云",
      qcloud: "腾讯云"
    };
    const agreementTitle = { 1: "用户协议", 2: "隐私政策", 3: "商家入驻协议" };
    const tempTitle = {
      1: "订单支付通知",
      2: "订单发货通知",
      3: "退款成功通知",
      4: "商品审核通知",
      5: "商家入驻通知",
      6: "积分变动通知",
      7: "余额变动通知"
    };
    const tempTypes = [1, 2, 3, 4, 5, 6, 7];
    const metaMap = {
      index: { groups: ["base", "shop_base", "shop_user_level", "shop_refund"] },
      sms: {},
      poster: {},
      pay: { groups: ["alipay", "wechat", "balance"] },
      express: {},
      agreement: { special: "agreement" },
      store: { groups: ["store", "aliyun", "qiniu", "qcloud"] },
      miniapp: {},
      temp: { special: "temp" }
    };
    const meta = metaMap[props.cfg] || {};
    const groups = meta.groups || [];
    const special = meta.special || null;
    const form = reactive({});
    const saving = ref(false);
    const msg = ref("");
    const ok = ref(true);
    function keysOf(obj) {
      return obj && typeof obj === "object" ? Object.keys(obj) : [];
    }
    function labelFor(k) {
      const map = {
        is_open: "网站开关(1开/0关)",
        website_title: "网站标题",
        website_url: "网站域名",
        backend_login_logo: "后台登录Logo",
        backend_logo: "后台Logo",
        mobile_logo: "手机端Logo",
        icp_no: "ICP备案号",
        police_no: "公安备案号",
        census_code: "统计代码",
        address: "联系地址",
        tel: "联系电话",
        email: "联系邮箱",
        wechat_qrcode: "微信二维码",
        h5_domain: "H5域名",
        join_sms: "入驻短信",
        website_key: "SEO关键词",
        website_desc: "SEO描述",
        intcate: "默认行业分类",
        xvni: "虚拟库存标识",
        default_price_mode: "默认计价方式",
        price1: "阶梯价阈值1",
        price100: "阶梯价阈值100",
        price1000: "阶梯价阈值1000",
        price10000: "阶梯价阈值10000",
        access_key_id: "AccessKeyId",
        access_key_secret: "AccessKeySecret",
        sign_name: "短信签名",
        com_sms_code: "通用短信模板",
        login_sms_code: "登录模板",
        reg_sms_code: "注册模板",
        forget_sms_code: "找回密码模板",
        bind_sms_code: "绑定手机模板",
        join_pass_code: "入驻通过模板",
        join_reject_code: "入驻拒绝模板",
        tencent_region: "腾讯云地域",
        tencent_secret_id: "腾讯SecretId",
        tencent_secret_key: "腾讯SecretKey",
        tencent_sms_app_id: "腾讯短信AppId",
        sms_provider: "短信服务商(ali/tencent)",
        mer_sms_code: "商家短信模板",
        poser_tpl: "海报模板",
        poser_title: "海报标题",
        alipay_open: "启用(1/0)",
        alipay_app_id: "AppId",
        alipay_private_key: "应用私钥",
        alipay_public_key: "支付宝公钥",
        wechat_pay_open: "启用(1/0)",
        wechat_pay_app_id: "AppId",
        wechat_miniapp_id: "小程序AppId",
        wechat_pay_mchid: "商户号",
        wechat_pay_key: "API密钥",
        wechat_pay_cert: "证书文件",
        wechat_pay_pem: "密钥文件",
        wechat_pay_appId: "微信AppId",
        balance_open: "余额支付启用(1/0)",
        app_key: "快递鸟Key",
        app_secret: "快递鸟Secret",
        app_code: "快递鸟Code",
        store_way: "存储方式(1本地/2阿里云/3七牛/4腾讯云)",
        miniapp_app_id: "小程序AppId",
        miniapp_app_secret: "小程序AppSecret"
      };
      if (map[k]) return map[k];
      return k.replace(/_/g, " ");
    }
    function isTextarea(k) {
      return /secret|private|public|cert|pem|desc|content|tpl|template|qrcode|domain|address|notice|key$/.test(k) && !/website_key$/.test(k);
    }
    function isSecret(k) {
      return /secret|private_key|cert|pem/.test(k);
    }
    function clone(obj) {
      return JSON.parse(JSON.stringify(obj || {}));
    }
    async function load() {
      var _a, _b;
      msg.value = "";
      try {
        const d = await adminGet("/system/" + props.cfg);
        Object.keys(form).forEach((k) => delete form[k]);
        if (special === "agreement") {
          for (const t of [1, 2, 3]) form[t] = d[t] || "";
        } else if (special === "temp") {
          for (const t of tempTypes) form[t] = { title: ((_a = d[t]) == null ? void 0 : _a.title) || "", content: ((_b = d[t]) == null ? void 0 : _b.content) || "" };
        } else if (groups.length) {
          for (const g of groups) form[g] = clone(d[g]);
        } else {
          Object.assign(form, clone(d));
        }
      } catch (e) {
        msg.value = e.message;
        ok.value = false;
      }
    }
    async function save() {
      saving.value = true;
      msg.value = "";
      try {
        if (special === "agreement") {
          for (const t of [1, 2, 3]) await adminPost("/system/agreement", { type: t, content: form[t] || "" });
        } else if (special === "temp") {
          for (const t of tempTypes) await adminPost("/system/temp", { type: t, title: form[t].title, content: form[t].content });
        } else {
          const flat = {};
          if (groups.length) {
            for (const g of groups) Object.assign(flat, form[g] || {});
          } else {
            Object.assign(flat, form);
          }
          await adminPost("/system/" + props.cfg, flat);
        }
        msg.value = "保存成功";
        ok.value = true;
      } catch (e) {
        msg.value = e.message;
        ok.value = false;
      } finally {
        saving.value = false;
      }
    }
    onMounted(load);
    watch(() => props.cfg, load);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$1, [
        unref(groups).length ? (openBlock(), createElementBlock("div", _hoisted_2$1, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(unref(groups), (g) => {
            return openBlock(), createElementBlock("section", {
              key: g,
              class: "rounded-2xl bg-white shadow-card ring-1 ring-line"
            }, [
              createBaseVNode("h3", _hoisted_3$1, toDisplayString(groupTitle[g] || g), 1),
              createBaseVNode("div", _hoisted_4$1, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(keysOf(form[g]), (k) => {
                  return openBlock(), createElementBlock("label", {
                    key: k,
                    class: "block"
                  }, [
                    createBaseVNode("span", _hoisted_5$1, toDisplayString(labelFor(k)), 1),
                    isTextarea(k) ? withDirectives((openBlock(), createElementBlock("textarea", {
                      key: 0,
                      "onUpdate:modelValue": ($event) => form[g][k] = $event,
                      rows: "3",
                      class: "block w-full resize-y rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"
                    }, null, 8, _hoisted_6$1)), [
                      [vModelText, form[g][k]]
                    ]) : withDirectives((openBlock(), createElementBlock("input", {
                      key: 1,
                      "onUpdate:modelValue": ($event) => form[g][k] = $event,
                      type: isSecret(k) ? "password" : "text",
                      class: "block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                    }, null, 8, _hoisted_7$1)), [
                      [vModelDynamic, form[g][k]]
                    ])
                  ]);
                }), 128))
              ])
            ]);
          }), 128))
        ])) : !unref(special) ? (openBlock(), createElementBlock("div", _hoisted_8$1, [
          createBaseVNode("div", _hoisted_9$1, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(keysOf(form), (k) => {
              return openBlock(), createElementBlock("label", {
                key: k,
                class: "block"
              }, [
                createBaseVNode("span", _hoisted_10$1, toDisplayString(labelFor(k)), 1),
                isTextarea(k) ? withDirectives((openBlock(), createElementBlock("textarea", {
                  key: 0,
                  "onUpdate:modelValue": ($event) => form[k] = $event,
                  rows: "3",
                  class: "block w-full resize-y rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"
                }, null, 8, _hoisted_11$1)), [
                  [vModelText, form[k]]
                ]) : withDirectives((openBlock(), createElementBlock("input", {
                  key: 1,
                  "onUpdate:modelValue": ($event) => form[k] = $event,
                  type: isSecret(k) ? "password" : "text",
                  class: "block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 8, _hoisted_12$1)), [
                  [vModelDynamic, form[k]]
                ])
              ]);
            }), 128))
          ])
        ])) : unref(special) === "agreement" ? (openBlock(), createElementBlock("div", _hoisted_13$1, [
          (openBlock(), createElementBlock(Fragment, null, renderList([1, 2, 3], (t) => {
            return createBaseVNode("section", {
              key: t,
              class: "rounded-2xl bg-white p-5 shadow-card ring-1 ring-line"
            }, [
              createBaseVNode("h3", _hoisted_14$1, toDisplayString(agreementTitle[t]), 1),
              withDirectives(createBaseVNode("textarea", {
                "onUpdate:modelValue": ($event) => form[t] = $event,
                rows: "6",
                class: "block w-full resize-y rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400",
                placeholder: agreementTitle[t] + "内容"
              }, null, 8, _hoisted_15$1), [
                [vModelText, form[t]]
              ])
            ]);
          }), 64))
        ])) : unref(special) === "temp" ? (openBlock(), createElementBlock("div", _hoisted_16$1, [
          (openBlock(), createElementBlock(Fragment, null, renderList(tempTypes, (t) => {
            return createBaseVNode("section", {
              key: t,
              class: "rounded-2xl bg-white p-5 shadow-card ring-1 ring-line"
            }, [
              createBaseVNode("h3", _hoisted_17$1, toDisplayString(tempTitle[t]), 1),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": ($event) => form[t].title = $event,
                class: "mb-3 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400",
                placeholder: "模板标题"
              }, null, 8, _hoisted_18$1), [
                [vModelText, form[t].title]
              ]),
              withDirectives(createBaseVNode("textarea", {
                "onUpdate:modelValue": ($event) => form[t].content = $event,
                rows: "4",
                class: "block w-full resize-y rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400",
                placeholder: "模板内容"
              }, null, 8, _hoisted_19$1), [
                [vModelText, form[t].content]
              ])
            ]);
          }), 64))
        ])) : createCommentVNode("", true),
        createBaseVNode("div", _hoisted_20$1, [
          createBaseVNode("button", {
            onClick: save,
            disabled: saving.value,
            class: "rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95 disabled:opacity-50"
          }, toDisplayString(saving.value ? "保存中…" : "保存配置"), 9, _hoisted_21$1),
          msg.value ? (openBlock(), createElementBlock("span", {
            key: 0,
            class: normalizeClass(["text-sm", ok.value ? "text-success" : "text-danger"])
          }, toDisplayString(msg.value), 3)) : createCommentVNode("", true)
        ])
      ]);
    };
  }
};
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex flex-wrap items-center gap-2" };
const _hoisted_3 = ["onClick"];
const _hoisted_4 = { class: "flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_5 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white" };
const _hoisted_6 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_7 = { class: "w-full text-sm" };
const _hoisted_8 = { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" };
const _hoisted_9 = {
  key: 0,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_10 = {
  key: 1,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_11 = {
  key: 2,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_12 = {
  key: 3,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_13 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_14 = { class: "px-4 py-3 font-medium text-ink" };
const _hoisted_15 = {
  key: 0,
  class: "px-4 py-3 text-ink-soft"
};
const _hoisted_16 = {
  key: 1,
  class: "px-4 py-3 text-ink-soft"
};
const _hoisted_17 = {
  key: 2,
  class: "px-4 py-3 text-xs text-ink-faint"
};
const _hoisted_18 = {
  key: 3,
  class: "px-4 py-3 font-mono text-xs text-brand-600"
};
const _hoisted_19 = { class: "px-4 py-3" };
const _hoisted_20 = { class: "inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft" };
const _hoisted_21 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_22 = { class: "px-4 py-3" };
const _hoisted_23 = { class: "flex gap-2" };
const _hoisted_24 = ["onClick"];
const _hoisted_25 = ["onClick"];
const _hoisted_26 = { key: 0 };
const _hoisted_27 = {
  key: 0,
  class: "flex items-center justify-center gap-4"
};
const _hoisted_28 = ["disabled"];
const _hoisted_29 = { class: "text-sm text-ink-soft" };
const _hoisted_30 = ["disabled"];
const _hoisted_31 = { class: "relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_32 = { class: "text-lg font-bold text-ink" };
const _hoisted_33 = { class: "mt-4 space-y-3" };
const _hoisted_34 = { class: "block text-sm text-ink-soft" };
const _hoisted_35 = {
  key: 0,
  class: "block text-sm text-ink-soft"
};
const _hoisted_36 = {
  key: 1,
  class: "block text-sm text-ink-soft"
};
const _hoisted_37 = ["placeholder"];
const _hoisted_38 = {
  key: 2,
  class: "block text-sm text-ink-soft"
};
const _hoisted_39 = ["value"];
const _hoisted_40 = {
  key: 3,
  class: "block text-sm text-ink-soft"
};
const _hoisted_41 = { class: "mt-6 flex gap-3" };
const _sfc_main = {
  __name: "SystemList",
  setup(__props) {
    const tabs = [
      { value: "index", label: "网站设置", kind: "config" },
      { value: "sms", label: "短信配置", kind: "config" },
      { value: "poster", label: "海报配置", kind: "config" },
      { value: "pay", label: "支付配置", kind: "config" },
      { value: "express", label: "物流配置", kind: "config" },
      { value: "agreement", label: "协议配置", kind: "config" },
      { value: "store", label: "存储配置", kind: "config" },
      { value: "miniapp", label: "小程序配置", kind: "config" },
      { value: "temp", label: "站内信模板", kind: "config" },
      { value: "admin", label: "管理员", kind: "crud" },
      { value: "role", label: "角色", kind: "crud" },
      { value: "menu", label: "菜单", kind: "crud" }
    ];
    const activeKind = computed(() => {
      var _a;
      return ((_a = tabs.find((t) => t.value === tab.value)) == null ? void 0 : _a.kind) || "crud";
    });
    const tab = ref("admin");
    const rows = ref([]);
    const lastPage = ref(1);
    const page = ref(1);
    const kw = ref("");
    const roles = ref([]);
    const modal = ref(false);
    const form = reactive({ id: null, name: "", nickname: "", password: "", role_id: "", role_node: "", status: "1" });
    const tabLabel = computed(() => ({ admin: "管理员", role: "角色", menu: "菜单" })[tab.value]);
    async function load(p = 1) {
      page.value = p;
      try {
        const t = tabs.find((x) => x.value === tab.value);
        const param = { limit: 10, page: p };
        if (kw.value) param[t.value === "admin" ? "nickname" : "name"] = kw.value;
        const d = await adminPost(t.url + "/index", param);
        rows.value = Array.isArray(d) ? d : d.data || d.list && d.list.data || [];
        lastPage.value = Array.isArray(d) ? 1 : d.last_page || d.list && d.list.last_page || 1;
        if (tab.value === "admin") roles.value = await loadRoles();
      } catch (e) {
        alert(e.message);
      }
    }
    async function loadRoles() {
      try {
        const d = await adminPost("/role/index", { limit: 100 });
        return d.data || d.list && d.list.data || [];
      } catch {
        return [];
      }
    }
    function openAdd() {
      form.id = null;
      form.name = "";
      form.nickname = "";
      form.password = "";
      form.role_id = "";
      form.role_node = "";
      form.status = "1";
      if (tab.value === "admin" && !roles.value.length) loadRoles().then((r) => roles.value = r);
      modal.value = true;
    }
    function openEdit(r) {
      form.id = r.id;
      form.name = r.name;
      form.nickname = r.nickname || "";
      form.password = "";
      form.role_id = r.role_id || "";
      form.role_node = r.role_node || "";
      form.status = String(r.status);
      modal.value = true;
    }
    async function save() {
      const t = tabs.find((x) => x.value === tab.value);
      const param = { name: form.name };
      if (form.id) param.id = form.id;
      if (tab.value === "admin") {
        param.nickname = form.nickname;
        param.role_id = form.role_id;
        if (form.password) param.password = form.password;
      }
      if (tab.value === "role") {
        param.role_node = form.role_node;
        param.status = form.status;
      }
      try {
        await adminPost(t.url + "/" + (form.id ? "edit" : "add"), param);
        alert("保存成功");
        modal.value = false;
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function del(r) {
      if (!confirm("确认删除？")) return;
      const t = tabs.find((x) => x.value === tab.value);
      try {
        await adminPost(t.url + "/del", { id: r.id });
        alert("已删除");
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
                if (t.kind === "crud") load(1);
              },
              class: normalizeClass(["rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all", tab.value === t.value ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"])
            }, toDisplayString(t.label), 11, _hoisted_3);
          }), 64))
        ]),
        activeKind.value === "config" ? (openBlock(), createBlock(_sfc_main$1, {
          key: tab.value,
          cfg: tab.value
        }, null, 8, ["cfg"])) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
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
                placeholder: "关键词",
                class: "h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint"
              }, null, 544), [
                [vModelText, kw.value]
              ])
            ]),
            createBaseVNode("button", {
              onClick: _cache[2] || (_cache[2] = ($event) => load(1)),
              class: "rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95"
            }, "查询"),
            createBaseVNode("button", {
              onClick: openAdd,
              class: "ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20"
            }, "新增")
          ]),
          createBaseVNode("div", _hoisted_6, [
            createBaseVNode("table", _hoisted_7, [
              createBaseVNode("thead", null, [
                createBaseVNode("tr", _hoisted_8, [
                  _cache[12] || (_cache[12] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID", -1)),
                  _cache[13] || (_cache[13] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "名称", -1)),
                  tab.value === "admin" ? (openBlock(), createElementBlock("th", _hoisted_9, "昵称")) : createCommentVNode("", true),
                  tab.value === "admin" ? (openBlock(), createElementBlock("th", _hoisted_10, "角色")) : createCommentVNode("", true),
                  tab.value === "role" ? (openBlock(), createElementBlock("th", _hoisted_11, "权限节点")) : createCommentVNode("", true),
                  tab.value === "menu" ? (openBlock(), createElementBlock("th", _hoisted_12, "路径")) : createCommentVNode("", true),
                  _cache[14] || (_cache[14] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "状态", -1)),
                  _cache[15] || (_cache[15] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "时间", -1)),
                  _cache[16] || (_cache[16] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作", -1))
                ])
              ]),
              createBaseVNode("tbody", null, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (r) => {
                  return openBlock(), createElementBlock("tr", {
                    key: r.id,
                    class: "border-t border-line transition-colors hover:bg-surface-2/40"
                  }, [
                    createBaseVNode("td", _hoisted_13, toDisplayString(r.id), 1),
                    createBaseVNode("td", _hoisted_14, toDisplayString(r.name || r.title), 1),
                    tab.value === "admin" ? (openBlock(), createElementBlock("td", _hoisted_15, toDisplayString(r.nickname), 1)) : createCommentVNode("", true),
                    tab.value === "admin" ? (openBlock(), createElementBlock("td", _hoisted_16, toDisplayString(r.role && r.role.name), 1)) : createCommentVNode("", true),
                    tab.value === "role" ? (openBlock(), createElementBlock("td", _hoisted_17, toDisplayString(r.role_node), 1)) : createCommentVNode("", true),
                    tab.value === "menu" ? (openBlock(), createElementBlock("td", _hoisted_18, toDisplayString(r.path), 1)) : createCommentVNode("", true),
                    createBaseVNode("td", _hoisted_19, [
                      createBaseVNode("span", _hoisted_20, toDisplayString(r.status == 1 || r.status == "1" ? "有效" : "无效"), 1)
                    ]),
                    createBaseVNode("td", _hoisted_21, toDisplayString(r.create_time), 1),
                    createBaseVNode("td", _hoisted_22, [
                      createBaseVNode("div", _hoisted_23, [
                        tab.value !== "menu" ? (openBlock(), createElementBlock("button", {
                          key: 0,
                          onClick: ($event) => openEdit(r),
                          class: "rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"
                        }, "编辑", 8, _hoisted_24)) : createCommentVNode("", true),
                        createBaseVNode("button", {
                          onClick: ($event) => del(r),
                          class: "rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"
                        }, "删除", 8, _hoisted_25)
                      ])
                    ])
                  ]);
                }), 128)),
                !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_26, [..._cache[17] || (_cache[17] = [
                  createBaseVNode("td", {
                    colspan: "9",
                    class: "px-4 py-16 text-center text-sm text-ink-faint"
                  }, "暂无数据", -1)
                ])])) : createCommentVNode("", true)
              ])
            ])
          ]),
          lastPage.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_27, [
            createBaseVNode("button", {
              disabled: page.value <= 1,
              onClick: _cache[3] || (_cache[3] = ($event) => load(page.value - 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
            }, "上一页", 8, _hoisted_28),
            createBaseVNode("span", _hoisted_29, toDisplayString(page.value) + " / " + toDisplayString(lastPage.value), 1),
            createBaseVNode("button", {
              disabled: page.value >= lastPage.value,
              onClick: _cache[4] || (_cache[4] = ($event) => load(page.value + 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
            }, "下一页", 8, _hoisted_30)
          ])) : createCommentVNode("", true),
          modal.value ? (openBlock(), createElementBlock("div", {
            key: 1,
            class: "fixed inset-0 z-50 flex items-center justify-center",
            onClick: _cache[11] || (_cache[11] = withModifiers(($event) => modal.value = false, ["self"]))
          }, [
            _cache[24] || (_cache[24] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
            createBaseVNode("div", _hoisted_31, [
              createBaseVNode("h3", _hoisted_32, toDisplayString(form.id ? "编辑" : "新增") + " - " + toDisplayString(tabLabel.value), 1),
              createBaseVNode("div", _hoisted_33, [
                createBaseVNode("label", _hoisted_34, [
                  _cache[18] || (_cache[18] = createTextVNode("名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => form.name = $event),
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.name]
                  ])
                ]),
                tab.value === "admin" ? (openBlock(), createElementBlock("label", _hoisted_35, [
                  _cache[19] || (_cache[19] = createTextVNode("昵称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => form.nickname = $event),
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.nickname]
                  ])
                ])) : createCommentVNode("", true),
                tab.value === "admin" ? (openBlock(), createElementBlock("label", _hoisted_36, [
                  _cache[20] || (_cache[20] = createTextVNode("密码", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => form.password = $event),
                    type: "password",
                    placeholder: form.id ? "留空不改" : "",
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                  }, null, 8, _hoisted_37), [
                    [vModelText, form.password]
                  ])
                ])) : createCommentVNode("", true),
                tab.value === "admin" ? (openBlock(), createElementBlock("label", _hoisted_38, [
                  _cache[22] || (_cache[22] = createTextVNode("角色 ", -1)),
                  withDirectives(createBaseVNode("select", {
                    "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => form.role_id = $event),
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none"
                  }, [
                    _cache[21] || (_cache[21] = createBaseVNode("option", { value: "" }, "请选择", -1)),
                    (openBlock(true), createElementBlock(Fragment, null, renderList(roles.value, (rl) => {
                      return openBlock(), createElementBlock("option", {
                        key: rl.id,
                        value: rl.id
                      }, toDisplayString(rl.name), 9, _hoisted_39);
                    }), 128))
                  ], 512), [
                    [vModelSelect, form.role_id]
                  ])
                ])) : createCommentVNode("", true),
                tab.value === "role" ? (openBlock(), createElementBlock("label", _hoisted_40, [
                  _cache[23] || (_cache[23] = createTextVNode("权限节点", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => form.role_node = $event),
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400",
                    placeholder: "逗号分隔的节点ID"
                  }, null, 512), [
                    [vModelText, form.role_node]
                  ])
                ])) : createCommentVNode("", true)
              ]),
              createBaseVNode("div", _hoisted_41, [
                createBaseVNode("button", {
                  onClick: save,
                  class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
                }, "保存"),
                createBaseVNode("button", {
                  onClick: _cache[10] || (_cache[10] = ($event) => modal.value = false),
                  class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line"
                }, "取消")
              ])
            ])
          ])) : createCommentVNode("", true)
        ], 64))
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=SystemList-jOQ4Xhee.js.map
