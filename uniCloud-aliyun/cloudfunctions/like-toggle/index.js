'use strict';
const db = uniCloud.database()
const dbCmd = db.command

async function authByToken(token) {
    if (!token) return null
    const res = await db.collection('users').where({ token }).get()
    return res.data[0] || null
}

exports.main = async (event) => {
    const { token, noteId } = event
    const user = await authByToken(token)
    if (!user) return { code: 401, msg: '请先登录' }
    if (!noteId) return { code: 1, msg: '笔记ID不能为空' }

    const exist = await db.collection('likes').where({ note_id: noteId, user_id: user._id }).get()
    if (exist.data.length > 0) {
        await db.collection('likes').doc(exist.data[0]._id).remove()
        await db.collection('notes').doc(noteId).update({ like_count: dbCmd.inc(-1) })
        const note = await db.collection('notes').doc(noteId).field({ like_count: true }).get()
        return { code: 0, data: { liked: false, like_count: note.data[0].like_count } }
    }
    await db.collection('likes').add({ note_id: noteId, user_id: user._id })
    await db.collection('notes').doc(noteId).update({ like_count: dbCmd.inc(1) })
    const note = await db.collection('notes').doc(noteId).field({ like_count: true }).get()
    return { code: 0, data: { liked: true, like_count: note.data[0].like_count } }
}