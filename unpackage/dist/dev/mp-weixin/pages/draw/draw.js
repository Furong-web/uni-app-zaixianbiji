"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      tool: "pen",
      color: "#333333",
      lineWidth: 4,
      colors: ["#333333", "#FF4D4D", "#FF8C00", "#FFD700", "#4CAF50", "#2196F3", "#9C27B0"],
      ctx: null,
      drawing: false,
      strokes: [],
      currentStroke: [],
      showSave: false,
      title: "",
      isPublic: false,
      // 编辑模式
      isEdit: false,
      editNoteId: "",
      canvasReady: false
    };
  },
  onLoad(options) {
    if (options.edit === "1") {
      this.isEdit = true;
      this.editNoteId = common_vendor.index.getStorageSync("edit_note_id") || "";
      this.title = common_vendor.index.getStorageSync("edit_note_title") || "";
      this.isPublic = !!common_vendor.index.getStorageSync("edit_note_public");
      const saved = common_vendor.index.getStorageSync("edit_draw_strokes");
      if (saved && Array.isArray(saved)) {
        this.strokes = JSON.parse(JSON.stringify(saved));
      }
    }
  },
  onReady() {
    this.initCanvas();
  },
  methods: {
    initCanvas() {
      const query = common_vendor.index.createSelectorQuery().in(this);
      query.select("#drawCanvas").fields({ node: true, size: true }).exec((res) => {
        if (!res[0])
          return;
        const canvas = res[0].node;
        const ctx = canvas.getContext("2d");
        const w = res[0].width, h = res[0].height;
        canvas.width = w;
        canvas.height = h;
        this.ctx = ctx;
        this.canvasW = w;
        this.canvasH = h;
        this.canvasReady = true;
        if (this.strokes.length > 0)
          this.redraw();
      });
    },
    onStart(e) {
      this.drawing = true;
      const p = e.touches[0];
      this.currentStroke = [{ x: p.x, y: p.y }];
    },
    onMove(e) {
      if (!this.drawing || !this.ctx)
        return;
      const p = e.touches[0];
      this.currentStroke.push({ x: p.x, y: p.y });
      this.redraw();
    },
    onEnd() {
      if (this.drawing) {
        this.drawing = false;
        if (this.currentStroke.length > 0) {
          this.strokes.push({ points: this.currentStroke, tool: this.tool, color: this.color, lineWidth: this.lineWidth });
        }
        this.currentStroke = [];
      }
    },
    redraw() {
      if (!this.ctx)
        return;
      const ctx = this.ctx;
      ctx.fillStyle = "#FFF8F0";
      ctx.fillRect(0, 0, this.canvasW, this.canvasH);
      for (const s of this.strokes) {
        this.drawStroke(ctx, s);
      }
      if (this.currentStroke.length > 0) {
        this.drawStroke(ctx, { points: this.currentStroke, tool: this.tool, color: this.color, lineWidth: this.lineWidth });
      }
    },
    drawStroke(ctx, stroke) {
      if (!stroke.points || stroke.points.length === 0)
        return;
      ctx.beginPath();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = stroke.tool === "eraser" ? "#FFF8F0" : stroke.color;
      ctx.lineWidth = stroke.tool === "eraser" ? 20 : stroke.lineWidth || 4;
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    },
    undo() {
      this.strokes.pop();
      this.redraw();
    },
    clearCanvas() {
      this.strokes = [];
      this.redraw();
    },
    saveDrawing() {
      if (this.strokes.length === 0) {
        return common_vendor.index.showToast({ title: "还没有画任何内容", icon: "none" });
      }
      if (this.isEdit) {
        this.doSave();
        return;
      }
      this.title = "";
      this.isPublic = false;
      this.showSave = true;
    },
    async doSave() {
      if (!this.title.trim()) {
        return common_vendor.index.showToast({ title: "请输入作品名称", icon: "none" });
      }
      common_vendor.index.showLoading({ title: "保存中..." });
      try {
        const json = JSON.stringify(this.strokes);
        let result;
        if (this.isEdit) {
          result = await utils_request.api.noteUpdate({
            noteId: this.editNoteId,
            title: this.title.trim(),
            content: json,
            isPublic: this.isPublic,
            videoUrl: ""
          });
        } else {
          result = await utils_request.api.noteCreate({
            title: this.title.trim(),
            content: json,
            isPublic: this.isPublic,
            isDrawing: true
          });
        }
        common_vendor.index.hideLoading();
        common_vendor.index.removeStorageSync("edit_draw_strokes");
        common_vendor.index.removeStorageSync("edit_note_id");
        common_vendor.index.removeStorageSync("edit_note_title");
        common_vendor.index.removeStorageSync("edit_note_public");
        if (result.code === 0) {
          common_vendor.index.showToast({ title: this.isEdit ? "更新成功" : "保存成功", icon: "success" });
          setTimeout(() => {
            getApp().globalData.noteTab = "mine";
            common_vendor.index.switchTab({ url: "/pages/note/index" });
          }, 800);
        } else {
          common_vendor.index.showToast({ title: result.msg, icon: "none" });
        }
      } catch (e) {
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({ title: "保存失败", icon: "none" });
      }
    },
    goBack() {
      common_vendor.index.removeStorageSync("edit_draw_strokes");
      common_vendor.index.removeStorageSync("edit_note_id");
      common_vendor.index.removeStorageSync("edit_note_title");
      common_vendor.index.removeStorageSync("edit_note_public");
      getApp().globalData.noteTab = "mine";
      common_vendor.index.switchTab({ url: "/pages/note/index" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.tool === "pen" ? 1 : "",
    b: common_vendor.o(($event) => $data.tool = "pen", "2a"),
    c: $data.tool === "eraser" ? 1 : "",
    d: common_vendor.o(($event) => $data.tool = "eraser", "e1"),
    e: common_vendor.f($data.colors, (c, k0, i0) => {
      return {
        a: c,
        b: c,
        c: $data.color === c ? 1 : "",
        d: common_vendor.o(($event) => $data.color = c, c)
      };
    }),
    f: common_vendor.o((...args) => $options.undo && $options.undo(...args), "88"),
    g: common_vendor.o((...args) => $options.clearCanvas && $options.clearCanvas(...args), "76"),
    h: common_vendor.o((...args) => $options.onStart && $options.onStart(...args), "52"),
    i: common_vendor.o((...args) => $options.onMove && $options.onMove(...args), "15"),
    j: common_vendor.o((...args) => $options.onEnd && $options.onEnd(...args), "bf"),
    k: common_vendor.o((...args) => $options.goBack && $options.goBack(...args), "13"),
    l: common_vendor.o((...args) => $options.saveDrawing && $options.saveDrawing(...args), "ed"),
    m: $data.showSave
  }, $data.showSave ? {
    n: $data.title,
    o: common_vendor.o(($event) => $data.title = $event.detail.value, "b3"),
    p: $data.isPublic,
    q: common_vendor.o(($event) => $data.isPublic = $event.detail.value, "a1"),
    r: common_vendor.o(($event) => $data.showSave = false, "46"),
    s: common_vendor.o((...args) => $options.doSave && $options.doSave(...args), "6e"),
    t: common_vendor.o(() => {
    }, "9e"),
    v: common_vendor.o(($event) => $data.showSave = false, "dc")
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-522d40ef"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/draw/draw.js.map
