<template>
  <view class="note-hub">
    <!-- 顶部导航标签 -->
    <view class="hub-tabs">
      <view class="hub-tab" :class="{ active: activeTab === 'new' }" @click="activeTab = 'new'">
        <text>✏️ 新建</text>
      </view>
      <view class="hub-tab" :class="{ active: activeTab === 'mine' }" @click="activeTab = 'mine'; loadMyNotes()">
        <text>📂 我的</text>
      </view>
      <view class="hub-tab" :class="{ active: activeTab === 'public' }" @click="activeTab = 'public'; loadPublicNotes()">
        <text>🌐 公开</text>
      </view>
    </view>

    <!-- ===== 新建笔记 ===== -->
    <view class="tab-content" v-if="activeTab === 'new'">
      <view class="create-actions">
        <view class="create-card text" @click="goCreate">
          <text class="create-icon">📝</text>
          <text class="create-name">文字笔记</text>
          <text class="create-desc">记录文字内容</text>
        </view>
        <view class="create-card draw" @click="goDraw">
          <text class="create-icon">🎨</text>
          <text class="create-name">创意画板</text>
          <text class="create-desc">手绘涂鸦创作</text>
        </view>
      </view>
    </view>

    <!-- ===== 我的笔记 ===== -->
    <view class="tab-content" v-if="activeTab === 'mine'">
      <view class="mine-header">
        <text class="mine-title">我的笔记（{{ myNotes.length }}）</text>
        <view class="mine-filters">
          <text class="mine-filter" :class="{ active: mineFilter === 'all' }" @click="mineFilter='all'; loadMyNotes()">全部</text>
          <text class="mine-filter" :class="{ active: mineFilter === 'public' }" @click="mineFilter='public'; loadMyNotes()">公开</text>
          <text class="mine-filter" :class="{ active: mineFilter === 'private' }" @click="mineFilter='private'; loadMyNotes()">私有</text>
        </view>
      </view>
      <scroll-view scroll-y class="mine-list" :scroll-top="mineScrollTop" @scrolltolower="loadMoreMine">
        <view v-if="myNotes.length === 0" class="empty-state">
          <text class="empty-icon">📝</text>
          <text>还没有笔记，去新建一个吧</text>
        </view>
        <view v-for="item in myNotes" :key="item._id" class="mine-card" @click="goDetail(item._id)">
          <view class="mine-card-left">
            <text class="mine-card-icon">{{ item.is_drawing ? '🎨' : item.video_url ? '📹' : '📝' }}</text>
          </view>
          <view class="mine-card-body">
            <text class="mine-card-title">{{ item.title }}</text>
            <view class="mine-card-meta">
              <text class="mine-card-time">{{ formatTime(item.created_at) }}</text>
              <text class="mine-card-status" :class="{ pub: item.is_public }">{{ item.is_public ? '🌐 公开' : '🔒 私有' }}</text>
            </view>
          </view>
          <text class="mine-card-arrow">›</text>
        </view>
        <view v-if="mineLoading" class="loading-tip">加载中...</view>
      </scroll-view>
    </view>

    <!-- ===== 公开笔记 ===== -->
    <view class="tab-content" v-if="activeTab === 'public'">
      <view class="public-header">
        <view class="public-sub-tabs">
          <text class="public-sub-tab" :class="{ active: publicOrder === 'hot' }" @click="publicOrder='hot'; loadPublicNotes()">🔥 热门</text>
          <text class="public-sub-tab" :class="{ active: publicOrder === 'latest' }" @click="publicOrder='latest'; loadPublicNotes()">✨ 最新</text>
        </view>
      </view>
      <scroll-view scroll-y class="public-list" :scroll-top="publicScrollTop" @scrolltolower="loadMorePublic">
        <view v-if="publicNotes.length === 0" class="empty-state">
          <text class="empty-icon">🌐</text>
          <text>还没有公开笔记</text>
        </view>
        <view v-for="item in publicNotes" :key="item._id" class="feed-card" @click="goDetail(item._id)">
          <!-- 作者头部 -->
          <view class="feed-header">
            <view class="feed-avatar" :style="{ background: item.author?.avatar ? 'transparent' : avatarColors[publicNotes.indexOf(item) % avatarColors.length] }">
              <image v-if="item.author?.avatar" :src="item.author.avatar" class="feed-avatar-img" mode="aspectFill" />
              <text v-else class="feed-avatar-text">{{ (item.author?.nickname || '匿')[0] }}</text>
            </view>
            <view class="feed-author-info">
              <text class="feed-author-name">{{ item.author?.nickname || '匿名' }}</text>
              <text class="feed-time">{{ formatTime(item.created_at) }}</text>
            </view>
            <text class="feed-type-tag">{{ item.is_drawing ? '🎨 绘画' : '📝 笔记' }}</text>
          </view>

          <!-- 标题+内容 -->
          <text class="feed-title">{{ item.title }}</text>
          <text class="feed-content" v-if="!item.is_drawing && item.content">{{ truncate(item.content, 120) }}</text>

          <!-- 图片预览 -->
          <view class="feed-images" v-if="item.images && item.images.length > 0">
            <image v-for="(img, idx) in item.images.slice(0, 3)" :key="idx" :src="img" class="feed-image-item" mode="aspectFill" @click.stop="previewFeedImages(item, idx)" />
            <text v-if="item.images.length > 3" class="feed-image-more">+{{ item.images.length - 3 }}</text>
          </view>

          <!-- 绘画预览 -->
          <view class="feed-media" v-if="item.is_drawing">
            <image v-if="item.cover_image" :src="item.cover_image" class="feed-media-img" mode="aspectFill" />
            <view class="feed-media-badge" v-else>🎨 绘画作品</view>
          </view>

          <!-- 底部互动区 -->
          <view class="feed-actions">
            <view class="feed-action" :class="{ active: item._liked }" @click.stop="toggleLike(item, $event)">
              <text>{{ item._liked ? '❤️' : '🤍' }}</text>
              <text class="feed-action-num">{{ item.like_count || 0 }}</text>
            </view>
            <view class="feed-action" @click.stop="goDetail(item._id)">
              <text>💬</text>
              <text class="feed-action-num">{{ item.comment_count || 0 }}</text>
            </view>
            <view class="feed-action" @click.stop="shareItem(item)">
              <text>🔗</text>
              <text class="feed-action-num">分享</text>
            </view>
          </view>
        </view>
        <view v-if="publicLoading" class="loading-tip">加载中...</view>
      </scroll-view>
    </view>

    <!-- 登录弹窗 -->
    <view class="modal-overlay" v-if="showModal" @click="showModal = false">
      <view class="modal-card" @click.stop>
        <view class="modal-icon">🎉</view>
        <view class="modal-title">登录后即可使用</view>
        <view class="modal-features">
          <view class="modal-feature">✏️ 创建和编辑笔记</view>
          <view class="modal-feature">🎨 手绘涂鸦创作</view>
          <view class="modal-feature">📹 视频笔记关联</view>
          <view class="modal-feature">🌐 发布到公开社区</view>
        </view>
        <button class="modal-btn" @click="goLogin">立即登录体验</button>
        <view class="modal-skip" @click="showModal = false">我再看看</view>
      </view>
    </view>
  </view>
