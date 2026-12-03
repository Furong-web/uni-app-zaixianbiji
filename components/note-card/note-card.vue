<template>
    <view class="note-card" @click="$emit('click', noteId)" @longpress="$emit('longpress', noteId, title)">
        <view class="note-title">{{ title }}</view>
        <view class="note-preview">{{ content || '暂无内容' }}</view>
        <view class="note-time">{{ time }}</view>
    </view>
</template>

<script>
export default {
    name: 'NoteCard',
    props: {
        noteId: { type: String, required: true },
        title: { type: String, default: '' },
        content: { type: String, default: '' },
        time: { type: String, default: '' }
    },
    emits: ['click', 'longpress']
}
</script>

<style scoped>
.note-card {
    background: #fff;
    border-radius: 12rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;
    box-shadow: 0 1rpx 8rpx rgba(0,0,0,0.04);
}
.note-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 12rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.note-preview {
    font-size: 26rpx;
    color: #666;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-bottom: 16rpx;
}
.note-time {
    font-size: 22rpx;
    color: #999;
}
</style>