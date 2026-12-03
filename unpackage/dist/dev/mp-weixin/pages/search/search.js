"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const _sfc_main = {
  data() {
    return { keyword: "", results: [], searched: false };
  },
  onShow() {
    if (!utils_request.isLogin()) {
      common_vendor.index.reLaunch({ url: "/pages/login/login" });
      return;
    }
  },
  methods: {
    async doSearch() {
      if (!this.keyword.trim())
        return;
      common_vendor.index.showLoading({ title: "搜索中..." });
      const res = await utils_request.api.noteList();
      common_vendor.index.hideLoading();
      this.searched = true;
      if (res.code === 0) {
        const kw = this.keyword.trim().toLowerCase();
        this.results = (res.data || []).filter((n) => {
          if (!n.is_public)
            return false;
          return n.title && n.title.toLowerCase().includes(kw) || n.content && n.content.toLowerCase().includes(kw);
        });
      } else {
        this.results = [];
      }
    },
    goDetail(id) {
      common_vendor.index.navigateTo({ url: "/pages/note/note?noteId=" + id });
    },
    truncate(s, n) {
      return s && s.length > n ? s.slice(0, n) + "..." : s || "";
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.doSearch && $options.doSearch(...args), "3d"),
    b: $data.keyword,
    c: common_vendor.o(($event) => $data.keyword = $event.detail.value, "3b"),
    d: common_vendor.o((...args) => $options.doSearch && $options.doSearch(...args), "47"),
    e: $data.results.length === 0 && $data.searched
  }, $data.results.length === 0 && $data.searched ? {} : {}, {
    f: !$data.searched
  }, !$data.searched ? {} : {}, {
    g: common_vendor.f($data.results, (item, k0, i0) => {
      var _a;
      return common_vendor.e({
        a: common_vendor.t(item.title),
        b: common_vendor.t(((_a = item.author) == null ? void 0 : _a.nickname) || "匿名"),
        c: !item.is_drawing
      }, !item.is_drawing ? {
        d: common_vendor.t($options.truncate(item.content, 50))
      } : {}, {
        e: item._id,
        f: common_vendor.o(($event) => $options.goDetail(item._id), item._id)
      });
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c10c040c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/search/search.js.map
