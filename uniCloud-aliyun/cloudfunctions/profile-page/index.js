'use strict';
const db = uniCloud.database()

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

// 转换笔记中的媒体路径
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

exports.main = async (event) => {
    const { authorId, page = 1, pageSize = 10 } = event
    if (!authorId) return { code: 1, msg: '作者ID不能为空' }
    const skip = (page - 1) * pageSize

    const author = await db.collection('users').doc(authorId).field({ _id: true, nickname: true, avatar: true, bio: true, is_vip: true }).get()
    if (author.data.length === 0) return { code: 1, msg: '用户不存在' }

    const notes = await db.collection('notes')
        .where({ user_id: authorId, is_public: true, audit_status: 1 })
        .orderBy('created_at', 'desc')
        .skip(skip)
        .limit(pageSize)
        .field({
            _id: true, title: true, content: true,
            like_count: true, comment_count: true,
            cover_image: true, is_drawing: true, video_url: true, created_at: true
        })
        .get()

    // 转换笔记中的媒体路径
    const convertedNotes = await Promise.all(
        notes.data.map(note => convertNoteMediaUrls(note))
    )

    return {
        code: 0,
        data: {
            author: author.data[0],
            notes: convertedNotes
        }
    }
}