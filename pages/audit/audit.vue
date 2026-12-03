<template>
<view class="container">
    <view class="title">🛡️ 内容审核</view>
    <view v-if="!isAdmin" class="no-auth">仅管理员可访问</view>
    <template v-else>
        <view v-if="isMock" class="mock-tip">🛡️ 体验模式：AI检测+人工复核模拟执行</view>

        <!-- 三栏标签 -->
        <view class="audit-tabs">
            <view class="audit-tab" :class="{ active: activeTab==='pending' }" @click="activeTab='pending'">
                <text>⏳ 待审核</text>
                <text class="tab-count" v-if="pendingList.length">{{ pendingList.length }}</text>
            </view>
            <view class="audit-tab" :class="{ active: activeTab==='approved' }" @click="activeTab='approved'">
                <text>✅ 已通过</text>
                <text class="tab-count" v-if="approvedList.length">{{ approvedList.length }}</text>
            </view>
            <view class="audit-tab" :class="{ active: activeTab==='rejected' }" @click="activeTab='rejected'">
                <text>❌ 已驳回</text>
                <text class="tab-count" v-if="rejectedList.length">{{ rejectedList.length }}</text>
            </view>
        </view>

        <!-- 待审核 -->
        <view v-if="activeTab==='pending'">
            <view class="stats-bar" v-if="pendingList.length>0">
                <text class="stat">⚠️ AI标记风险 {{ pendingList.length }} 篇，待人工复核</text>
            </view>
            <view v-if="pendingList.length===0" class="empty">✅ AI未发现风险内容，暂无待复核笔记</view>

            <view v-for="item in pendingList" :key="item._id" class="audit-card" :class="{risk:item._aiFlags&&item._aiFlags.length>0}">
                <view class="audit-header">
                    <view class="audit-badge danger" v-if="item._aiFlags&&item._aiFlags.length>0">⚠️ AI标记风险</view>
                    <view class="audit-badge safe" v-else>✅ AI检测通过</view>
                    <text class="audit-time">{{ formatTime(item.created_at) }}</text>
                </view>
                <view class="audit-title">{{ item.title }}</view>
                <view class="audit-author">作者：{{ item.author?.nickname||'匿名' }}</view>
                <view class="ai-result" v-if="item._aiFlags&&item._aiFlags.length>0">
                    <text class="ai-label">🔍 触发敏感词：</text>
                    <view class="ai-flags"><text class="ai-flag" v-for="f in item._aiFlags" :key="f">{{ f }}</text></view>
                </view>
                <view class="ai-result safe" v-else><text class="ai-label">🔍 AI检测：未发现敏感词</text></view>
                <view class="audit-body" v-if="!item.is_drawing"><text class="content-label">📝 正文：</text>{{ item.content }}</view>
                <view class="audit-body" v-else>
                    <text>🎨 绘画作品</text>
                    <image v-if="item.cover_image" :src="item.cover_image" class="cover-preview" mode="aspectFill"/>
                </view>
                <view class="audit-actions">
                    <button class="btn-pass" @click="approveNote(item._id)">✅ 通过</button>
                    <button class="btn-deny" @click="rejectNote(item._id)">❌ 驳回</button>
                </view>
            </view>
        </view>

        <!-- 已通过 -->
        <view v-if="activeTab==='approved'">
            <view v-if="approvedList.length===0" class="empty">暂无已通过记录</view>
            <view v-for="item in approvedList" :key="item.id" class="log-card passed">
                <view class="log-badges">
                    <text class="log-badge pass">✅ 已通过</text>
                    <text class="log-source" :class="item.source==='AI'?'source-ai':'source-manual'">{{ item.source==='AI' ? '🤖' : '👤' }}</text>
                </view>
                <text class="log-title">{{ item.title }}</text>
                <text class="log-time">{{ item.time }}</text>
            </view>
        </view>

        <!-- 已驳回 -->
        <view v-if="activeTab==='rejected'">
            <view v-if="rejectedList.length===0" class="empty">暂无驳回记录</view>
            <view v-for="item in rejectedList" :key="item.id" class="log-card rejected">
                <view class="log-badges">
                    <text class="log-badge reject">❌ 已驳回</text>
                    <text class="log-source" :class="item.source==='AI'?'source-ai':'source-manual'">{{ item.source==='AI' ? '🤖' : '👤' }}</text>
                </view>
                <text class="log-title">{{ item.title }}</text>
                <text class="log-reason" v-if="item.reason">原因：{{ item.reason }}</text>
                <text class="log-time">{{ item.time }}</text>
            </view>
        </view>
    </template>
</view>
</template>

<script>
import { api, getUserInfo, isLogin } from '@/utils/request.js'