</template>

<script>
import { api, isLogin } from '@/utils/request.js'

export default {
  data() {
    return {
      activeTab: 'new',
      // 我的笔记
      myNotes: [],
      mineFilter: 'all',
      minePage: 1,
      mineLoading: false,
      mineNoMore: false,
      // 公开笔记
      publicNotes: [],
      publicOrder: 'hot',
      publicPage: 1,
      publicLoading: false,
      publicNoMore: false,
      // 弹窗
      showModal: false,
      avatarColors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9']
    }
  },
  onShow() {
    const app = getApp()
    const targetTab = app.globalData.noteTab
    
    if (targetTab === 'new') {
      this.activeTab = 'new'
    } else if (targetTab === 'mine' || targetTab === 'private') {
      this.activeTab = 'mine'
      this.mineFilter = targetTab === 'private' ? 'private' : 'all'
      this.loadMyNotes()
    } else if (targetTab === 'public') {
      this.activeTab = 'public'
      this.loadPublicNotes()
    }
    app.globalData.noteTab = ''  // 重置
    
    // 常规刷新
    if (!targetTab) {
      if (this.activeTab === 'mine') this.loadMyNotes()
      else if (this.activeTab === 'public') this.loadPublicNotes()
    }
  },
  methods: {
    // 新建
    goCreate() {
      if (!isLogin()) { this.showModal = true; return }
      uni.navigateTo({ url: '/pages/note/create' })
    },
    goDraw() {
      if (!isLogin()) { this.showModal = true; return }
      uni.navigateTo({ url: '/pages/draw/draw' })
    },
    // 我的笔记
    async loadMyNotes() {
      this.minePage = 1
      this.mineNoMore = false
      this.mineLoading = true
      const res = await api.noteList()
      this.mineLoading = false
      if (res.code === 0 && res.data) {
        let notes = res.data
        if (this.mineFilter === 'public') notes = notes.filter(n => n.is_public)
        else if (this.mineFilter === 'private') notes = notes.filter(n => !n.is_public)
        this.myNotes = notes
      }
    },
    loadMoreMine() {},
    // 公开笔记
    async loadPublicNotes() {
      this.publicPage = 1
      this.publicNoMore = false
      this.publicLoading = true
      const fn = this.publicOrder === 'hot' ? api.noteHot : api.noteLatest
      const res = await fn(this.publicPage)
      this.publicLoading = false
      if (res.code === 0) {
        this.publicNotes = res.data || []
      }
    },
    loadMorePublic() {
      if (this.publicLoading || this.publicNoMore) return
      this.publicPage++
      this.publicLoading = true
      const fn = this.publicOrder === 'hot' ? api.noteHot : api.noteLatest
      fn(this.publicPage).then(res => {
        this.publicLoading = false
        if (res.code === 0 && res.data) {
          this.publicNotes = [...this.publicNotes, ...res.data]
          if (res.data.length < 10) this.publicNoMore = true
        }
      })
    },
    goDetail(id) {
      if (!isLogin()) { this.showModal = true; return }
      uni.navigateTo({ url: '/pages/note/note?noteId=' + id })
    },
    async toggleLike(item, e) {
      if (!isLogin()) { this.showModal = true; return }
      const res = await api.likeToggle(item._id)
      if (res.code === 0 && res.data) {
        item._liked = res.data.liked
        item.like_count = res.data.like_count
      } else if (res.code === 0) {
        // 体验模式兜底
        item._liked = !item._liked
        item.like_count = (item.like_count || 0) + (item._liked ? 1 : -1)
      }
    },
    shareItem(item) {
      if (!isLogin()) { this.showModal = true; return }
      uni.setClipboardData({
        data: '📝 ' + item.title + ' 来自创意笔记',
        success: () => uni.showToast({ title: '已复制，可分享给好友', icon: 'none' })
      })
    },
    previewFeedImages(item, idx) {
      if (item.images && item.images.length > 0) {
        uni.previewImage({
          urls: item.images,
          current: item.images[idx]
        })
      }
    },
    goLogin() { this.showModal = false; uni.reLaunch({ url: '/pages/login/login' }) },
    formatTime(ts) {
      if (!ts) return ''
      const d = new Date(ts); const pad = n => String(n).padStart(2, '0')
      return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate())
    },
    truncate(s, n) { return s && s.length > n ? s.slice(0, n) + '...' : (s || '') }
  }
}
</script>

