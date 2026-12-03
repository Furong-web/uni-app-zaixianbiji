<template>
    <view class="draw-page">
        <!-- 工具栏 -->
        <view class="toolbar">
            <view class="tool-group">
                <view class="tool-btn" :class="{ active: tool==='pen' }" @click="tool='pen'">
                    <text class="icon">✏</text>
                </view>
                <view class="tool-btn" :class="{ active: tool==='eraser' }" @click="tool='eraser'">
                    <text class="icon">🧹</text>
                </view>
            </view>
            <view class="tool-group colors">
                <view v-for="c in colors" :key="c" class="color-dot"
                    :style="{ background: c }"
                    :class="{ active: color===c }"
                    @click="color=c" />
            </view>
            <view class="tool-group">
                <view class="tool-btn" @click="undo"><text class="icon">↩</text></view>
                <view class="tool-btn" @click="clearCanvas"><text class="icon">🗑</text></view>
            </view>
        </view>

        <!-- 画布 -->
        <canvas id="drawCanvas" class="canvas" disable-scroll
            @touchstart="onStart" @touchmove="onMove" @touchend="onEnd" />

        <!-- 底部按钮 -->
        <view class="bottom-bar">
            <button class="btn-outline" @click="goBack">取消</button>
            <button class="btn-primary" @click="saveDrawing">保存绘画</button>
        </view>

        <!-- 保存弹窗 -->
        <view v-if="showSave" class="modal-mask" @click="showSave=false">
            <view class="modal-card" @click.stop>
                <view class="modal-title">保存绘画笔记</view>
                <input class="input" v-model="title" placeholder="给作品取个名字" />
                <view class="switch-row">
                    <text>公开发布</text>
                    <switch :checked="isPublic" @change="isPublic=$event.detail.value" color="#FF8C00" />
                </view>
                <view class="modal-btns">
                    <button class="btn-outline-sm" @click="showSave=false">取消</button>
                    <button class="btn-primary-sm" @click="doSave">保存</button>
                </view>
            </view>
        </view>
    </view>
</template>

<script>
import { api } from '@/utils/request.js'

export default {
    data() {
        return {
            tool: 'pen', color: '#333333', lineWidth: 4,
            colors: ['#333333', '#FF4D4D', '#FF8C00', '#FFD700', '#4CAF50', '#2196F3', '#9C27B0'],
            ctx: null, drawing: false,
            strokes: [], currentStroke: [],
            showSave: false, title: '', isPublic: false,
            // 编辑模式
            isEdit: false, editNoteId: '', canvasReady: false
        }
    },
    onLoad(options) {
        if (options.edit === '1') {
            this.isEdit = true
            this.editNoteId = uni.getStorageSync('edit_note_id') || ''
            this.title = uni.getStorageSync('edit_note_title') || ''
            this.isPublic = !!uni.getStorageSync('edit_note_public')
            const saved = uni.getStorageSync('edit_draw_strokes')
            if (saved && Array.isArray(saved)) {
                this.strokes = JSON.parse(JSON.stringify(saved))
            }
        }
    },
    onReady() { this.initCanvas() },
    methods: {
        initCanvas() {
            const query = uni.createSelectorQuery().in(this)
            query.select('#drawCanvas').fields({ node: true, size: true }).exec((res) => {
                if (!res[0]) return
                const canvas = res[0].node
                const ctx = canvas.getContext('2d')
                const w = res[0].width, h = res[0].height
                canvas.width = w
                canvas.height = h
                this.ctx = ctx
                this.canvasW = w
                this.canvasH = h
                this.canvasReady = true
                // 如果有已有笔触，渲染到画布
                if (this.strokes.length > 0) this.redraw()
            })
        },
        onStart(e) {
            this.drawing = true
            const p = e.touches[0]
            this.currentStroke = [{ x: p.x, y: p.y }]
        },
        onMove(e) {
            if (!this.drawing || !this.ctx) return
            const p = e.touches[0]
            this.currentStroke.push({ x: p.x, y: p.y })
            this.redraw()
        },
        onEnd() {
            if (this.drawing) {
                this.drawing = false
                if (this.currentStroke.length > 0) {
                    this.strokes.push({ points: this.currentStroke, tool: this.tool, color: this.color, lineWidth: this.lineWidth })
                }
                this.currentStroke = []
            }
        },
        redraw() {
            if (!this.ctx) return
            const ctx = this.ctx
            ctx.fillStyle = '#FFF8F0'
            ctx.fillRect(0, 0, this.canvasW, this.canvasH)

            for (const s of this.strokes) {
                this.drawStroke(ctx, s)
            }
            if (this.currentStroke.length > 0) {
                this.drawStroke(ctx, { points: this.currentStroke, tool: this.tool, color: this.color, lineWidth: this.lineWidth })
            }
        },
        drawStroke(ctx, stroke) {
            if (!stroke.points || stroke.points.length === 0) return
            ctx.beginPath()
            ctx.lineCap = 'round'
            ctx.lineJoin = 'round'
            ctx.strokeStyle = stroke.tool === 'eraser' ? '#FFF8F0' : stroke.color
            ctx.lineWidth = stroke.tool === 'eraser' ? 20 : (stroke.lineWidth || 4)
            ctx.moveTo(stroke.points[0].x, stroke.points[0].y)
            for (let i = 1; i < stroke.points.length; i++) {
                ctx.lineTo(stroke.points[i].x, stroke.points[i].y)
            }
            ctx.stroke()
        },
        undo() {
            this.strokes.pop()
            this.redraw()
        },
        clearCanvas() {
            this.strokes = []
            this.redraw()
        },
        saveDrawing() {
            if (this.strokes.length === 0) {
                return uni.showToast({ title: '还没有画任何内容', icon: 'none' })
            }
            // 编辑模式已有标题，直接保存
            if (this.isEdit) { this.doSave(); return }
            this.title = ''
            this.isPublic = false
            this.showSave = true
        },
        async doSave() {
            if (!this.title.trim()) {
                return uni.showToast({ title: '请输入作品名称', icon: 'none' })
            }
            uni.showLoading({ title: '保存中...' })
            try {
                const json = JSON.stringify(this.strokes)
                let result
                if (this.isEdit) {
                    result = await api.noteUpdate({
                        noteId: this.editNoteId,
                        title: this.title.trim(),
                        content: json,
                        isPublic: this.isPublic,
                        videoUrl: ''
                    })
                } else {
                    result = await api.noteCreate({
                        title: this.title.trim(),
                        content: json,
                        isPublic: this.isPublic,
                        isDrawing: true
                    })
                }
                uni.hideLoading()
                // 清理编辑临时数据
                uni.removeStorageSync('edit_draw_strokes')
                uni.removeStorageSync('edit_note_id')
                uni.removeStorageSync('edit_note_title')
                uni.removeStorageSync('edit_note_public')
                if (result.code === 0) {
                    uni.showToast({ title: this.isEdit ? '更新成功' : '保存成功', icon: 'success' })
                    setTimeout(() => {
                        getApp().globalData.noteTab = 'mine'
                        uni.switchTab({ url: '/pages/note/index' })
                    }, 800)
                } else {
                    uni.showToast({ title: result.msg, icon: 'none' })
                }
            } catch (e) {
                uni.hideLoading()
                uni.showToast({ title: '保存失败', icon: 'none' })
            }
        },
        goBack() {
            // 清理编辑临时数据
            uni.removeStorageSync('edit_draw_strokes')
            uni.removeStorageSync('edit_note_id')
            uni.removeStorageSync('edit_note_title')
            uni.removeStorageSync('edit_note_public')
            getApp().globalData.noteTab = 'mine'
            uni.switchTab({ url: '/pages/note/index' })
        }
    }
}
</script>

