"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
if (!Math) {
  "./pages/guide/guide.js";
  "./pages/feature/paint/paint.js";
  "./pages/feature/note/note.js";
  "./pages/feature/community/community.js";
  "./pages/index/index.js";
  "./pages/draw/draw.js";
  "./pages/note/index.js";
  "./pages/note/note.js";
  "./pages/note/create.js";
  "./pages/profile/profile.js";
  "./pages/login/login.js";
  "./pages/register/register.js";
  "./pages/membership/membership.js";
  "./pages/search/search.js";
  "./pages/webview/webview.js";
  "./pages/audit/audit.js";
}
const _sfc_main = {
  globalData: {
    noteTab: "new"
  },
  onLaunch() {
    if (typeof window !== "undefined") {
      const req = window.indexedDB.open("noteVideoDB", 1);
      req.onupgradeneeded = (e) => {
        e.target.result.createObjectStore("videos", { keyPath: "id" });
      };
      req.onsuccess = (e) => {
        window.__vidDB = e.target.result;
        e.target.result;
        common_vendor.index.reLaunch({ url: "/pages/guide/guide" });
      };
      req.onerror = () => {
        common_vendor.index.reLaunch({ url: "/pages/guide/guide" });
      };
    } else {
      common_vendor.index.reLaunch({ url: "/pages/guide/guide" });
    }
  },
  onShow() {
    common_vendor.index.__f__("log", "at App.vue:29", "App Show");
  },
  onHide() {
    common_vendor.index.__f__("log", "at App.vue:30", "App Hide");
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  return { app };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
