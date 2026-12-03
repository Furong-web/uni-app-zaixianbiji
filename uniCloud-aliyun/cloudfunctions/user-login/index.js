'use strict';
const db = uniCloud.database()
const crypto = require('crypto')

function md5(str) { return crypto.createHash('md5').update(str).digest('hex') }

/**
 * 抖音 code 换取 openid
 * 调用抖音服务端 API：jscode2session
 */
async function getDouyinOpenId(code) {
  const config = require('./config.js')
  const appid = process.env.TOUTIAO_APPID || config.toutiao.appid
  const secret = process.env.TOUTIAO_SECRET || config.toutiao.secret

  if (!appid || appid === '你的抖音小程序AppID') {
    throw new Error('请先配置抖音小程序的 AppID 和 AppSecret（cloudfunctions/user-login/config.js）')
  }

  const result = await uniCloud.httpclient.request(
    'https://developer.toutiao.com/api/apps/v2/jscode2session',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      data: { appid, secret, code },
      dataType: 'json',
      timeout: 5000
    }
  )

  const body = result.data
  // 抖音 API 返回格式：{ error: 0, err_msg: "...", data: { openid, session_key, unionid } }
  if (body.error !== 0) {
    throw new Error('抖音登录校验失败: ' + (body.err_msg || JSON.stringify(body)))
  }

  return body.data.openid
}

exports.main = async (event) => {
  // ========== 1. 抖音一键登录 ==========
  if (event.douyin_code) {
    let openid
    try {
      openid = await getDouyinOpenId(event.douyin_code)
    } catch (e) {
      return { code: 1, msg: e.message }
    }

    // 取前端传过来的抖音昵称和头像
    const dyNickname = event.nickname || ''
    const dyAvatar = event.avatar || ''

    // 查找该抖音用户是否已注册
    let userRes = await db.collection('users').where({ toutiao_openid: openid }).get()

    let user
    const now = Date.now()

    if (userRes.data.length > 0) {
      // 已注册 → 更新 token，同时更新昵称/头像
      user = userRes.data[0]
      const token = md5(Date.now() + Math.random().toString())
      const updateData = { token }
      if (dyNickname) updateData.nickname = dyNickname
      if (dyAvatar) updateData.avatar = dyAvatar
      await db.collection('users').doc(user._id).update(updateData)
      user.token = token
      if (dyNickname) user.nickname = dyNickname
      if (dyAvatar) user.avatar = dyAvatar
    } else {
      // 未注册 → 自动创建用户（使用抖音昵称）
      const token = md5(Date.now() + Math.random().toString())
      const nickname = dyNickname || ('用户' + openid.slice(-6))
      const avatar = dyAvatar || ''
      const createRes = await db.collection('users').add({
        toutiao_openid: openid,
        username: 'dy_' + openid.slice(-10),
        nickname,
        avatar,
        token,
        role: 'user',
        is_vip: false,
        storage_limit: 52428800,
        created_at: now
      })
      user = {
        _id: createRes.id,
        nickname,
        token,
        avatar,
        role: 'user',
        is_vip: false,
        storage_limit: 52428800
      }
    }

    const isVip = user.is_vip && user.vip_expire && user.vip_expire > now

    return {
      code: 0, msg: '登录成功',
      data: {
        token: user.token,
        userInfo: {
          userId: user._id,
          nickname: user.nickname || '抖音用户',
          avatar: user.avatar || '',
          role: user.role || 'user',
          isVip,
          storageLimit: isVip ? -1 : (user.storage_limit || 52428800)
        }
      }
    }
  }

  // ========== 2. 原有用户名密码登录（保留供测试用） ==========
  const { username, password } = event
  if (!username || !password) return { code: 1, msg: '用户名和密码不能为空' }

  const res = await db.collection('users').where({ username, password: md5(password) }).get()
  if (res.data.length === 0) return { code: 1, msg: '用户名或密码错误' }

  const user = res.data[0]
  const token = md5(Date.now() + Math.random().toString())
  await db.collection('users').doc(user._id).update({ token })

  const now = Date.now()
  const isVip = user.is_vip && user.vip_expire && user.vip_expire > now

  return {
    code: 0, msg: '登录成功',
    data: {
      token,
      userInfo: {
        userId: user._id, username: user.username,
        nickname: user.nickname, avatar: user.avatar || '',
        role: user.role, isVip,
        storageLimit: isVip ? -1 : user.storage_limit
      }
    }
  }
}
