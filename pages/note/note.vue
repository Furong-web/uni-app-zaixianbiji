<template>
<view class="container">
    <!-- ===== 视频列表模式 ===== -->
    <template v-if="isVideoList">
        <view class="list-header">
            <text class="list-title">📹 我的视频笔记</text>
            <text class="list-count">共 {{ videoNotes.length }} 个</text>
        </view>
        <view v-if="videoNotes.length === 0" class="empty-tip">
            <text class="empty-icon">🎬</text>
            <text>还没有视频笔记</text>
            <text class="empty-sub">去新建笔记中添加视频链接吧</text>
        </view>
        <view v-for="item in videoNotes" :key="item._id" class="video-card" @click="goDetail(item._id)">
            <view class="video-card-left">
                <text class="video-card-icon">📹</text>
            </view>
            <view class="video-card-body">
                <view class="video-card-title">{{ item.title }}</view>
                <view class="video-card-url">{{ truncate(item.video_url, 30) }}</view>
                <view class="video-card-time">{{ formatTime(item.created_at) }}</view>
            </view>
            <view class="video-card-delete" @click.stop="deleteNote(item._id)">
                <text>🗑</text>
            </view>
        </view>
    </template>

    <!-- ===== 详情模式 ===== -->
    <template v-else>
        <view class="card">
            <view class="card-title">{{ note.title }}</view>
            <view class="card-meta">
                <text class="author" @click="goProfile">{{ note.author?.nickname || '匿名' }}</text>
                <text class="time">{{ formatTime(note.created_at) }}</text>
                <text v-if="note.is_drawing" class="tag-draw">绘画</text>

            </view>

            <view class="card-content" v-if="!note.is_drawing">{{ note.content }}</view>
            <!-- 图片展示 -->
            <view class="card-images" v-if="note.images && note.images.length > 0">
                <image v-for="(img, idx) in note.images" :key="idx" :src="img" class="card-image-item" mode="aspectFill" @click="previewNoteImages(idx)" />
            </view>
            <view class="card-drawing" v-else>
                <view v-if="drawStrokes && drawingImage" class="drawing-preview-wrap" @click="openDrawingPreview">
                    <image :src="drawingImage" class="drawing-image" mode="aspectFit" />
                    <view class="drawing-hint">👆 点击查看大图</view>
                </view>
                <image v-else-if="note.cover_image" :src="note.cover_image" class="drawing-image" mode="aspectFit" @click="previewCoverImage" />
                <view v-else class="draw-placeholder">🎨 绘画作品</view>
            </view>
        </view>

        <view class="action-bar">
            <view class="action-btn" :class="{ active: liked }" @click="toggleLike">
                <text>{{ liked ? '已赞' : '点赞' }} {{ note.like_count || 0 }}</text>
            </view>
            <view class="action-btn" :class="{ active: favorited }" @click="toggleFavorite">
                <text>{{ favorited ? '已收藏' : '收藏' }}</text>
            </view>
            <view class="action-btn" @click="scrollToComment">
                <text>评论 {{ note.comment_count || 0 }}</text>
            </view>
            <view class="action-btn publish-btn" :class="{ published: note.is_public }" @click="showPublish=true">
                <text>{{ note.is_public ? '🌐 已发布' : '🚀 发布' }}</text>
            </view>
        </view>

        <!-- 操作按钮：编辑 / 删除 -->
        <view class="operate-bar">
            <view class="operate-btn edit" @click="goEdit">
                <text>✏️ 编辑</text>
            </view>
            <view class="operate-btn delete" @click="confirmDelete">
                <text>🗑️ 删除</text>
            </view>
            <view class="operate-btn" @click="togglePublic">
                <text>{{ note.is_public ? '🔒 设为私有' : '🌐 设为公开' }}</text>
            </view>
        </view>

        <view class="comment-section" id="commentArea">
            <view class="comment-title">评论 ({{ note.comment_count || 0 }})</view>
            <view v-if="comments.length===0" class="no-comment">暂无评论</view>
            <view v-for="c in comments" :key="c._id" class="comment-item">
                <view class="comment-avatar">{{ c.user?.nickname ? c.user.nickname[0] : '?' }}</view>
                <view class="comment-body">
                    <view class="comment-name">{{ c.user?.nickname || '匿名' }}</view>
                    <view class="comment-text">{{ c.content }}</view>
                    <view class="comment-time">{{ formatTime(c.created_at) }}</view>
                </view>
            </view>
        </view>

        <view class="comment-input-bar">
            <input class="comment-input" v-model="commentText" placeholder="写评论..." confirm-type="send" @confirm="sendComment" />
            <view class="send-btn" @click="sendComment">发送</view>
        </view>
    </template>

    <!-- ===== 发布/分享弹窗 ===== -->
    <view v-if="showPublish" class="modal-mask" @click="showPublish=false">
        <view class="publish-card" @click.stop>
            <view class="publish-title">发布与分享</view>
            <view class="publish-status" v-if="note.is_public">
                <text class="status-badge">🌐 已发布到公开社区</text>
            </view>

            <view class="publish-opt" @click="publishToPublic" v-if="!note.is_public">
                <text class="opt-icon">🌐</text>
                <view class="opt-info">
                    <text class="opt-name">发布到公开笔记</text>
                    <text class="opt-desc">让更多人发现你的创意</text>
                </view>
                <text class="opt-arrow">›</text>
            </view>

            <!-- #ifdef MP-TOUTIAO -->
            <button class="publish-opt douyin-btn" open-type="share">
                <text class="opt-icon">🎵</text>
                <view class="opt-info">
                    <text class="opt-name">分享到抖音图文</text>
                    <text class="opt-desc">以图文形式发布到抖音</text>
                </view>
                <text class="opt-arrow">›</text>
            </button>
            <!-- #endif -->
            <!-- #ifndef MP-TOUTIAO -->
            <view class="publish-opt" @click="shareToDouyin">
                <text class="opt-icon">🎵</text>
                <view class="opt-info">
                    <text class="opt-name">分享到抖音图文</text>
                    <text class="opt-desc">以图文形式发布到抖音</text>
                </view>
                <text class="opt-arrow">›</text>
            </view>
            <!-- #endif -->

            <view class="publish-opt" @click="copyLink">
                <text class="opt-icon">🔗</text>
                <view class="opt-info">
                    <text class="opt-name">复制链接</text>
                    <text class="opt-desc">分享给好友</text>
                </view>
                <text class="opt-arrow">›</text>
            </view>

            <button class="publish-cancel" @click="showPublish=false">取消</button>
        </view>
    </view>

    <!-- ===== 绘画放大查看弹窗 ===== -->
    <view class="zoom-overlay" v-if="showDrawingZoom" @click="closeDrawingPreview">
        <view class="zoom-wrap" @click.stop>
            <view class="zoom-close" @click="closeDrawingPreview">✕</view>
            <view class="zoom-viewport">
                <image v-if="drawingImage" :src="drawingImage" class="zoom-image" mode="aspectFit"
                    :style="{
                        transform: 'scale(' + zoomScale + ') translate(' + zoomTranslateX + 'px, ' + zoomTranslateY + 'px)'
                    }"
                    @touchstart="zoomTouchStart" @touchmove="zoomTouchMove" @touchend="zoomTouchEnd" />
            </view>
            <view class="zoom-hint">双指缩放 · 单指拖动</view>
        </view>
    </view>
