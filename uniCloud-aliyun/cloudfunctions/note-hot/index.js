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
    const { page = 1, pageSize = 10 } = event
    const skip = (page - 1) * pageSize

    const res = await db.collection('notes')
        .where({ is_public: true, audit_status: 1 })
        .orderBy('like_count', 'desc')
        .skip(skip)
        .limit(pageSize)
        .field({
            _id: true, title: true, content: true,
            like_count: true, comment_count: true, favorite_count: true,
            cover_image: true, is_drawing: true, video_url: true, created_at: true
        })
        .get()

    const userIds = [...new Set(res.data.map(n => n.user_id))]
    const users = {}
    if (userIds.length > 0) {
        const userRes = await db.collection('users')
            .where({ _id: db.command.in(userIds) })
            .field({ _id: true, nickname: true, avatar: true })
            .get()
        userRes.data.forEach(u => { users[u._id] = u })
    }

    const list = await Promise.all(res.data.map(async (n) => {
        const item = {}
        for (const k in n) { item[k] = n[k] }
        item.author = users[n.user_id] || { nickname: '未知', avatar: '' }
        return await convertNoteMediaUrls(item)
    }))
    return { code: 0, data: list }
}