<template>
<view class="container">
    <view class="search-bar">
        <input class="search-input" v-model="keyword" placeholder="搜索公开笔记..." confirm-type="search" @confirm="doSearch" />
        <view class="search-btn" @click="doSearch">搜索</view>
    </view>

    <scroll-view class="result-list" scroll-y>
        <view v-if="results.length===0&&searched" class="empty-tip">未找到相关笔记</view>
        <view v-if="!searched" class="empty-tip">输入关键词搜索</view>
        <view v-for="item in results" :key="item._id" class="note-card" @click="goDetail(item._id)">
            <view class="card-title">{{ item.title }}</view>
            <view class="card-author">{{ item.author?.nickname || '匿名' }}</view>
            <view class="card-preview" v-if="!item.is_drawing">{{ truncate(item.content, 50) }}</view>
            <view class="card-drawing" v-else>绘画作品</view>
        </view>
    </scroll-view>
</view>
</template>

<script>
import { api, isLogin } from '@/utils/request.js'

export default {
    data() {
        return { keyword: '', results: [], searched: false }
    },
    onShow() {
        if (!isLogin()) { uni.reLaunch({ url: '/pages/login/login' }); return }
    },
    methods: {
        async doSearch() {
            if (!this.keyword.trim()) return
            uni.showLoading({ title: '搜索中...' })
            const res = await api.noteList()
            uni.hideLoading()
            this.searched = true
            if (res.code === 0) {
                const kw = this.keyword.trim().toLowerCase()
                this.results = (res.data || []).filter(n => {
                    if (!n.is_public) return false
                    return (n.title && n.title.toLowerCase().includes(kw)) || (n.content && n.content.toLowerCase().includes(kw))
                })
            } else {
                this.results = []
            }
        },
        goDetail(id) { uni.navigateTo({ url: '/pages/note/note?noteId=' + id }) },
        truncate(s, n) { return s && s.length > n ? s.slice(0, n) + '...' : (s || '') }
    }
}
</script>

<style scoped>
.container { background: #FFD700; min-height: 100vh; padding: 20rpx; }
.search-bar { display: flex; gap: 16rpx; margin-bottom: 20rpx; }
.search-input { flex: 1; height: 80rpx; background: #fff; border-radius: 40rpx; padding: 0 28rpx; font-size: 28rpx; }
.search-btn { width: 140rpx; height: 80rpx; line-height: 80rpx; text-align: center; background: #FF8C00; color: #fff; border-radius: 40rpx; font-size: 28rpx; }
.result-list { padding: 0 10rpx; }
.note-card { background: #FFF8F0; border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx; }
.card-title { font-size: 30rpx; font-weight: bold; color: #1a1a1a; margin-bottom: 8rpx; }
.card-author { font-size: 24rpx; color: #FF8C00; margin-bottom: 8rpx; }
.card-preview { font-size: 26rpx; color: #666; }
.card-drawing { font-size: 26rpx; color: #FF8C00; }
.empty-tip { text-align: center; color: #999; font-size: 28rpx; padding: 100rpx 0; }
</style>