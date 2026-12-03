/**
 * uniCloud 云函数调用封装
 * 自动注入 token、拦截 401
 */

const TOKEN_KEY = 'token'
const USER_KEY = 'userInfo'

// ===== 体验模式种子数据（微博风格 · 笔记主题） =====
const mockAuthors = [
  { nickname: '创意设计师小林', avatar: '' },
  { nickname: '读书笔记达人', avatar: '' },
  { nickname: '手绘师阿月', avatar: '' },
  { nickname: '码农写写写', avatar: '' },
  { nickname: '灵感收集者', avatar: '' },
  { nickname: '文艺青年小王', avatar: '' },
  { nickname: '产品经理Lily', avatar: '' },
  { nickname: '自由插画师', avatar: '' }
]

const aDay = 86400000

// 体验模式：用户自己创建的笔记（存 localStorage，按 userId 隔离）
function getUserNotes() {
  const user = uni.getStorageSync(USER_KEY) || {}
  const uid = user.userId || 'anon'
  try { return JSON.parse(uni.getStorageSync('mock_user_notes_' + uid) || '[]') }
  catch(e) { return [] }
}
function saveUserNotes(notes) {
  const user = uni.getStorageSync(USER_KEY) || {}
  const uid = user.userId || 'anon'
  uni.setStorageSync('mock_user_notes_' + uid, JSON.stringify(notes))
}

