<template>
<view class="container">
    <!-- ===== 未登录状态 ===== -->
    <template v-if="!loggedIn">
        <view class="login-prompt">
            <view class="prompt-icon">👤</view>
            <view class="prompt-title">我的笔记</view>
            <view class="prompt-desc">登录后即可查看和管理你的笔记</view>
            <button class="prompt-btn" @click="goLogin">立即登录</button>
        </view>
        <view class="menu-list">
            <view class="menu-item" @click="requireLogin"><text>✏️ 新建笔记</text><text class="arrow">&#8250;</text></view>
            <view class="menu-item" @click="requireLogin"><text>📝 我的笔记</text><text class="arrow">&#8250;</text></view>
            <view class="menu-item" @click="requireLogin"><text>📹 我的视频</text><text class="arrow">&#8250;</text></view>
            <view class="menu-item" @click="requireLogin"><text>⭐ 我的收藏</text><text class="arrow">&#8250;</text></view>
            <view class="menu-item" @click="requireLogin"><text>👑 会员中心</text><text class="arrow">&#8250;</text></view>
        </view>
    </template>

    <!-- ===== 已登录状态 ===== -->
    <template v-if="loggedIn">
        <view class="header">
            <view class="avatar-wrap">
                <view class="avatar">
                    <image v-if="userInfo.avatar" :src="userInfo.avatar" class="avatar-img" mode="aspectFill" />
                    <text v-else>{{ userInfo.nickname ? userInfo.nickname[0] : '?' }}</text>
                </view>
                <view v-if="userInfo.role === 'admin'" class="admin-badge">管理员</view>
                <view v-else-if="userInfo.isVip" class="vip-badge">VIP</view>
            </view>
            <view class="user-info">
                <view class="nickname">
                    {{ userInfo.nickname || '用户' }}
                    <text v-if="userInfo.role === 'admin'" class="role-tag admin-tag">管理员</text>
                    <text v-else-if="userInfo.isVip" class="role-tag vip-tag">VIP</text>
                </view>
                <view class="bio">{{ userInfo.bio || '这个人很懒，什么都没写' }}</view>
            </view>
            <view class="vip-btn" v-if="!userInfo.isVip && userInfo.role !== 'admin'" @click="goMembership">开通会员</view>
        </view>

        <view class="actions">
            <view class="action-item" @click="goMyNotes('public')">
                <text class="action-num">{{ publicCount }}</text>
                <text class="action-label">公开笔记</text>
            </view>
            <view class="action-item" @click="goMyNotes('private')">
                <text class="action-num">{{ privateCount }}</text>
                <text class="action-label">私有笔记</text>
            </view>
            <view class="action-item" @click="goMyVideos">
                <text class="action-num">{{ videoCount }}</text>
                <text class="action-label">视频笔记</text>
            </view>
            <view class="action-item" @click="goFavorites">
                <text class="action-num">{{ favCount }}</text>
                <text class="action-label">收藏</text>
            </view>
        </view>

        <view class="menu-list">
            <view class="menu-item" @click="goCreate"><text>✏️ 新建笔记</text><text class="arrow">&#8250;</text></view>
            <view class="menu-item" @click="goMyNotes('all')"><text>📝 我的笔记</text><text class="arrow">&#8250;</text></view>
            <view class="menu-item" @click="goMyVideos"><text>📹 我的视频</text><text class="arrow">&#8250;</text></view>
            <view class="menu-item" @click="goFavorites"><text>⭐ 我的收藏</text><text class="arrow">&#8250;</text></view>
            <view class="menu-item" @click="goMembership"><text>👑 会员中心</text><text class="arrow">&#8250;</text></view>
            <view class="menu-item" v-if="userInfo.role === 'admin'" @click="goAudit"><text>📋 审核管理</text><text class="arrow">&#8250;</text></view>
        </view>

        <view class="logout-btn" @click="doLogout">退出登录</view>
    </template>
</view>
</template>

<script>
import { api, getUserInfo, isLogin, logout, setAuth } from '@/utils/request.js'

