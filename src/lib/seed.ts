import type { Like, Pet, Profile, Report, Tip } from './types'

export const demoUser: Profile = {
  id: 'demo-user',
  email: 'demo@petstars.cn',
  nickname: '云朵观察员',
  city: '上海',
  isAdmin: true,
}

export const seedPets: Pet[] = [
  {
    id: 'momo',
    name: 'Momo',
    species: '猫咪',
    breed: '布偶',
    city: '杭州',
    age: '2岁',
    headline: '会把每个周一变软的棉花糖队长',
    story:
      'Momo 喜欢守在窗边看雨，听到零食袋会优雅地小跑过来。它的招牌技能是把头埋进掌心，让辛苦的一天直接降噪。',
    imageUrl:
      'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=1200&q=85',
    tags: ['治愈系', '蓝眼睛', '撒娇冠军'],
    status: 'featured',
    views: 9280,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
  },
  {
    id: 'latte',
    name: 'Latte',
    species: '狗狗',
    breed: '柯基',
    city: '成都',
    age: '3岁',
    headline: '短腿巡逻官，负责把草坪快乐指数拉满',
    story:
      'Latte 每天都要巡视小区三圈，确认每一片草都被认真闻过。它喜欢和小朋友击掌，收到打赏会解锁更多跳跳舞。',
    imageUrl:
      'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1200&q=85',
    tags: ['运动派', '表情包', '社牛'],
    status: 'featured',
    views: 8120,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
  },
  {
    id: 'biscuit',
    name: '饼干',
    species: '兔兔',
    breed: '荷兰垂耳兔',
    city: '苏州',
    age: '1岁',
    headline: '小小耳朵收集器，收藏所有温柔声音',
    story:
      '饼干胆子很小，但会在熟悉的人身边伸懒腰。它最爱苹果干和安静的午后，是榜单里的轻声细语担当。',
    imageUrl:
      'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=1200&q=85',
    tags: ['软萌', '安静', '午睡专家'],
    status: 'active',
    views: 4210,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 'pixel',
    name: 'Pixel',
    species: '猫咪',
    breed: '狸花猫',
    city: '广州',
    age: '4岁',
    headline: '键盘旁的项目经理，擅长踩中保存键',
    story:
      'Pixel 曾经是楼下小花园的流浪猫，现在拥有专属键盘垫。它会在会议时准点入镜，用尾巴审核每一次需求变更。',
    imageUrl:
      'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1200&q=85',
    tags: ['逆袭故事', '聪明', '陪伴办公'],
    status: 'active',
    views: 7033,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
  {
    id: 'tango',
    name: 'Tango',
    species: '狗狗',
    breed: '金毛',
    city: '北京',
    age: '5岁',
    headline: '阳光回收站，把所有坏心情重新发电',
    story:
      'Tango 是社区里的暖场担当，见到老人会自动慢下来。它的梦想是拥有一条写着“今日也很棒”的新领巾。',
    imageUrl:
      'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1200&q=85',
    tags: ['温柔', '大狗狗', '陪伴'],
    status: 'active',
    views: 6830,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    species: '鹦鹉',
    breed: '虎皮鹦鹉',
    city: '厦门',
    age: '8个月',
    headline: '彩色小喇叭，每天播报快乐天气',
    story:
      'Kiwi 喜欢站在杯沿练习新词，最拿手的一句是“加油呀”。它虽然个头小，但能把房间唱成春天。',
    imageUrl:
      'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=1200&q=85',
    tags: ['会说话', '活泼', '彩色'],
    status: 'active',
    views: 3190,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 16).toISOString(),
  },
  {
    id: 'snow',
    name: '雪球',
    species: '仓鼠',
    breed: '银狐仓鼠',
    city: '南京',
    age: '10个月',
    headline: '夜班跑轮冠军，认真经营小小宇宙',
    story:
      '雪球白天睡成一团，夜里开始整理粮仓。它的每一次探头都像在说：今天也要把生活藏得满满当当。',
    imageUrl:
      'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=1200&q=85',
    tags: ['迷你', '夜行', '收藏家'],
    status: 'active',
    views: 2450,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: 'nori',
    name: '海苔',
    species: '猫咪',
    breed: '英短',
    city: '深圳',
    age: '6岁',
    headline: '圆脸哲学家，擅长用沉默表达同意',
    story:
      '海苔不追逐玩具，它让玩具自己过来。它的松弛感感染了整个家，是排行榜里最稳的情绪锚点。',
    imageUrl:
      'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=1200&q=85',
    tags: ['松弛感', '圆脸', '资深陪伴'],
    status: 'active',
    views: 5598,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 54).toISOString(),
  },
]

export const seedTips: Tip[] = [
  { id: 'tip-1', petId: 'momo', userId: 'demo-user', amount: 268, message: '给 Momo 买小鱼干', status: 'completed', createdAt: new Date().toISOString() },
  { id: 'tip-2', petId: 'latte', userId: 'demo-user', amount: 188, message: '短腿巡逻辛苦啦', status: 'completed', createdAt: new Date().toISOString() },
  { id: 'tip-3', petId: 'tango', userId: 'demo-user', amount: 156, message: '想看新领巾', status: 'completed', createdAt: new Date().toISOString() },
  { id: 'tip-4', petId: 'pixel', userId: 'demo-user', amount: 132, message: '项目经理加鸡腿', status: 'completed', createdAt: new Date().toISOString() },
  { id: 'tip-5', petId: 'biscuit', userId: 'demo-user', amount: 96, message: '苹果干基金', status: 'completed', createdAt: new Date().toISOString() },
  { id: 'tip-6', petId: 'nori', userId: 'demo-user', amount: 86, message: '圆脸值得', status: 'completed', createdAt: new Date().toISOString() },
]

export const seedLikes: Like[] = [
  'momo',
  'momo',
  'momo',
  'latte',
  'latte',
  'tango',
  'pixel',
  'pixel',
  'biscuit',
  'kiwi',
  'nori',
  'snow',
].map((petId, index) => ({
  id: `like-${index}`,
  petId,
  userId: index % 2 ? 'demo-user' : `fan-${index}`,
  createdAt: new Date(Date.now() - index * 3600000).toISOString(),
}))

export const seedReports: Report[] = [
  {
    id: 'report-1',
    petId: 'pixel',
    userId: 'demo-user',
    reason: '图片疑似需要重新裁剪，详情页头部有点满。',
    status: 'open',
    createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
  },
]
