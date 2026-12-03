"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const NoteForm = () => "../../components/note-form/note-form.js";
const _sfc_main = {
  components: { NoteForm },
  data() {
    return {
      isEdit: false,
      editNoteId: "",
      noteTitle: "",
      noteContent: "",
      noteImages: [],
      isPublic: false,
      saving: false
    };
  },
  onLoad(options) {
    if (!utils_request.isLogin()) {
      common_vendor.index.reLaunch({ url: "/pages/login/login" });
      return;
    }
    if (options.noteId) {
      this.isEdit = true;
      this.editNoteId = options.noteId;
      this.loadNote(options.noteId);
    }
  },
  methods: {
    async loadNote(noteId) {
      const res = await utils_request.api.noteList(noteId);
      if (res.code === 0 && res.data && res.data.length > 0) {
        const note = res.data[0];
        if (note.is_drawing && note.content) {
          try {
            const strokes = JSON.parse(note.content);
            common_vendor.index.setStorageSync("edit_draw_strokes", strokes);
            common_vendor.index.setStorageSync("edit_note_id", noteId);
            common_vendor.index.setStorageSync("edit_note_title", note.title || "");
            common_vendor.index.setStorageSync("edit_note_public", !!note.is_public);
            common_vendor.index.redirectTo({ url: "/pages/draw/draw?edit=1" });
          } catch (e) {
            this.noteTitle = note.title || "";
            this.noteContent = note.content || "";
            this.noteImages = note.images || [];
            this.noteVideoUrl = note.video_url || "";
            this.isPublic = note.is_public;
          }
          return;
        }
        this.noteTitle = note.title || "";
        this.noteContent = note.content || "";
        this.noteImages = note.images || [];
        this.isPublic = note.is_public;
      }
    },
    async saveNote() {
      if (this.saving)
        return;
      const formData = this.$refs.formRef.getFormData();
      if (!formData.title)
        return common_vendor.index.showToast({ title: "请输入标题", icon: "none" });
      this.saving = true;
      let res;
      if (this.isEdit) {
        res = await utils_request.api.noteUpdate({
          noteId: this.editNoteId,
          title: formData.title,
          content: formData.content,
          images: formData.images,
          isPublic: this.isPublic
        });
      } else {
        res = await utils_request.api.noteCreate({
          title: formData.title,
          content: formData.content,
          images: formData.images,
          isPublic: this.isPublic
        });
      }
      this.saving = false;
      if (res.code === 0) {
        common_vendor.index.showToast({ title: this.isEdit ? "更新成功" : "创建成功", icon: "success" });
        setTimeout(() => {
          getApp().globalData.noteTab = "mine";
          common_vendor.index.switchTab({ url: "/pages/note/index" });
        }, 1e3);
      } else {
        common_vendor.index.showToast({ title: res.msg || "操作失败", icon: "none" });
      }
    },
    goBack() {
      getApp().globalData.noteTab = "mine";
      common_vendor.index.switchTab({ url: "/pages/note/index" });
    }
  }
};
if (!Array) {
  const _component_NoteForm = common_vendor.resolveComponent("NoteForm");
  _component_NoteForm();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args), "ae"),
    b: common_vendor.t($data.isEdit ? "编辑笔记" : "新建笔记"),
    c: common_vendor.t($data.saving ? "保存中..." : "保存"),
    d: common_vendor.o((...args) => $options.saveNote && $options.saveNote(...args), "7b"),
    e: $data.saving,
    f: common_vendor.sr("formRef", "f663f257-0"),
    g: common_vendor.o(($event) => $data.noteTitle = $event, "df"),
    h: common_vendor.o(($event) => $data.noteContent = $event, "1f"),
    i: common_vendor.o(($event) => $data.noteImages = $event, "2c"),
    j: common_vendor.p({
      title: $data.noteTitle,
      content: $data.noteContent,
      images: $data.noteImages
    }),
    k: $data.isPublic,
    l: common_vendor.o(() => {
    }, "6f"),
    m: common_vendor.o(($event) => $data.isPublic = !$data.isPublic, "89")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-f663f257"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/note/create.js.map