const AI_KEYWORDS = {
    ad: ['加微信','加V','扫码加入','点击链接','限时抢购','特价','优惠','代理','兼职','http://','zhaopin','财富自由','日入千元','888元','下单','抢购','点击下单'],
    spam: ['招聘','代理','兼职','名额有限','先到先得','财富自由','日入','了解加','正规渠道'],
    link: ['http://','https://','.com/','.cn/']
}

function aiDetect(item) {
    const text = (item.title + ' ' + (item.content||'')).toLowerCase()
    const flags = []
    for (const w of AI_KEYWORDS.ad) {
        if (text.includes(w.toLowerCase())) flags.push(w)
    }
    for (const w of AI_KEYWORDS.link) {
        if (text.includes(w) && !text.includes('unsplash') && !text.includes('w3schools')) flags.push(w)
    }
    return flags
}

export default {
    data() {
        return {
            isAdmin: false, isMock: false,
            activeTab: 'pending',
            pendingList: [],
            approvedList: [],
            rejectedList: []
        }
    },
    computed: {},
    onShow() {
        if (!isLogin()) { uni.reLaunch({ url: '/pages/login/login' }); return }
        const user = getUserInfo()
        this.isAdmin = user && user.role === 'admin'
        this.isMock = !!(user && user.userId && user.userId.startsWith('mock_'))
        if (this.isAdmin) this.loadPending()
    },
    methods: {
        async loadPending() {
            // 管理员用 noteLatest 看所有人的待审笔记，普通用户用 noteList 只看自己的
            const isAdmin = getUserInfo()?.role === 'admin'
            const res = isAdmin ? await api.noteLatest(1, true) : await api.noteList()
            if (res.code === 0) {
                let notes = (res.data||[]).filter(n => n.audit_status !== 1)
                // 管理员不看他人的私有笔记
                if (isAdmin) { notes = notes.filter(n => n.is_public || n._id.startsWith('mock_user_')) }
                // 排除已驳回和已通过的
                const rejectedIds = new Set(this.rejectedList.map(r => r.noteId))
                const approvedIds = new Set(this.approvedList.map(r => r.noteId))
                notes = notes.filter(n => !rejectedIds.has(n._id) && !approvedIds.has(n._id))
                // AI 检测
                notes = notes.map(n => ({ ...n, _aiFlags: aiDetect(n) }))
                // AI 通过的直接自动放行，只留 AI 标记风险的等待人工复核
                const now = new Date()
                const timeStr = now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0')+' '+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')
                notes.forEach(n => {
                    if (!n._aiFlags || n._aiFlags.length === 0) {
                        this.approvedList.unshift({
                            id: Date.now() + Math.random(), noteId: n._id,
                            title: n.title, action: 'approve', reason: 'AI自动通过',
                            source: 'AI', time: timeStr
                        })
                    }
                })
                // 待审只保留 AI 标记风险的
                this.pendingList = notes.filter(n => n._aiFlags && n._aiFlags.length > 0)
            }
        },
        approveNote(noteId) {
            uni.showModal({
                title: '确认审核',
                content: '确定通过这篇笔记吗？通过后将在公开社区展示。',
                success: r => {
                    if (r.confirm) this.doAudit(noteId, 'approve')
                }
            })
        },
        rejectNote(noteId) {
            uni.showModal({
                title: '驳回原因',
                editable: true,
                placeholderText: '请输入驳回原因（如：含广告/违规内容）',
                success: r => {
                    if (r.confirm) this.doAudit(noteId, 'reject', r.content || '内容违规')
                }
            })
        },
        doAudit(noteId, action, reason) {
            const item = this.pendingList.find(n => n._id === noteId)
            // 从待审列表移除
            this.pendingList = this.pendingList.filter(n => n._id !== noteId)

            const now = new Date()
            const timeStr = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0') + ' ' + String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0')

            const record = {
                id: Date.now(),
                noteId: noteId,
                title: item?.title || '未知',
                action,
                reason,
                source: '人工',
                time: timeStr
            }

            if (action === 'approve') {
                this.approvedList.unshift(record)
            } else {
                this.rejectedList.unshift(record)
            }

            uni.showToast({ title: action==='approve' ? '已通过' : '已驳回', icon: 'success' })
        },
        formatTime(ts) {
            if (!ts) return ''
            const d = new Date(ts); const p = n => String(n).padStart(2, '0')
            return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate())
        }
    }
}
</script>

