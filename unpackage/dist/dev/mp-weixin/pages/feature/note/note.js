"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_request = require("../../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      features: [
        { icon: "🏷️", name: "标签分类" },
        { icon: "🔍", name: "全文搜索" },
        { icon: "📤", name: "一键分享" },
        { icon: "🎨", name: "手绘风格" },
        { icon: "📹", name: "视频关联" },
        { icon: "🌟", name: "热门推荐" }
      ]
    };
  },
  methods: {
    checkLogin() {
      if (!utils_request.isLogin()) {
        common_vendor.index.showModal({ title: "提示", content: "请先登录后再使用", success: () => common_vendor.index.reLaunch({ url: "/pages/login/login" }) });
        return false;
      }
      return true;
    },
    goCreate() {
      if (!this.checkLogin())
        return;
      common_vendor.index.navigateTo({ url: "/pages/note/create" });
    },
    goCreateVideo() {
      if (!this.checkLogin())
        return;
      common_vendor.index.navigateTo({ url: "/pages/note/create" });
    },
    goBack() {
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args), "8a"),
    b: common_vendor.o((...args) => $options.goCreate && $options.goCreate(...args), "79"),
    c: common_vendor.o((...args) => $options.goCreate && $options.goCreate(...args), "fc"),
    d: common_vendor.o((...args) => $options.goCreateVideo && $options.goCreateVideo(...args), "76"),
    e: common_vendor.f($data.features, (f, k0, i0) => {
      return {
        a: common_vendor.t(f.icon),
        b: common_vendor.t(f.name),
        c: f.name
      };
    }),
    f: common_vendor.o((...args) => $options.goCreate && $options.goCreate(...args), "e5")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-08d35be9"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/feature/note/note.js.map
