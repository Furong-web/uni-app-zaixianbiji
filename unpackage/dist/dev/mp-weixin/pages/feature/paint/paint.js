"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_request = require("../../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      colors: ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8", "#F7DC6F"],
      drawNames: ["风景", "动物", "抽象", "手绘"]
    };
  },
  methods: {
    startDrawing() {
      if (!utils_request.isLogin())
        return common_vendor.index.showModal({ title: "提示", content: "请先登录后再使用绘画功能", success: () => common_vendor.index.reLaunch({ url: "/pages/login/login" }) });
      common_vendor.index.navigateTo({ url: "/pages/draw/draw" });
    },
    goBack() {
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args), "84"),
    b: common_vendor.f(4, (i, k0, i0) => {
      return {
        a: common_vendor.f(3, (j, k1, i1) => {
          return {
            a: j,
            b: $data.colors[(i + j) % $data.colors.length],
            c: "rotate(" + (j * 20 + i * 10) + "deg)"
          };
        }),
        b: common_vendor.t($data.drawNames[i - 1]),
        c: i
      };
    }),
    c: common_vendor.o((...args) => $options.startDrawing && $options.startDrawing(...args), "f2")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-fdae3c10"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/feature/paint/paint.js.map
