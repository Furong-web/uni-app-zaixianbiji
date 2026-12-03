<script>
export default {
    globalData: {
        noteTab: 'new'
    },
    onLaunch() {
        // 初始化 IndexedDB 用于视频存储（等初始化完再跳转）
        if (typeof window !== 'undefined') {
            const req = window.indexedDB.open('noteVideoDB', 1)
            req.onupgradeneeded = (e) => {
                e.target.result.createObjectStore('videos', { keyPath: 'id' })
            }
            req.onsuccess = (e) => {
                window.__vidDB = e.target.result
                uni.reLaunch({ url: '/pages/guide/guide' })
            }
            req.onerror = () => {
                // IndexedDB 不可用时直接跳转
                uni.reLaunch({ url: '/pages/guide/guide' })
            }
        } else {
            uni.reLaunch({ url: '/pages/guide/guide' })
        }
    },
    onShow() { console.log('App Show') },
    onHide() { console.log('App Hide') }
}
</script>

<style>
page {
    background-color: #FFD700;
    font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans CJK SC', sans-serif;
    color: #1a1a1a;
}
</style>