</view>
</template>

<script>
import { api, isLogin } from '@/utils/request.js'

export default {
    data() {
        return {
            isVideoList: false,
            videoNotes: [],
            noteId: '', note: {}, liked: false, favorited: false,
            comments: [], commentText: '', showPublish: false,
            drawStrokes: null, drawingImage: '', showDrawingZoom: false, isAuthor: false,
            zoomScale: 1, zoomStartDist: 0, zoomTranslateX: 0, zoomTranslateY: 0,
            zoomLastTouch: null
        }
    },
    onLoad(options) {
        if (!isLogin()) {
            uni.reLaunch({ url: '/pages/login/login' })
            return
        }

        if (options.filter === 'video') {
            this.isVideoList = true
            this.loadVideoNotes()
        } else {
            this.noteId = options.noteId || ''
            if (this.noteId) {
                this.loadNote()
                this.loadComments()
            } else {
                // 没有 noteId，返回上一个页面
                uni.navigateBack({ delta: 1 })
            }
        }
    },
    // 抖音小程序原生分享配置
    onShareAppMessage() {
        if (this.note.title) {
            return {
                title: this.note.title,
                content: this.note.content ? this.note.content.slice(0, 100) : '来自创意笔记',
                imageUrl: this.note.cover_image || '',
                path: '/pages/note/note?noteId=' + this.noteId
            }
        }
        return { title: '创意笔记', path: '/pages/index/index' }
    },
    methods: {
        async loadVideoNotes() {
            const res = await api.noteList()
            if (res.code === 0 && res.data) {
                this.videoNotes = res.data.filter(n => n.video_url)
            }
        },
        async deleteNote(noteId) {
            uni.showModal({
                title: '删除视频笔记',
                content: '确定要删除这条视频笔记吗？',
                success: async (res) => {
                    if (res.confirm) {
                        const result = await api.noteDelete(noteId)
                        if (result.code === 0) {
                            uni.showToast({ title: '已删除', icon: 'success' })
                            this.loadVideoNotes()
                        } else {
                            uni.showToast({ title: result.msg, icon: 'none' })
                        }
                    }
                }
            })
        },
        async loadNote() {
            const res = await api.noteList(this.noteId)
            if (res.code === 0 && res.data && res.data.length > 0) {
                this.note = res.data[0]
                // 判断是否是作者（用 userId 匹配）
                const userInfo = uni.getStorageSync('userInfo')
                const uid = userInfo?.userId || ''
                this.isAuthor = !!uid && (this.note.user_id === uid || this.note.user_id === 'mock_user')
                if (this.note.is_drawing && this.note.content) {
                    try { this.drawStrokes = JSON.parse(this.note.content) } catch (e) {}
                    if (this.drawStrokes) this.$nextTick(() => this.renderDrawing())
                }
            }
        },
        renderDrawing() {
            if (!this.drawStrokes || !Array.isArray(this.drawStrokes) || this.drawStrokes.length === 0) return

            // 1. 计算所有笔触的边界框
            let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
            for (const stroke of this.drawStrokes) {
                if (!stroke.points) continue
                for (const p of stroke.points) {
                    if (p.x < minX) minX = p.x
                    if (p.x > maxX) maxX = p.x
                    if (p.y < minY) minY = p.y
                    if (p.y > maxY) maxY = p.y
                }
            }
            if (minX === Infinity) return
            // 加边距
            const margin = 30
            minX = Math.max(0, minX - margin)
            minY = Math.max(0, minY - margin)
            maxX = maxX + margin
            maxY = maxY + margin
            const W = Math.ceil(maxX - minX)
            const H = Math.ceil(maxY - minY)

            // 2. 使用离屏 Canvas 渲染（避免 DOM 尺寸限制）
            try {
                if (typeof window !== 'undefined') {
                    const offCanvas = document.createElement('canvas')
                    offCanvas.width = W
                    offCanvas.height = H
                    const ctx = offCanvas.getContext('2d')
                    ctx.fillStyle = '#FFF8F0'
                    ctx.fillRect(0, 0, W, H)
                    ctx.save()
                    ctx.translate(-minX, -minY)
                    for (const stroke of this.drawStrokes) {
                        if (!stroke.points || stroke.points.length === 0) continue
                        ctx.beginPath()
                        ctx.lineCap = 'round'
                        ctx.lineJoin = 'round'
                        ctx.strokeStyle = stroke.tool === 'eraser' ? '#FFF8F0' : (stroke.color || '#333')
                        ctx.lineWidth = stroke.tool === 'eraser' ? 20 : (stroke.lineWidth || 4)
                        ctx.moveTo(stroke.points[0].x, stroke.points[0].y)
                        for (let i = 1; i < stroke.points.length; i++) {
                            ctx.lineTo(stroke.points[i].x, stroke.points[i].y)
                        }
                        ctx.stroke()
                    }
                    ctx.restore()
                    this.drawingImage = offCanvas.toDataURL('image/png')
                } else {
                    this.renderDrawingFallback(W, H, minX, minY)
                }
            } catch (e) {
                console.log('绘制失败', e)
            }
        },
        renderDrawingFallback(W, H, minX, minY) {
            // 非 H5 平台使用 DOM canvas 渲染
            const query = uni.createSelectorQuery().in(this)
            query.select('#previewCanvas').fields({ node: true, size: true }).exec((res) => {
                if (!res[0] || !res[0].node) return
                const canvas = res[0].node
                const ctx = canvas.getContext('2d')
                canvas.width = W
                canvas.height = H
                ctx.fillStyle = '#FFF8F0'
                ctx.fillRect(0, 0, W, H)
                ctx.save()
                ctx.translate(-minX, -minY)
                for (const stroke of this.drawStrokes) {
                    if (!stroke.points || stroke.points.length === 0) continue
                    ctx.beginPath()
                    ctx.lineCap = 'round'
                    ctx.lineJoin = 'round'
                    ctx.strokeStyle = stroke.tool === 'eraser' ? '#FFF8F0' : (stroke.color || '#333')
                    ctx.lineWidth = stroke.tool === 'eraser' ? 20 : (stroke.lineWidth || 4)
                    ctx.moveTo(stroke.points[0].x, stroke.points[0].y)
                    for (let i = 1; i < stroke.points.length; i++) {
                        ctx.lineTo(stroke.points[i].x, stroke.points[i].y)
                    }
                    ctx.stroke()
                }
                ctx.restore()
                uni.canvasToTempFilePath({ canvas, success: (r) => { this.drawingImage = r.tempFilePath } }, this)
            })
        },
        async loadComments() {
            const res = await api.commentList(this.noteId, 1)
            if (res.code === 0) this.comments = res.data || []
        },
        async toggleLike() {
            const res = await api.likeToggle(this.noteId)
            if (res.code === 0) {
                this.liked = res.data.liked
                this.note.like_count = res.data.like_count
            }
        },
        async toggleFavorite() {
            const res = await api.favoriteToggle(this.noteId)
            if (res.code === 0) this.favorited = res.data.favorited
        },
        async sendComment() {
            if (!this.commentText.trim()) return
            const res = await api.commentCreate(this.noteId, this.commentText.trim())
            if (res.code === 0) {
                this.commentText = ''
                uni.showToast({ title: '评论成功', icon: 'success' })
                this.loadComments()
                this.note.comment_count = (this.note.comment_count || 0) + 1
            } else {
                uni.showToast({ title: res.msg, icon: 'none' })
            }
        },
        scrollToComment() {
            uni.createSelectorQuery().in(this).select('#commentArea').boundingClientRect().exec((res) => {
                if (res[0]) uni.pageScrollTo({ scrollTop: res[0].top, duration: 300 })
            })
        },
        async publishToPublic() {
            const res = await api.noteUpdate({ noteId: this.noteId, title: this.note.title, content: this.note.content, isPublic: true })
            if (res.code === 0) {
                this.note.is_public = true
                uni.showToast({ title: '已发布到公开社区', icon: 'success' })
                this.showPublish = false
            } else {
                uni.showToast({ title: res.msg, icon: 'none' })
            }
        },
        shareToDouyin() {
            uni.showToast({ title: '请点击右上角分享到抖音', icon: 'none' })
            this.showPublish = false
        },
        copyLink() {
            uni.setClipboardData({ data: '创意笔记：' + this.note.title })
            uni.showToast({ title: '已复制', icon: 'none' })
            this.showPublish = false
        },
        goEdit() {
            uni.navigateTo({ url: '/pages/note/create?noteId=' + this.noteId })
        },
        async confirmDelete() {
            uni.showModal({
                title: '删除笔记',
                content: '确定要删除这条笔记吗？',
                success: async (res) => {
                    if (res.confirm) {
                        const result = await api.noteDelete(this.noteId)
                        if (result.code === 0) {
                            uni.showToast({ title: '已删除', icon: 'success' })
                            setTimeout(() => uni.navigateBack(), 800)
                        } else {
                            uni.showToast({ title: result.msg, icon: 'none' })
                        }
                    }
                }
            })
        },
        async togglePublic() {
            const res = await api.noteUpdate({ noteId: this.noteId, title: this.note.title, content: this.note.content, isPublic: !this.note.is_public })
            if (res.code === 0) {
                this.note.is_public = !this.note.is_public
                uni.showToast({ title: this.note.is_public ? '已设为公开' : '已设为私有', icon: 'success' })
            } else {
                uni.showToast({ title: res.msg, icon: 'none' })
            }
        },
        previewCoverImage() {
            if (this.note.cover_image) {
                this.drawingImage = this.note.cover_image
                this.openDrawingPreview()
            }
        },
        previewNoteImages(idx) {
            if (this.note.images && this.note.images.length > 0) {
                uni.previewImage({
                    urls: this.note.images,
                    current: this.note.images[idx]
                })
            }
        },
        openDrawingPreview() {
            if (this.drawingImage) {
                this.showDrawingZoom = true
                this.zoomScale = 1
                this.zoomTranslateX = 0
                this.zoomTranslateY = 0
            }
        },
        closeDrawingPreview() {
            this.showDrawingZoom = false
        },
        zoomTouchStart(e) {
            const touches = e.touches
            if (touches.length === 2) {
                // 双指：记录起始距离
                const dx = touches[0].x - touches[1].x
                const dy = touches[0].y - touches[1].y
                this.zoomStartDist = Math.sqrt(dx * dx + dy * dy)
            } else if (touches.length === 1) {
                // 单指：记录起始位置用于拖动
                this.zoomLastTouch = { x: touches[0].x, y: touches[0].y }
            }
        },
        zoomTouchMove(e) {
            const touches = e.touches
            if (touches.length === 2) {
                // 双指缩放
                const dx = touches[0].x - touches[1].x
                const dy = touches[0].y - touches[1].y
                const dist = Math.sqrt(dx * dx + dy * dy)
                if (this.zoomStartDist > 0) {
                    const scaleDelta = dist / this.zoomStartDist
                    this.zoomScale = Math.max(0.5, Math.min(5, this.zoomScale * scaleDelta))
                    this.zoomStartDist = dist
                }
            } else if (touches.length === 1 && this.zoomLastTouch) {
                // 单指拖动
                const dx = touches[0].x - this.zoomLastTouch.x
                const dy = touches[0].y - this.zoomLastTouch.y
                this.zoomTranslateX += dx
                this.zoomTranslateY += dy
                this.zoomLastTouch = { x: touches[0].x, y: touches[0].y }
            }
        },
        zoomTouchEnd(e) {
            this.zoomStartDist = 0
            this.zoomLastTouch = null
        },
        goDetail(id) { uni.navigateTo({ url: '/pages/note/note?noteId=' + id }) },
        goProfile() { if (this.note.user_id) uni.navigateTo({ url: '/pages/profile/profile?authorId=' + this.note.user_id }) },
        formatTime(ts) {
            if (!ts) return ''
            const d = new Date(ts)
            const pad = n => String(n).padStart(2, '0')
            return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate())
        },
        truncate(s, n) { return s && s.length > n ? s.slice(0, n) + '...' : (s || '') }
    }
}
</script>

