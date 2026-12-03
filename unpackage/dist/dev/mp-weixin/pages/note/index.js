"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      activeTab: "new",
      // 我的笔记
      myNotes: [],
      mineFilter: "all",
      minePage: 1,
      mineLoading: false,
      mineNoMore: false,
      // 公开笔记
      publicNotes: [],
      publicOrder: "hot",
      publicPage: 1,
      publicLoading: false,
      publicNoMore: false,
      // 弹窗
      showModal: false,
      avatarColors: ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8", "#F7DC6F", "#BB8FCE", "#85C1E9"]
    };
  },
  onShow() {
    const app = getApp();
    const targetTab = app.globalData.noteTab;
    if (targetTab === "new") {
      this.activeTab = "new";
    } else if (targetTab === "mine" || targetTab === "private") {
      this.activeTab = "mine";
      this.mineFilter = targetTab === "private" ? "private" : "all";
      this.loadMyNotes();
    } else if (targetTab === "public") {
      this.activeTab = "public";
      this.loadPublicNotes();
    }
    app.globalData.noteTab = "";
    if (!targetTab) {
      if (this.activeTab === "mine")
        this.loadMyNotes();
      else if (this.activeTab === "public")
        this.loadPublicNotes();
    }
  },
  methods: {
    // 新建
    goCreate() {
      if (!utils_request.isLogin()) {
        this.showModal = true;
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/note/create" });
    },
    goDraw() {
      if (!utils_request.isLogin()) {
        this.showModal = true;
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/draw/draw" });
    },
    // 我的笔记
    async loadMyNotes() {
      this.minePage = 1;
      this.mineNoMore = false;
      this.mineLoading = true;
      const res = await utils_request.api.noteList();
      this.mineLoading = false;
      if (res.code === 0 && res.data) {
        let notes = res.data;
        if (this.mineFilter === "public")
          notes = notes.filter((n) => n.is_public);
        else if (this.mineFilter === "private")
          notes = notes.filter((n) => !n.is_public);
        this.myNotes = notes;
      }
    },
    loadMoreMine() {
    },
    // 公开笔记
    async loadPublicNotes() {
      this.publicPage = 1;
      this.publicNoMore = false;
      this.publicLoading = true;
      const fn = this.publicOrder === "hot" ? utils_request.api.noteHot : utils_request.api.noteLatest;
      const res = await fn(this.publicPage);
      this.publicLoading = false;
      if (res.code === 0) {
        this.publicNotes = res.data || [];
      }
    },
    loadMorePublic() {
      if (this.publicLoading || this.publicNoMore)
        return;
      this.publicPage++;
      this.publicLoading = true;
      const fn = this.publicOrder === "hot" ? utils_request.api.noteHot : utils_request.api.noteLatest;
      fn(this.publicPage).then((res) => {
        this.publicLoading = false;
        if (res.code === 0 && res.data) {
          this.publicNotes = [...this.publicNotes, ...res.data];
          if (res.data.length < 10)
            this.publicNoMore = true;
        }
      });
    },
    goDetail(id) {
      if (!utils_request.isLogin()) {
        this.showModal = true;
        return;
      }
      common_vendor.index.navigateTo({ url: "/pages/note/note?noteId=" + id });
    },
    async toggleLike(item, e) {
      if (!utils_request.isLogin()) {
        this.showModal = true;
        return;
      }
      const res = await utils_request.api.likeToggle(item._id);
      if (res.code === 0 && res.data) {
        item._liked = res.data.liked;
        item.like_count = res.data.like_count;
      } else if (res.code === 0) {
        item._liked = !item._liked;
        item.like_count = (item.like_count || 0) + (item._liked ? 1 : -1);
      }
    },
    shareItem(item) {
      if (!utils_request.isLogin()) {
        this.showModal = true;
        return;
      }
      common_vendor.index.setClipboardData({
        data: "📝 " + item.title + " 来自创意笔记",
        success: () => common_vendor.index.showToast({ title: "已复制，可分享给好友", icon: "none" })
      });
    },
    previewFeedImages(item, idx) {
      if (item.images && item.images.length > 0) {
        common_vendor.index.previewImage({
          urls: item.images,
          current: item.images[idx]
        });
      }
    },
    goLogin() {
      this.showModal = false;
      common_vendor.index.reLaunch({ url: "/pages/login/login" });
    },
    formatTime(ts) {
      if (!ts)
        return "";
      const d = new Date(ts);
      const pad = (n) => String(n).padStart(2, "0");
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    },
    truncate(s, n) {
      return s && s.length > n ? s.slice(0, n) + "..." : s || "";
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.activeTab === "new" ? 1 : "",
    b: common_vendor.o(($event) => $data.activeTab = "new", "6c"),
    c: $data.activeTab === "mine" ? 1 : "",
    d: common_vendor.o(($event) => {
      $data.activeTab = "mine";
      $options.loadMyNotes();
    }, "7c"),
    e: $data.activeTab === "public" ? 1 : "",
    f: common_vendor.o(($event) => {
      $data.activeTab = "public";
      $options.loadPublicNotes();
    }, "53"),
    g: $data.activeTab === "new"
  }, $data.activeTab === "new" ? {
    h: common_vendor.o((...args) => $options.goCreate && $options.goCreate(...args), "e1"),
    i: common_vendor.o((...args) => $options.goDraw && $options.goDraw(...args), "79")
  } : {}, {
    j: $data.activeTab === "mine"
  }, $data.activeTab === "mine" ? common_vendor.e({
    k: common_vendor.t($data.myNotes.length),
    l: $data.mineFilter === "all" ? 1 : "",
    m: common_vendor.o(($event) => {
      $data.mineFilter = "all";
      $options.loadMyNotes();
    }, "92"),
    n: $data.mineFilter === "public" ? 1 : "",
    o: common_vendor.o(($event) => {
      $data.mineFilter = "public";
      $options.loadMyNotes();
    }, "15"),
    p: $data.mineFilter === "private" ? 1 : "",
    q: common_vendor.o(($event) => {
      $data.mineFilter = "private";
      $options.loadMyNotes();
    }, "d3"),
    r: $data.myNotes.length === 0
  }, $data.myNotes.length === 0 ? {} : {}, {
    s: common_vendor.f($data.myNotes, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.is_drawing ? "🎨" : item.video_url ? "📹" : "📝"),
        b: common_vendor.t(item.title),
        c: common_vendor.t($options.formatTime(item.created_at)),
        d: common_vendor.t(item.is_public ? "🌐 公开" : "🔒 私有"),
        e: item.is_public ? 1 : "",
        f: item._id,
        g: common_vendor.o(($event) => $options.goDetail(item._id), item._id)
      };
    }),
    t: $data.mineLoading
  }, $data.mineLoading ? {} : {}, {
    v: _ctx.mineScrollTop,
    w: common_vendor.o((...args) => $options.loadMoreMine && $options.loadMoreMine(...args), "61")
  }) : {}, {
    x: $data.activeTab === "public"
  }, $data.activeTab === "public" ? common_vendor.e({
    y: $data.publicOrder === "hot" ? 1 : "",
    z: common_vendor.o(($event) => {
      $data.publicOrder = "hot";
      $options.loadPublicNotes();
    }, "e8"),
    A: $data.publicOrder === "latest" ? 1 : "",
    B: common_vendor.o(($event) => {
      $data.publicOrder = "latest";
      $options.loadPublicNotes();
    }, "b8"),
    C: $data.publicNotes.length === 0
  }, $data.publicNotes.length === 0 ? {} : {}, {
    D: common_vendor.f($data.publicNotes, (item, k0, i0) => {
      var _a, _b, _c, _d, _e;
      return common_vendor.e({
        a: (_a = item.author) == null ? void 0 : _a.avatar
      }, ((_b = item.author) == null ? void 0 : _b.avatar) ? {
        b: item.author.avatar
      } : {
        c: common_vendor.t((((_c = item.author) == null ? void 0 : _c.nickname) || "匿")[0])
      }, {
        d: ((_d = item.author) == null ? void 0 : _d.avatar) ? "transparent" : $data.avatarColors[$data.publicNotes.indexOf(item) % $data.avatarColors.length],
        e: common_vendor.t(((_e = item.author) == null ? void 0 : _e.nickname) || "匿名"),
        f: common_vendor.t($options.formatTime(item.created_at)),
        g: common_vendor.t(item.is_drawing ? "🎨 绘画" : "📝 笔记"),
        h: common_vendor.t(item.title),
        i: !item.is_drawing && item.content
      }, !item.is_drawing && item.content ? {
        j: common_vendor.t($options.truncate(item.content, 120))
      } : {}, {
        k: item.images && item.images.length > 0
      }, item.images && item.images.length > 0 ? common_vendor.e({
        l: common_vendor.f(item.images.slice(0, 3), (img, idx, i1) => {
          return {
            a: idx,
            b: img,
            c: common_vendor.o(($event) => $options.previewFeedImages(item, idx), idx)
          };
        }),
        m: item.images.length > 3
      }, item.images.length > 3 ? {
        n: common_vendor.t(item.images.length - 3)
      } : {}) : {}, {
        o: item.is_drawing
      }, item.is_drawing ? common_vendor.e({
        p: item.cover_image
      }, item.cover_image ? {
        q: item.cover_image
      } : {}) : {}, {
        r: common_vendor.t(item._liked ? "❤️" : "🤍"),
        s: common_vendor.t(item.like_count || 0),
        t: item._liked ? 1 : "",
        v: common_vendor.o(($event) => $options.toggleLike(item, $event), item._id),
        w: common_vendor.t(item.comment_count || 0),
        x: common_vendor.o(($event) => $options.goDetail(item._id), item._id),
        y: common_vendor.o(($event) => $options.shareItem(item), item._id),
        z: item._id,
        A: common_vendor.o(($event) => $options.goDetail(item._id), item._id)
      });
    }),
    E: $data.publicLoading
  }, $data.publicLoading ? {} : {}, {
    F: _ctx.publicScrollTop,
    G: common_vendor.o((...args) => $options.loadMorePublic && $options.loadMorePublic(...args), "87")
  }) : {}, {
    H: $data.showModal
  }, $data.showModal ? {
    I: common_vendor.o((...args) => $options.goLogin && $options.goLogin(...args), "cd"),
    J: common_vendor.o(($event) => $data.showModal = false, "e8"),
    K: common_vendor.o(() => {
    }, "ea"),
    L: common_vendor.o(($event) => $data.showModal = false, "4d")
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-fbfe11c7"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/note/index.js.map
