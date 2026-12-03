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

    const exist = await db.collection('favorites').where({ note_id: noteId, user_id: user._id }).get()
    if (exist.data.length > 0) {
        await db.collection('favorites').doc(exist.data[0]._id).remove()
        await db.collection('notes').doc(noteId).update({ favorite_count: dbCmd.inc(-1) })
        return { code: 0, data: { favorited: false } }
    }
    await db.collection('favorites').add({ note_id: noteId, user_id: user._id })
    await db.collection('notes').doc(noteId).update({ favorite_count: dbCmd.inc(1) })
    return { code: 0, data: { favorited: true } }
}