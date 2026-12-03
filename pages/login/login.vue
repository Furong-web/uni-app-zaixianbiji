<template>
  <view class="container">
    <view class="tape tape-1" />
    <view class="tape tape-2" />
    <view class="brush-stroke stroke-1" />

    <view class="login-card">
      <view class="logo-area">
        <view class="logo-icon">📝</view>
        <view class="app-name">创意笔记</view>
        <view class="app-desc">手绘风格 · 记录每一个灵感</view>
      </view>

      <view class="highlights">
        <view class="highlight-item">
          <text class="hl-icon">🎨</text>
          <text class="hl-text">手绘画笔自由创作</text>
        </view>
        <view class="highlight-item">
          <text class="hl-icon">📝</text>
          <text class="hl-text">文字·视频·绘画多形态</text>
        </view>
        <view class="highlight-item">
          <text class="hl-icon">🌐</text>
          <text class="hl-text">公开分享·私密保存</text>
        </view>
      </view>

      <!-- 抖音一键登录（抖音小程序内） -->
      <!-- #ifdef MP-TOUTIAO -->
      <button class="btn-douyin" @click="douyinLogin" :disabled="loading">
        <text class="btn-icon">🎵</text>
        <text class="btn-text">{{ loading ? '登录中...' : '抖音一键登录' }}</text>
      </button>
      <!-- #endif -->

      <!-- 模拟登录（H5 学习用） -->
      <!-- #ifndef MP-TOUTIAO -->
      <view class="mock-section">
        <view class="mock-label">🎭 体验模式</view>
        <view class="mock-input-wrap">
          <text class="mock-input-label">昵称</text>
          <input class="mock-input" v-model="mockNickname" placeholder="输入昵称体验" />
        </view>
        <view class="mock-input-wrap">
          <text class="mock-input-label">头像</text>
          <input class="mock-input" v-model="mockAvatar" placeholder="头像链接（选填）" />
        </view>

        <view class="mock-role-wrap">
          <text class="mock-role-label">选择角色体验</text>
          <view class="mock-role-options">
            <view class="mock-role-option" :class="{ active: mockRole === 'user' }" @click="mockRole='user'">
              <text class="role-icon">👤</text>
              <text class="role-text">普通用户</text>
            </view>
            <view class="mock-role-option" :class="{ active: mockRole === 'vip' }" @click="mockRole='vip'">
              <text class="role-icon">👑</text>
              <text class="role-text">VIP 会员</text>
            </view>
            <view class="mock-role-option" :class="{ active: mockRole === 'admin' }" @click="mockRole='admin'">
              <text class="role-icon">🛡️</text>
              <text class="role-text">管理员</text>
            </view>
          </view>
        </view>

        <button class="btn-mock" @click="mockLogin" :disabled="loading">
          {{ loading ? '登录中...' : '🎉 立即体验' }}
        </button>
        <view class="mock-hint">体验模式仅供学习测试，数据保存在本地</view>
      </view>
      <!-- #endif -->

      <view class="agreement" v-if="!loading">
        <text>登录即表示同意</text>
        <text class="link">《用户协议》</text>
        <text>及</text>
        <text class="link">《隐私政策》</text>
      </view>
    </view>

    <!-- 添加到桌面弹窗 -->
    <!-- #ifdef MP-TOUTIAO -->
    <view class="modal-overlay" v-if="showAddDesktop">
      <view class="modal-card">
        <view class="modal-icon">🏠</view>
        <view class="modal-title">添加到桌面</view>
        <view class="modal-desc">将「创意笔记」添加到手机桌面，下次直接从桌面打开</view>
        <view class="modal-actions">
          <button class="btn-add" open-type="addShortcut" @addshortcut="onAddShortcut">立即添加</button>
          <button class="btn-skip" @click="onSkipDesktop">以后再说</button>
        </view>
      </view>
    </view>
    <!-- #endif -->
  </view>
</template>

<script>
import { api, setAuth } from '@/utils/request.js'

