'use strict';
const db = uniCloud.database()

async function authByToken(token) {
    if (!token) return null
    const res = await db.collection('users').where({ token }).get()
    if (res.data.length === 0) return null
    return res.data[0]._id
}

// 转换云存储路径为可访问的HTTPS链接
async function convertCloudPath(url) {
    if (!url) return ''
    if (!url.startsWith('cloud://')) return url
    try {
        const res = await uniCloud.getTempFileURL({
            fileList: [url]
        })
        if (res.fileList && res.fileList[0] && res.fileList[0].tempFileURL) {
            return res.fileList[0].tempFileURL
        }
    } catch (e) {
        console.log('转换云存储路径失败:', url)
    }
    return url
}

// 批量转换笔记中的媒体路径
async function convertNoteMediaUrls(note) {
    if (!note) return note
    const result = { ...note }
    if (result.video_url) {
        result.video_url = await convertCloudPath(result.video_url)
    }
    if (result.cover_image) {
        result.cover_image = await convertCloudPath(result.cover_image)
    }
    return result
}

exports.main = async (event, context) => {
    const { token, noteId } = event

    const userId = await authByToken(token)
    if (!userId) return { code: 401, msg: '未登录或登录已过期' }

    // 查询单条笔记
    if (noteId) {
        const note = await db.collection('notes').doc(noteId).get()
        if (note.data.length === 0) return { code: 1, msg: '笔记不存在' }
        if (note.data[0].user_id !== userId) return { code: 403, msg: '无权查看此笔记' }
        const convertedNote = await convertNoteMediaUrls(note.data[0])
        return { code: 0, data: [convertedNote] }
    }

    // 查询用户所有笔记，按更新时间倒序
    const res = await db.collection('notes')
        .where({ user_id: userId })
        .orderBy('updated_at', 'desc')
        .get()

    // 转换所有笔记的媒体路径
    const convertedNotes = await Promise.all(
        res.data.map(note => convertNoteMediaUrls(note))
    )

    return { code: 0, data: convertedNotes }
}