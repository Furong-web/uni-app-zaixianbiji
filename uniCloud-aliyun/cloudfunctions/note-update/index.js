'use strict';
const db = uniCloud.database()

async function authByToken(token) {
    if (!token) return null
    const res = await db.collection('users').where({ token }).get()
    return res.data[0] || null
}

exports.main = async (event) => {
    const { token, noteId, title, content, isPublic, videoUrl } = event
    const user = await authByToken(token)
    if (!user) return { code: 401, msg: '请先登录' }
    if (!noteId) return { code: 1, msg: '笔记ID不能为空' }
    if (!title || !title.trim()) return { code: 1, msg: '标题不能为空' }

    const note = await db.collection('notes').doc(noteId).get()
    if (note.data.length === 0) return { code: 1, msg: '笔记不存在' }
    if (note.data[0].user_id !== user._id) return { code: 403, msg: '无权操作此笔记' }

    const isVip = user.is_vip && user.vip_expire && user.vip_expire > Date.now()
    const data = {
        title: title.trim(),
        content: content || '',
        updated_at: Date.now()
    }
    if (videoUrl !== undefined) data.video_url = videoUrl
    if (typeof isPublic !== 'undefined') {
        data.is_public = !!isPublic
        data.watermarked = !isVip && !!isPublic
        data.audit_status = isPublic ? 0 : -1
    }

    await db.collection('notes').doc(noteId).update(data)
    return { code: 0, msg: '更新成功' }
}