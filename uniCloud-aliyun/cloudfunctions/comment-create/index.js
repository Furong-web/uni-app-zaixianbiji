'use strict';
const db = uniCloud.database()
const dbCmd = db.command

async function authByToken(token) {
    if (!token) return null
    const res = await db.collection('users').where({ token }).get()
    return res.data[0] || null
}

const sensitiveWords = ['敏感词1', '敏感词2', '广告', '诈骗']
function checkSensitive(text) {
    for (const w of sensitiveWords) {
        if (text.includes(w)) return w
    }
    return null
}

exports.main = async (event) => {
    const { token, noteId, content } = event
    const user = await authByToken(token)
    if (!user) return { code: 401, msg: '请先登录' }
    if (!noteId || !content || !content.trim()) return { code: 1, msg: '评论不能为空' }
    if (content.length > 500) return { code: 1, msg: '评论最多500字' }

    const hit = checkSensitive(content)
    if (hit) return { code: 1, msg: `评论含敏感词"${hit}"，请修改` }

    await db.collection('comments').add({
        note_id: noteId,
        user_id: user._id,
        content: content.trim()
    })
    await db.collection('notes').doc(noteId).update({ comment_count: dbCmd.inc(1) })
    return { code: 0, msg: '评论成功' }
}