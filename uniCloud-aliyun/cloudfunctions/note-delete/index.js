'use strict';
const db = uniCloud.database()

async function authByToken(token) {
    if (!token) return null
    const res = await db.collection('users').where({ token }).get()
    if (res.data.length === 0) return null
    return res.data[0]._id
}

exports.main = async (event, context) => {
    const { token, noteId } = event

    const userId = await authByToken(token)
    if (!userId) return { code: 401, msg: '未登录或登录已过期' }

    if (!noteId) return { code: 1, msg: '笔记ID不能为空' }

    const note = await db.collection('notes').doc(noteId).get()
    if (note.data.length === 0) return { code: 1, msg: '笔记不存在' }
    if (note.data[0].user_id !== userId) return { code: 403, msg: '无权操作此笔记' }

    await db.collection('notes').doc(noteId).remove()

    return { code: 0, msg: '删除成功' }
}