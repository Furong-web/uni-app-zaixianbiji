<template>
  <view class="container">
    <!-- ===== 顶部 Hero 区域（手绘纸张风格） ===== -->
    <view class="hero">
      <!-- 手绘纹理背景 -->
      <view class="paper-texture" />
      <!-- 装饰：彩色笔触 -->
      <view class="brush-stroke stroke-1" />
      <view class="brush-stroke stroke-2" />
      <view class="brush-stroke stroke-3" />
      <!-- 装饰：胶带/便签 -->
      <view class="tape tape-1" />
      <view class="tape tape-2" />
      <view class="sticky-note">
        <text class="sticky-text">✨ 灵感</text>
      </view>

      <!-- 手绘印章徽章 -->
      <view class="badge-stamp">
        <text class="stamp-text">🔥 创意社区</text>
      </view>

      <!-- 主 Slogan -->
      <view class="slogan">
        <text class="slogan-line1">发现灵感</text>
        <text class="slogan-line2">记录创意</text>
      </view>

      <!-- 辅助说明 -->
      <view class="hero-desc">
        手绘风格笔记，让每一个想法都闪闪发光
      </view>

      <!-- 轮播：精选笔记 -->
      <swiper class="note-swiper" autoplay="true" interval="3000" circular v-if="previewNotes.length > 0">
        <swiper-item v-for="(item, idx) in previewNotes" :key="item._id">
          <view class="thumb-card" @click="showLoginModal">
            <view class="thumb-inner">
              <view class="thumb-bg" :style="{ background: thumbColors[idx % thumbColors.length] }">
                <text class="thumb-icon">{{ item.is_drawing ? '🎨' : '📝' }}</text>
              </view>
              <view class="thumb-info">
                <text class="thumb-title">{{ item.title }}</text>
                <text class="thumb-desc">{{ truncate(item.content, 30) }}</text>
                <view class="thumb-meta">
                  <text class="thumb-like">❤ {{ item.like_count || 0 }}</text>
                  <text class="thumb-author">{{ item.author?.nickname || '匿名' }}</text>
                </view>
              </view>
            </view>
          </view>
        </swiper-item>
      </swiper>
      <view class="swiper-placeholder" v-else>
        <text class="placeholder-icon">✨</text>
        <text class="placeholder-text">精彩内容正在赶来...</text>
      </view>

      <!-- 社区数据（行动暗示短句） -->
      <view class="community-phrases">
        <text class="phrase">已有 100+ 原创手绘笔记</text>
        <text class="phrase-dot">·</text>
        <text class="phrase">50 位优质创作者在线</text>
        <text class="phrase-dot">·</text>
        <text class="phrase">累计 1000+ 次灵感交流</text>
      </view>

      <!-- 引导按钮 -->
      <view class="hero-cta" @click="goPublicNotes">
        <text class="cta-label">去逛社区灵感</text>
        <text class="cta-arrow">→</text>
      </view>
    </view>

    <!-- ===== 核心：智能笔记（视觉中心，放大展示） ===== -->
    <view class="core-section">
      <view class="core-card" @click="goFeature('note')">
        <view class="core-badge">📝 核心功能</view>
        <view class="core-header">
          <view class="core-icon-wrap">
            <text class="core-icon">📝</text>
          </view>
          <view class="core-info">
            <text class="core-title">智能笔记</text>
            <text class="core-desc">公开分享 · 私密记录 · 视频关联</text>
          </view>
        </view>
        <view class="core-features">
          <view class="core-feature">📖 公开分享，展示创意</view>
          <view class="core-feature">🔒 私密记录，安全保存</view>
        </view>
        <view class="core-actions">
          <button class="core-btn-primary" @click.stop="goCreateNote">
            <text>✏️ 开始记笔记</text>
          </button>
          <button class="core-btn-secondary" @click.stop="goMyNotes">
            <text>📂 查看我的笔记</text>
          </button>
        </view>
      </view>
    </view>

    <!-- ===== 扩展功能（创意绘画 + 互动社区，折叠收起） ===== -->
    <view class="extras-section">
      <view class="extras-header" @click="showExtras = !showExtras">
        <text class="extras-title">🎯 更多功能</text>
        <text class="extras-toggle">{{ showExtras ? '收起 ▲' : '展开 ▼' }}</text>
      </view>
      <view class="extras-body" v-if="showExtras">
        <view class="extra-card" @click="goFeature('paint')">
          <view class="extra-icon-wrap paint">🎨</view>
          <view class="extra-info">
            <text class="extra-name">创意画板</text>
            <text class="extra-desc">手绘画笔，自由创作</text>
          </view>
          <text class="extra-arrow">›</text>
        </view>
        <view class="extra-card" @click="goFeature('community')">
          <view class="extra-icon-wrap heart">💝</view>
          <view class="extra-info">
            <text class="extra-name">互动社区</text>
            <text class="extra-desc">点赞评论，交流灵感</text>
          </view>
          <text class="extra-arrow">›</text>
        </view>
      </view>
    </view>

    <!-- ===== 精彩笔记预览 ===== -->
    <view class="section-header">
      <text class="section-title">✨ 热门推荐</text>
      <text class="section-more" @click="checkLogin() ? goPublicNotes() : showLoginModal()">{{ checkLogin() ? '查看全部 ›' : '登录查看全部 ›' }}</text>
    </view>

    <view class="note-list">
      <view v-for="item in previewNotes" :key="item._id" class="note-card" @click="checkLogin() ? goDetail(item._id) : showLoginModal()">
        <view class="card-top">
          <view class="card-category">{{ item.is_drawing ? '🎨 绘画' : '📝 文字' }}</view>
          <view class="card-stats">
            <text>❤ {{ item.like_count || 0 }}</text>
            <text>💬 {{ item.comment_count || 0 }}</text>
          </view>
        </view>
        <view class="card-body">
          <view class="card-title">{{ item.title }}</view>
          <view class="card-preview" v-if="!item.is_drawing">{{ truncate(item.content, checkLogin() ? 100 : 50) }}</view>
          <view class="card-drawing" v-else>🎨 绘画作品</view>
        </view>
        <view class="card-footer">
          <view class="author-info">
            <view class="author-avatar">{{ (item.author?.nickname || '匿')[0] }}</view>
            <text class="author-name">{{ item.author?.nickname || '匿名' }}</text>
          </view>
          <view class="card-tag">🔥 热门</view>
        </view>
        <!-- 未登录时显示预览遮罩 -->
        <view class="preview-mask" v-if="!checkLogin()">
          <text class="preview-text">🔓 登录解锁全部内容</text>
        </view>
      </view>
    </view>

    <!-- ===== 底部 CTA（仅未登录显示） ===== -->
    <view class="bottom-section" v-if="!checkLogin()">
      <view class="cta-card" @click="showLoginModal">
        <view class="cta-icon">🚀</view>
        <view class="cta-content">
          <text class="cta-title">开启你的创作之旅</text>
          <text class="cta-desc">抖音一键登录，30秒开始记录</text>
        </view>
        <view class="cta-arrow">›</view>
      </view>
    </view>
    <!-- 登录后底部提示 -->
    <view class="logged-in-footer" v-else>
      <text class="footer-greeting">👋 欢迎回来，去记录新灵感吧</text>
    </view>

    <!-- ===== 登录弹窗 ===== -->
    <view class="modal-overlay" v-if="showModal" @click="showModal = false">
      <view class="modal-card" @click.stop>
        <view class="modal-close" @click="showModal = false">✕</view>
        <view class="modal-icon">🎉</view>
        <view class="modal-title">登录后即可使用</view>
        <view class="modal-features">
          <view class="modal-feature">✏️ 创建和编辑笔记</view>
          <view class="modal-feature">❤️ 点赞和收藏精彩内容</view>
          <view class="modal-feature">💬 评论互动交流</view>
          <view class="modal-feature">📂 管理你的私有笔记</view>
        </view>
        <button class="modal-btn" @click="goLogin">立即登录体验</button>
        <view class="modal-skip" @click="showModal = false">我再看看</view>
      </view>
    </view>

    <!-- ===== VIP 到期提醒弹窗 ===== -->
    <view class="modal-overlay" v-if="showVipExpireModal" @click="showVipExpireModal = false">
      <view class="modal-card" @click.stop>
        <view class="modal-close" @click="vipDismiss">✕</view>
        <view class="modal-icon">👑</view>
        <view class="modal-title">
          <template v-if="vipExpireDays === 0">VIP 已过期</template>
          <template v-else>VIP 即将到期</template>
        </view>
        <view class="modal-desc">
          <template v-if="vipExpireDays === 0">
            你的 VIP 会员已过期，续费后可继续享有全部特权
          </template>
          <template v-else>
            你的 VIP 会员将在 <text class="highlight-text">{{ vipExpireDays }}</text> 天后到期
          </template>
        </view>
        <view class="expire-actions">
          <button class="modal-btn renew-btn" @click="vipRenew">🔄 再续费</button>
          <button class="modal-skip dismiss-btn" @click="vipDismiss">不用了</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { api, isLogin, getUserInfo } from '@/utils/request.js'