<style scoped>
.note-hub { background: #f8f4ec; min-height: 100vh; }

/* 顶部标签 */
.hub-tabs {
  display: flex; background: #fff; padding: 0 20rpx;
  position: sticky; top: 0; z-index: 10; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04);
}
.hub-tab {
  flex: 1; text-align: center; font-size: 30rpx; color: #666;
  padding: 24rpx 0; border-bottom: 4rpx solid transparent; transition: all 0.2s;
}
.hub-tab.active { color: #FF8C00; font-weight: bold; border-bottom-color: #FF8C00; }

.tab-content { padding: 24rpx 24rpx 120rpx; }

/* 新建 */
.create-actions { display: flex; flex-direction: column; gap: 20rpx; padding-top: 20rpx; }
.create-card {
  display: flex; align-items: center; gap: 20rpx;
  background: #fff; border-radius: 24rpx; padding: 32rpx 28rpx;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.06);
  transition: transform 0.2s;
}
.create-card:active { transform: scale(0.97); }
.create-card.text { border-left: 8rpx solid #4CAF50; }
.create-card.draw { border-left: 8rpx solid #FF9800; }
.create-icon { font-size: 56rpx; }
.create-name { font-size: 34rpx; font-weight: bold; color: #1a1a1a; }
.create-desc { font-size: 26rpx; color: #999; margin-left: auto; }

/* 我的笔记 */
.mine-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20rpx; }
.mine-title { font-size: 30rpx; font-weight: bold; color: #333; }
.mine-filters { display: flex; gap: 12rpx; }
.mine-filter { font-size: 24rpx; color: #999; padding: 6rpx 18rpx; border-radius: 20rpx; background: #fff; }
.mine-filter.active { color: #FF8C00; font-weight: bold; background: #FFF8F0; }
.mine-list { max-height: calc(100vh - 220rpx); }
.mine-card {
  display: flex; align-items: center; gap: 16rpx;
  background: #fff; border-radius: 16rpx; padding: 22rpx 20rpx;
  margin-bottom: 12rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04);
}
.mine-card-left {
  width: 64rpx; height: 64rpx; border-radius: 16rpx;
  background: linear-gradient(135deg, #FFD700, #FF8C00);
  display: flex; align-items: center; justify-content: center;
  font-size: 32rpx; flex-shrink: 0;
}
.mine-card-body { flex: 1; overflow: hidden; }
.mine-card-title { font-size: 28rpx; font-weight: bold; color: #333; display: block; margin-bottom: 6rpx; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mine-card-meta { display: flex; gap: 16rpx; font-size: 22rpx; color: #999; }
.mine-card-status { color: #999; }
.mine-card-status.pub { color: #4CAF50; }
.mine-card-arrow { font-size: 32rpx; color: #ccc; }

/* 公开笔记（微博风格） */
.public-header { margin-bottom: 16rpx; }
.public-sub-tabs { display: flex; gap: 16rpx; }
.public-sub-tab { font-size: 28rpx; color: #666; padding: 8rpx 24rpx; border-radius: 30rpx; background: #fff; }
.public-sub-tab.active { color: #fff; background: linear-gradient(135deg, #FF8C00, #FFD700); font-weight: bold; }
.public-list { max-height: calc(100vh - 240rpx); }

/* 微博动态卡片 */
.feed-card {
  background: #fff; border-radius: 0; padding: 28rpx 28rpx 0;
  margin-bottom: 0; border-bottom: 1rpx solid #f0f0f0;
  transition: background 0.15s;
}
.feed-card:active { background: #fafafa; }
.feed-card:last-child { border-bottom: none; border-radius: 0 0 20rpx 20rpx; }

/* 作者头部 */
.feed-header { display: flex; align-items: center; gap: 16rpx; margin-bottom: 16rpx; }
.feed-avatar {
  width: 64rpx; height: 64rpx; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; overflow: hidden;
}
.feed-avatar-img { width: 100%; height: 100%; }
.feed-avatar-text { font-size: 28rpx; color: #fff; font-weight: bold; }
.feed-author-info { flex: 1; display: flex; flex-direction: column; gap: 4rpx; }
.feed-author-name { font-size: 28rpx; font-weight: bold; color: #333; }
.feed-time { font-size: 22rpx; color: #ccc; }
.feed-type-tag { font-size: 22rpx; color: #FF8C00; background: #FFF8F0; padding: 4rpx 16rpx; border-radius: 20rpx; }

/* 标题+内容 */
.feed-title { font-size: 32rpx; font-weight: bold; color: #1a1a1a; display: block; margin-bottom: 10rpx; line-height: 1.4; }
.feed-content { font-size: 28rpx; color: #555; line-height: 1.6; display: block; margin-bottom: 16rpx; }

/* feed 图片 */
.feed-images {
  display: flex; flex-wrap: wrap; gap: 8rpx; margin-bottom: 16rpx;
  position: relative;
}
.feed-image-item {
  width: 200rpx; height: 200rpx; border-radius: 8rpx; background: #f5f5f5;
}
.feed-image-more {
  position: absolute; bottom: 8rpx; right: 8rpx;
  background: rgba(0,0,0,0.6); color: #fff; font-size: 24rpx;
  padding: 4rpx 16rpx; border-radius: 16rpx;
}

/* 媒体预览 */
.feed-media { margin-bottom: 16rpx; }
.feed-media-badge {
  display: inline-flex; align-items: center; gap: 4rpx;
  background: linear-gradient(135deg, #FF8C00, #FFD700);
  color: #fff; padding: 12rpx 28rpx; border-radius: 12rpx;
  font-size: 28rpx; font-weight: bold;
}
.feed-media-img { width: 100%; height: 280rpx; border-radius: 12rpx; }

/* 底部互动 */
.feed-actions {
  display: flex; border-top: 1rpx solid #f5f5f5;
  padding: 16rpx 0; margin-top: 8rpx;
}
.feed-action {
  flex: 1; display: flex; align-items: center; justify-content: center;
  gap: 6rpx; font-size: 26rpx; color: #999;
}
.feed-action.active { color: #e74c3c; font-weight: bold; }
.feed-action:active { background: #f5f5f5; }
.feed-action-num { font-size: 24rpx; color: #ccc; }

.empty-state { display: flex; flex-direction: column; align-items: center; padding: 100rpx 0; color: #999; font-size: 28rpx; gap: 16rpx; }
.empty-icon { font-size: 80rpx; }
.loading-tip { text-align: center; padding: 30rpx 0; color: #999; font-size: 24rpx; }

/* 弹窗 */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999; }
.modal-card { width: 580rpx; background: #fff; border-radius: 28rpx; padding: 60rpx 40rpx 40rpx; text-align: center; position: relative; animation: modalIn 0.3s ease; }
@keyframes modalIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.modal-icon { font-size: 100rpx; margin-bottom: 20rpx; }
.modal-title { font-size: 38rpx; font-weight: bold; color: #1a1a1a; margin-bottom: 30rpx; }
.modal-features { text-align: left; margin-bottom: 40rpx; }
.modal-feature { font-size: 28rpx; color: #555; padding: 14rpx 0; border-bottom: 1rpx solid #f5f5f5; }
.modal-btn { width: 100%; height: 88rpx; line-height: 88rpx; background: linear-gradient(135deg, #FF8C00, #FFD700); color: #fff; border-radius: 44rpx; font-size: 32rpx; font-weight: bold; border: none; box-shadow: 0 4rpx 16rpx rgba(255,140,0,0.3); }
.modal-skip { font-size: 26rpx; color: #ccc; padding: 20rpx; }
</style>
