'use strict';
const db = uniCloud.database()
const dbCmd = db.command

async function authByToken(token) {
    if (!token) return null
    const res = await db.collection('users').where({ token }).get()
    return res.data[0] || null
}

exports.main = async (event) => {
    const { token, noteId, page = 1, pageSize = 20 } = event
    const user = await authByToken(token)
    if (!user) return { code: 401, msg: '请先登录' }
    if (!noteId) return { code: 1, msg: '笔记ID不能为空' }

    const skip = (page - 1) * pageSize
    const res = await db.collection('comments')
        .where({ note_id: noteId, is_hidden: false })
        .orderBy('created_at', 'desc')
        .skip(skip)
        .limit(pageSize)
        .get()

    const userIds = [...new Set(res.data.map(c => c.user_id))]
    const users = {}
    if (userIds.length > 0) {
        const userRes = await db.collection('users')
            .where({ _id: dbCmd.in(userIds) })
            .field({ _id: true, nickname: true, avatar: true })
            .get()
        userRes.data.forEach(u => { users[u._id] = u })
    }

    const list = res.data.map(c => ({
        _id: c._id,
        content: c.content,
        created_at: c.created_at,
        user: users[c.user_id] ? {
            nickname: users[c.user_id].nickname,
            avatar: users[c.user_id].avatar
        } : { nickname: '未知用户', avatar: '' }
    }))

    return { code: 0, data: list }
}