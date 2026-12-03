"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      previewNotes: [],
      showModal: false,
      showExtras: false,
      thumbColors: ["#FFF0E0", "#E8F5E9", "#FCE4EC"],
      showVipExpireModal: false,
      vipExpireDays: 0
    };
  },
  onShow() {
    this.loadPreview();
    this.checkVipExpire();
  },
  methods: {
    checkVipExpire() {
      if (!utils_request.isLogin())
        return;
      const user = utils_request.getUserInfo();
      if (!user || !user.isVip || !user.vipExpire)
        return;
      const dismissed = common_vendor.index.getStorageSync("vip_expire_dismissed");
      if (dismissed) {
        if (Date.now() < dismissed)
          return;
        common_vendor.index.removeStorageSync("vip_expire_dismissed");
      }
      const now = Date.now();
      const expire = user.vipExpire;
      if (expire <= now) {
        this.vipExpireDays = 0;
        this.showVipExpireModal = true;
        return;
      }
      const days = Math.ceil((expire - now) / (24 * 60 * 60 * 1e3));
      if (days <= 7) {
        this.vipExpireDays = days;
        this.showVipExpireModal = true;
      }
    },
    vipRenew() {
      this.showVipExpireModal = false;
      common_vendor.index.navigateTo({ url: "/pages/membership/membership" });
    },
    vipDismiss() {
      this.showVipExpireModal = false;
      common_vendor.index.setStorageSync("vip_expire_dismissed", Date.now() + 24 * 60 * 60 * 1e3);
    },
    async loadPreview() {
      const res = await utils_request.api.noteHot(1);
      if (res.code === 0) {
        this.previewNotes = (res.data || []).slice(0, 3);
      }
    },
    goDetail(id) {
      if (!utils_request.isLogin()) {
        this.showModal = true;
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/note/note?noteId=" + id });
    },
    checkLogin() {
      return utils_request.isLogin();
    },
    showLoginModal() {
      if (utils_request.isLogin())
        return;
      this.showModal = true;
    },
    goPublicNotes() {
      common_vendor.index.switchTab({ url: "/pages/note/index" });
      getApp().globalData.noteTab = "public";
    },
    goFeature(name) {
      if (!utils_request.isLogin()) {
        this.showModal = true;
        return;
      }
      const pages = { paint: "/pages/feature/paint/paint", note: "/pages/feature/note/note", community: "/pages/feature/community/community" };
      common_vendor.index.navigateTo({ url: pages[name] || pages.paint });
    },
    goCreateNote() {
      if (!utils_request.isLogin()) {
        this.showModal = true;
        return;
      }
      getApp().globalData.noteTab = "new";
      common_vendor.index.switchTab({ url: "/pages/note/index" });
    },
    goMyNotes() {
      if (!utils_request.isLogin()) {
        this.showModal = true;
        return;
      }
      getApp().globalData.noteTab = "mine";
      common_vendor.index.switchTab({ url: "/pages/note/index" });
    },
    goLogin() {
      this.showModal = false;
      common_vendor.index.reLaunch({ url: "/pages/login/login" });
    },
    truncate(s, n) {
      return s && s.length > n ? s.slice(0, n) + "..." : s || "";
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($data.previewNotes, (item, idx, i0) => {
      var _a;
      return {
        a: common_vendor.t(item.is_drawing ? "🎨" : item.video_url ? "📹" : "📝"),
        b: $data.thumbColors[idx % $data.thumbColors.length],
        c: common_vendor.t(item.title),
        d: common_vendor.t($options.truncate(item.content, 30)),
        e: common_vendor.t(item.like_count || 0),
        f: common_vendor.t(((_a = item.author) == null ? void 0 : _a.nickname) || "匿名"),
        g: common_vendor.o((...args) => $options.showLoginModal && $options.showLoginModal(...args), item._id),
        h: item._id
      };
    }),
    b: common_vendor.o((...args) => $options.goPublicNotes && $options.goPublicNotes(...args), "81"),
    c: common_vendor.o((...args) => $options.goCreateNote && $options.goCreateNote(...args), "91"),
    d: common_vendor.o((...args) => $options.goMyNotes && $options.goMyNotes(...args), "79"),
    e: common_vendor.o(($event) => $options.goFeature("note"), "fd"),
    f: common_vendor.t($data.showExtras ? "收起 ▲" : "展开 ▼"),
    g: common_vendor.o(($event) => $data.showExtras = !$data.showExtras, "97"),
    h: $data.showExtras
  }, $data.showExtras ? {
    i: common_vendor.o(($event) => $options.goFeature("paint"), "2b"),
    j: common_vendor.o(($event) => $options.goFeature("community"), "ea")
  } : {}, {
    k: common_vendor.t($options.checkLogin() ? "查看全部 ›" : "登录查看全部 ›"),
    l: common_vendor.o(($event) => $options.checkLogin() ? $options.goPublicNotes() : $options.showLoginModal(), "cf"),
    m: common_vendor.f($data.previewNotes, (item, k0, i0) => {
      var _a, _b;
      return common_vendor.e({
        a: common_vendor.t(item.is_drawing ? "🎨 绘画" : item.video_url ? "📹 视频" : "📝 文字"),
        b: common_vendor.t(item.like_count || 0),
        c: common_vendor.t(item.comment_count || 0),
        d: common_vendor.t(item.title),
        e: !item.is_drawing
      }, !item.is_drawing ? {
        f: common_vendor.t($options.truncate(item.content, $options.checkLogin() ? 100 : 50))
      } : {}, {
        g: common_vendor.t((((_a = item.author) == null ? void 0 : _a.nickname) || "匿")[0]),
        h: common_vendor.t(((_b = item.author) == null ? void 0 : _b.nickname) || "匿名")
      }, !$options.checkLogin() ? {} : {}, {
        i: item._id,
        j: common_vendor.o(($event) => $options.checkLogin() ? $options.goDetail(item._id) : $options.showLoginModal(), item._id)
      });
    }),
    n: !$options.checkLogin(),
    o: !$options.checkLogin()
  }, !$options.checkLogin() ? {
    p: common_vendor.o((...args) => $options.showLoginModal && $options.showLoginModal(...args), "88")
  } : {}, {
    q: $data.showModal
  }, $data.showModal ? {
    r: common_vendor.o(($event) => $data.showModal = false, "37"),
    s: common_vendor.o((...args) => $options.goLogin && $options.goLogin(...args), "a7"),
    t: common_vendor.o(($event) => $data.showModal = false, "fc"),
    v: common_vendor.o(() => {
    }, "6c"),
    w: common_vendor.o(($event) => $data.showModal = false, "be")
  } : {}, {
    x: $data.showVipExpireModal
  }, $data.showVipExpireModal ? common_vendor.e({
    y: common_vendor.o((...args) => $options.vipDismiss && $options.vipDismiss(...args), "6d"),
    z: $data.vipExpireDays === 0
  }, $data.vipExpireDays === 0 ? {} : {}, {
    A: $data.vipExpireDays === 0
  }, $data.vipExpireDays === 0 ? {} : {
    B: common_vendor.t($data.vipExpireDays)
  }, {
    C: common_vendor.o((...args) => $options.vipRenew && $options.vipRenew(...args), "28"),
    D: common_vendor.o((...args) => $options.vipDismiss && $options.vipDismiss(...args), "87"),
    E: common_vendor.o(() => {
    }, "dd"),
    F: common_vendor.o(($event) => $data.showVipExpireModal = false, "10")
  }) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-1cf27b2a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
