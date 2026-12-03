<template>
  <view class="note-page">
    <view class="header">
      <view class="back-btn" @click="goBack">‹ 返回</view>
      <view class="header-title">智能笔记</view>
    </view>

    <view class="hero-section">
      <view class="hero-icon">📝</view>
      <view class="hero-title">记录每一个想法</view>
      <view class="hero-desc">公开分享创意 · 私密保存日记 · 灵活管理</view>
    </view>

    <!-- 笔记类型展示 -->
    <view class="type-section">
      <view class="type-card public" @click="goCreate">
        <view class="type-icon">📖</view>
        <view class="type-info">
          <text class="type-name">公开笔记</text>
          <text class="type-desc">分享创意，展示才华，获得点赞互动</text>
        </view>
        <text class="type-arrow">›</text>
      </view>
      <view class="type-card private" @click="goCreate">
        <view class="type-icon">🔒</view>
        <view class="type-info">
          <text class="type-name">私有笔记</text>
          <text class="type-desc">仅自己可见，安全保存私密内容</text>
        </view>
        <text class="type-arrow">›</text>
      </view>
      <view class="type-card video" @click="goCreateVideo">
        <view class="type-icon">📹</view>
        <view class="type-info">
          <text class="type-name">视频笔记</text>
          <text class="type-desc">添加视频链接，边看边记</text>
        </view>
        <text class="type-arrow">›</text>
      </view>
    </view>

    <!-- 特色功能 -->
    <view class="features-section">
      <view class="section-label">✨ 特色功能</view>
      <view class="feature-grid">
        <view class="feature-chip" v-for="f in features" :key="f.name">
          <text class="chip-icon">{{ f.icon }}</text>
          <text class="chip-text">{{ f.name }}</text>
        </view>
      </view>
    </view>

    <button class="create-btn" @click="goCreate">✏️ 新建笔记</button>
  </view>
</template>

<script>
import { isLogin } from '@/utils/request.js'

export default {
  data() {
    return {
      features: [
        { icon: '🏷️', name: '标签分类' },
        { icon: '🔍', name: '全文搜索' },
        { icon: '📤', name: '一键分享' },
        { icon: '🎨', name: '手绘风格' },
        { icon: '📹', name: '视频关联' },
        { icon: '🌟', name: '热门推荐' }
      ]
    }
  },
  methods: {
    checkLogin() {
      if (!isLogin()) {
        uni.showModal({ title: '提示', content: '请先登录后再使用', success: () => uni.reLaunch({ url: '/pages/login/login' }) })
        return false
      }
      return true
    },
    goCreate() {
      if (!this.checkLogin()) return
      uni.navigateTo({ url: '/pages/note/create' })
    },
    goCreateVideo() {
      if (!this.checkLogin()) return
      uni.navigateTo({ url: '/pages/note/create' })
    },
    goBack() { uni.navigateBack() }
  }
}
</script>

<style scoped>
.note-page {
  background: linear-gradient(180deg, #F0FFF4 0%, #FFD700 100%);
  min-height: 100vh;
  padding-bottom: 60rpx;
}

.header {
  display: flex; align-items: center; padding: 20rpx 24rpx; background: transparent;
}
.back-btn { font-size: 30rpx; color: #333; padding: 8rpx 0; margin-right: 20rpx; }
.header-title { font-size: 34rpx; font-weight: bold; color: #1a1a1a; }

.hero-section { text-align: center; padding: 40rpx 40rpx 50rpx; }
.hero-icon { font-size: 120rpx; }
.hero-title { font-size: 44rpx; font-weight: bold; color: #1a1a1a; margin: 20rpx 0 12rpx; }
.hero-desc { font-size: 26rpx; color: #666; }

.type-section { padding: 0 30rpx; margin-bottom: 30rpx; }
.type-card {
  display: flex; align-items: center; background: #fff; border-radius: 20rpx;
  padding: 28rpx; margin-bottom: 16rpx; box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.06);
}
.type-card.public { border-left: 8rpx solid #4CAF50; }
.type-card.private { border-left: 8rpx solid #FF9800; }
.type-card.video { border-left: 8rpx solid #E91E63; }
.type-icon { font-size: 48rpx; margin-right: 20rpx; }
.type-info { flex: 1; }
.type-name { font-size: 30rpx; font-weight: bold; color: #1a1a1a; display: block; margin-bottom: 4rpx; }
.type-desc { font-size: 24rpx; color: #999; }
.type-arrow { font-size: 36rpx; color: #ccc; }

.features-section { padding: 0 30rpx; margin-bottom: 40rpx; }
.section-label { font-size: 30rpx; font-weight: bold; margin-bottom: 20rpx; }
.feature-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
.feature-chip {
  display: flex; align-items: center; gap: 8rpx;
  background: #fff; border-radius: 30rpx; padding: 16rpx 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
}
.chip-icon { font-size: 28rpx; }
.chip-text { font-size: 26rpx; color: #555; }

.create-btn {
  margin: 0 30rpx; height: 96rpx; line-height: 96rpx;
  background: linear-gradient(135deg, #4CAF50, #8BC34A);
  color: #fff; border-radius: 48rpx; font-size: 34rpx; font-weight: bold;
  border: none; box-shadow: 0 8rpx 24rpx rgba(76,175,80,0.3);
}
</style>
