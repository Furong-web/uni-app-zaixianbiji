"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return { videoUrl: "" };
  },
  onLoad(options) {
    if (options.url) {
      this.videoUrl = decodeURIComponent(options.url);
    }
  },
  methods: {
    onError(e) {
      common_vendor.index.showToast({ title: "页面加载失败，请尝试复制链接在浏览器打开", icon: "none" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.videoUrl,
    b: common_vendor.o((...args) => $options.onError && $options.onError(...args), "3b")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-deb32cb9"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/webview/webview.js.map
