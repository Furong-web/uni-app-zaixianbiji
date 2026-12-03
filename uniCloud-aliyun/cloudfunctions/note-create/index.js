'use strict';
const db = uniCloud.database()

async function authByToken(token) {
    if (!token) return null
    const res = await db.collection('users').where({ token }).get()
    return res.data[0] || null
}

exports.main = async (event) => {
    const { token, title, content, isPublic, isDrawing, coverImage, videoUrl } = event
    const user = await authByToken(token)
    if (!user) return { code: 401, msg: '请先登录' }
    if (!title || !title.trim()) return { code: 1, msg: '标题不能为空' }

    const now = Date.now()
    const isVip = user.is_vip && user.vip_expire && user.vip_expire > now
    const _public = isPublic && (content || '').trim().length > 0

    const userId = typeof user._id === 'object' ? String(user._id) : user._id
    const note = {
        user_id: userId,
        title: title.trim(),
        content: content || '',
        is_public: !!_public,
        is_drawing: !!isDrawing,
        watermarked: !isVip && _public,
        audit_status: _public ? 0 : -1,
        cover_image: coverImage || '',
        video_url: videoUrl || '',
        created_at: now,
        updated_at: now
    }

    const res = await db.collection('notes').add(note)
    return { code: 0, msg: '创建成功', data: { noteId: res.id } }
}