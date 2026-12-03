'use strict';
const db = uniCloud.database()
const crypto = require('crypto')

function md5(str) {
    return crypto.createHash('md5').update(str).digest('hex')
}

exports.main = async (event, context) => {
    const { username, password, nickname } = event

    if (!username || !password) {
        return { code: 1, msg: '用户名和密码不能为空' }
    }
    if (password.length < 6) {
        return { code: 1, msg: '密码至少6位' }
    }

    const exist = await db.collection('users').where({ username }).get()
    if (exist.data.length > 0) {
        return { code: 1, msg: '用户名已存在' }
    }

    const token = md5(Date.now() + Math.random().toString())
    const res = await db.collection('users').add({
        username,
        password: md5(password),
        nickname: nickname || username,
        token,
        created_at: Date.now()
    })

    return { code: 0, msg: '注册成功', data: { userId: res.id } }
}