'use strict';
const db = uniCloud.database()
exports.main = async (event, context) => {
    const { token, noteId, action, reason } = event
    if (!token || !noteId || !action) return { code: -1, msg: '参数不完整' }

    const userRes = await db.collection('users').where({ token }).get()
    if (userRes.data.length === 0) return { code: 401, msg: '未登录' }
    const user = userRes.data[0]
    if (user.role !== 'admin') return { code: 403, msg: '无权限' }

    if (action === 'approve') {
        await db.collection('notes').doc(noteId).update({ audit_status: 1, updated_at: Date.now() })
        return { code: 0, msg: '审核通过' }
    } else if (action === 'reject') {
        await db.collection('notes').doc(noteId).update({ audit_status: 2, reject_reason: reason || '内容违规', updated_at: Date.now() })
        return { code: 0, msg: '已驳回' }
    }
    return { code: -1, msg: '无效操作' }
}