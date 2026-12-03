<template>
<view class="container">
    <!-- ===== 管理员视图 ===== -->
    <template v-if="userRole === 'admin'">
        <view class="member-card admin-card">
            <view class="member-badge">🛡️</view>
            <view class="member-title">管理员控制台</view>
            <view class="member-desc">内容审核与系统管理</view>
        </view>
        <view class="admin-menu">
            <view class="admin-menu-item" @click="goAudit">
                <text class="admin-menu-icon">📋</text>
                <view class="admin-menu-body">
                    <text class="admin-menu-title">内容审核</text>
                    <text class="admin-menu-desc">审核用户发布的笔记和视频内容</text>
                </view>
                <text class="arrow">&#8250;</text>
            </view>
        </view>
        <view class="feature-list">
            <view class="feature-item">
                <view class="feature-left">
                    <text class="feature-icon">✅</text>
                    <text class="feature-text">AI 自动审核敏感词</text>
                </view>
                <text class="feature-check">已启用</text>
            </view>
            <view class="feature-item">
                <view class="feature-left">
                    <text class="feature-icon">👁️</text>
                    <text class="feature-text">人工复核违规内容</text>
                </view>
                <text class="feature-check">已启用</text>
            </view>
            <view class="feature-item">
                <view class="feature-left">
                    <text class="feature-icon">📊</text>
                    <text class="feature-text">审核统计与日志</text>
                </view>
                <text class="feature-check">已启用</text>
            </view>
        </view>
    </template>

    <!-- ===== VIP 用户视图 ===== -->
    <template v-else-if="isVip">
        <view class="member-card">
            <view class="member-badge">👑</view>
            <view class="member-title">VIP 会员</view>
            <view class="member-desc">尊享全部特权</view>
        </view>
        <view class="feature-list">
            <view class="feature-item">
                <view class="feature-left">
                    <text class="feature-icon">🎨</text>
                    <text class="feature-text">高级画笔样式</text>
                </view>
                <text class="feature-check">已解锁</text>
            </view>
            <view class="feature-item">
                <view class="feature-left">
                    <text class="feature-icon">🖼</text>
                    <text class="feature-text">水印保护</text>
                </view>
                <text class="feature-check">已解锁</text>
            </view>
            <view class="feature-item">
                <view class="feature-left">
                    <text class="feature-icon">💾</text>
                    <text class="feature-text">无限存储空间</text>
                </view>
                <text class="feature-check">已解锁</text>
            </view>
        </view>
        <view class="status-info">
            <text class="status-label">当前状态：</text>
            <text class="status-vip">VIP 会员</text>
        </view>
        <view class="status-info" v-if="vipExpire">
            <text class="status-label">到期时间：</text>
            <text class="status-time">{{ vipExpire }}</text>
        </view>
    </template>

    <!-- ===== 普通用户视图 ===== -->
    <template v-else>
        <view class="member-card free-card">
            <view class="member-badge">💎</view>
            <view class="member-title">开通会员</view>
            <view class="member-desc">解锁更多创作特权</view>
        </view>
        <view class="feature-list">
            <view class="feature-item">
                <view class="feature-left">
                    <text class="feature-icon">🎨</text>
                    <text class="feature-text">高级画笔样式</text>
                </view>
                <text class="feature-lock">🔒</text>
            </view>
            <view class="feature-item">
                <view class="feature-left">
                    <text class="feature-icon">🖼</text>
                    <text class="feature-text">水印保护</text>
                </view>
                <text class="feature-lock">🔒</text>
            </view>
            <view class="feature-item">
                <view class="feature-left">
                    <text class="feature-icon">💾</text>
                    <text class="feature-text">10GB 存储空间</text>
                </view>
                <text class="feature-check">已解锁</text>
            </view>
        </view>
        <view class="status-info">
            <text class="status-label">当前状态：</text>
            <text class="status-free">免费用户</text>
        </view>
        <view class="notice">
            <text>本功能仅供演示，实际部署后可对接支付系统</text>
        </view>
    </template>
</view>
</template>

<script>
import { api, getUserInfo, isLogin } from '@/utils/request.js'

export default {
    data() {
        return { isVip: false, vipExpire: '', userRole: 'user' }
    },
    onShow() {
        if (!isLogin()) { uni.reLaunch({ url: '/pages/login/login' }); return }
        this.loadStatus()
    },
    methods: {
        async loadStatus() {
            const user = getUserInfo()
            if (user) {
                this.userRole = user.role || 'user'
                this.isVip = user.isVip || false
            }
            const res = await api.membershipStatus()
            if (res.code === 0 && res.data) {
                this.isVip = res.data.isVip || false
                this.userRole = res.data.role || this.userRole
                if (res.data.vipExpire) {
                    const d = new Date(res.data.vipExpire)
                    this.vipExpire = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0')
                }
            }
        },
        goAudit() { uni.navigateTo({ url: '/pages/audit/audit' }) }
    }
}
</script>

<style scoped>
.container { background: #FFD700; min-height: 100vh; padding: 30rpx; }
.member-card {
    background: linear-gradient(135deg, #FF8C00, #FFD700); border-radius: 24rpx;
    padding: 50rpx 30rpx; text-align: center; color: #fff; margin-bottom: 30rpx;
    box-shadow: 0 4rpx 20rpx rgba(255,140,0,0.3);
}
.free-card { background: linear-gradient(135deg, #667eea, #764ba2); }
.admin-card { background: linear-gradient(135deg, #4A90D9, #357ABD); }
.member-badge { font-size: 60rpx; font-weight: bold; margin-bottom: 16rpx; }
.member-title { font-size: 36rpx; font-weight: bold; margin-bottom: 12rpx; }
.member-desc { font-size: 26rpx; opacity: 0.9; }

.admin-menu { background: #fff; border-radius: 20rpx; overflow: hidden; margin-bottom: 30rpx; }
.admin-menu-item { display: flex; align-items: center; padding: 28rpx 30rpx; border-bottom: 1rpx solid #f5f5f5; gap: 16rpx; }
.admin-menu-item:active { background: #f9f9f9; }
.admin-menu-icon { font-size: 40rpx; }
.admin-menu-body { flex: 1; }
.admin-menu-title { font-size: 30rpx; font-weight: bold; color: #333; display: block; margin-bottom: 4rpx; }
.admin-menu-desc { font-size: 24rpx; color: #999; }
.admin-menu .arrow { font-size: 36rpx; color: #ccc; }

.feature-list { background: #fff; border-radius: 20rpx; overflow: hidden; margin-bottom: 30rpx; }
.feature-item { display: flex; justify-content: space-between; align-items: center; padding: 28rpx 30rpx; border-bottom: 1rpx solid #f5f5f5; }
.feature-item:last-child { border-bottom: none; }
.feature-left { display: flex; align-items: center; gap: 16rpx; }
.feature-icon { font-size: 36rpx; }
.feature-text { font-size: 28rpx; color: #333; }
.feature-check { font-size: 24rpx; color: #4CAF50; }
.feature-lock { font-size: 24rpx; color: #ccc; }

.status-info { background: #fff; border-radius: 20rpx; padding: 28rpx 30rpx; margin-bottom: 20rpx; font-size: 28rpx; display: flex; align-items: center; }
.status-label { color: #666; }
.status-vip { color: #FF8C00; font-weight: bold; }
.status-free { color: #999; }
.status-time { color: #333; }
.notice { text-align: center; color: #999; font-size: 24rpx; padding: 30rpx; }
</style>