<style scoped>
.container { background: #FFD700; min-height: 100vh; padding: 20rpx; padding-bottom: 140rpx; }

/* 视频列表 */
.list-header {
    display: flex; justify-content: space-between; align-items: center;
    padding: 10rpx 10rpx 20rpx;
}
.list-title { font-size: 36rpx; font-weight: bold; color: #1a1a1a; }
.list-count { font-size: 26rpx; color: #999; }

.empty-tip {
    display: flex; flex-direction: column; align-items: center;
    padding: 120rpx 0; color: #999; font-size: 28rpx; gap: 12rpx;
}
.empty-icon { font-size: 80rpx; }
.empty-sub { font-size: 24rpx; color: #ccc; }

.video-card {
    display: flex; align-items: center; background: #FFF8F0;
    border-radius: 20rpx; padding: 24rpx; margin-bottom: 16rpx;
    box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04);
}
.video-card-left {
    width: 80rpx; height: 80rpx; background: linear-gradient(135deg, #FF8C00, #FFD700);
    border-radius: 16rpx; display: flex; align-items: center; justify-content: center;
    font-size: 40rpx; margin-right: 20rpx; flex-shrink: 0;
}
.video-card-body { flex: 1; }
.video-card-title { font-size: 30rpx; font-weight: bold; color: #1a1a1a; margin-bottom: 6rpx; }
.video-card-url { font-size: 22rpx; color: #FF8C00; margin-bottom: 6rpx; }
.video-card-time { font-size: 22rpx; color: #ccc; }
.video-card-delete { padding: 12rpx; font-size: 32rpx; }

/* 详情 */
.card { background: #FFF8F0; border-radius: 24rpx; padding: 30rpx; box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.06); margin-bottom: 20rpx; }
.card-title { font-size: 40rpx; font-weight: bold; color: #1a1a1a; margin-bottom: 16rpx; }
.card-meta { display: flex; align-items: center; gap: 16rpx; margin-bottom: 24rpx; font-size: 24rpx; color: #999; flex-wrap: wrap; }
.author { color: #FF8C00; font-weight: bold; }
.tag-draw { background: #FFD700; color: #333; padding: 4rpx 12rpx; border-radius: 8rpx; font-size: 22rpx; }
.card-content { font-size: 30rpx; line-height: 1.8; color: #333; white-space: pre-wrap; }
.card-images {
  display: flex; flex-wrap: wrap; gap: 12rpx; margin-top: 20rpx;
}
.card-image-item {
  width: 200rpx; height: 200rpx; border-radius: 12rpx; background: #f5f5f5;
}
.preview-canvas { width: 100%; height: 500rpx; border-radius: 16rpx; display: none; }
.draw-placeholder { text-align: center; padding: 80rpx 0; font-size: 36rpx; color: #FF8C00; }
.action-bar { display: flex; justify-content: space-around; background: #fff; border-radius: 20rpx; padding: 24rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04); margin-bottom: 20rpx; }
.action-btn { font-size: 28rpx; color: #666; padding: 8rpx 0; }
.action-btn.active { color: #FF8C00; font-weight: bold; }
.comment-section { background: #fff; border-radius: 20rpx; padding: 24rpx; }
.comment-title { font-size: 30rpx; font-weight: bold; margin-bottom: 20rpx; }
.no-comment { text-align: center; color: #999; padding: 40rpx 0; font-size: 26rpx; }
.comment-item { display: flex; gap: 16rpx; margin-bottom: 24rpx; }
.comment-avatar { width: 64rpx; height: 64rpx; border-radius: 50%; background: linear-gradient(135deg, #FF8C00, #FFD700); display: flex; align-items: center; justify-content: center; font-size: 28rpx; color: #fff; flex-shrink: 0; }
.comment-body { flex: 1; }
.comment-name { font-size: 26rpx; font-weight: bold; color: #333; margin-bottom: 6rpx; }
.comment-text { font-size: 28rpx; color: #333; margin-bottom: 6rpx; }
.comment-time { font-size: 22rpx; color: #ccc; }
.comment-input-bar { position: fixed; bottom: 0; left: 0; right: 0; display: flex; align-items: center; background: #fff; padding: 16rpx 20rpx; box-shadow: 0 -2rpx 12rpx rgba(0,0,0,0.04); gap: 16rpx; }
.comment-input { flex: 1; height: 72rpx; background: #f5f5f5; border-radius: 36rpx; padding: 0 24rpx; font-size: 28rpx; }
.send-btn { width: 120rpx; height: 72rpx; line-height: 72rpx; text-align: center; background: #FF8C00; color: #fff; border-radius: 36rpx; font-size: 28rpx; }
.action-btn.publish-btn { color: #FF8C00; font-weight: bold; }
.action-btn.publish-btn.published { color: #4CAF50; }

/* 操作按钮 */
.operate-bar {
  display: flex; justify-content: space-around; gap: 12rpx;
  background: #fff; border-radius: 20rpx; padding: 20rpx 16rpx;
  margin-bottom: 20rpx; box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04);
}
.operate-btn { font-size: 26rpx; color: #666; padding: 8rpx 16rpx; border-radius: 8rpx; }
.operate-btn.edit { color: #4CAF50; }
.operate-btn.delete { color: #e74c3c; }

.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 999; }
.publish-card { width: 560rpx; background: #fff; border-radius: 28rpx; padding: 40rpx 30rpx; animation: modalIn 0.3s ease; }
@keyframes modalIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.publish-title { font-size: 36rpx; font-weight: bold; text-align: center; margin-bottom: 24rpx; }
.publish-status { text-align: center; margin-bottom: 20rpx; }
.status-badge { display: inline-block; background: #E8F5E9; color: #4CAF50; font-size: 24rpx; padding: 8rpx 24rpx; border-radius: 30rpx; }
.publish-opt {
  display: flex; align-items: center; gap: 16rpx;
  padding: 24rpx 16rpx; border-bottom: 1rpx solid #f5f5f5;
}
.publish-opt:last-of-type { border-bottom: none; }
.publish-opt.douyin-btn {
  width: 100%; background: none; border: none; border-radius: 0;
  font-size: inherit; line-height: inherit; padding: 24rpx 16rpx;
  border-bottom: 1rpx solid #f5f5f5; text-align: left;
  display: flex; align-items: center; gap: 16rpx;
}
.opt-icon { font-size: 40rpx; }
.opt-info { flex: 1; }
.opt-name { font-size: 30rpx; color: #333; display: block; margin-bottom: 4rpx; }
.opt-desc { font-size: 24rpx; color: #999; }
.opt-arrow { font-size: 36rpx; color: #ccc; }
.publish-cancel { width: 100%; height: 80rpx; line-height: 80rpx; text-align: center; font-size: 28rpx; color: #999; background: none; border: none; margin-top: 16rpx; }

/* 绘画预览 */
.drawing-preview-wrap { position: relative; }
.drawing-image { width: 100%; max-height: 600rpx; border-radius: 16rpx; }
.drawing-hint {
  position: absolute; bottom: 12rpx; right: 12rpx;
  background: rgba(0,0,0,0.5); color: #fff; font-size: 22rpx;
  padding: 6rpx 16rpx; border-radius: 24rpx;
}

/* 绘画放大弹窗 */
.zoom-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.9);
  display: flex; align-items: center; justify-content: center;
  z-index: 9999;
}
.zoom-wrap { width: 100%; height: 100%; position: relative; }
.zoom-close {
  position: absolute; top: 60rpx; right: 30rpx;
  font-size: 48rpx; color: #fff; z-index: 10;
  width: 64rpx; height: 64rpx; display: flex;
  align-items: center; justify-content: center;
}
.zoom-viewport {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
}
.zoom-image { width: 90%; height: 80%; }
.zoom-hint {
  position: absolute; bottom: 80rpx; left: 0; right: 0;
  text-align: center; color: rgba(255,255,255,0.4);
  font-size: 24rpx;
}
</style>
