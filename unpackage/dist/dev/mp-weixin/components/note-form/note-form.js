"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  name: "NoteForm",
  props: {
    title: { type: String, default: "" },
    content: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    images: { type: Array, default: () => [] },
    textareaHeight: { type: String, default: "40vh" }
  },
  emits: ["update:title", "update:content", "update:videoUrl", "update:images"],
  data() {
    return {
      innerTitle: this.title,
      innerContent: this.content,
      innerImages: this.images && Array.isArray(this.images) ? [...this.images] : []
    };
  },
  watch: {
    title(val) {
      this.innerTitle = val;
    },
    content(val) {
      this.innerContent = val;
    },
    images(val) {
      this.innerImages = Array.isArray(val) ? [...val] : [];
    }
  },
  methods: {
    emitChange() {
      this.$emit("update:title", this.innerTitle);
      this.$emit("update:content", this.innerContent);
      this.$emit("update:videoUrl", "");
    },
    chooseImage() {
      common_vendor.index.chooseImage({
        count: 9 - this.innerImages.length,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          const tempFiles = res.tempFilePaths;
          tempFiles.forEach((filePath) => {
            this.fileToBase64(filePath);
          });
        },
        fail: (err) => {
          if (err.errMsg.indexOf("cancel") === -1) {
            common_vendor.index.showToast({ title: "选择图片失败", icon: "none" });
          }
        }
      });
    },
    fileToBase64(filePath) {
      common_vendor.index.showLoading({ title: "处理中..." });
      if (typeof window !== "undefined") {
        fetch(filePath).then((res) => res.blob()).then((blob) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            this.innerImages.push(e.target.result);
            this.$emit("update:images", [...this.innerImages]);
            common_vendor.index.hideLoading();
          };
          reader.onerror = () => {
            common_vendor.index.hideLoading();
            this.innerImages.push(filePath);
            this.$emit("update:images", [...this.innerImages]);
          };
          reader.readAsDataURL(blob);
        }).catch(() => {
          common_vendor.index.hideLoading();
          this.innerImages.push(filePath);
          this.$emit("update:images", [...this.innerImages]);
        });
        return;
      }
      const fs = common_vendor.index.getFileSystemManager();
      fs.readFile({
        filePath,
        encoding: "base64",
        success: (res) => {
          const ext = filePath.split(".").pop().toLowerCase() || "jpg";
          const mimeType = ext === "png" ? "image/png" : ext === "gif" ? "image/gif" : "image/jpeg";
          const base64 = `data:${mimeType};base64,${res.data}`;
          this.innerImages.push(base64);
          this.$emit("update:images", [...this.innerImages]);
          common_vendor.index.hideLoading();
        },
        fail: () => {
          common_vendor.index.hideLoading();
          this.innerImages.push(filePath);
          this.$emit("update:images", [...this.innerImages]);
          common_vendor.index.showToast({ title: "已添加图片（临时路径）", icon: "none" });
        }
      });
    },
    removeImage(idx) {
      this.innerImages.splice(idx, 1);
      this.$emit("update:images", [...this.innerImages]);
    },
    previewImage(idx) {
      common_vendor.index.previewImage({
        urls: this.innerImages,
        current: this.innerImages[idx]
      });
    },
    getFormData() {
      return {
        title: this.innerTitle.trim(),
        content: this.innerContent,
        videoUrl: "",
        images: [...this.innerImages]
      };
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o([($event) => $data.innerTitle = $event.detail.value, (...args) => $options.emitChange && $options.emitChange(...args)], "00"),
    b: $data.innerTitle,
    c: $props.textareaHeight,
    d: common_vendor.o([($event) => $data.innerContent = $event.detail.value, (...args) => $options.emitChange && $options.emitChange(...args)], "2d"),
    e: $data.innerContent,
    f: common_vendor.f($data.innerImages, (img, idx, i0) => {
      return {
        a: img,
        b: common_vendor.o(($event) => $options.previewImage(idx), idx),
        c: common_vendor.o(($event) => $options.removeImage(idx), idx),
        d: idx
      };
    }),
    g: $data.innerImages.length < 9
  }, $data.innerImages.length < 9 ? {
    h: common_vendor.t($data.innerImages.length === 0 ? "上传图片" : ""),
    i: common_vendor.o((...args) => $options.chooseImage && $options.chooseImage(...args), "b2")
  } : {}, {
    j: $data.innerImages.length > 0
  }, $data.innerImages.length > 0 ? {
    k: common_vendor.t($data.innerImages.length)
  } : {});
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-ae415c0a"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/note-form/note-form.js.map
