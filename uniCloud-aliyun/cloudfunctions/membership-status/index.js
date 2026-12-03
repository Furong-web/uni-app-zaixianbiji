'use strict';
const db = uniCloud.database()
const dbCmd = db.command

async function authByToken(token) {
    if (!token) return null
    const res = await db.collection('users').where({ token }).get()
    return res.data[0] || null
}

exports.main = async (event, context) => {
    const { token } = event
    const user = await authByToken(token)
    if (!user) return { code: 401, msg: '请先登录' }

    const now = Date.now()
    const isVip = user.is_vip && user.vip_expire && user.vip_expire > now

    return {
        code: 0,
        data: {
            userId: user._id,
            username: user.username,
            nickname: user.nickname,
            avatar: user.avatar || '',
            role: user.role,
            isVip,
            vipExpire: user.vip_expire || 0,
            storageUsed: user.storage_used || 0,
            storageLimit: isVip ? -1 : (user.storage_limit || 52428800),
            bio: user.bio || ''
        }
    }
}