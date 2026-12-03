"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_request = require("../../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      rules: [
        "尊重原创，未经允许请勿转载",
        "友善评论，共建良好社区氛围",
        "禁止发布违规、广告内容",
        "欢迎举报不良内容"
      ],
      hotItems: [
        "春日手绘风景合集",
        "我的创意笔记工作流",
        "用绘画记录生活点滴",
        "五分钟学会思维导图",
        "笔记配色方案分享"
      ]
    };
  },
  methods: {
    goDetail() {
      if (!utils_request.isLogin()) {
        return common_vendor.index.showModal({ title: "提示", content: "登录后查看完整内容", success: () => common_vendor.index.reLaunch({ url: "/pages/login/login" }) });
      }
      common_vendor.index.showToast({ title: "功能开放中", icon: "none" });
    },
    goExplore() {
      this.goDetail();
    },
    goBack() {
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args), "5b"),
    b: common_vendor.f($data.rules, (r, i, i0) => {
      return {
        a: common_vendor.t(i + 1),
        b: common_vendor.t(r),
        c: i
      };
    }),
    c: common_vendor.f($data.hotItems, (item, i, i0) => {
      return {
        a: common_vendor.t(i + 1),
        b: i === 0 ? 1 : "",
        c: i === 1 ? 1 : "",
        d: i === 2 ? 1 : "",
        e: common_vendor.t(item),
        f: i,
        g: common_vendor.o((...args) => $options.goDetail && $options.goDetail(...args), i)
      };
    }),
    d: common_vendor.o((...args) => $options.goExplore && $options.goExplore(...args), "41")
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-224414c4"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/feature/community/community.js.map