export default {
  data() {
    return {
      loading: false,
      showAddDesktop: false,
      // #ifndef MP-TOUTIAO
      mockNickname: '',
      mockAvatar: '',
      mockRole: 'user'
      // #endif
    }
  },
  onLoad() {
    const token = uni.getStorageSync('token')
    if (token) {
      uni.reLaunch({ url: '/pages/index/index' })
    }
  },
  methods: {
    // ===== 抖音登录（抖音小程序内） =====
    async douyinLogin() {
      // #ifdef MP-TOUTIAO
      if (this.loading) return
      this.loading = true
      try {
        const loginRes = await new Promise((resolve, reject) => {
          uni.login({ provider: 'toutiao', force: true, timeout: 10000, success: resolve, fail: reject })
        })
        if (loginRes.isLogin === false) {
          uni.showToast({ title: '请先登录抖音账号', icon: 'none', duration: 2000 })
          this.loading = false
          return
        }
        let douyinNickname = ''
        let douyinAvatar = ''
        try {
          const userInfoRes = await new Promise((resolve, reject) => {
            uni.getUserInfo({ provider: 'toutiao', success: resolve, fail: reject })
          })
          douyinNickname = userInfoRes.userInfo.nickName || ''
          douyinAvatar = userInfoRes.userInfo.avatarUrl || ''
        } catch (e) { console.log('获取用户信息失败:', e) }
        const result = await api.toutiaoLogin(loginRes.code, douyinNickname, douyinAvatar)
        if (result.code === 0) {
          setAuth(result.data.token, result.data.userInfo)
          uni.showToast({ title: '登录成功', icon: 'success', duration: 1500 })
          setTimeout(() => { this.showAddDesktop = true }, 500)
        } else {
          uni.showToast({ title: result.msg || '登录失败', icon: 'none' })
        }
      } catch (err) {
        console.error('登录失败:', err)
        if (err.errMsg && (err.errMsg.indexOf('cancel') !== -1 || err.errMsg.indexOf('host login fail') !== -1)) {
          uni.showToast({ title: '请先登录抖音账号', icon: 'none' })
        } else {
          uni.showToast({ title: '登录失败，请重试', icon: 'none' })
        }
      } finally { this.loading = false }
      // #endif
    },

    // ===== 模拟登录（H5 学习用） =====
    async mockLogin() {
      // #ifndef MP-TOUTIAO
      if (this.loading) return
      if (!this.mockNickname.trim()) {
        return uni.showToast({ title: '请输入昵称', icon: 'none' })
      }
      this.loading = true

      // 生成模拟 token 和用户信息
      const mockToken = 'mock_' + Date.now() + '_' + Math.random().toString(36).slice(2)

      // 根据所选角色构建用户信息
      let mockUser = {}

      if (this.mockRole === 'vip') {
        mockUser = {
          userId: 'mock_user',
          nickname: this.mockNickname.trim(),
          avatar: this.mockAvatar.trim() || '',
          role: 'user',
          isVip: true,
          vipExpire: Date.now() + 3 * 24 * 60 * 60 * 1000, // 3天后过期，便于体验提醒功能
          storageLimit: -1,
          bio: '🌟 VIP 会员 · 无限存储'
        }
      } else if (this.mockRole === 'admin') {
        mockUser = {
          userId: 'mock_user',
          nickname: this.mockNickname.trim(),
          avatar: this.mockAvatar.trim() || '',
          role: 'admin',
          isVip: true,
          vipExpire: Date.now() + 365 * 24 * 60 * 60 * 1000, // 1年后过期
          storageLimit: -1,
          bio: '🛡️ 管理员 · 内容审核'
        }
      } else {
        mockUser = {
          userId: 'mock_user',
          nickname: this.mockNickname.trim(),
          avatar: this.mockAvatar.trim() || '',
          role: 'user',
          isVip: false,
          storageLimit: 52428800,
          bio: '这个人很懒，什么都没写'
        }
      }

      setAuth(mockToken, mockUser)
      uni.showToast({ title: '登录成功（体验模式）', icon: 'success', duration: 1500 })
      setTimeout(() => uni.reLaunch({ url: '/pages/index/index' }), 500)
      // #endif
    },

    onAddShortcut(e) {
      this.showAddDesktop = false
      if (e && e.detail && e.detail.errNo === 0) uni.showToast({ title: '已添加到桌面', icon: 'success' })
      uni.reLaunch({ url: '/pages/index/index' })
    },
    onSkipDesktop() {
      this.showAddDesktop = false
      uni.reLaunch({ url: '/pages/index/index' })
    }
  }
}
</script>

