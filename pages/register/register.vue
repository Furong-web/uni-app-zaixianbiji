<template>
    <view class="container">
        <view class="form-card">
            <view class="title">注册</view>
            <input class="input" v-model="username" placeholder="用户名" />
            <input class="input" v-model="nickname" placeholder="昵称" />
            <input class="input" v-model="password" placeholder="密码" type="password" />
            <input class="input" v-model="password2" placeholder="确认密码" type="password" />
            <button class="btn" @click="register">注册</button>
            <view class="link" @click="goLogin">已有账号？去登录</view>
        </view>
    </view>
</template>

<script>
import { api } from '@/utils/request.js'

export default {
    data() {
        return { username: '', nickname: '', password: '', password2: '' }
    },
    methods: {
        async register() {
            if (!this.username || !this.password) {
                return uni.showToast({ title: '请填写用户名和密码', icon: 'none' })
            }
            if (this.password !== this.password2) {
                return uni.showToast({ title: '两次密码不一致', icon: 'none' })
            }
            if (this.password.length < 6) {
                return uni.showToast({ title: '密码至少6位', icon: 'none' })
            }
            uni.showLoading({ title: '注册中...' })
            const result = await api.register({
                username: this.username,
                password: this.password,
                nickname: this.nickname || this.username
            })
            uni.hideLoading()
            if (result.code === 0) {
                uni.showToast({ title: '注册成功，请登录', icon: 'success' })
                setTimeout(() => uni.navigateBack(), 1500)
            } else {
                uni.showToast({ title: result.msg, icon: 'none' })
            }
        },
        goLogin() {
            uni.navigateBack()
        }
    }
}
</script>

<style scoped>
.container {
    display: flex; justify-content: center; align-items: center;
    min-height: 100vh; padding: 40rpx;
}
.form-card {
    width: 100%; max-width: 600rpx;
    background: #fff; border-radius: 16rpx;
    padding: 60rpx 40rpx; box-shadow: 0 2rpx 20rpx rgba(0,0,0,0.06);
}
.title { font-size: 48rpx; font-weight: bold; text-align: center; margin-bottom: 60rpx; color: #333; }
.input {
    height: 88rpx; border: 1rpx solid #e5e5e5; border-radius: 12rpx;
    padding: 0 24rpx; margin-bottom: 30rpx; font-size: 30rpx;
}
.btn {
    height: 88rpx; line-height: 88rpx; background: #007aff;
    color: #fff; border-radius: 12rpx; font-size: 32rpx; margin-top: 20rpx;
}
.link { text-align: center; color: #007aff; font-size: 28rpx; margin-top: 30rpx; }
</style>