"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  data() {
    return { username: "", nickname: "", password: "", password2: "" };
  },
  methods: {
    async register() {
      if (!this.username || !this.password) {
        return common_vendor.index.showToast({ title: "请填写用户名和密码", icon: "none" });
      }
      if (this.password !== this.password2) {
        return common_vendor.index.showToast({ title: "两次密码不一致", icon: "none" });
      }
      if (this.password.length < 6) {
        return common_vendor.index.showToast({ title: "密码至少6位", icon: "none" });
      }
      common_vendor.index.showLoading({ title: "注册中..." });
      const result = await utils_request.api.register({
        username: this.username,
        password: this.password,
        nickname: this.nickname || this.username
      });
      common_vendor.index.hideLoading();
      if (result.code === 0) {
        common_vendor.index.showToast({ title: "注册成功，请登录", icon: "success" });
        setTimeout(() => common_vendor.index.navigateBack(), 1500);
      } else {
        common_vendor.index.showToast({ title: result.msg, icon: "none" });
      }
    },
    goLogin() {
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.username,
    b: common_vendor.o(($event) => $data.username = $event.detail.value, "6b"),
    c: $data.nickname,
    d: common_vendor.o(($event) => $data.nickname = $event.detail.value, "ef"),
    e: $data.password,
    f: common_vendor.o(($event) => $data.password = $event.detail.value, "4a"),
    g: $data.password2,
    h: common_vendor.o(($event) => $data.password2 = $event.detail.value, "b4"),
    i: common_vendor.o((...args) => $options.register && $options.register(...args), "c3"),
    j: common_vendor.o((...args) => $options.goLogin && $options.goLogin(...args), "cd")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-bac4a35d"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/register/register.js.map