<style scoped>
.draw-page { display: flex; flex-direction: column; height: 100vh; background: #FFD700; }
.toolbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16rpx 24rpx; gap: 16rpx;
}
.tool-group { display: flex; align-items: center; gap: 12rpx; }
.tool-btn {
    width: 64rpx; height: 64rpx; border-radius: 50%;
    background: #fff; display: flex; align-items: center; justify-content: center;
    box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.08);
}
.tool-btn.active { border: 3rpx solid #FF8C00; }
.icon { font-size: 28rpx; }
.color-dot {
    width: 40rpx; height: 40rpx; border-radius: 50%;
    border: 3rpx solid transparent;
}
.color-dot.active { border-color: #333; transform: scale(1.2); }
.canvas { flex: 1; background: #FFF8F0; border-radius: 24rpx; margin: 0 20rpx 20rpx; }
.bottom-bar {
    display: flex; gap: 24rpx; padding: 20rpx 32rpx 40rpx;
}
.btn-outline {
    flex: 1; height: 80rpx; line-height: 80rpx; border: 2rpx solid #333;
    border-radius: 40rpx; background: transparent; font-size: 28rpx;
}
.btn-primary {
    flex: 2; height: 80rpx; line-height: 80rpx; background: #FF8C00;
    color: #fff; border-radius: 40rpx; font-size: 28rpx; border: none;
}
.modal-mask {
    position: fixed; inset: 0; background: rgba(0,0,0,0.4);
    display: flex; align-items: center; justify-content: center; z-index: 999;
}
.modal-card {
    width: 600rpx; background: #fff; border-radius: 24rpx; padding: 40rpx;
}
.modal-title { font-size: 36rpx; font-weight: bold; text-align: center; margin-bottom: 30rpx; }
.input {
    height: 80rpx; border: 1rpx solid #e5e5e5; border-radius: 12rpx;
    padding: 0 20rpx; margin-bottom: 24rpx; font-size: 28rpx;
}
.switch-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30rpx; font-size: 28rpx; }
.modal-btns { display: flex; gap: 20rpx; }
.btn-outline-sm { flex:1; height: 72rpx; line-height:72rpx; border:1rpx solid #ccc; border-radius:36rpx; background:transparent; font-size:26rpx; }
.btn-primary-sm { flex:1; height: 72rpx; line-height:72rpx; background:#FF8C00; color:#fff; border-radius:36rpx; font-size:26rpx; border:none; }
</style>