export default {
  data() {
    return {
      previewNotes: [],
      showModal: false,
      showExtras: false,
      thumbColors: ['#FFF0E0', '#E8F5E9', '#FCE4EC'],
      showVipExpireModal: false,
      vipExpireDays: 0
    }
  },
  onShow() {
    this.loadPreview()
    this.checkVipExpire()
  },
  methods: {
    checkVipExpire() {
      // 仅对已登录的 VIP 用户检查
      if (!isLogin()) return
      const user = getUserInfo()
      if (!user || !user.isVip || !user.vipExpire) return
      // 检查用户是否已经点击过"不用了"（24小时内免打扰）
      const dismissed = uni.getStorageSync('vip_expire_dismissed')
      if (dismissed) {
        if (Date.now() < dismissed) return
        uni.removeStorageSync('vip_expire_dismissed')
      }

      const now = Date.now()
      const expire = user.vipExpire
      // 如果已过期
      if (expire <= now) {
        this.vipExpireDays = 0
        this.showVipExpireModal = true
        return
      }
      // 计算剩余天数
      const days = Math.ceil((expire - now) / (24 * 60 * 60 * 1000))
      if (days <= 7) {
        this.vipExpireDays = days
        this.showVipExpireModal = true
      }
    },
    vipRenew() {
      this.showVipExpireModal = false
      uni.navigateTo({ url: '/pages/membership/membership' })
    },
    vipDismiss() {
      this.showVipExpireModal = false
      // 记录用户已选择"不用了"，24 小时内不再提醒
      uni.setStorageSync('vip_expire_dismissed', Date.now() + 24 * 60 * 60 * 1000)
    },
    async loadPreview() {
      try {
        const res = await api.noteHot(1)
        if (res && res.code === 0 && res.data) {
          this.previewNotes = res.data.slice(0, 3)
        } else {
          console.warn('loadPreview 返回异常:', res)
          this.previewNotes = []
        }
      } catch (e) {
        console.error('loadPreview 失败:', e)
        this.previewNotes = []
      }
    },
    goDetail(id) {
      if (!isLogin()) { this.showModal = true; return }
      uni.navigateTo({ url: '/pages/note/note?noteId=' + id })
    },
    checkLogin() {
      return isLogin()
    },
    showLoginModal() {
      if (isLogin()) return
      this.showModal = true
    },
    goPublicNotes() {
      // 跳转到笔记页的"公开"标签
      uni.switchTab({ url: '/pages/note/index' })
      // 使用全局变量传递需要显示的tab
      getApp().globalData.noteTab = 'public'
    },
    goFeature(name) {
      if (!isLogin()) { this.showModal = true; return }
      const pages = { paint: '/pages/feature/paint/paint', note: '/pages/feature/note/note', community: '/pages/feature/community/community' }
      uni.navigateTo({ url: pages[name] || pages.paint })
    },
    goCreateNote() {
      if (!isLogin()) { this.showModal = true; return }
      // 切换到笔记 Tab
      getApp().globalData.noteTab = 'new'
      uni.switchTab({ url: '/pages/note/index' })
    },
    goMyNotes() {
      if (!isLogin()) { this.showModal = true; return }
      getApp().globalData.noteTab = 'mine'
      uni.switchTab({ url: '/pages/note/index' })
    },
    goLogin() {
      this.showModal = false
      uni.reLaunch({ url: '/pages/login/login' })
    },
    truncate(s, n) {
      return s && s.length > n ? s.slice(0, n) + '...' : (s || '')
    }
  }
}
</script>

