<template>
  <view class="community-page">
    <view class="header">
      <view class="back-btn" @click="goBack">‹ 返回</view>
      <view class="header-title">互动社区</view>
    </view>

    <view class="hero-section">
      <view class="hero-icon">💝</view>
      <view class="hero-title">发现有趣的灵魂</view>
      <view class="hero-desc">点赞 · 评论 · 收藏，一起交流创意灵感</view>
    </view>

    <!-- 社区数据 -->
    <view class="stats-row">
      <view class="stat-box">
        <text class="stat-num">❤️ 互动</text>
        <text class="stat-val">点赞支持好作品</text>
      </view>
      <view class="stat-box">
        <text class="stat-num">💬 交流</text>
        <text class="stat-val">评论分享想法</text>
      </view>
      <view class="stat-box">
        <text class="stat-num">⭐ 收藏</text>
        <text class="stat-val">珍藏精彩内容</text>
      </view>
    </view>

    <!-- 社区规则 -->
    <view class="rules-section">
      <view class="section-title">📋 社区公约</view>
      <view class="rule-item" v-for="(r, i) in rules" :key="i">
        <text class="rule-num">{{ i+1 }}</text>
        <text class="rule-text">{{ r }}</text>
      </view>
    </view>

    <!-- 热门排行 -->
    <view class="rank-section">
      <view class="section-title">🔥 热门排行</view>
      <view class="rank-item" v-for="(item, i) in hotItems" :key="i" @click="goDetail">
        <text class="rank-num" :class="{ gold: i===0, silver: i===1, bronze: i===2 }">{{ i+1 }}</text>
        <text class="rank-title">{{ item }}</text>
        <text class="rank-hot">🔥</text>
      </view>
    </view>

    <button class="explore-btn" @click="goExplore">去发现更多</button>
  </view>
</template>

<script>
import { isLogin } from '@/utils/request.js'

export default {
  data() {
    return {
      rules: [
        '尊重原创，未经允许请勿转载',
        '友善评论，共建良好社区氛围',
        '禁止发布违规、广告内容',
        '欢迎举报不良内容'
      ],
      hotItems: [
        '春日手绘风景合集',
        '我的创意笔记工作流',
        '用绘画记录生活点滴',
        '五分钟学会思维导图',
        '笔记配色方案分享'
      ]
    }
  },
  methods: {
    goDetail() {
      if (!isLogin()) {
        return uni.showModal({ title: '提示', content: '登录后查看完整内容', success: () => uni.reLaunch({ url: '/pages/login/login' }) })
      }
      uni.showToast({ title: '功能开放中', icon: 'none' })
    },
    goExplore() { this.goDetail() },
    goBack() { uni.navigateBack() }
  }
}
</script>

<style scoped>
.community-page {
  background: linear-gradient(180deg, #FFF0F0 0%, #FFD700 100%);
  min-height: 100vh;
  padding-bottom: 60rpx;
}

.header {
  display: flex; align-items: center; padding: 20rpx 24rpx; background: transparent;
}
.back-btn { font-size: 30rpx; color: #333; padding: 8rpx 0; margin-right: 20rpx; }
.header-title { font-size: 34rpx; font-weight: bold; color: #1a1a1a; }

.hero-section { text-align: center; padding: 40rpx 40rpx 30rpx; }
.hero-icon { font-size: 120rpx; }
.hero-title { font-size: 44rpx; font-weight: bold; color: #1a1a1a; margin: 20rpx 0 12rpx; }
.hero-desc { font-size: 26rpx; color: #666; }

.stats-row {
  display: flex; padding: 0 30rpx; gap: 16rpx; margin-bottom: 30rpx;
}
.stat-box {
  flex: 1; background: #fff; border-radius: 20rpx; padding: 24rpx 16rpx;
  text-align: center; box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.06);
}
.stat-num { font-size: 30rpx; font-weight: bold; display: block; margin-bottom: 6rpx; }
.stat-val { font-size: 22rpx; color: #999; }

.rules-section, .rank-section { padding: 0 30rpx; margin-bottom: 30rpx; }
.section-title { font-size: 30rpx; font-weight: bold; margin-bottom: 20rpx; }

.rule-item { display: flex; align-items: center; gap: 16rpx; margin-bottom: 12rpx; }
.rule-num {
  width: 40rpx; height: 40rpx; border-radius: 50%; background: #FF8C00;
  color: #fff; font-size: 22rpx; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.rule-text { font-size: 26rpx; color: #555; }

.rank-item {
  display: flex; align-items: center; gap: 16rpx;
  background: #fff; border-radius: 16rpx; padding: 22rpx 20rpx;
  margin-bottom: 12rpx; box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.04);
}
.rank-num { font-size: 32rpx; font-weight: bold; color: #999; width: 44rpx; text-align: center; }
.rank-num.gold { color: #FFD700; }
.rank-num.silver { color: #C0C0C0; }
.rank-num.bronze { color: #CD7F32; }
.rank-title { flex: 1; font-size: 28rpx; color: #333; }
.rank-hot { font-size: 28rpx; }

.explore-btn {
  margin: 0 30rpx; height: 96rpx; line-height: 96rpx;
  background: linear-gradient(135deg, #FF6B6B, #FF8C00);
  color: #fff; border-radius: 48rpx; font-size: 34rpx; font-weight: bold;
  border: none; box-shadow: 0 8rpx 24rpx rgba(255,107,107,0.3);
}
</style>
