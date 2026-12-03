<template>
  <view class="container">
    <!-- 跳过按钮 -->
    <view class="skip-btn" @click="goToIndex" v-if="current < 2">跳过</view>
    
    <!-- 轮播图 -->
    <swiper class="swiper" :current="current" @change="onSwiperChange">
      <!-- 第1页：创意绘画 -->
      <swiper-item>
        <view class="page">
          <view class="illustration">
            <view class="paint-brushes">
              <view class="brush brush-1">🖌️</view>
              <view class="brush brush-2">🎨</view>
              <view class="brush brush-3">✏️</view>
            </view>
            <view class="rainbow">🌈</view>
          </view>
          <view class="title">创意绘画</view>
          <view class="features">
            <view class="feature-item">
              <text class="feature-icon">🎨</text>
              <text class="feature-text">手绘风格画笔，随心创作</text>
            </view>
            <view class="feature-item">
              <text class="feature-icon">🌈</text>
              <text class="feature-text">丰富色彩，让笔记更生动</text>
            </view>
          </view>
        </view>
      </swiper-item>
      
      <!-- 第2页：笔记管理 -->
      <swiper-item>
        <view class="page">
          <view class="illustration">
            <view class="note-cards">
              <view class="note-card public">
                <text class="card-icon">📖</text>
                <text class="card-text">公开笔记</text>
              </view>
              <view class="note-card private">
                <text class="card-icon">🔒</text>
                <text class="card-text">私有笔记</text>
              </view>
            </view>
          </view>
          <view class="title">笔记管理</view>
          <view class="features">
            <view class="feature-item">
              <text class="feature-icon">📂</text>
              <text class="feature-text">公开分享，展示创意</text>
            </view>
            <view class="feature-item">
              <text class="feature-icon">🔐</text>
              <text class="feature-text">私密记录，安全保存</text>
            </view>
          </view>
        </view>
      </swiper-item>
      
      <!-- 第3页：开始体验 -->
      <swiper-item>
        <view class="page">
          <view class="illustration">
            <view class="welcome-icon">🎉</view>
            <view class="sparkles">✨</view>
          </view>
          <view class="title">开始创作</view>
          <view class="features">
            <view class="feature-item">
              <text class="feature-icon">🚀</text>
              <text class="feature-text">抖音一键登录，即刻开始</text>
            </view>
            <view class="feature-item">
              <text class="feature-icon">📱</text>
              <text class="feature-text">添加到桌面，快速访问</text>
            </view>
          </view>
          <button class="start-btn" @click="finishGuide">立即体验</button>
        </view>
      </swiper-item>
    </swiper>
    
    <!-- 指示器 -->
    <view class="indicators">
      <view 
        v-for="(item, index) in 3" 
        :key="index"
        class="dot"
        :class="{ active: current === index }"
      />
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      current: 0
    }
  },
  methods: {
    onSwiperChange(e) {
      this.current = e.detail.current
    },
    finishGuide() {
      this.goToIndex()
    },
    goToIndex() {
      uni.reLaunch({ url: '/pages/index/index' })
    }
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  position: relative;
}

.skip-btn {
  position: absolute;
  top: 60rpx;
  right: 40rpx;
  font-size: 28rpx;
  color: #666;
  background: rgba(255, 255, 255, 0.6);
  padding: 12rpx 24rpx;
  border-radius: 30rpx;
  z-index: 10;
}

.swiper {
  height: 100vh;
}

.page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 80rpx 60rpx;
  box-sizing: border-box;
}

/* 插图区域 */
.illustration {
  width: 400rpx;
  height: 400rpx;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 60rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
  position: relative;
}

/* 画笔动画 */
.paint-brushes {
  display: flex;
  gap: 30rpx;
}

.brush {
  font-size: 80rpx;
  animation: float 2s ease-in-out infinite;
}

.brush-1 { animation-delay: 0s; }
.brush-2 { animation-delay: 0.3s; }
.brush-3 { animation-delay: 0.6s; }

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20rpx); }
}

.rainbow {
  position: absolute;
  font-size: 120rpx;
  opacity: 0.3;
  bottom: 40rpx;
  right: 40rpx;
}

/* 笔记卡片 */
.note-cards {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
  width: 80%;
}

.note-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.note-card.public {
  border-left: 8rpx solid #4CAF50;
}

.note-card.private {
  border-left: 8rpx solid #FF9800;
}

.card-icon {
  font-size: 48rpx;
}

.card-text {
  font-size: 32rpx;
  color: #333;
  font-weight: 500;
}

/* 欢迎页 */
.welcome-icon {
  font-size: 150rpx;
  animation: bounce 1s ease infinite;
}

@keyframes bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.sparkles {
  position: absolute;
  font-size: 60rpx;
  top: 60rpx;
  right: 60rpx;
  animation: twinkle 1.5s ease-in-out infinite;
}

@keyframes twinkle {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

/* 标题 */
.title {
  font-size: 52rpx;
  font-weight: bold;
  color: #1a1a1a;
  margin-bottom: 40rpx;
}

/* 功能列表 */
.features {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  background: rgba(255, 255, 255, 0.7);
  padding: 24rpx 32rpx;
  border-radius: 16rpx;
}

.feature-icon {
  font-size: 40rpx;
}

.feature-text {
  font-size: 30rpx;
  color: #444;
}

/* 开始按钮 */
.start-btn {
  margin-top: 60rpx;
  width: 400rpx;
  height: 96rpx;
  line-height: 96rpx;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  color: #fff;
  border-radius: 48rpx;
  font-size: 34rpx;
  font-weight: 500;
  border: none;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.2);
}

/* 指示器 */
.indicators {
  position: absolute;
  bottom: 80rpx;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 16rpx;
}

.dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  transition: all 0.3s ease;
}

.dot.active {
  width: 40rpx;
  border-radius: 8rpx;
  background: #fff;
}
</style>