const mockNotes = [
  {
    _id: 'mock_note_1', user_id: 'mock_author_1',
    title: '用Notion搭建个人知识库的5个技巧',
    content: '分享一下我这两年搭建Notion知识库的心得。第一，用数据库关联代替文件夹分类；第二，善用模板按钮快速生成日报和周报；第三，通过公式字段自动统计阅读进度；第四，建立双向链接让知识产生连接；第五，用看板视图管理学习项目。这些技巧真的让我的效率提升了好几倍，强烈推荐大家试试！',
    is_public: true, is_drawing: false, video_url: '',
    like_count: 328, comment_count: 56,
    created_at: Date.now() - aDay, updated_at: Date.now() - aDay,
    audit_status: 1, author: mockAuthors[0]
  },
  {
    _id: 'mock_note_2', user_id: 'mock_author_2',
    title: '《深度工作》读书笔记',
    content: '卡尔·纽波特的《深度工作》核心观点：在碎片化的时代，专注力是最稀缺的资源。书中提出了四个准则——工作要深入、拥抱无聊、远离社交媒体、摒弃浮浅工作。读完最大的收获是：每天安排4小时以上的无干扰工作时间，产出效率提升300%。摘抄了一些金句，分享给大家👇',
    is_public: true, is_drawing: false, video_url: '',
    like_count: 215, comment_count: 43,
    created_at: Date.now() - aDay * 2, updated_at: Date.now() - aDay * 2,
    audit_status: 1, author: mockAuthors[1]
  },
  {
    _id: 'mock_note_3', user_id: 'mock_author_3',
    title: '今日水彩练习——黄昏海岸',
    content: '',
    is_public: true, is_drawing: true, video_url: '',
    cover_image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80',
    like_count: 567, comment_count: 89,
    created_at: Date.now() - aDay * 3, updated_at: Date.now() - aDay * 3,
    audit_status: 1, author: mockAuthors[2]
  },
  {
    _id: 'mock_note_4', user_id: 'mock_author_4',
    title: '程序员效率工具推荐：终端笔记+代码片段管理',
    content: '推荐几款我日常使用的笔记工具：1. Obsidian——本地Markdown笔记，插件生态丰富；2. Snipaste——截图贴图神器，写文档必备；3. VS Code的Foam插件——在编辑器中管理笔记库；4. Notion的API——自动化周报生成。程序员的核心竞争力就是信息管理能力，好的工具能让你事半功倍。',
    is_public: true, is_drawing: false, video_url: '',
    like_count: 189, comment_count: 34,
    created_at: Date.now() - aDay * 4, updated_at: Date.now() - aDay * 4,
    audit_status: 1, author: mockAuthors[3]
  },
  {
    _id: 'mock_note_5', user_id: 'mock_author_5',
    title: '我的灵感收集工作流',
    content: '每天都会遇到各种灵感碎片：地铁上看到一个有趣的广告、刷到一篇很好的文章、突然想到一个产品点子。我的收集流程：看到好的内容→截图/保存链接→发到自己的微信→每天晚上统一整理到笔记中→周末分类归档→月末复盘。这个习惯坚持了半年，现在我的创意素材库已经有500+条内容了。',
    is_public: true, is_drawing: false, video_url: '',
    like_count: 412, comment_count: 67,
    created_at: Date.now() - aDay * 5, updated_at: Date.now() - aDay * 5,
    audit_status: 1, author: mockAuthors[4]
  },
  {
    _id: 'mock_note_6', user_id: 'mock_author_6',
    title: '看《长安三万里》的一些随想',
    content: '周末去看了《长安三万里》，画面太震撼了。李白和高适的友谊让人感慨——一个放荡不羁，一个踏实沉稳，却成了一生的挚友。电影里的诗句配上画面，真的每一帧都可以截图做壁纸。回来就画了一幅水墨风格的同人图，用笔记APP记录下了当时的感受。强烈安利！',
    is_public: true, is_drawing: false, video_url: '',
    like_count: 723, comment_count: 121,
    created_at: Date.now() - aDay * 6, updated_at: Date.now() - aDay * 6,
    audit_status: 1, author: mockAuthors[5]
  },
  {
    _id: 'mock_note_7', user_id: 'mock_author_7',
    title: '如何用思维导图做产品需求分析',
    content: '作为PM，我习惯在用任何文档工具之前先画思维导图。推荐做法：中心放"用户需求"，第一层分"功能性需求/非功能性需求/业务规则"，然后逐层细化。我用XMind的导图可以直接导入到笔记中，还能生成甘特图。好的思考框架比工具更重要。',
    is_public: true, is_drawing: false, video_url: '',
    like_count: 276, comment_count: 48,
    created_at: Date.now() - aDay * 7, updated_at: Date.now() - aDay * 7,
    audit_status: 1, author: mockAuthors[6]
  },
  {
    _id: 'mock_note_8', user_id: 'mock_author_8',
    title: '水彩花卉教程——玫瑰的画法',
    content: '',
    is_public: true, is_drawing: true, video_url: '',
    cover_image: 'https://images.unsplash.com/photo-1490750967868-88aa4f44baee?w=800&q=80',
    like_count: 891, comment_count: 156,
    created_at: Date.now() - aDay * 2 + aDay / 2, updated_at: Date.now() - aDay * 2 + aDay / 2,
    audit_status: 1, author: mockAuthors[7]
  },
  {
    _id: 'mock_note_9', user_id: 'mock_author_1',
    title: '生活中的设计美学——咖啡馆笔记',
    content: '周末去了家新开的日式咖啡馆，带了手账本边喝边画。这家的空间设计很讲究：原木色搭配暖光，绿植点缀其中，连菜单都是手写体。观察了店里的细节，回家后把灵感整理成了笔记。好的设计就在生活的每个角落里。',
    is_public: true, is_drawing: false, video_url: '',
    like_count: 345, comment_count: 52,
    created_at: Date.now() - aDay * 3 + aDay / 3, updated_at: Date.now() - aDay * 3 + aDay / 3,
    audit_status: 1, author: mockAuthors[0]
  },
  {
    _id: 'mock_note_10', user_id: 'mock_author_2',
    title: '一分钟学会做手账排版',
    content: '',
    is_public: true, is_drawing: true,
    like_count: 1034, comment_count: 203,
    created_at: Date.now() - aDay, updated_at: Date.now() - aDay,
    audit_status: 1, author: mockAuthors[1]
  },
  // ===== 待审核笔记（管理员的审核队列）=====
  {
    _id: 'mock_pending_1', user_id: 'mock_author_2',
    title: '超低价手机促销，限时抢购',
    content: '今日特价！最新款手机只要888元！限时抢购，加微信 vip888 了解更多优惠！正规渠道，品质保证，全国包邮！先到先得！',
    is_public: true, is_drawing: false,
    like_count: 2, comment_count: 1,
    created_at: Date.now() - aDay / 2, updated_at: Date.now() - aDay / 2,
    audit_status: 0, author: mockAuthors[1]
  },
  {
    _id: 'mock_pending_2', user_id: 'mock_author_4',
    title: '如何高效记笔记的5个秘诀',
    content: '最近总结了一套笔记方法，想分享给大家。第一，用康奈尔笔记法结构化记录；第二，每日复盘加深记忆；第三，用标签分类让知识库井井有条；第四，定期清理冗余笔记保持精炼；第五，利用碎片时间回顾重点。坚持三个月后学习效率提升了很多。',
    is_public: true, is_drawing: false,
    like_count: 3, comment_count: 2,
    created_at: Date.now() - aDay / 3, updated_at: Date.now() - aDay / 3,
    audit_status: 0, author: mockAuthors[3]
  },
  {
    _id: 'mock_pending_3', user_id: 'mock_author_3',
    title: '收代理 日入千元 扫二维码加入',
    content: '诚招兼职代理！无需经验，一部手机即可操作，每天轻松赚1000+。名额有限先到先得！想了解的朋友加V：zhaopin666，带你实现财富自由！点击链接领取：http://join-us.fake/apply',
    is_public: true, is_drawing: false,
    like_count: 0, comment_count: 0,
    created_at: Date.now() - aDay / 4, updated_at: Date.now() - aDay / 4,
    audit_status: 0, author: mockAuthors[2]
  },
  {
    _id: 'mock_pending_4', user_id: 'mock_author_6',
    title: '周末去的一家宝藏咖啡馆 ☕',
    content: '推荐一家藏在胡同里的小咖啡馆，手冲咖啡很香，老板人也很nice。带电脑去码字一下午，效率奇高。顺便拍了我的读书笔记，都是最近在读的好书，氛围感满分。',
    is_public: true, is_drawing: true,
    cover_image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600',
    like_count: 5, comment_count: 3,
    created_at: Date.now() - aDay / 5, updated_at: Date.now() - aDay / 5,
    audit_status: 0, author: mockAuthors[5]
  },
  {
    _id: 'mock_pending_5', user_id: 'mock_author_7',
    title: '搞个副业 在家就能做 点击链接了解',
    content: '想多一份收入吗？零门槛副业推荐！每天只需要花30分钟，月入过万不是梦。特价课程优惠中，限量100名。扫码或点击 http://sidejob.pro/join 立即占位！',
    is_public: true, is_drawing: false,
    like_count: 1, comment_count: 0,
    created_at: Date.now() - aDay / 6, updated_at: Date.now() - aDay / 6,
    audit_status: 0, author: mockAuthors[6]
  },
  {
    _id: 'mock_pending_6', user_id: 'mock_author_5',
    title: '读完《原子习惯》的几点思考',
    content: '习惯的养成不在于大目标而在于微小的改变。书中核心观点：让习惯显而易见、有吸引力、简单易行、令人满足。读完我开始每天写50字笔记，现在已经坚持了87天。强烈推荐给想改变自己的人。',
    is_public: true, is_drawing: false,
    like_count: 8, comment_count: 4,
    created_at: Date.now() - aDay / 7, updated_at: Date.now() - aDay / 7,
    audit_status: 0, author: mockAuthors[4]
  },
  {
    _id: 'mock_pending_7', user_id: 'mock_author_8',
    title: '水彩练习——春日花丛',
    content: '',
    is_public: true, is_drawing: true,
    cover_image: 'https://images.unsplash.com/photo-1490750967868-88aa4f44baee?w=800&q=80',
    like_count: 12, comment_count: 5,
    created_at: Date.now() - aDay / 8, updated_at: Date.now() - aDay / 8,
    audit_status: 0, author: mockAuthors[7]
  }
]

