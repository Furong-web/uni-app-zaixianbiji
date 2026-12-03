'use strict';
const db = uniCloud.database()

// 示例笔记数据
const sampleNotes = [
  {
    title: '春日里的手绘日记',
    content: '今天在公园里画了一下午，阳光透过树叶洒在纸上，斑驳的光影特别美。用黄色和橙色画了落叶，绿色画了远处的树林。手绘的好处就是可以捕捉那些相机拍不出的感觉，每一笔都带着当时的温度和心情。',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 42,
    comment_count: 7,
    favorite_count: 15,
    created_at: Date.now() - 86400000 * 2,
    updated_at: Date.now() - 86400000 * 2
  },
  {
    title: '用思维导图做读书笔记',
    content: '最近在读《设计思维》这本书，用思维导图的方式做读书笔记确实事半功倍。中心主题发散出五个分支：同理心、定义问题、创意构思、原型制作、测试验证。每个分支下面再细化关键点，整本书的框架一目了然。推荐大家试试这个方法！',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 38,
    comment_count: 12,
    favorite_count: 28,
    created_at: Date.now() - 86400000 * 3,
    updated_at: Date.now() - 86400000 * 3
  },
  {
    title: '五分钟学会画水彩小雏菊',
    content: '超级简单的水彩小雏菊教程来啦！第一步：用黄色点出花蕊（圆形）。第二步：用白色围绕花蕊画花瓣（小椭圆形）。第三步：绿色画茎和叶子。第四步：等干后可以加一点点淡蓝色背景。完成！新手也能画得很好看，快试试吧。',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 56,
    comment_count: 23,
    favorite_count: 42,
    created_at: Date.now() - 86400000 * 1,
    updated_at: Date.now() - 86400000 * 1
  },
  {
    title: '我的每日晨间笔记模板',
    content: '坚持写了90天的晨间笔记，分享我的模板：1. 今天最重要的一件事是什么？2. 昨天最开心的瞬间？3. 今天想感恩的三件事？4. 有什么想法一直盘旋在脑海？每天早上花10分钟写下来，整个人的状态都会变得不一样。强烈推荐！',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 74,
    comment_count: 31,
    favorite_count: 65,
    created_at: Date.now() - 86400000 * 5,
    updated_at: Date.now() - 86400000 * 5
  },
  {
    title: '旅行vlog拍摄小技巧',
    content: '拍了两年旅行视频总结的几个要点：1. 多拍空镜头（风景、细节、路人）2. 同一场景拍不同角度 3. 别忘了录环境音（风声、雨声、市井声）4. 每次转场用一个细节镜头过渡 5. 配上轻快的背景音乐。用这些技巧你的旅拍也能看起来很专业！',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 29,
    comment_count: 8,
    favorite_count: 22,
    video_url: 'https://www.douyin.com/video/734567890123456',
    created_at: Date.now() - 86400000 * 4,
    updated_at: Date.now() - 86400000 * 4
  },
  {
    title: '咖啡拉花入门笔记',
    content: '疫情期间学会了咖啡拉花，分享一下心得：最重要的三点——奶泡要细腻（打到烫手就停）、融合要均匀（先转圈再定点）、图案要果断（心形是最基础的）。推荐新手先练心形和树叶，练好了再尝试郁金香和天鹅。每次成功都超有成就感！',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 51,
    comment_count: 19,
    favorite_count: 36,
    created_at: Date.now() - 86400000 * 6,
    updated_at: Date.now() - 86400000 * 6
  },
  {
    title: '极简主义桌面整理指南',
    content: '花了一个周末整理了书桌，分享一下成果和经验：1. 桌面上只放每天必用的物品（电脑、水杯、台灯）2. 其他物品收纳进抽屉 3. 用收纳盒分类：文具/数据线/杂物 4. 留出80%的空白桌面 5. 放一小盆绿植增加生气。整理完工作效率真的提高了不少！',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 45,
    comment_count: 14,
    favorite_count: 33,
    created_at: Date.now() - 86400000 * 7,
    updated_at: Date.now() - 86400000 * 7
  },
  {
    title: '手绘城市夜景',
    content: '昨晚爬到天台画了城市夜景，深蓝色的天空配上暖黄色的万家灯火，真的太美了。用的是水彩+彩铅结合的方式：先用水彩铺大色块，等干了再用彩铅画细节。灯光用了黄色和橙色的点状笔触，远处的高楼用深色剪影表现。画完自己都惊艳到了！',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 67,
    comment_count: 25,
    favorite_count: 48,
    created_at: Date.now() - 86400000 * 2,
    updated_at: Date.now() - 86400000 * 2
  },
  {
    title: '音乐学习笔记：吉他入门',
    content: '自学吉他三个月，整理了一些入门要点：1. 先练右手拨弦（5323 1323）2. 左手按和弦（Am C G Em 这四个够用）3. 练习转换和弦（慢速但是要准）4. 找简单的歌来练（《小星星》《童话》）5. 每天坚持15分钟。三个月下来已经能弹唱5首歌了，你也可以！',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 33,
    comment_count: 11,
    favorite_count: 27,
    video_url: 'https://www.douyin.com/video/734567890123789',
    created_at: Date.now() - 86400000 * 8,
    updated_at: Date.now() - 86400000 * 8
  },
  {
    title: '2024阅读书单总结',
    content: '今年读了28本书，精选10本推荐给大家：小说类《百年孤独》《活着》；成长类《原子习惯》《被讨厌的勇气》；商业类《从0到1》《创新者的窘境》；心理学《思考，快与慢》《心流》；传记类《史蒂夫·乔布斯传》《人类群星闪耀时》。读书真的是性价比最高的自我投资。',
    is_public: true,
    is_drawing: false,
    audit_status: 1,
    like_count: 89,
    comment_count: 42,
    favorite_count: 76,
    created_at: Date.now() - 86400000 * 10,
    updated_at: Date.now() - 86400000 * 10
  }
]

exports.main = async (event) => {
  const { token } = event

  // 权限校验：仅管理员或有 token 的用户可执行
  if (token) {
    const userRes = await db.collection('users').where({ token }).get()
    if (userRes.data.length > 0) {
      const userId = userRes.data[0]._id
      const results = []
      for (const note of sampleNotes) {
        const res = await db.collection('notes').add({
          ...note,
          user_id: userId,
          like_count: note.like_count || 0,
          comment_count: note.comment_count || 0,
          favorite_count: note.favorite_count || 0,
          created_at: note.created_at || Date.now(),
          updated_at: note.updated_at || Date.now()
        })
        results.push({ noteId: res.id, title: note.title })
      }
      return { code: 0, msg: `成功生成 ${results.length} 条公开笔记`, data: results }
    }
  }

  return { code: 1, msg: '请提供有效的 token 参数，或者在 uniCloud 控制台直接插入数据' }
}