export default {
    data() {
        return {
            loggedIn: false,
            userInfo: {},
            publicCount: 0,
            privateCount: 0,
            videoCount: 0,
            favCount: 0
        }
    },
    onShow() {
        this.loggedIn = isLogin()
        if (this.loggedIn) this.loadSelf()
    },
    methods: {
        async loadSelf() {
            const cached = getUserInfo()
            if (cached) this.userInfo = cached
            const res = await api.membershipStatus()
            if (res.code === 0) {
                this.userInfo = { ...this.userInfo, ...res.data }
                setAuth(uni.getStorageSync('token'), this.userInfo)
            }
            const notes = await api.noteList()
            if (notes.code === 0) {
                this.publicCount = notes.data.filter(n => n.is_public).length
                this.privateCount = notes.data.filter(n => !n.is_public).length
                this.videoCount = notes.data.filter(n => n.video_url).length
            }
        },
        requireLogin() {
            if (!isLogin()) { this.showLoginModal = true; return }
        },
        goLogin() { uni.reLaunch({ url: '/pages/login/login' }) },
        goMyNotes(type) {
            getApp().globalData.noteTab = type === 'all' ? 'mine' : type
            uni.switchTab({ url: '/pages/note/index' })
        },
        goCreate() { uni.navigateTo({ url: '/pages/note/create' }) },
        goMyVideos() { uni.navigateTo({ url: '/pages/note/note?filter=video' }) },
        goFavorites() { uni.showToast({ title: '功能开发中', icon: 'none' }) },
        goMembership() { uni.navigateTo({ url: '/pages/membership/membership' }) },
        goDetail(id) { uni.navigateTo({ url: '/pages/note/note?noteId=' + id }) },
        goAudit() { uni.navigateTo({ url: '/pages/audit/audit' }) },
        truncate(s, n) { return s && s.length > n ? s.slice(0, n) + '...' : (s || '') },
        formatTime(ts) {
            if (!ts) return ''
            const d = new Date(ts)
            const pad = n => String(n).padStart(2, '0')
            return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate())
        },
        doLogout() {
            uni.showModal({
                title: '退出登录', content: '确定要退出吗？',
                success: (res) => { if (res.confirm) logout() }
            })
        }
    }
}
</script>

<style scoped>
.container { background: #FFD700; min-height: 100vh; padding: 30rpx; }

/* 未登录提示 */
.login-prompt {
    display: flex; flex-direction: column; align-items: center;
    padding: 100rpx 40rpx 60rpx;
}
.prompt-icon { font-size: 120rpx; margin-bottom: 20rpx; }
.prompt-title { font-size: 44rpx; font-weight: bold; color: #3d2c00; margin-bottom: 16rpx; }
.prompt-desc { font-size: 28rpx; color: #7d6e20; margin-bottom: 40rpx; text-align: center; }
.prompt-btn {
    width: 400rpx; height: 88rpx; line-height: 88rpx;
    background: linear-gradient(135deg, #1a1a2e, #16213e);
    color: #fff; border-radius: 44rpx; font-size: 32rpx; font-weight: bold;
    border: none; box-shadow: 0 6rpx 20rpx rgba(0,0,0,0.15);
}

/* 已登录 */
.header { display: flex; align-items: center; background: #fff; border-radius: 20rpx; padding: 30rpx; margin-bottom: 24rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.avatar-wrap { position: relative; margin-right: 24rpx; }
.avatar { width: 100rpx; height: 100rpx; border-radius: 50%; background: linear-gradient(135deg, #FF8C00, #FFD700); display: flex; align-items: center; justify-content: center; font-size: 40rpx; color: #fff; font-weight: bold; overflow: hidden; }
.avatar-img { width: 100%; height: 100%; }
.vip-badge { position: absolute; bottom: -4rpx; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #FF8C00, #FFD700); color: #fff; font-size: 18rpx; padding: 2rpx 12rpx; border-radius: 20rpx; white-space: nowrap; }
.admin-badge { position: absolute; bottom: -4rpx; left: 50%; transform: translateX(-50%); background: #4A90D9; color: #fff; font-size: 18rpx; padding: 2rpx 12rpx; border-radius: 20rpx; white-space: nowrap; }
.user-info { flex: 1; }
.nickname { font-size: 36rpx; font-weight: bold; color: #1a1a1a; margin-bottom: 8rpx; display: flex; align-items: center; gap: 8rpx; flex-wrap: wrap; }
.role-tag { font-size: 20rpx; padding: 2rpx 14rpx; border-radius: 20rpx; font-weight: normal; }
.vip-tag { background: #FFF0D0; color: #FF8C00; }
.admin-tag { background: #DEEBFF; color: #4A90D9; }
.bio { font-size: 24rpx; color: #999; }
.vip-btn { background: linear-gradient(135deg, #FF8C00, #FFD700); color: #fff; padding: 12rpx 24rpx; border-radius: 30rpx; font-size: 24rpx; }

.actions { display: flex; background: #fff; border-radius: 20rpx; padding: 30rpx 0; margin-bottom: 24rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.action-item { flex: 1; display: flex; flex-direction: column; align-items: center; }
.action-num { font-size: 40rpx; font-weight: bold; color: #1a1a1a; margin-bottom: 8rpx; }
.action-label { font-size: 24rpx; color: #999; }

.menu-list { background: #fff; border-radius: 20rpx; overflow: hidden; margin-bottom: 40rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); }
.menu-item { display: flex; justify-content: space-between; align-items: center; padding: 28rpx 30rpx; font-size: 30rpx; border-bottom: 1rpx solid #f5f5f5; }
.menu-item:last-child { border-bottom: none; }
.arrow { font-size: 36rpx; color: #ccc; }
.logout-btn { text-align: center; color: #999; font-size: 28rpx; padding: 30rpx; }
</style>
