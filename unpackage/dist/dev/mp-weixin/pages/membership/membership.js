"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  data() {
    return { isVip: false, vipExpire: "", userRole: "user" };
  },
  onShow() {
    if (!utils_request.isLogin()) {
      common_vendor.index.reLaunch({ url: "/pages/login/login" });
      return;
    }
    this.loadStatus();
  },
  methods: {
    async loadStatus() {
      const user = utils_request.getUserInfo();
      if (user) {
        this.userRole = user.role || "user";
        this.isVip = user.isVip || false;
      }
      const res = await utils_request.api.membershipStatus();
      if (res.code === 0 && res.data) {
        this.isVip = res.data.isVip || false;
        this.userRole = res.data.role || this.userRole;
        if (res.data.vipExpire) {
          const d = new Date(res.data.vipExpire);
          this.vipExpire = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        }
      }
    },
    goAudit() {
      common_vendor.index.navigateTo({ url: "/pages/audit/audit" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.userRole === "admin"
  }, $data.userRole === "admin" ? {
    b: common_vendor.o((...args) => $options.goAudit && $options.goAudit(...args), "68")
  } : $data.isVip ? common_vendor.e({
    d: $data.vipExpire
  }, $data.vipExpire ? {
    e: common_vendor.t($data.vipExpire)
  } : {}) : {}, {
    c: $data.isVip
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-94171f33"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/membership/membership.js.map
