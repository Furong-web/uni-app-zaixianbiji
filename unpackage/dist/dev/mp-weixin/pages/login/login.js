"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      loading: false,
      showAddDesktop: false,
      mockNickname: "",
      mockAvatar: "",
      mockRole: "user"
    };
  },
  onLoad() {
    const token = common_vendor.index.getStorageSync("token");
    if (token) {
      common_vendor.index.reLaunch({ url: "/pages/index/index" });
    }
  },
  methods: {
    // ===== 抖音登录（抖音小程序内） =====
    async douyinLogin() {
    },
    // ===== 模拟登录（H5 学习用） =====
    async mockLogin() {
      if (this.loading)
        return;
      if (!this.mockNickname.trim()) {
        return common_vendor.index.showToast({ title: "请输入昵称", icon: "none" });
      }
      this.loading = true;
      const mockToken = "mock_" + Date.now() + "_" + Math.random().toString(36).slice(2);
      let mockUser = {};
      if (this.mockRole === "vip") {
        mockUser = {
          userId: "mock_user",
          nickname: this.mockNickname.trim(),
          avatar: this.mockAvatar.trim() || "",
          role: "user",
          isVip: true,
          vipExpire: Date.now() + 3 * 24 * 60 * 60 * 1e3,
          // 3天后过期，便于体验提醒功能
          storageLimit: -1,
          bio: "🌟 VIP 会员 · 无限存储"
        };
      } else if (this.mockRole === "admin") {
        mockUser = {
          userId: "mock_user",
          nickname: this.mockNickname.trim(),
          avatar: this.mockAvatar.trim() || "",
          role: "admin",
          isVip: true,
          vipExpire: Date.now() + 365 * 24 * 60 * 60 * 1e3,
          // 1年后过期
          storageLimit: -1,
          bio: "🛡️ 管理员 · 内容审核"
        };
      } else {
        mockUser = {
          userId: "mock_user",
          nickname: this.mockNickname.trim(),
          avatar: this.mockAvatar.trim() || "",
          role: "user",
          isVip: false,
          storageLimit: 52428800,
          bio: "这个人很懒，什么都没写"
        };
      }
      utils_request.setAuth(mockToken, mockUser);
      common_vendor.index.showToast({ title: "登录成功（体验模式）", icon: "success", duration: 1500 });
      setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/index/index" }), 500);
    },
    onAddShortcut(e) {
      this.showAddDesktop = false;
      if (e && e.detail && e.detail.errNo === 0)
        common_vendor.index.showToast({ title: "已添加到桌面", icon: "success" });
      common_vendor.index.reLaunch({ url: "/pages/index/index" });
    },
    onSkipDesktop() {
      this.showAddDesktop = false;
      common_vendor.index.reLaunch({ url: "/pages/index/index" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.mockNickname,
    b: common_vendor.o(($event) => $data.mockNickname = $event.detail.value, "4e"),
    c: $data.mockAvatar,
    d: common_vendor.o(($event) => $data.mockAvatar = $event.detail.value, "c4"),
    e: $data.mockRole === "user" ? 1 : "",
    f: common_vendor.o(($event) => $data.mockRole = "user", "9f"),
    g: $data.mockRole === "vip" ? 1 : "",
    h: common_vendor.o(($event) => $data.mockRole = "vip", "49"),
    i: $data.mockRole === "admin" ? 1 : "",
    j: common_vendor.o(($event) => $data.mockRole = "admin", "c3"),
    k: common_vendor.t($data.loading ? "登录中..." : "🎉 立即体验"),
    l: common_vendor.o((...args) => $options.mockLogin && $options.mockLogin(...args), "75"),
    m: $data.loading,
    n: !$data.loading
  }, !$data.loading ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-e4e4508d"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/login/login.js.map