<style scoped>
.container { background: #FFD700; min-height: 100vh; padding: 30rpx; padding-bottom: 60rpx; }
.title { font-size: 40rpx; font-weight: bold; margin-bottom: 30rpx; color: #1a1a1a; }
.no-auth { text-align: center; color: #999; padding: 100rpx 0; }
.mock-tip { background: #DEEBFF; color: #4A90D9; font-size: 24rpx; padding: 20rpx 24rpx; border-radius: 16rpx; margin-bottom: 20rpx; text-align: center; }

/* 三栏标签 */
.audit-tabs {
    display: flex; background: #fff; border-radius: 24rpx;
    padding: 8rpx; margin-bottom: 24rpx; gap: 8rpx;
    box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.04);
}
.audit-tab {
    flex: 1; display: flex; align-items: center; justify-content: center;
    gap: 8rpx; font-size: 28rpx; color: #999;
    padding: 18rpx 0; border-radius: 20rpx; transition: all 0.2s;
}
.audit-tab.active { background: linear-gradient(135deg, #FF8C00, #FFD700); color: #fff; font-weight: bold; }
.tab-count {
    font-size: 22rpx; background: rgba(255,255,255,0.3);
    min-width: 36rpx; height: 36rpx; line-height: 36rpx;
    text-align: center; border-radius: 18rpx; padding: 0 8rpx;
}
.audit-tab.active .tab-count { background: rgba(255,255,255,0.4); }

.empty { text-align: center; color: #999; padding: 100rpx 0; font-size: 30rpx; }
.stats-bar { display: flex; gap: 24rpx; margin-bottom: 20rpx; }
.stat { font-size: 26rpx; color: #e74c3c; background: #FFF0F0; padding: 10rpx 24rpx; border-radius: 20rpx; }

/* 待审核卡片 */
.audit-card { background: #fff; border-radius: 20rpx; padding: 28rpx; margin-bottom: 20rpx; box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.04); border-left: 6rpx solid #4CAF50; }
.audit-card.risk { border-left-color: #e74c3c; background: #FFFBFB; }
.audit-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12rpx; }
.audit-badge { font-size: 22rpx; padding: 4rpx 16rpx; border-radius: 20rpx; }
.audit-badge.danger { background: #FFF0F0; color: #e74c3c; }
.audit-badge.safe { background: #E8F5E9; color: #4CAF50; }
.audit-time { font-size: 22rpx; color: #ccc; }
.audit-title { font-size: 32rpx; font-weight: bold; color: #1a1a1a; margin-bottom: 8rpx; }
.audit-author { font-size: 24rpx; color: #999; margin-bottom: 12rpx; }
.ai-result { padding: 16rpx 20rpx; border-radius: 12rpx; margin-bottom: 16rpx; }
.ai-result:not(.safe) { background: #FFF5F5; }
.ai-result.safe { background: #F0FFF0; }
.ai-label { font-size: 24rpx; color: #555; display: block; margin-bottom: 8rpx; }
.ai-flags { display: flex; flex-wrap: wrap; gap: 8rpx; }
.ai-flag { font-size: 22rpx; background: #FFE0E0; color: #e74c3c; padding: 4rpx 14rpx; border-radius: 16rpx; }
.audit-body { font-size: 26rpx; color: #555; line-height: 1.7; margin-bottom: 20rpx; background: #fafafa; padding: 20rpx; border-radius: 12rpx; }
.content-label { font-weight: bold; color: #333; }
.cover-preview { width: 100%; height: 300rpx; border-radius: 12rpx; margin-top: 12rpx; }
.audit-actions { display: flex; gap: 20rpx; }
.btn-pass { flex: 1; height: 72rpx; line-height: 72rpx; background: #4CAF50; color: #fff; border-radius: 36rpx; font-size: 28rpx; border: none; text-align: center; }
.btn-deny { flex: 1; height: 72rpx; line-height: 72rpx; background: #e74c3c; color: #fff; border-radius: 36rpx; font-size: 28rpx; border: none; text-align: center; }

/* 已通过 / 已驳回 记录卡片 */
.log-card {
    display: flex; flex-wrap: wrap; align-items: center; gap: 12rpx;
    background: #fff; border-radius: 16rpx; padding: 24rpx 28rpx;
    margin-bottom: 14rpx; box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.03);
}
.log-card.passed { border-left: 6rpx solid #4CAF50; }
.log-card.rejected { border-left: 6rpx solid #e74c3c; }
.log-badge { font-size: 22rpx; font-weight: bold; padding: 4rpx 16rpx; border-radius: 20rpx; }
.log-badge.pass { background: #E8F5E9; color: #4CAF50; }
.log-badge.reject { background: #FFF0F0; color: #e74c3c; }
.log-badges { display: flex; flex-direction: column; gap: 6rpx; align-items: flex-start; flex-shrink: 0; margin-right: 16rpx; }
.log-source { font-size: 20rpx; width: 36rpx; height: 36rpx; display: flex; align-items: center; justify-content: center; border-radius: 50%; }
.source-ai { background: #E3F2FD; }
.source-manual { background: #FFF3E0; }
.log-title { font-size: 28rpx; color: #333; flex: 1; }
.log-reason { font-size: 22rpx; color: #e74c3c; width: 100%; padding-left: 0; }
.log-time { font-size: 22rpx; color: #ccc; }
</style>
