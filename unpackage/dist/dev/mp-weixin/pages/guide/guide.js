"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      current: 0
    };
  },
  methods: {
    onSwiperChange(e) {
      this.current = e.detail.current;
    },
    finishGuide() {
      this.goToIndex();
    },
    goToIndex() {
      common_vendor.index.reLaunch({ url: "/pages/index/index" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.current < 2
  }, $data.current < 2 ? {
    b: common_vendor.o((...args) => $options.goToIndex && $options.goToIndex(...args), "4f")
  } : {}, {
    c: common_vendor.o((...args) => $options.finishGuide && $options.finishGuide(...args), "37"),
    d: $data.current,
    e: common_vendor.o((...args) => $options.onSwiperChange && $options.onSwiperChange(...args), "d4"),
    f: common_vendor.f(3, (item, index, i0) => {
      return {
        a: index,
        b: $data.current === index ? 1 : ""
      };
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-04b95c5c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/guide/guide.js.map
