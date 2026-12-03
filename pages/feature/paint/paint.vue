<template>
  <view class="paint-page">
    <view class="header">
      <view class="back-btn" @click="goBack">‹ 返回</view>
      <view class="header-title">创意绘画</view>
    </view>

    <view class="hero-section">
      <view class="hero-icon">🎨</view>
      <view class="hero-title">让灵感在指尖绽放</view>
      <view class="hero-desc">丰富画笔 + 多彩颜色，记录每一个精彩瞬间</view>
    </view>

    <!-- 绘画预览 -->
    <view class="preview-section">
      <view class="preview-title">🎯 绘画示例</view>
      <view class="preview-grid">
        <view class="preview-item" v-for="i in 4" :key="i">
          <view class="preview-draw">
            <view class="draw-stroke" v-for="j in 3" :key="j"
              :style="{ background: colors[(i+j)%colors.length], transform: 'rotate(' + (j*20+i*10) + 'deg)' }" />
          </view>
          <text class="preview-label">{{ drawNames[i-1] }}</text>
        </view>
      </view>
    </view>

    <!-- 功能特点 -->
    <view class="features-section">
      <view class="feature-item">
        <text class="fi-icon">✏️</text>
        <text class="fi-text">多色画笔，粗细可调</text>
      </view>
      <view class="feature-item">
        <text class="fi-icon">🧹</text>
        <text class="fi-text">橡皮擦、撤销，自由修改</text>
      </view>
      <view class="feature-item">
        <text class="fi-icon">📤</text>
        <text class="fi-text">保存为绘画笔记，公开发布</text>
      </view>
    </view>

    <button class="start-btn" @click="startDrawing">开始创作</button>
  </view>
</template>

<script>
import { isLogin } from '@/utils/request.js'

export default {
  data() {
    return {
      colors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'],
      drawNames: ['风景', '动物', '抽象', '手绘']
    }
  },
  methods: {
    startDrawing() {
      if (!isLogin()) return uni.showModal({ title: '提示', content: '请先登录后再使用绘画功能', success: () => uni.reLaunch({ url: '/pages/login/login' }) })
      uni.navigateTo({ url: '/pages/draw/draw' })
    },
    goBack() { uni.navigateBack() }
  }
}
</script>

<style scoped>
.paint-page {
  background: linear-gradient(180deg, #FFF5E6 0%, #FFD700 100%);
  min-height: 100vh;
  padding-bottom: 60rpx;
}

.header {
  display: flex; align-items: center; padding: 20rpx 24rpx; background: transparent;
}
.back-btn { font-size: 30rpx; color: #333; padding: 8rpx 0; margin-right: 20rpx; }
.header-title { font-size: 34rpx; font-weight: bold; color: #1a1a1a; }

.hero-section { text-align: center; padding: 40rpx 40rpx 50rpx; }
.hero-icon { font-size: 120rpx; animation: float 2s ease-in-out infinite; }
@keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-20rpx)} }
.hero-title { font-size: 44rpx; font-weight: bold; color: #1a1a1a; margin: 20rpx 0 12rpx; }
.hero-desc { font-size: 26rpx; color: #666; }

.preview-section { padding: 0 30rpx; margin-bottom: 30rpx; }
.preview-title { font-size: 30rpx; font-weight: bold; margin-bottom: 20rpx; }
.preview-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16rpx; }
.preview-item { background: #fff; border-radius: 20rpx; padding: 24rpx; text-align: center; box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.06); }
.preview-draw { height: 140rpx; display: flex; align-items: center; justify-content: center; gap: 8rpx; margin-bottom: 12rpx; }
.draw-stroke { width: 60%; height: 8rpx; border-radius: 4rpx; position: absolute; }
.preview-item { position: relative; overflow: hidden; }
.draw-stroke { position: relative; width: 50%; height: 8rpx; border-radius: 4rpx; }
.preview-label { font-size: 26rpx; color: #666; }

.features-section { padding: 0 30rpx; margin-bottom: 40rpx; }
.feature-item { display: flex; align-items: center; gap: 16rpx; background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 12rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.fi-icon { font-size: 36rpx; }
.fi-text { font-size: 28rpx; color: #333; }

.start-btn {
  margin: 0 30rpx; height: 96rpx; line-height: 96rpx;
  background: linear-gradient(135deg, #FF6B6B, #FF8C00);
  color: #fff; border-radius: 48rpx; font-size: 34rpx; font-weight: bold;
  border: none; box-shadow: 0 8rpx 24rpx rgba(255,107,107,0.3);
}
</style>