function getMockNotes(page = 1, orderBy = 'like_count', onlyApproved = true) {
  // 合并种子数据 + 用户创建的公开笔记
  const userPublicNotes = getUserNotes().filter(n => n.is_public)
  const seedPublic = mockNotes.filter(n => n.is_public)
  const allNotes = [...seedPublic, ...userPublicNotes]
  // 前端首页/社区只展示审核通过的笔记
  let filtered = onlyApproved ? allNotes.filter(n => n.audit_status === 1) : allNotes
  // 审核页需要看所有非通过状态
  if (!onlyApproved) filtered = filtered.filter(n => n.audit_status !== 1)
  const sorted = [...filtered].sort((a, b) => {
    if (orderBy === 'like_count') return b.like_count - a.like_count
    return b.created_at - a.created_at
  })
  const start = (page - 1) * 10
  const data = sorted.slice(start, start + 10)
  return { code: 0, data }
}

function call(name, data = {}) {
    const token = uni.getStorageSync(TOKEN_KEY)
    if (token) data.token = token

    // 体验模式：mock token 不走云函数，直接返回成功
    if (token && token.startsWith('mock_')) {
        const mockResponses = {
            'membership-status': () => {
                const userInfo = uni.getStorageSync(USER_KEY) || {}
                const now = Date.now()
                const isVip = !!(userInfo.isVip && userInfo.vipExpire && userInfo.vipExpire > now)
                return {
                    code: 0, data: {
                        userId: userInfo.userId || 'mock_user',
                        username: userInfo.username || '',
                        nickname: userInfo.nickname || '',
                        avatar: userInfo.avatar || '',
                        role: userInfo.role || 'user',
                        isVip,
                        vipExpire: userInfo.vipExpire || 0,
                        storageUsed: 0,
                        storageLimit: isVip ? -1 : (userInfo.storageLimit || 52428800),
                        bio: userInfo.bio || ''
                    }
                }
            },
            'note-create': (d) => {
                const user = uni.getStorageSync(USER_KEY) || {}
                const now = Date.now()
                const note = {
                    _id: 'mock_user_note_' + now,
                    user_id: user.userId || 'mock_user',
                    title: d.title || '',
                    content: d.content || '',
                    is_public: !!d.isPublic,
                    is_drawing: !!d.isDrawing,
                    video_url: d.videoUrl || '',
                    cover_image: d.coverImage || '',
                    images: d.images || [],
                    like_count: 0, comment_count: 0, favorite_count: 0,
                    created_at: now, updated_at: now,
                    audit_status: d.isPublic ? 0 : -1,
                    author: { nickname: user.nickname || '我', avatar: user.avatar || '' }
                }
                const notes = getUserNotes()
                notes.unshift(note)
                saveUserNotes(notes)
                return { code: 0, msg: '创建成功', data: { noteId: note._id } }
            },
            'note-list': (d) => {
                const user = uni.getStorageSync(USER_KEY) || {}
                const userId = user.userId || 'mock_user'
                const userNotes = getUserNotes()
                if (d.noteId) {
                    // 查询单条笔记（查找种子数据 + 用户创建的数据）
                    const seed = mockNotes.find(n => n._id === d.noteId)
                    const userNote = userNotes.find(n => n._id === d.noteId)
                    const found = seed || userNote
                    return { code: 0, data: found ? [found] : [] }
                }
                // 查询该用户所有笔记
                const myNotes = userNotes.filter(n => n.user_id === userId)
                return { code: 0, data: myNotes }
            },
            'note-delete': (d) => {
                const notes = getUserNotes()
                const filtered = notes.filter(n => n._id !== d.noteId)
                saveUserNotes(filtered)
                return { code: 0, msg: '删除成功' }
            },
            'note-update': (d) => {
                const notes = getUserNotes()
                const idx = notes.findIndex(n => n._id === d.noteId)
                if (idx !== -1) {
                    if (d.title !== undefined) notes[idx].title = d.title
                    if (d.content !== undefined) notes[idx].content = d.content
                    if (d.isPublic !== undefined) { notes[idx].is_public = !!d.isPublic; notes[idx].audit_status = d.isPublic ? 0 : -1 }
                    if (d.videoUrl !== undefined) notes[idx].video_url = d.videoUrl
                    if (d.images !== undefined) notes[idx].images = d.images
                    notes[idx].updated_at = Date.now()
                    saveUserNotes(notes)
                }
                return { code: 0, msg: '更新成功' }
            },
            'comment-create': (d) => {
                const userInfo = uni.getStorageSync(USER_KEY) || {}
                const now = Date.now()
                const comment = {
                    _id: 'mock_cmt_' + now,
                    note_id: d.noteId,
                    user_id: userInfo.userId || 'mock_user',
                    content: d.content || '',
                    created_at: now,
                    user: { nickname: userInfo.nickname || '我', avatar: userInfo.avatar || '' }
                }
                let data = { comments: [] }
                try { data = JSON.parse(uni.getStorageSync('mock_comments') || '{"comments":[]}') } catch(e) {}
                data.comments.unshift(comment)
                uni.setStorageSync('mock_comments', JSON.stringify(data))
                return { code: 0, msg: '评论成功' }
            },
            'comment-list': (d) => {
                let data = { comments: [] }
                try { data = JSON.parse(uni.getStorageSync('mock_comments') || '{"comments":[]}') } catch(e) {}
                const list = data.comments.filter(c => c.note_id === d.noteId)
                return { code: 0, data: list }
            },
            'like-toggle': (d) => {
                // 体验模式：模拟点赞切换
                let likes = []
                try { likes = JSON.parse(uni.getStorageSync('mock_likes') || '[]') } catch(e) {}
                const existed = likes.indexOf(d.noteId)
                let liked = false
                if (existed !== -1) {
                    likes.splice(existed, 1)
                } else {
                    likes.push(d.noteId)
                    liked = true
                }
                uni.setStorageSync('mock_likes', JSON.stringify(likes))
                const notes = getUserNotes()
                const note = notes.find(n => n._id === d.noteId)
                if (note) { note.like_count = (note.like_count || 0) + (liked ? 1 : -1); saveUserNotes(notes) }
                return { code: 0, data: { liked, like_count: note ? note.like_count : 0 } }
            },
            'note-hot': (d) => {
                return getMockNotes(d.page || 1, 'like_count')
            },
            'note-latest': (d) => {
                return getMockNotes(d.page || 1, 'created_at', !d.auditMode)
            }
        }
        const mockFn = mockResponses[name]
        if (mockFn) return Promise.resolve(mockFn(data))
        return Promise.resolve({ code: 0, msg: '体验模式' })
    }

    return uniCloud.callFunction({ name, data }).then(res => {
        if (res.result && res.result.code === 401) { logout() }
        return res.result || { code: -1, msg: '数据异常' }
    }).catch(err => {
        const errStr = JSON.stringify(err)
        console.error(`云函数[${name}]调用失败:`, errStr)
        // 尝试获取 errMsg，uniCloud 的错误可能在不同属性中
        const errMsg = (err && (err.errMsg || err.message || err.err_code || String(err))) || ''
        let msg = '网络错误'

        if (errMsg.indexOf('mongo_cell_decision_not_found') !== -1) {
            msg = '数据库未初始化，请上传 DB Schema 创建数据表'
        } else if (errMsg.indexOf('FunctionName') !== -1 ||
            errMsg.indexOf('not found') !== -1 ||
            errMsg.indexOf('not exist') !== -1) {
            msg = '云函数未部署，请上传部署云函数'
        } else if (errMsg.indexOf('request:fail') !== -1) {
            msg = '网络连接失败，请检查网络'
        } else if (errMsg.indexOf('uniCloud') !== -1) {
            msg = 'uniCloud 未初始化，请关联云服务空间'
        } else if (errMsg) {
            msg = errMsg
        }
        return { code: -1, msg }
    })
}

