"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      loggedIn: false,
      userInfo: {},
      publicCount: 0,
      privateCount: 0,
      videoCount: 0,
      favCount: 0
    };
  },
  onShow() {
    this.loggedIn = utils_request.isLogin();
    if (this.loggedIn)
      this.loadSelf();
  },
  methods: {
    async loadSelf() {
      const cached = utils_request.getUserInfo();
      if (cached)
        this.userInfo = cached;
      const res = await utils_request.api.membershipStatus();
      if (res.code === 0) {
        this.userInfo = { ...this.userInfo, ...res.data };
        utils_request.setAuth(common_vendor.index.getStorageSync("token"), this.userInfo);
      }
      const notes = await utils_request.api.noteList();
      if (notes.code === 0) {
        this.publicCount = notes.data.filter((n) => n.is_public).length;
        this.privateCount = notes.data.filter((n) => !n.is_public).length;
        this.videoCount = notes.data.filter((n) => n.video_url).length;
      }
    },
    requireLogin() {
      if (!utils_request.isLogin()) {
        this.showLoginModal = true;
        return;
      }
    },
    goLogin() {
      common_vendor.index.reLaunch({ url: "/pages/login/login" });
    },
    goMyNotes(type) {
      getApp().globalData.noteTab = type === "all" ? "mine" : type;
      common_vendor.index.switchTab({ url: "/pages/note/index" });
    },
    goCreate() {
      common_vendor.index.navigateTo({ url: "/pages/note/create" });
    },
    goMyVideos() {
      common_vendor.index.navigateTo({ url: "/pages/note/note?filter=video" });
    },
    goFavorites() {
      common_vendor.index.showToast({ title: "功能开发中", icon: "none" });
    },
    goMembership() {
      common_vendor.index.navigateTo({ url: "/pages/membership/membership" });
    },
    goDetail(id) {
      common_vendor.index.navigateTo({ url: "/pages/note/note?noteId=" + id });
    },
    goAudit() {
      common_vendor.index.navigateTo({ url: "/pages/audit/audit" });
    },
    truncate(s, n) {
      return s && s.length > n ? s.slice(0, n) + "..." : s || "";
    },
    formatTime(ts) {
      if (!ts)
        return "";
      const d = new Date(ts);
      const pad = (n) => String(n).padStart(2, "0");
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    },
    doLogout() {
      common_vendor.index.showModal({
        title: "退出登录",
        content: "确定要退出吗？",
        success: (res) => {
          if (res.confirm)
            utils_request.logout();
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: !$data.loggedIn
  }, !$data.loggedIn ? {
    b: common_vendor.o((...args) => $options.goLogin && $options.goLogin(...args), "19"),
    c: common_vendor.o((...args) => $options.requireLogin && $options.requireLogin(...args), "e1"),
    d: common_vendor.o((...args) => $options.requireLogin && $options.requireLogin(...args), "60"),
    e: common_vendor.o((...args) => $options.requireLogin && $options.requireLogin(...args), "19"),
    f: common_vendor.o((...args) => $options.requireLogin && $options.requireLogin(...args), "67"),
    g: common_vendor.o((...args) => $options.requireLogin && $options.requireLogin(...args), "68")
  } : {}, {
    h: $data.loggedIn
  }, $data.loggedIn ? common_vendor.e({
    i: $data.userInfo.avatar
  }, $data.userInfo.avatar ? {
    j: $data.userInfo.avatar
  } : {
    k: common_vendor.t($data.userInfo.nickname ? $data.userInfo.nickname[0] : "?")
  }, {
    l: $data.userInfo.role === "admin"
  }, $data.userInfo.role === "admin" ? {} : $data.userInfo.isVip ? {} : {}, {
    m: $data.userInfo.isVip,
    n: common_vendor.t($data.userInfo.nickname || "用户"),
    o: $data.userInfo.role === "admin"
  }, $data.userInfo.role === "admin" ? {} : $data.userInfo.isVip ? {} : {}, {
    p: $data.userInfo.isVip,
    q: common_vendor.t($data.userInfo.bio || "这个人很懒，什么都没写"),
    r: !$data.userInfo.isVip && $data.userInfo.role !== "admin"
  }, !$data.userInfo.isVip && $data.userInfo.role !== "admin" ? {
    s: common_vendor.o((...args) => $options.goMembership && $options.goMembership(...args), "cc")
  } : {}, {
    t: common_vendor.t($data.publicCount),
    v: common_vendor.o(($event) => $options.goMyNotes("public"), "0f"),
    w: common_vendor.t($data.privateCount),
    x: common_vendor.o(($event) => $options.goMyNotes("private"), "dc"),
    y: common_vendor.t($data.videoCount),
    z: common_vendor.o((...args) => $options.goMyVideos && $options.goMyVideos(...args), "e1"),
    A: common_vendor.t($data.favCount),
    B: common_vendor.o((...args) => $options.goFavorites && $options.goFavorites(...args), "be"),
    C: common_vendor.o((...args) => $options.goCreate && $options.goCreate(...args), "7b"),
    D: common_vendor.o(($event) => $options.goMyNotes("all"), "3e"),
    E: common_vendor.o((...args) => $options.goMyVideos && $options.goMyVideos(...args), "ea"),
    F: common_vendor.o((...args) => $options.goFavorites && $options.goFavorites(...args), "49"),
    G: common_vendor.o((...args) => $options.goMembership && $options.goMembership(...args), "59"),
    H: $data.userInfo.role === "admin"
  }, $data.userInfo.role === "admin" ? {
    I: common_vendor.o((...args) => $options.goAudit && $options.goAudit(...args), "5f")
  } : {}, {
    J: common_vendor.o((...args) => $options.doLogout && $options.doLogout(...args), "c1")
  }) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-dd383ca2"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/profile.js.map
