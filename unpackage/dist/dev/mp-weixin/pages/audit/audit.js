"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_request = require("../../utils/request.js");
const AI_KEYWORDS = {
  ad: ["加微信", "加V", "扫码加入", "点击链接", "限时抢购", "特价", "优惠", "代理", "兼职", "http://", "zhaopin", "财富自由", "日入千元", "888元", "下单", "抢购", "点击下单"],
  spam: ["招聘", "代理", "兼职", "名额有限", "先到先得", "财富自由", "日入", "了解加", "正规渠道"],
  link: ["http://", "https://", ".com/", ".cn/"]
};
function aiDetect(item) {
  const text = (item.title + " " + (item.content || "")).toLowerCase();
  const flags = [];
  for (const w of AI_KEYWORDS.ad) {
    if (text.includes(w.toLowerCase()))
      flags.push(w);
  }
  for (const w of AI_KEYWORDS.link) {
    if (text.includes(w) && !text.includes("unsplash") && !text.includes("w3schools"))
      flags.push(w);
  }
  return flags;
}
const _sfc_main = {
  data() {
    return {
      isAdmin: false,
      isMock: false,
      activeTab: "pending",
      pendingList: [],
      approvedList: [],
      rejectedList: []
    };
  },
  computed: {},
  onShow() {
    if (!utils_request.isLogin()) {
      common_vendor.index.reLaunch({ url: "/pages/login/login" });
      return;
    }
    const user = utils_request.getUserInfo();
    this.isAdmin = user && user.role === "admin";
    this.isMock = !!(user && user.userId && user.userId.startsWith("mock_"));
    if (this.isAdmin)
      this.loadPending();
  },
  methods: {
    async loadPending() {
      var _a;
      const isAdmin = ((_a = utils_request.getUserInfo()) == null ? void 0 : _a.role) === "admin";
      const res = isAdmin ? await utils_request.api.noteLatest(1) : await utils_request.api.noteList();
      if (res.code === 0) {
        let notes = (res.data || []).filter((n) => n.audit_status !== 1);
        if (isAdmin) {
          notes = notes.filter((n) => n.is_public || n._id.startsWith("mock_user_"));
        }
        const rejectedIds = new Set(this.rejectedList.map((r) => r.noteId));
        const approvedIds = new Set(this.approvedList.map((r) => r.noteId));
        notes = notes.filter((n) => !rejectedIds.has(n._id) && !approvedIds.has(n._id));
        notes = notes.map((n) => ({ ...n, _aiFlags: aiDetect(n) }));
        const now = /* @__PURE__ */ new Date();
        const timeStr = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0") + " " + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
        notes.forEach((n) => {
          if (!n._aiFlags || n._aiFlags.length === 0) {
            this.approvedList.unshift({
              id: Date.now() + Math.random(),
              noteId: n._id,
              title: n.title,
              action: "approve",
              reason: "AI自动通过",
              source: "AI",
              time: timeStr
            });
          }
        });
        this.pendingList = notes.filter((n) => n._aiFlags && n._aiFlags.length > 0);
      }
    },
    approveNote(noteId) {
      common_vendor.index.showModal({
        title: "确认审核",
        content: "确定通过这篇笔记吗？通过后将在公开社区展示。",
        success: (r) => {
          if (r.confirm)
            this.doAudit(noteId, "approve");
        }
      });
    },
    rejectNote(noteId) {
      common_vendor.index.showModal({
        title: "驳回原因",
        editable: true,
        placeholderText: "请输入驳回原因（如：含广告/违规内容）",
        success: (r) => {
          if (r.confirm)
            this.doAudit(noteId, "reject", r.content || "内容违规");
        }
      });
    },
    doAudit(noteId, action, reason) {
      const item = this.pendingList.find((n) => n._id === noteId);
      this.pendingList = this.pendingList.filter((n) => n._id !== noteId);
      const now = /* @__PURE__ */ new Date();
      const timeStr = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0") + " " + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
      const record = {
        id: Date.now(),
        noteId,
        title: (item == null ? void 0 : item.title) || "未知",
        action,
        reason,
        source: "人工",
        time: timeStr
      };
      if (action === "approve") {
        this.approvedList.unshift(record);
      } else {
        this.rejectedList.unshift(record);
      }
      common_vendor.index.showToast({ title: action === "approve" ? "已通过" : "已驳回", icon: "success" });
    },
    formatTime(ts) {
      if (!ts)
        return "";
      const d = new Date(ts);
      const p = (n) => String(n).padStart(2, "0");
      return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: !$data.isAdmin
  }, !$data.isAdmin ? {} : common_vendor.e({
    b: $data.isMock
  }, $data.isMock ? {} : {}, {
    c: $data.pendingList.length
  }, $data.pendingList.length ? {
    d: common_vendor.t($data.pendingList.length)
  } : {}, {
    e: $data.activeTab === "pending" ? 1 : "",
    f: common_vendor.o(($event) => $data.activeTab = "pending", "84"),
    g: $data.approvedList.length
  }, $data.approvedList.length ? {
    h: common_vendor.t($data.approvedList.length)
  } : {}, {
    i: $data.activeTab === "approved" ? 1 : "",
    j: common_vendor.o(($event) => $data.activeTab = "approved", "a8"),
    k: $data.rejectedList.length
  }, $data.rejectedList.length ? {
    l: common_vendor.t($data.rejectedList.length)
  } : {}, {
    m: $data.activeTab === "rejected" ? 1 : "",
    n: common_vendor.o(($event) => $data.activeTab = "rejected", "e5"),
    o: $data.activeTab === "pending"
  }, $data.activeTab === "pending" ? common_vendor.e({
    p: $data.pendingList.length > 0
  }, $data.pendingList.length > 0 ? {
    q: common_vendor.t($data.pendingList.length)
  } : {}, {
    r: $data.pendingList.length === 0
  }, $data.pendingList.length === 0 ? {} : {}, {
    s: common_vendor.f($data.pendingList, (item, k0, i0) => {
      var _a;
      return common_vendor.e({
        a: item._aiFlags && item._aiFlags.length > 0
      }, item._aiFlags && item._aiFlags.length > 0 ? {} : {}, {
        b: common_vendor.t($options.formatTime(item.created_at)),
        c: common_vendor.t(item.title),
        d: common_vendor.t(((_a = item.author) == null ? void 0 : _a.nickname) || "匿名"),
        e: item._aiFlags && item._aiFlags.length > 0
      }, item._aiFlags && item._aiFlags.length > 0 ? {
        f: common_vendor.f(item._aiFlags, (f, k1, i1) => {
          return {
            a: common_vendor.t(f),
            b: f
          };
        })
      } : {}, {
        g: !item.is_drawing
      }, !item.is_drawing ? {
        h: common_vendor.t(item.content)
      } : common_vendor.e({
        i: item.cover_image
      }, item.cover_image ? {
        j: item.cover_image
      } : {}), {
        k: common_vendor.o(($event) => $options.approveNote(item._id), item._id),
        l: common_vendor.o(($event) => $options.rejectNote(item._id), item._id),
        m: item._id,
        n: item._aiFlags && item._aiFlags.length > 0 ? 1 : ""
      });
    })
  }) : {}, {
    t: $data.activeTab === "approved"
  }, $data.activeTab === "approved" ? common_vendor.e({
    v: $data.approvedList.length === 0
  }, $data.approvedList.length === 0 ? {} : {}, {
    w: common_vendor.f($data.approvedList, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.source === "AI" ? "🤖" : "👤"),
        b: common_vendor.n(item.source === "AI" ? "source-ai" : "source-manual"),
        c: common_vendor.t(item.title),
        d: common_vendor.t(item.time),
        e: item.id
      };
    })
  }) : {}, {
    x: $data.activeTab === "rejected"
  }, $data.activeTab === "rejected" ? common_vendor.e({
    y: $data.rejectedList.length === 0
  }, $data.rejectedList.length === 0 ? {} : {}, {
    z: common_vendor.f($data.rejectedList, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.source === "AI" ? "🤖" : "👤"),
        b: common_vendor.n(item.source === "AI" ? "source-ai" : "source-manual"),
        c: common_vendor.t(item.title),
        d: item.reason
      }, item.reason ? {
        e: common_vendor.t(item.reason)
      } : {}, {
        f: common_vendor.t(item.time),
        g: item.id
      });
    })
  }) : {}));
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-249ccafc"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/audit/audit.js.map
