<template>
  <view class="webview-page">
    <web-view :src="videoUrl" @error="onError" />
  </view>
</template>

<script>
export default {
  data() { return { videoUrl: '' } },
  onLoad(options) {
    if (options.url) {
      this.videoUrl = decodeURIComponent(options.url)
    }
  },
  methods: {
    onError(e) {
      uni.showToast({ title: '页面加载失败，请尝试复制链接在浏览器打开', icon: 'none' })
    }
  }
}
</script>

<style scoped>
.webview-page { min-height: 100vh; }
</style>
