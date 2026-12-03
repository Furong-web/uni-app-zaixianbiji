"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      isVideoList: false,
      videoNotes: [],
      noteId: "",
      note: {},
      liked: false,
      favorited: false,
      comments: [],
      commentText: "",
      showPublish: false,
      drawStrokes: null,
      drawingImage: "",
      showDrawingZoom: false,
      isAuthor: false,
      zoomScale: 1,
      zoomStartDist: 0,
      zoomTranslateX: 0,
      zoomTranslateY: 0,
      zoomLastTouch: null
    };
  },
  onLoad(options) {
    if (!utils_request.isLogin()) {
      common_vendor.index.reLaunch({ url: "/pages/login/login" });
      return;
    }
    if (options.filter === "video") {
      this.isVideoList = true;
      this.loadVideoNotes();
    } else {
      this.noteId = options.noteId || "";
      if (this.noteId) {
        this.loadNote();
        this.loadComments();
      } else {
        common_vendor.index.navigateBack({ delta: 1 });
      }
    }
  },
  // 抖音小程序原生分享配置
  onShareAppMessage() {
    if (this.note.title) {
      return {
        title: this.note.title,
        content: this.note.content ? this.note.content.slice(0, 100) : "来自创意笔记",
        imageUrl: this.note.cover_image || "",
        path: "/pages/note/note?noteId=" + this.noteId
      };
    }
    return { title: "创意笔记", path: "/pages/index/index" };
  },
  methods: {
    async loadVideoNotes() {
      const res = await utils_request.api.noteList();
      if (res.code === 0 && res.data) {
        this.videoNotes = res.data.filter((n) => n.video_url);
      }
    },
    async deleteNote(noteId) {
      common_vendor.index.showModal({
        title: "删除视频笔记",
        content: "确定要删除这条视频笔记吗？",
        success: async (res) => {
          if (res.confirm) {
            const result = await utils_request.api.noteDelete(noteId);
            if (result.code === 0) {
              common_vendor.index.showToast({ title: "已删除", icon: "success" });
              this.loadVideoNotes();
            } else {
              common_vendor.index.showToast({ title: result.msg, icon: "none" });
            }
          }
        }
      });
    },
    async loadNote() {
      const res = await utils_request.api.noteList(this.noteId);
      if (res.code === 0 && res.data && res.data.length > 0) {
        this.note = res.data[0];
        const userInfo = common_vendor.index.getStorageSync("userInfo");
        const uid = (userInfo == null ? void 0 : userInfo.userId) || "";
        this.isAuthor = !!uid && (this.note.user_id === uid || this.note.user_id === "mock_user");
        if (this.note.is_drawing && this.note.content) {
          try {
            this.drawStrokes = JSON.parse(this.note.content);
          } catch (e) {
          }
          if (this.drawStrokes)
            this.$nextTick(() => this.renderDrawing());
        }
      }
    },
    renderDrawing() {
      if (!this.drawStrokes || !Array.isArray(this.drawStrokes) || this.drawStrokes.length === 0)
        return;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const stroke of this.drawStrokes) {
        if (!stroke.points)
          continue;
        for (const p of stroke.points) {
          if (p.x < minX)
            minX = p.x;
          if (p.x > maxX)
            maxX = p.x;
          if (p.y < minY)
            minY = p.y;
          if (p.y > maxY)
            maxY = p.y;
        }
      }
      if (minX === Infinity)
        return;
      const margin = 30;
      minX = Math.max(0, minX - margin);
      minY = Math.max(0, minY - margin);
      maxX = maxX + margin;
      maxY = maxY + margin;
      const W = Math.ceil(maxX - minX);
      const H = Math.ceil(maxY - minY);
      try {
        if (typeof window !== "undefined") {
          const offCanvas = document.createElement("canvas");
          offCanvas.width = W;
          offCanvas.height = H;
          const ctx = offCanvas.getContext("2d");
          ctx.fillStyle = "#FFF8F0";
          ctx.fillRect(0, 0, W, H);
          ctx.save();
          ctx.translate(-minX, -minY);
          for (const stroke of this.drawStrokes) {
            if (!stroke.points || stroke.points.length === 0)
              continue;
            ctx.beginPath();
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.strokeStyle = stroke.tool === "eraser" ? "#FFF8F0" : stroke.color || "#333";
            ctx.lineWidth = stroke.tool === "eraser" ? 20 : stroke.lineWidth || 4;
            ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
            for (let i = 1; i < stroke.points.length; i++) {
              ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
            }
            ctx.stroke();
          }
          ctx.restore();
          this.drawingImage = offCanvas.toDataURL("image/png");
        } else {
          this.renderDrawingFallback(W, H, minX, minY);
        }
      } catch (e) {
        common_vendor.index.__f__("log", "at pages/note/note.vue:309", "绘制失败", e);
      }
    },
    renderDrawingFallback(W, H, minX, minY) {
      const query = common_vendor.index.createSelectorQuery().in(this);
      query.select("#previewCanvas").fields({ node: true, size: true }).exec((res) => {
        if (!res[0] || !res[0].node)
          return;
        const canvas = res[0].node;
        const ctx = canvas.getContext("2d");
        canvas.width = W;
        canvas.height = H;
        ctx.fillStyle = "#FFF8F0";
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.translate(-minX, -minY);
        for (const stroke of this.drawStrokes) {
          if (!stroke.points || stroke.points.length === 0)
            continue;
          ctx.beginPath();
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.strokeStyle = stroke.tool === "eraser" ? "#FFF8F0" : stroke.color || "#333";
          ctx.lineWidth = stroke.tool === "eraser" ? 20 : stroke.lineWidth || 4;
          ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
          for (let i = 1; i < stroke.points.length; i++) {
            ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
          }
          ctx.stroke();
        }
        ctx.restore();
        common_vendor.index.canvasToTempFilePath({ canvas, success: (r) => {
          this.drawingImage = r.tempFilePath;
        } }, this);
      });
    },
    async loadComments() {
      const res = await utils_request.api.commentList(this.noteId, 1);
      if (res.code === 0)
        this.comments = res.data || [];
    },
    async toggleLike() {
      const res = await utils_request.api.likeToggle(this.noteId);
      if (res.code === 0) {
        this.liked = res.data.liked;
        this.note.like_count = res.data.like_count;
      }
    },
    async toggleFavorite() {
      const res = await utils_request.api.favoriteToggle(this.noteId);
      if (res.code === 0)
        this.favorited = res.data.favorited;
    },
    async sendComment() {
      if (!this.commentText.trim())
        return;
      const res = await utils_request.api.commentCreate(this.noteId, this.commentText.trim());
      if (res.code === 0) {
        this.commentText = "";
        common_vendor.index.showToast({ title: "评论成功", icon: "success" });
        this.loadComments();
        this.note.comment_count = (this.note.comment_count || 0) + 1;
      } else {
        common_vendor.index.showToast({ title: res.msg, icon: "none" });
      }
    },
    scrollToComment() {
      common_vendor.index.createSelectorQuery().in(this).select("#commentArea").boundingClientRect().exec((res) => {
        if (res[0])
          common_vendor.index.pageScrollTo({ scrollTop: res[0].top, duration: 300 });
      });
    },
    async publishToPublic() {
      const res = await utils_request.api.noteUpdate({ noteId: this.noteId, title: this.note.title, content: this.note.content, isPublic: true });
      if (res.code === 0) {
        this.note.is_public = true;
        common_vendor.index.showToast({ title: "已发布到公开社区", icon: "success" });
        this.showPublish = false;
      } else {
        common_vendor.index.showToast({ title: res.msg, icon: "none" });
      }
    },
    shareToDouyin() {
      common_vendor.index.showToast({ title: "请点击右上角分享到抖音", icon: "none" });
      this.showPublish = false;
    },
    copyLink() {
      common_vendor.index.setClipboardData({ data: "创意笔记：" + this.note.title });
      common_vendor.index.showToast({ title: "已复制", icon: "none" });
      this.showPublish = false;
    },
    goEdit() {
      common_vendor.index.navigateTo({ url: "/pages/note/create?noteId=" + this.noteId });
    },
    async confirmDelete() {
      common_vendor.index.showModal({
        title: "删除笔记",
        content: "确定要删除这条笔记吗？",
        success: async (res) => {
          if (res.confirm) {
            const result = await utils_request.api.noteDelete(this.noteId);
            if (result.code === 0) {
              common_vendor.index.showToast({ title: "已删除", icon: "success" });
              setTimeout(() => common_vendor.index.navigateBack(), 800);
            } else {
              common_vendor.index.showToast({ title: result.msg, icon: "none" });
            }
          }
        }
      });
    },
    async togglePublic() {
      const res = await utils_request.api.noteUpdate({ noteId: this.noteId, title: this.note.title, content: this.note.content, isPublic: !this.note.is_public });
      if (res.code === 0) {
        this.note.is_public = !this.note.is_public;
        common_vendor.index.showToast({ title: this.note.is_public ? "已设为公开" : "已设为私有", icon: "success" });
      } else {
        common_vendor.index.showToast({ title: res.msg, icon: "none" });
      }
    },
    previewCoverImage() {
      if (this.note.cover_image) {
        this.drawingImage = this.note.cover_image;
        this.openDrawingPreview();
      }
    },
    previewNoteImages(idx) {
      if (this.note.images && this.note.images.length > 0) {
        common_vendor.index.previewImage({
          urls: this.note.images,
          current: this.note.images[idx]
        });
      }
    },
    openDrawingPreview() {
      if (this.drawingImage) {
        this.showDrawingZoom = true;
        this.zoomScale = 1;
        this.zoomTranslateX = 0;
        this.zoomTranslateY = 0;
      }
    },
    closeDrawingPreview() {
      this.showDrawingZoom = false;
    },
    zoomTouchStart(e) {
      const touches = e.touches;
      if (touches.length === 2) {
        const dx = touches[0].x - touches[1].x;
        const dy = touches[0].y - touches[1].y;
        this.zoomStartDist = Math.sqrt(dx * dx + dy * dy);
      } else if (touches.length === 1) {
        this.zoomLastTouch = { x: touches[0].x, y: touches[0].y };
      }
    },
    zoomTouchMove(e) {
      const touches = e.touches;
      if (touches.length === 2) {
        const dx = touches[0].x - touches[1].x;
        const dy = touches[0].y - touches[1].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (this.zoomStartDist > 0) {
          const scaleDelta = dist / this.zoomStartDist;
          this.zoomScale = Math.max(0.5, Math.min(5, this.zoomScale * scaleDelta));
          this.zoomStartDist = dist;
        }
      } else if (touches.length === 1 && this.zoomLastTouch) {
        const dx = touches[0].x - this.zoomLastTouch.x;
        const dy = touches[0].y - this.zoomLastTouch.y;
        this.zoomTranslateX += dx;
        this.zoomTranslateY += dy;
        this.zoomLastTouch = { x: touches[0].x, y: touches[0].y };
      }
    },
    zoomTouchEnd(e) {
      this.zoomStartDist = 0;
      this.zoomLastTouch = null;
    },
    goDetail(id) {
      common_vendor.index.navigateTo({ url: "/pages/note/note?noteId=" + id });
    },
    goProfile() {
      if (this.note.user_id)
        common_vendor.index.navigateTo({ url: "/pages/profile/profile?authorId=" + this.note.user_id });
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
  var _a;
  return common_vendor.e({
    a: $data.isVideoList
  }, $data.isVideoList ? common_vendor.e({
    b: common_vendor.t($data.videoNotes.length),
    c: $data.videoNotes.length === 0
  }, $data.videoNotes.length === 0 ? {} : {}, {
    d: common_vendor.f($data.videoNotes, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.title),
        b: common_vendor.t($options.truncate(item.video_url, 30)),
        c: common_vendor.t($options.formatTime(item.created_at)),
        d: common_vendor.o(($event) => $options.deleteNote(item._id), item._id),
        e: item._id,
        f: common_vendor.o(($event) => $options.goDetail(item._id), item._id)
      };
    })
  }) : common_vendor.e({
    e: common_vendor.t($data.note.title),
    f: common_vendor.t(((_a = $data.note.author) == null ? void 0 : _a.nickname) || "匿名"),
    g: common_vendor.o((...args) => $options.goProfile && $options.goProfile(...args), "a6"),
    h: common_vendor.t($options.formatTime($data.note.created_at)),
    i: $data.note.is_drawing
  }, $data.note.is_drawing ? {} : {}, {
    j: !$data.note.is_drawing
  }, !$data.note.is_drawing ? {
    k: common_vendor.t($data.note.content)
  } : {}, {
    l: $data.note.images && $data.note.images.length > 0
  }, $data.note.images && $data.note.images.length > 0 ? {
    m: common_vendor.f($data.note.images, (img, idx, i0) => {
      return {
        a: idx,
        b: img,
        c: common_vendor.o(($event) => $options.previewNoteImages(idx), idx)
      };
    })
  } : common_vendor.e({
    n: $data.drawStrokes && $data.drawingImage
  }, $data.drawStrokes && $data.drawingImage ? {
    o: $data.drawingImage,
    p: common_vendor.o((...args) => $options.openDrawingPreview && $options.openDrawingPreview(...args), "77")
  } : $data.note.cover_image ? {
    r: $data.note.cover_image,
    s: common_vendor.o((...args) => $options.previewCoverImage && $options.previewCoverImage(...args), "c3")
  } : {}, {
    q: $data.note.cover_image
  }), {
    t: common_vendor.t($data.liked ? "已赞" : "点赞"),
    v: common_vendor.t($data.note.like_count || 0),
    w: $data.liked ? 1 : "",
    x: common_vendor.o((...args) => $options.toggleLike && $options.toggleLike(...args), "f1"),
    y: common_vendor.t($data.favorited ? "已收藏" : "收藏"),
    z: $data.favorited ? 1 : "",
    A: common_vendor.o((...args) => $options.toggleFavorite && $options.toggleFavorite(...args), "1e"),
    B: common_vendor.t($data.note.comment_count || 0),
    C: common_vendor.o((...args) => $options.scrollToComment && $options.scrollToComment(...args), "1d"),
    D: common_vendor.t($data.note.is_public ? "🌐 已发布" : "🚀 发布"),
    E: $data.note.is_public ? 1 : "",
    F: common_vendor.o(($event) => $data.showPublish = true, "1c"),
    G: common_vendor.o((...args) => $options.goEdit && $options.goEdit(...args), "a7"),
    H: common_vendor.o((...args) => $options.confirmDelete && $options.confirmDelete(...args), "10"),
    I: common_vendor.t($data.note.is_public ? "🔒 设为私有" : "🌐 设为公开"),
    J: common_vendor.o((...args) => $options.togglePublic && $options.togglePublic(...args), "77"),
    K: common_vendor.t($data.note.comment_count || 0),
    L: $data.comments.length === 0
  }, $data.comments.length === 0 ? {} : {}, {
    M: common_vendor.f($data.comments, (c, k0, i0) => {
      var _a2, _b;
      return {
        a: common_vendor.t(((_a2 = c.user) == null ? void 0 : _a2.nickname) ? c.user.nickname[0] : "?"),
        b: common_vendor.t(((_b = c.user) == null ? void 0 : _b.nickname) || "匿名"),
        c: common_vendor.t(c.content),
        d: common_vendor.t($options.formatTime(c.created_at)),
        e: c._id
      };
    }),
    N: common_vendor.o((...args) => $options.sendComment && $options.sendComment(...args), "8f"),
    O: $data.commentText,
    P: common_vendor.o(($event) => $data.commentText = $event.detail.value, "ed"),
    Q: common_vendor.o((...args) => $options.sendComment && $options.sendComment(...args), "36")
  }), {
    R: $data.showPublish
  }, $data.showPublish ? common_vendor.e({
    S: $data.note.is_public
  }, $data.note.is_public ? {} : {}, {
    T: !$data.note.is_public
  }, !$data.note.is_public ? {
    U: common_vendor.o((...args) => $options.publishToPublic && $options.publishToPublic(...args), "53")
  } : {}, {
    V: common_vendor.o((...args) => $options.shareToDouyin && $options.shareToDouyin(...args), "28"),
    W: common_vendor.o((...args) => $options.copyLink && $options.copyLink(...args), "b0"),
    X: common_vendor.o(($event) => $data.showPublish = false, "14"),
    Y: common_vendor.o(() => {
    }, "f4"),
    Z: common_vendor.o(($event) => $data.showPublish = false, "74")
  }) : {}, {
    aa: $data.showDrawingZoom
  }, $data.showDrawingZoom ? common_vendor.e({
    ab: common_vendor.o((...args) => $options.closeDrawingPreview && $options.closeDrawingPreview(...args), "a7"),
    ac: $data.drawingImage
  }, $data.drawingImage ? {
    ad: $data.drawingImage,
    ae: "scale(" + $data.zoomScale + ") translate(" + $data.zoomTranslateX + "px, " + $data.zoomTranslateY + "px)",
    af: common_vendor.o((...args) => $options.zoomTouchStart && $options.zoomTouchStart(...args), "d7"),
    ag: common_vendor.o((...args) => $options.zoomTouchMove && $options.zoomTouchMove(...args), "2f"),
    ah: common_vendor.o((...args) => $options.zoomTouchEnd && $options.zoomTouchEnd(...args), "f9")
  } : {}, {
    ai: common_vendor.o(() => {
    }, "6d"),
    aj: common_vendor.o((...args) => $options.closeDrawingPreview && $options.closeDrawingPreview(...args), "ad")
  }) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-f9d84dbe"]]);
_sfc_main.__runtimeHooks = 2;
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/note/note.js.map