export const api = {
    login: (d) => call('user-login', d),
    toutiaoLogin: (douyin_code, nickname, avatar) => call('user-login', { douyin_code, nickname, avatar }),
    register: (d) => call('user-register', d),
    noteCreate: (d) => call('note-create', d),
    noteUpdate: (d) => call('note-update', d),
    noteDelete: (noteId) => call('note-delete', { noteId }),
    noteList: (noteId) => call('note-list', noteId ? { noteId } : {}),
    noteHot: (page) => call('note-hot', { page }),
    noteLatest: (page, auditMode) => call('note-latest', { page, auditMode }),
    likeToggle: (noteId) => call('like-toggle', { noteId }),
    favoriteToggle: (noteId) => call('favorite-toggle', { noteId }),
    commentCreate: (noteId, content) => call('comment-create', { noteId, content }),
    commentList: (noteId, page) => call('comment-list', { noteId, page }),
    profilePage: (authorId, page) => call('profile-page', { authorId, page }),
    membershipStatus: () => call('membership-status', {})
}

export function setAuth(token, userInfo) {
    uni.setStorageSync(TOKEN_KEY, token)
    uni.setStorageSync(USER_KEY, userInfo)
    // 保存头像单独字段方便读取
    if (userInfo.avatar) uni.setStorageSync('avatar', userInfo.avatar)
    if (userInfo.nickname) uni.setStorageSync('nickname', userInfo.nickname)
}

export function getUserInfo() { return uni.getStorageSync(USER_KEY) || null }
export function isLogin() { return !!uni.getStorageSync(TOKEN_KEY) }

export function logout() {
    // 只清除登录凭据，保留笔记/评论/点赞数据
    uni.removeStorageSync(TOKEN_KEY)
    uni.removeStorageSync(USER_KEY)
    uni.removeStorageSync('avatar')
    uni.removeStorageSync('nickname')
    uni.reLaunch({ url: '/pages/login/login' })
}