<style scoped>
.container {
  background: #f8f4ec;
  min-height: 100vh;
  padding-bottom: 60rpx;
}

/* ===== Hero 区域（手绘纸张风格） ===== */
.hero {
  background: linear-gradient(160deg, #FFF8E7 0%, #FFE8B0 40%, #FFD580 100%);
  padding: 40rpx 36rpx 32rpx;
  border-radius: 0 0 48rpx 48rpx;
  position: relative;
  overflow: hidden;
  border-bottom: 4rpx dashed rgba(255,140,0,0.15);
}

/* 纸张纹理 */
.paper-texture {
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(circle at 20% 30%, rgba(255,255,255,0.4) 0%, transparent 50%),
    radial-gradient(circle at 80% 70%, rgba(255,200,100,0.2) 0%, transparent 40%);
  pointer-events: none;
}

/* 彩色笔触装饰 */
.brush-stroke {
  position: absolute;
  border-radius: 50%;
  opacity: 0.25;
  pointer-events: none;
}
.stroke-1 {
  width: 160rpx; height: 16rpx; top: 30rpx; right: 30rpx;
  background: linear-gradient(90deg, #FF6B6B, transparent);
  border-radius: 8rpx;
  transform: rotate(-15deg);
}
.stroke-2 {
  width: 120rpx; height: 12rpx; bottom: 100rpx; right: 20rpx;
  background: linear-gradient(90deg, #4ECDC4, transparent);
  border-radius: 6rpx;
  transform: rotate(8deg);
}
.stroke-3 {
  width: 80rpx; height: 10rpx; top: 180rpx; left: 20rpx;
  background: linear-gradient(90deg, #45B7D1, transparent);
  border-radius: 5rpx;
  transform: rotate(-25deg);
}

/* 胶带装饰 */
.tape {
  position: absolute;
  width: 60rpx;
  height: 24rpx;
  background: rgba(255,255,255,0.6);
  border: 1rpx solid rgba(200,200,200,0.3);
  pointer-events: none;
}
.tape-1 {
  top: -8rpx; left: 80rpx;
  transform: rotate(-5deg);
}
.tape-2 {
  bottom: 16rpx; right: 80rpx;
  transform: rotate(3deg);
}

/* 便签纸装饰 */
.sticky-note {
  position: absolute;
  top: 60rpx;
  right: 24rpx;
  width: 100rpx;
  height: 100rpx;
  background: #FFEAA7;
  border: 1rpx solid #FDCB6E;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(8deg);
  box-shadow: 4rpx 4rpx 0 rgba(0,0,0,0.04);
  pointer-events: none;
}
.sticky-text {
  font-size: 22rpx;
  color: #E17055;
  font-weight: bold;
  transform: rotate(-8deg);
}

/* 手绘印章徽章 */
.badge-stamp {
  display: inline-flex;
  align-items: center;
  padding: 8rpx 28rpx 8rpx 24rpx;
  background: #fff;
  border: 3rpx solid #E17055;
  border-radius: 4rpx;
  transform: rotate(-2deg);
  margin-bottom: 28rpx;
  box-shadow: 3rpx 3rpx 0 rgba(225,112,85,0.15);
  position: relative;
  z-index: 2;
}
.stamp-text {
  font-size: 22rpx;
  color: #E17055;
  font-weight: bold;
  letter-spacing: 2rpx;
}

/* 主 Slogan */
.slogan {
  position: relative;
  z-index: 2;
  margin-bottom: 16rpx;
}
.slogan-line1 {
  display: block;
  font-size: 60rpx;
  font-weight: 900;
  color: #2d1f00;
  line-height: 1.25;
  text-shadow: 2rpx 2rpx 0 rgba(255,255,255,0.5);
}
.slogan-line2 {
  display: block;
  font-size: 60rpx;
  font-weight: 900;
  color: #E17055;
  line-height: 1.25;
  text-shadow: 2rpx 2rpx 0 rgba(255,255,255,0.5);
}

/* 辅助说明 */
.hero-desc {
  font-size: 26rpx;
  color: #7d6e20;
  line-height: 1.6;
  margin-bottom: 28rpx;
  position: relative;
  z-index: 2;
}

/* 轮播：精选笔记 */
.note-swiper {
  height: 200rpx;
  margin-bottom: 28rpx;
  position: relative;
  z-index: 2;
}
.swiper-placeholder {
  height: 200rpx;
  margin-bottom: 28rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.4);
  border-radius: 20rpx;
  border: 2rpx dashed rgba(0,0,0,0.1);
}
.placeholder-icon { font-size: 48rpx; margin-bottom: 8rpx; }
.placeholder-text { font-size: 24rpx; color: #999; }
.thumb-card {
  height: 100%;
  padding: 0 8rpx;
}
.thumb-inner {
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx 24rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  height: 100%;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.06);
  border: 2rpx solid transparent;
  transition: border-color 0.2s;
}
.thumb-card:active .thumb-inner {
  border-color: #FFD700;
}
.thumb-bg {
  width: 80rpx;
  height: 80rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.thumb-icon { font-size: 36rpx; }
.thumb-info { flex: 1; overflow: hidden; display: flex; flex-direction: column; gap: 6rpx; }
.thumb-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #2d1f00;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.thumb-desc {
  font-size: 24rpx;
  color: #999;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.thumb-meta {
  display: flex;
  align-items: center;
  gap: 20rpx;
  font-size: 22rpx;
  color: #999;
}
.thumb-like { color: #e74c3c; display: inline-flex; align-items: center; gap: 2rpx; }
.thumb-author { color: #bbb; font-size: 20rpx; }

/* 社区短语 */
.community-phrases {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  align-items: center;
  margin-bottom: 28rpx;
  position: relative;
  z-index: 2;
}
.phrase {
  font-size: 22rpx;
  color: #8a7a40;
  line-height: 1.6;
}
.phrase-dot {
  font-size: 22rpx;
  color: #ccc;
}

/* 引导按钮 */
.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
  background: linear-gradient(135deg, #E17055, #FF8C00);
  padding: 20rpx 36rpx;
  border-radius: 50rpx;
  box-shadow: 0 6rpx 20rpx rgba(225,112,85,0.3);
  position: relative;
  z-index: 2;
}
.cta-label {
  font-size: 28rpx;
  color: #fff;
  font-weight: bold;
}
.cta-arrow {
  font-size: 28rpx;
  color: rgba(255,255,255,0.8);
}

/* ===== 核心：智能笔记 ===== */
.core-section {
  padding: 30rpx 30rpx 0;
}
.core-card {
  background: #fff;
  border-radius: 28rpx;
  padding: 36rpx 30rpx;
  box-shadow: 0 6rpx 24rpx rgba(0,0,0,0.06);
  border-left: 8rpx solid #4CAF50;
  position: relative;
  overflow: hidden;
}
.core-card::after {
  content: '';
  position: absolute;
  top: -60rpx;
  right: -60rpx;
  width: 200rpx;
  height: 200rpx;
  background: rgba(76,175,80,0.04);
  border-radius: 50%;
}
.core-badge {
  display: inline-block;
  background: #E8F5E9;
  color: #4CAF50;
  font-size: 22rpx;
  font-weight: bold;
  padding: 6rpx 18rpx;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}
.core-header {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 24rpx;
}
.core-icon-wrap {
  width: 100rpx;
  height: 100rpx;
  background: linear-gradient(135deg, #4CAF50, #8BC34A);
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(76,175,80,0.25);
}
.core-icon {
  font-size: 52rpx;
}
.core-info {
  flex: 1;
}
.core-title {
  font-size: 38rpx;
  font-weight: bold;
  color: #1a1a1a;
  display: block;
  margin-bottom: 4rpx;
}
.core-desc {
  font-size: 24rpx;
  color: #999;
}
.core-features {
  margin-bottom: 28rpx;
}
.core-feature {
  font-size: 28rpx;
  color: #555;
  padding: 12rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}
.core-feature:last-child { border-bottom: none; }
.core-actions {
  display: flex;
  gap: 16rpx;
}
.core-btn-primary {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  background: linear-gradient(135deg, #4CAF50, #66BB6A);
  color: #fff;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: bold;
  border: none;
  box-shadow: 0 4rpx 16rpx rgba(76,175,80,0.25);
}
.core-btn-secondary {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  background: #f5f5f5;
  color: #333;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: bold;
  border: none;
}

/* ===== 扩展功能 ===== */
.extras-section {
  padding: 20rpx 30rpx;
}
.extras-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
}
.extras-title {
  font-size: 28rpx;
  color: #666;
  font-weight: bold;
}
.extras-toggle {
  font-size: 24rpx;
  color: #999;
}
.extras-body {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}
.extra-card {
  display: flex;
  align-items: center;
  gap: 16rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04);
}
.extra-icon-wrap {
  width: 64rpx;
  height: 64rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  flex-shrink: 0;
}
.extra-icon-wrap.paint { background: #FFF0E0; }
.extra-icon-wrap.heart { background: #FCE4EC; }
.extra-info {
  flex: 1;
}
.extra-name {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 4rpx;
}
.extra-desc {
  font-size: 24rpx;
  color: #999;
}
.extra-arrow {
  font-size: 32rpx;
  color: #ccc;
}

/* ===== 笔记列表 ===== */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30rpx 20rpx;
}
.section-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #1a1a1a;
}
.section-more {
  font-size: 26rpx;
  color: #FF8C00;
}

.note-list {
  padding: 0 30rpx;
}
.note-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.06);
  position: relative;
  overflow: hidden;
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}
.card-category {
  font-size: 22rpx;
  color: #FF8C00;
  background: #FFF8F0;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}
.card-stats {
  display: flex;
  gap: 16rpx;
  font-size: 22rpx;
  color: #999;
}
.card-body {
  margin-bottom: 16rpx;
}
.card-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #1a1a1a;
  margin-bottom: 10rpx;
}
.card-preview {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-drawing {
  font-size: 26rpx;
  color: #FF8C00;
}
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.author-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.author-avatar {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #FF8C00, #FFD700);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #fff;
  font-weight: bold;
}
.author-name {
  font-size: 24rpx;
  color: #666;
}
.card-tag {
  font-size: 22rpx;
  color: #e74c3c;
  background: #FFF0F0;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
}

.preview-mask {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(255,255,255,0.95));
  padding: 60rpx 28rpx 20rpx;
  display: flex;
  justify-content: center;
}
.preview-text {
  font-size: 24rpx;
  color: #FF8C00;
  background: rgba(255,255,255,0.9);
  padding: 10rpx 30rpx;
  border-radius: 30rpx;
  border: 1rpx solid #FFD700;
}

/* ===== 底部 CTA ===== */
.bottom-section {
  padding: 20rpx 30rpx 0;
}
.logged-in-footer {
  text-align: center; padding: 40rpx 0;
}
.footer-greeting {
  font-size: 26rpx; color: #999;
}
.cta-card {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 24rpx;
  padding: 36rpx 32rpx;
  display: flex;
  align-items: center;
  gap: 24rpx;
  box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.15);
}
.cta-icon {
  font-size: 64rpx;
}
.cta-content {
  flex: 1;
}
.cta-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #FFD700;
  display: block;
  margin-bottom: 6rpx;
}
.cta-desc {
  font-size: 24rpx;
  color: rgba(255,255,255,0.6);
}
.cta-arrow {
  font-size: 48rpx;
  color: #FFD700;
}

/* ===== 登录弹窗 ===== */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}
.modal-card {
  width: 580rpx;
  background: #fff;
  border-radius: 28rpx;
  padding: 60rpx 40rpx 40rpx;
  text-align: center;
  position: relative;
  animation: modalIn 0.3s ease;
}
@keyframes modalIn {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.modal-close {
  position: absolute;
  top: 20rpx;
  right: 24rpx;
  font-size: 32rpx;
  color: #999;
  padding: 10rpx;
}
.highlight-text { color: #FF8C00; font-weight: bold; font-size: 36rpx; }
.expire-actions { display: flex; flex-direction: column; gap: 16rpx; }
.renew-btn { margin-top: 8rpx; }
.dismiss-btn { background: transparent; color: #999; font-size: 26rpx; border: none; padding: 10rpx; height: auto; line-height: 1.5; box-shadow: none; }
.modal-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
}
.modal-title {
  font-size: 38rpx;
  font-weight: bold;
  color: #1a1a1a;
  margin-bottom: 30rpx;
}
.modal-features {
  text-align: left;
  margin-bottom: 40rpx;
}
.modal-feature {
  font-size: 28rpx;
  color: #555;
  padding: 14rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}
.modal-btn {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  background: linear-gradient(135deg, #FF8C00, #FFD700);
  color: #fff;
  border-radius: 44rpx;
  font-size: 32rpx;
  font-weight: bold;
  border: none;
  box-shadow: 0 4rpx 16rpx rgba(255,140,0,0.3);
}
.modal-skip {
  font-size: 26rpx;
  color: #ccc;
  padding: 20rpx;
}
</style>