<style scoped>
.container {
  display: flex; justify-content: center; align-items: center;
  min-height: 100vh; padding: 40rpx;
  background: linear-gradient(160deg, #FFF8E7 0%, #FFE8B0 50%, #FFD580 100%);
  position: relative; overflow: hidden;
}
.tape {
  position: absolute; width: 80rpx; height: 28rpx;
  background: rgba(255,255,255,0.5); border: 1rpx solid rgba(200,200,200,0.2);
  pointer-events: none;
}
.tape-1 { top: 20rpx; left: 60rpx; transform: rotate(-5deg); }
.tape-2 { bottom: 40rpx; right: 60rpx; transform: rotate(3deg); }
.brush-stroke {
  position: absolute; pointer-events: none;
}
.stroke-1 {
  width: 200rpx; height: 14rpx; top: 200rpx; right: 20rpx;
  background: linear-gradient(90deg, #FF6B6B, transparent);
  border-radius: 7rpx; transform: rotate(-20deg); opacity: 0.2;
}
.login-card {
  width: 100%; max-width: 600rpx; background: #fff;
  border-radius: 32rpx; padding: 70rpx 50rpx 60rpx;
  box-shadow: 0 12rpx 48rpx rgba(0,0,0,0.08);
  text-align: center; position: relative; z-index: 2;
}
.logo-area { margin-bottom: 48rpx; }
.logo-icon { font-size: 80rpx; margin-bottom: 20rpx; }
.app-name { font-size: 48rpx; font-weight: bold; color: #2d1f00; margin-bottom: 8rpx; }
.app-desc { font-size: 26rpx; color: #8a7a40; }
.highlights { display: flex; flex-direction: column; gap: 16rpx; margin-bottom: 48rpx; padding: 0 20rpx; }
.highlight-item { display: flex; align-items: center; gap: 16rpx; padding: 20rpx 24rpx; background: #FFF8F0; border-radius: 16rpx; border-left: 6rpx solid #FFD700; }
.hl-icon { font-size: 32rpx; }
.hl-text { font-size: 28rpx; color: #555; }

/* 抖音一键登录 */
.btn-douyin {
  display: flex; align-items: center; justify-content: center;
  height: 96rpx; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 48rpx; border: none; padding: 0; margin-bottom: 28rpx;
  box-shadow: 0 6rpx 24rpx rgba(26,26,46,0.25); width: 100%;
}
.btn-douyin[disabled] { opacity: 0.7; }
.btn-icon { font-size: 36rpx; margin-right: 12rpx; }
.btn-text { font-size: 32rpx; color: #fff; font-weight: 500; }

/* 模拟登录（H5） */
.mock-section {
  border: 2rpx dashed #FFD700;
  border-radius: 20rpx;
  padding: 30rpx 24rpx;
  margin-bottom: 28rpx;
  background: #FFFAF0;
}
.mock-label { font-size: 26rpx; font-weight: bold; color: #E17055; margin-bottom: 20rpx; }
.mock-input-wrap {
  display: flex; align-items: center; gap: 16rpx;
  background: #fff; border: 1rpx solid #e5e5e5; border-radius: 12rpx;
  padding: 0 16rpx; margin-bottom: 16rpx;
}
.mock-input-label { font-size: 28rpx; color: #666; flex-shrink: 0; }
.mock-input { flex: 1; height: 80rpx; font-size: 28rpx; }
.btn-mock {
  width: 100%; height: 80rpx; line-height: 80rpx;
  background: linear-gradient(135deg, #FF8C00, #FFD700);
  color: #fff; border-radius: 40rpx; font-size: 30rpx; font-weight: bold;
  border: none; margin-top: 8rpx; box-shadow: 0 4rpx 16rpx rgba(255,140,0,0.2);
}
.btn-mock[disabled] { opacity: 0.6; }
.mock-role-wrap { margin-bottom: 16rpx; }
.mock-role-label { font-size: 24rpx; color: #E17055; margin-bottom: 12rpx; display: block; }
.mock-role-options { display: flex; gap: 12rpx; }
.mock-role-option {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4rpx;
  padding: 16rpx 8rpx; border-radius: 14rpx; border: 2rpx solid #e5e5e5;
  background: #fff; transition: all 0.2s;
}
.mock-role-option.active {
  border-color: #FF8C00; background: #FFF8F0; box-shadow: 0 2rpx 12rpx rgba(255,140,0,0.1);
}
.role-icon { font-size: 32rpx; }
.role-text { font-size: 22rpx; color: #666; }
.mock-role-option.active .role-text { color: #FF8C00; font-weight: bold; }
.mock-hint { font-size: 22rpx; color: #ccc; margin-top: 12rpx; }

/* 协议 */
.agreement { font-size: 22rpx; color: #ccc; }
.agreement .link { color: #999; }

/* 添加到桌面弹窗 */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999; }
.modal-card { width: 560rpx; background: #fff; border-radius: 28rpx; padding: 60rpx 40rpx 40rpx; text-align: center; animation: modalIn 0.3s ease; }
@keyframes modalIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.modal-icon { font-size: 72rpx; margin-bottom: 20rpx; }
.modal-title { font-size: 36rpx; font-weight: bold; color: #1a1a1a; margin-bottom: 16rpx; }
.modal-desc { font-size: 28rpx; color: #666; line-height: 1.6; margin-bottom: 40rpx; }
.modal-actions { display: flex; flex-direction: column; gap: 20rpx; }
.btn-add { height: 88rpx; line-height: 88rpx; background: linear-gradient(135deg, #FF8C00, #FFD700); color: #fff; border-radius: 44rpx; font-size: 32rpx; font-weight: 500; border: none; box-shadow: 0 4rpx 12rpx rgba(255,140,0,0.3); }
.btn-skip { height: 80rpx; line-height: 80rpx; background: transparent; color: #999; font-size: 28rpx; border: none; }
</style>
