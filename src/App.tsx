import {
  Award,
  BarChart3,
  Bell,
  Camera,
  CheckCircle2,
  Crown,
  Flag,
  Gift,
  Heart,
  Home,
  ImagePlus,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  PawPrint,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  User,
  X,
  Zap,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { adminEmailAllowList, isSupabaseConfigured, supabase } from './lib/supabase'
import { demoUser, seedLikes, seedPets, seedReports, seedTips } from './lib/seed'
import type { Like, Pet, PetStats, Profile, RankTab, Report, Tip, ViewName } from './lib/types'

const yuan = new Intl.NumberFormat('zh-CN', {
  style: 'currency',
  currency: 'CNY',
  maximumFractionDigits: 0,
})

const nowIso = () => new Date().toISOString()
const makeId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`

interface DemoSnapshot {
  pets: Pet[]
  tips: Tip[]
  likes: Like[]
  reports: Report[]
  profile: Profile | null
}

function getDemoSnapshot(): DemoSnapshot {
  if (isSupabaseConfigured) {
    return { pets: seedPets, tips: seedTips, likes: seedLikes, reports: seedReports, profile: null }
  }

  const saved = localStorage.getItem('pet-rankings-demo')
  if (!saved) {
    return { pets: seedPets, tips: seedTips, likes: seedLikes, reports: seedReports, profile: null }
  }

  try {
    return JSON.parse(saved) as DemoSnapshot
  } catch {
    return { pets: seedPets, tips: seedTips, likes: seedLikes, reports: seedReports, profile: null }
  }
}

function mapPet(row: Record<string, unknown>): Pet {
  return {
    id: String(row.id),
    ownerId: row.owner_id ? String(row.owner_id) : undefined,
    name: String(row.name),
    species: String(row.species),
    breed: String(row.breed),
    city: String(row.city),
    age: String(row.age),
    headline: String(row.headline),
    story: String(row.story),
    imageUrl: String(row.image_url),
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    status: row.status as Pet['status'],
    views: Number(row.views || 0),
    createdAt: String(row.created_at),
  }
}

function mapTip(row: Record<string, unknown>): Tip {
  return {
    id: String(row.id),
    petId: String(row.pet_id),
    userId: row.user_id ? String(row.user_id) : undefined,
    amount: Number(row.amount || 0),
    message: String(row.message || ''),
    status: row.status as Tip['status'],
    createdAt: String(row.created_at),
  }
}

function mapLike(row: Record<string, unknown>): Like {
  return {
    id: String(row.id),
    petId: String(row.pet_id),
    userId: String(row.user_id),
    createdAt: String(row.created_at),
  }
}

function mapReport(row: Record<string, unknown>): Report {
  return {
    id: String(row.id),
    petId: String(row.pet_id),
    userId: row.user_id ? String(row.user_id) : undefined,
    reason: String(row.reason),
    status: row.status as Report['status'],
    createdAt: String(row.created_at),
  }
}

function getPetStats(pet: Pet, tips: Tip[], likes: Like[], reports: Report[]): PetStats {
  const petTips = tips.filter((tip) => tip.petId === pet.id && tip.status === 'completed')
  const petLikes = likes.filter((like) => like.petId === pet.id)
  const ageHours = Math.max(1, (Date.now() - new Date(pet.createdAt).getTime()) / 3600000)
  const freshness = Math.max(0, 130 - ageHours)
  const tipTotal = petTips.reduce((sum, tip) => sum + tip.amount, 0)

  return {
    likes: petLikes.length,
    tips: tipTotal,
    supporters: new Set(petTips.map((tip) => tip.userId || tip.id)).size,
    reports: reports.filter((report) => report.petId === pet.id && report.status === 'open').length,
    heat: Math.round(tipTotal * 6 + petLikes.length * 84 + pet.views * 0.18 + freshness * 12),
  }
}

function App() {
  const [initialDemo] = useState<DemoSnapshot>(() => getDemoSnapshot())
  const [rankingNow] = useState(() => Date.now())
  const [view, setView] = useState<ViewName>('home')
  const [rankTab, setRankTab] = useState<RankTab>('today')
  const [pets, setPets] = useState<Pet[]>(initialDemo.pets)
  const [tips, setTips] = useState<Tip[]>(initialDemo.tips)
  const [likes, setLikes] = useState<Like[]>(initialDemo.likes)
  const [reports, setReports] = useState<Report[]>(initialDemo.reports)
  const [profile, setProfile] = useState<Profile | null>(initialDemo.profile)
  const [selectedPetId, setSelectedPetId] = useState(seedPets[0].id)
  const [authOpen, setAuthOpen] = useState(false)
  const [tipPet, setTipPet] = useState<Pet | null>(null)
  const [reportPet, setReportPet] = useState<Pet | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [toast, setToast] = useState('')

  const visiblePets = useMemo(
    () => pets.filter((pet) => pet.status !== 'hidden' || profile?.isAdmin),
    [pets, profile],
  )

  const rankedPets = useMemo(() => {
    const base = [...visiblePets]
    return base
      .filter((pet) => {
        if (rankTab === 'rising') {
          return rankingNow - new Date(pet.createdAt).getTime() < 1000 * 60 * 60 * 48
        }
        if (rankTab === 'category') {
          return pet.species === '猫咪'
        }
        return true
      })
      .sort((a, b) => {
        if (rankTab === 'today') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        }
        return getPetStats(b, tips, likes, reports).heat - getPetStats(a, tips, likes, reports).heat
      })
  }, [likes, rankTab, rankingNow, reports, tips, visiblePets])

  const selectedPet = visiblePets.find((pet) => pet.id === selectedPetId) || rankedPets[0]

  const totals = useMemo(() => {
    const totalTips = tips
      .filter((tip) => tip.status === 'completed')
      .reduce((sum, tip) => sum + tip.amount, 0)
    return {
      pets: visiblePets.length,
      totalTips,
      likes: likes.length,
      reports: reports.filter((report) => report.status === 'open').length,
    }
  }, [likes.length, reports, tips, visiblePets.length])

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 3200)
  }

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return
    }

    const client = supabase
    if (!client) return

    const load = async () => {
      const { data: sessionData } = await client.auth.getSession()
      const user = sessionData.session?.user
      const [petsResult, tipsResult, likesResult, reportsResult] = await Promise.all([
        client.from('pets').select('*').order('created_at', { ascending: false }),
        client.from('tips').select('*').order('created_at', { ascending: false }),
        client.from('likes').select('*'),
        client.from('reports').select('*').order('created_at', { ascending: false }),
      ])

      if (petsResult.data?.length) setPets(petsResult.data.map(mapPet))
      if (tipsResult.data) setTips(tipsResult.data.map(mapTip))
      if (likesResult.data) setLikes(likesResult.data.map(mapLike))
      if (reportsResult.data) setReports(reportsResult.data.map(mapReport))

      if (user?.email) {
        const { data: adminRows } = await client
          .from('admin_roles')
          .select('user_id,email')
          .eq('user_id', user.id)
        setProfile({
          id: user.id,
          email: user.email,
          nickname: user.email.split('@')[0],
          isAdmin:
            Boolean(adminRows?.length) ||
            adminEmailAllowList.includes(user.email.toLowerCase()),
        })
      }
      setLoading(false)
    }

    void load()
  }, [])

  useEffect(() => {
    if (isSupabaseConfigured) return
    localStorage.setItem(
      'pet-rankings-demo',
      JSON.stringify({ pets, tips, likes, reports, profile }),
    )
  }, [likes, pets, profile, reports, tips])

  const requireProfile = () => {
    if (profile) return true
    setAuthOpen(true)
    notify('请先使用邮箱登录，再继续这个操作。')
    return false
  }

  const handleLike = async (pet: Pet) => {
    if (!requireProfile() || !profile) return
    const current = likes.find((like) => like.petId === pet.id && like.userId === profile.id)

    if (current) {
      setLikes((items) => items.filter((like) => like.id !== current.id))
      if (supabase) await supabase.from('likes').delete().eq('id', current.id)
      return
    }

    const next: Like = { id: makeId(), petId: pet.id, userId: profile.id, createdAt: nowIso() }
    setLikes((items) => [next, ...items])
    if (supabase) {
      await supabase.from('likes').insert({
        id: next.id,
        pet_id: next.petId,
        user_id: next.userId,
        created_at: next.createdAt,
      })
    }
  }

  const handleTip = async (pet: Pet, amount: number, message: string) => {
    if (!requireProfile() || !profile) return
    const next: Tip = {
      id: makeId(),
      petId: pet.id,
      userId: profile.id,
      amount,
      message,
      status: 'completed',
      createdAt: nowIso(),
    }
    setTips((items) => [next, ...items])
    setTipPet(null)
    notify(`打赏成功，${pet.name} 的热度正在上升。`)
    if (supabase) {
      await supabase.from('tips').insert({
        id: next.id,
        pet_id: next.petId,
        user_id: next.userId,
        amount: next.amount,
        message: next.message,
        status: next.status,
        created_at: next.createdAt,
      })
    }
  }

  const handleReport = async (pet: Pet, reason: string) => {
    if (!requireProfile() || !profile) return
    const next: Report = {
      id: makeId(),
      petId: pet.id,
      userId: profile.id,
      reason,
      status: 'open',
      createdAt: nowIso(),
    }
    setReports((items) => [next, ...items])
    setReportPet(null)
    notify('举报已提交，管理员会在后台处理。')
    if (supabase) {
      await supabase.from('reports').insert({
        id: next.id,
        pet_id: next.petId,
        user_id: next.userId,
        reason: next.reason,
        status: next.status,
        created_at: next.createdAt,
      })
    }
  }

  const handleSubmitPet = async (form: HTMLFormElement) => {
    if (!requireProfile() || !profile) return
    const formData = new FormData(form)
    const imageFile = formData.get('image') as File
    let imageUrl = String(formData.get('imageUrl') || '')

    if (imageFile?.size && supabase) {
      const path = `${profile.id}/${Date.now()}-${imageFile.name}`
      const { error } = await supabase.storage.from('pet-images').upload(path, imageFile)
      if (error) {
        notify(`图片上传失败：${error.message}`)
        return
      }
      const publicUrl = supabase.storage.from('pet-images').getPublicUrl(path)
      imageUrl = publicUrl.data.publicUrl
    }

    const next: Pet = {
      id: makeId(),
      ownerId: profile.id,
      name: String(formData.get('name') || '新朋友'),
      species: String(formData.get('species') || '猫咪'),
      breed: String(formData.get('breed') || '未知品种'),
      city: String(formData.get('city') || '未知城市'),
      age: String(formData.get('age') || '1岁'),
      headline: String(formData.get('headline') || '一位等待被发现的小明星'),
      story: String(formData.get('story') || '它的故事还在慢慢展开。'),
      imageUrl:
        imageUrl ||
        'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1200&q=85',
      tags: String(formData.get('tags') || '新秀')
        .split(/[，,]/)
        .map((tag) => tag.trim())
        .filter(Boolean),
      status: 'active',
      views: 120,
      createdAt: nowIso(),
    }

    setPets((items) => [next, ...items])
    setSelectedPetId(next.id)
    setView('rankings')
    form.reset()
    notify('投稿已公开展示，欢迎开始为它打榜。')

    if (supabase) {
      await supabase.from('pets').insert({
        id: next.id,
        owner_id: next.ownerId,
        name: next.name,
        species: next.species,
        breed: next.breed,
        city: next.city,
        age: next.age,
        headline: next.headline,
        story: next.story,
        image_url: next.imageUrl,
        tags: next.tags,
        status: next.status,
        views: next.views,
        created_at: next.createdAt,
      })
    }
  }

  const updatePetStatus = async (petId: string, status: Pet['status']) => {
    setPets((items) => items.map((pet) => (pet.id === petId ? { ...pet, status } : pet)))
    if (supabase) await supabase.from('pets').update({ status }).eq('id', petId)
  }

  const updateReportStatus = async (reportId: string, status: Report['status']) => {
    setReports((items) =>
      items.map((report) => (report.id === reportId ? { ...report, status } : report)),
    )
    if (supabase) await supabase.from('reports').update({ status }).eq('id', reportId)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container nav">
          <button className="brand" onClick={() => setView('home')}>
            <span className="brand-mark">
              <PawPrint size={23} />
            </span>
            <span>宠物星光榜</span>
          </button>
          <nav className="nav-actions">
            <NavButton active={view === 'home'} icon={<Home size={17} />} onClick={() => setView('home')}>
              首页
            </NavButton>
            <NavButton active={view === 'rankings'} icon={<BarChart3 size={17} />} onClick={() => setView('rankings')}>
              排行榜
            </NavButton>
            <NavButton active={view === 'submit'} icon={<Upload size={17} />} onClick={() => setView('submit')}>
              投稿
            </NavButton>
            <NavButton active={view === 'profile'} icon={<User size={17} />} onClick={() => setView('profile')}>
              我的
            </NavButton>
            <NavButton active={view === 'admin'} icon={<ShieldCheck size={17} />} onClick={() => setView('admin')}>
              管理
            </NavButton>
            {profile ? (
              <button className="ghost-button" onClick={() => setProfile(null)}>
                <LogOut size={17} />
                退出
              </button>
            ) : (
              <button className="primary-button" onClick={() => setAuthOpen(true)}>
                <LogIn size={17} />
                邮箱登录
              </button>
            )}
          </nav>
        </div>
      </header>

      {loading ? (
        <main className="container section">
          <div className="empty-state">正在连接 Supabase 与加载榜单数据...</div>
        </main>
      ) : (
        <main>
          {view === 'home' && (
            <HomePage
              rankedPets={rankedPets}
              selectedPet={selectedPet}
              tips={tips}
              likes={likes}
              reports={reports}
              totals={totals}
              setView={setView}
              setSelectedPetId={setSelectedPetId}
              setTipPet={setTipPet}
            />
          )}
          {view === 'rankings' && (
            <RankingsPage
              pets={rankedPets}
              selectedPet={selectedPet}
              tips={tips}
              likes={likes}
              reports={reports}
              rankTab={rankTab}
              setRankTab={setRankTab}
              setSelectedPetId={setSelectedPetId}
              onLike={handleLike}
              onTip={setTipPet}
              onReport={setReportPet}
            />
          )}
          {view === 'submit' && <SubmitPage onSubmit={handleSubmitPet} configured={isSupabaseConfigured} />}
          {view === 'profile' && (
            <ProfilePage
              profile={profile}
              pets={pets}
              tips={tips}
              likes={likes}
              onLogin={() => setAuthOpen(true)}
            />
          )}
          {view === 'admin' && (
            <AdminPage
              profile={profile}
              pets={pets}
              reports={reports}
              tips={tips}
              onLogin={() => setAuthOpen(true)}
              updatePetStatus={updatePetStatus}
              updateReportStatus={updateReportStatus}
            />
          )}
        </main>
      )}

      <footer className="container section">
        <div className="panel split-row">
          <div>
            <strong>宠物星光榜 Prototype</strong>
            <p className="muted">
              {isSupabaseConfigured
                ? 'Supabase 已配置，数据将尝试写入云端。'
                : '当前是演示数据模式，填写 .env 后即可切换 Supabase。'}
            </p>
          </div>
          <span className="chip">
            <ShieldCheck size={14} />
            RLS schema ready
          </span>
        </div>
      </footer>

      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onAuthed={(next) => {
            setProfile(next)
            setAuthOpen(false)
            notify('登录成功，欢迎来到宠物星光榜。')
          }}
        />
      )}
      {tipPet && <TipModal pet={tipPet} onClose={() => setTipPet(null)} onSubmit={handleTip} />}
      {reportPet && (
        <ReportModal pet={reportPet} onClose={() => setReportPet(null)} onSubmit={handleReport} />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

function NavButton({
  active,
  icon,
  children,
  onClick,
}: {
  active: boolean
  icon: React.ReactNode
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <button className={`nav-link ${active ? 'active' : ''}`} onClick={onClick}>
      {icon}
      {children}
    </button>
  )
}

function HomePage({
  rankedPets,
  selectedPet,
  tips,
  likes,
  reports,
  totals,
  setView,
  setSelectedPetId,
  setTipPet,
}: {
  rankedPets: Pet[]
  selectedPet?: Pet
  tips: Tip[]
  likes: Like[]
  reports: Report[]
  totals: { pets: number; totalTips: number; likes: number; reports: number }
  setView: (view: ViewName) => void
  setSelectedPetId: (id: string) => void
  setTipPet: (pet: Pet) => void
}) {
  const champion = rankedPets[0]
  const championStats = champion ? getPetStats(champion, tips, likes, reports) : null

  return (
    <>
      <section className="container hero">
        <div>
          <span className="eyebrow">
            <Sparkles size={17} />
            开放投稿 · 模拟打赏 · 实时热度
          </span>
          <h1>把每一只值得被看见的宠物，送上今天的星光榜。</h1>
          <p>
            宠物星光榜把投稿、排行榜、打赏、举报和管理后台串成完整社区闭环。先做精美可演示版本，后续可继续接入真实支付与运营规则。
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => setView('rankings')}>
              <Crown size={18} />
              查看排行榜
            </button>
            <button className="ghost-button" onClick={() => setView('submit')}>
              <ImagePlus size={18} />
              立即投稿
            </button>
          </div>
        </div>
        {champion && championStats && (
          <motion.div
            className="hero-board"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="cover-card">
              <img src={champion.imageUrl} alt={champion.name} />
              <div className="cover-info">
                <div>
                  <span className="chip">
                    <Award size={14} />
                    今日冠军
                  </span>
                  <h2>{champion.name}</h2>
                  <p className="muted">{champion.headline}</p>
                </div>
                <button className="primary-button" onClick={() => setTipPet(champion)}>
                  <Gift size={17} />
                  打赏
                </button>
              </div>
            </div>
            <div className="floating-stat">
              <strong>{championStats.heat}</strong>
              <p className="muted">综合热度分 · {yuan.format(championStats.tips)} 打赏</p>
            </div>
          </motion.div>
        )}
      </section>

      <section className="container metric-strip">
        <Metric label="参赛宠物" value={totals.pets} />
        <Metric label="模拟打赏" value={yuan.format(totals.totalTips)} />
        <Metric label="总点赞" value={totals.likes} />
        <Metric label="待处理举报" value={totals.reports} />
      </section>

      <section className="container section">
        <div className="section-heading">
          <div>
            <h2>高光宠物</h2>
            <p>精选榜单前列宠物，支持查看详情、点赞和模拟打赏。</p>
          </div>
          <button className="soft-button" onClick={() => setView('rankings')}>
            看完整榜单
          </button>
        </div>
        <div className="grid">
          {rankedPets.slice(0, 6).map((pet, index) => (
            <PetCard
              key={pet.id}
              pet={pet}
              rank={index + 1}
              stats={getPetStats(pet, tips, likes, reports)}
              onOpen={() => {
                setSelectedPetId(pet.id)
                setView('rankings')
              }}
              onTip={() => setTipPet(pet)}
              compact={selectedPet?.id !== pet.id}
            />
          ))}
        </div>
      </section>
    </>
  )
}

function RankingsPage(props: {
  pets: Pet[]
  selectedPet?: Pet
  tips: Tip[]
  likes: Like[]
  reports: Report[]
  rankTab: RankTab
  setRankTab: (tab: RankTab) => void
  setSelectedPetId: (id: string) => void
  onLike: (pet: Pet) => void
  onTip: (pet: Pet) => void
  onReport: (pet: Pet) => void
}) {
  const { pets, selectedPet, tips, likes, reports, rankTab, setRankTab } = props

  return (
    <section className="container section">
      <div className="section-heading">
        <div>
          <h2>宠物排行榜</h2>
          <p>综合打赏、点赞、浏览量与新鲜度，生成可运营的热度排名。</p>
        </div>
        <div className="toolbar">
          <span className="chip">
            <Zap size={14} />
            heat = tips + likes + views + freshness
          </span>
        </div>
      </div>
      <div className="tabbar">
        {[
          ['today', '今日榜'],
          ['all', '总榜'],
          ['rising', '新秀榜'],
          ['category', '猫咪榜'],
        ].map(([key, label]) => (
          <button
            key={key}
            className={rankTab === key ? 'active' : ''}
            onClick={() => setRankTab(key as RankTab)}
          >
            {label}
          </button>
        ))}
      </div>

      {selectedPet && (
        <DetailHero
          pet={selectedPet}
          stats={getPetStats(selectedPet, tips, likes, reports)}
          onLike={() => props.onLike(selectedPet)}
          onTip={() => props.onTip(selectedPet)}
          onReport={() => props.onReport(selectedPet)}
        />
      )}

      <div className="section">
        <div className="grid">
          {pets.map((pet, index) => (
            <PetCard
              key={pet.id}
              pet={pet}
              rank={index + 1}
              stats={getPetStats(pet, tips, likes, reports)}
              onOpen={() => props.setSelectedPetId(pet.id)}
              onTip={() => props.onTip(pet)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function DetailHero({
  pet,
  stats,
  onLike,
  onTip,
  onReport,
}: {
  pet: Pet
  stats: PetStats
  onLike: () => void
  onTip: () => void
  onReport: () => void
}) {
  return (
    <article className="detail-hero">
      <img src={pet.imageUrl} alt={pet.name} />
      <div className="detail-copy">
        <div className="toolbar">
          <span className="status-badge">{pet.status === 'featured' ? '站内推荐' : '公开展示'}</span>
          {pet.tags.map((tag) => (
            <span className="chip" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <h2>{pet.name}</h2>
        <p className="muted">
          {pet.species} · {pet.breed} · {pet.city} · {pet.age}
        </p>
        <h3>{pet.headline}</h3>
        <p>{pet.story}</p>
        <div className="stats-line">
          <span>热度 {stats.heat}</span>
          <span>打赏 {yuan.format(stats.tips)}</span>
          <span>点赞 {stats.likes}</span>
        </div>
        <div className="row-actions">
          <button className="primary-button" onClick={onTip}>
            <Gift size={17} />
            模拟打赏
          </button>
          <button className="ghost-button" onClick={onLike}>
            <Heart size={17} />
            点赞
          </button>
          <button className="danger-button" onClick={onReport}>
            <Flag size={17} />
            举报
          </button>
        </div>
      </div>
    </article>
  )
}

function SubmitPage({ onSubmit, configured }: { onSubmit: (form: HTMLFormElement) => void; configured: boolean }) {
  return (
    <section className="container section">
      <div className="section-heading">
        <div>
          <h2>开放投稿</h2>
          <p>提交后立即公开展示，管理员可在后台推荐、隐藏或处理举报。</p>
        </div>
        <span className="chip">
          <Camera size={14} />
          {configured ? 'Supabase Storage 上传' : '演示模式可填图片 URL'}
        </span>
      </div>
      <form
        className="panel form-grid"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(event.currentTarget)
        }}
      >
        <label className="field">
          宠物昵称
          <input name="name" placeholder="例如：小奶盖" required />
        </label>
        <label className="field">
          类型
          <select name="species">
            <option>猫咪</option>
            <option>狗狗</option>
            <option>兔兔</option>
            <option>仓鼠</option>
            <option>鹦鹉</option>
            <option>其他</option>
          </select>
        </label>
        <label className="field">
          品种
          <input name="breed" placeholder="例如：橘猫、边牧" required />
        </label>
        <label className="field">
          城市
          <input name="city" placeholder="例如：上海" required />
        </label>
        <label className="field">
          年龄
          <input name="age" placeholder="例如：2岁" required />
        </label>
        <label className="field">
          标签
          <input name="tags" placeholder="治愈系, 爱撒娇, 运动派" />
        </label>
        <label className="field full">
          一句话高光
          <input name="headline" placeholder="让大家一眼喜欢它的介绍" required />
        </label>
        <label className="field full">
          宠物故事
          <textarea name="story" placeholder="写下它的性格、习惯、救助故事或可爱瞬间" required />
        </label>
        <label className="field">
          图片上传
          <input name="image" type="file" accept="image/*" />
        </label>
        <label className="field">
          图片 URL 备用
          <input name="imageUrl" placeholder="未配置 Supabase 时可直接填图片链接" />
        </label>
        <div className="field full">
          <button className="primary-button" type="submit">
            <Upload size={17} />
            发布到排行榜
          </button>
        </div>
      </form>
    </section>
  )
}

function ProfilePage({
  profile,
  pets,
  tips,
  likes,
  onLogin,
}: {
  profile: Profile | null
  pets: Pet[]
  tips: Tip[]
  likes: Like[]
  onLogin: () => void
}) {
  if (!profile) {
    return (
      <section className="container section">
        <div className="empty-state">
          <h2>登录后查看个人中心</h2>
          <p>邮箱验证码登录后，可以查看投稿、点赞和模拟打赏记录。</p>
          <button className="primary-button" onClick={onLogin}>
            <Mail size={17} />
            邮箱登录
          </button>
        </div>
      </section>
    )
  }

  const myPets = pets.filter((pet) => pet.ownerId === profile.id)
  const myTips = tips.filter((tip) => tip.userId === profile.id)
  const myLikes = likes.filter((like) => like.userId === profile.id)

  return (
    <section className="container section">
      <div className="section-heading">
        <div>
          <h2>{profile.nickname} 的个人中心</h2>
          <p>{profile.email} · {profile.isAdmin ? '管理员' : '普通用户'}</p>
        </div>
      </div>
      <div className="dashboard-grid">
        <div className="panel">
          <h3>账户概览</h3>
          <div className="stats-line">
            <span>投稿 {myPets.length}</span>
            <span>打赏 {yuan.format(myTips.reduce((sum, tip) => sum + tip.amount, 0))}</span>
            <span>点赞 {myLikes.length}</span>
          </div>
        </div>
        <div className="panel activity-list">
          <h3>近期打赏</h3>
          {myTips.length ? (
            myTips.map((tip) => (
              <div className="activity-item" key={tip.id}>
                <strong>{yuan.format(tip.amount)}</strong>
                <p className="muted">{tip.message || '没有留言'}</p>
              </div>
            ))
          ) : (
            <p className="muted">还没有打赏记录。</p>
          )}
        </div>
      </div>
    </section>
  )
}

function AdminPage({
  profile,
  pets,
  reports,
  tips,
  onLogin,
  updatePetStatus,
  updateReportStatus,
}: {
  profile: Profile | null
  pets: Pet[]
  reports: Report[]
  tips: Tip[]
  onLogin: () => void
  updatePetStatus: (petId: string, status: Pet['status']) => void
  updateReportStatus: (reportId: string, status: Report['status']) => void
}) {
  if (!profile) {
    return (
      <section className="container section">
        <div className="empty-state">
          <h2>管理后台需要登录</h2>
          <button className="primary-button" onClick={onLogin}>
            <LogIn size={17} />
            登录
          </button>
        </div>
      </section>
    )
  }

  if (!profile.isAdmin) {
    return (
      <section className="container section">
        <div className="empty-state">
          <h2>当前账号不是管理员</h2>
          <p>请在 Supabase `admin_roles` 表中加入该用户，或配置 VITE_ADMIN_EMAILS。</p>
        </div>
      </section>
    )
  }

  return (
    <section className="container section">
      <div className="section-heading">
        <div>
          <h2>运营管理后台</h2>
          <p>管理开放投稿、推荐位、下架状态和举报处理。</p>
        </div>
        <span className="chip">
          <LayoutDashboard size={14} />
          {tips.length} 条打赏记录
        </span>
      </div>
      <div className="dashboard-grid">
        <div className="panel admin-list">
          <h3>投稿管理</h3>
          {pets.map((pet) => (
            <div className={`admin-card ${pet.status === 'hidden' ? 'hidden' : ''}`} key={pet.id}>
              <div className="split-row">
                <div>
                  <strong>{pet.name}</strong>
                  <p className="muted">
                    {pet.city} · {pet.species} · {pet.status}
                  </p>
                </div>
                <div className="row-actions">
                  <button className="soft-button" onClick={() => updatePetStatus(pet.id, 'featured')}>
                    推荐
                  </button>
                  <button className="ghost-button" onClick={() => updatePetStatus(pet.id, 'active')}>
                    恢复
                  </button>
                  <button className="danger-button" onClick={() => updatePetStatus(pet.id, 'hidden')}>
                    下架
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="panel admin-list">
          <h3>举报处理</h3>
          {reports.length ? (
            reports.map((report) => (
              <div className="admin-card" key={report.id}>
                <div className="split-row">
                  <div>
                    <strong>{pets.find((pet) => pet.id === report.petId)?.name || '未知宠物'}</strong>
                    <p className="muted">{report.reason}</p>
                    <span className="chip">{report.status}</span>
                  </div>
                  <div className="row-actions">
                    <button className="soft-button" onClick={() => updateReportStatus(report.id, 'reviewed')}>
                      已处理
                    </button>
                    <button className="ghost-button" onClick={() => updateReportStatus(report.id, 'dismissed')}>
                      忽略
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="muted">暂无举报。</p>
          )}
        </div>
      </div>
    </section>
  )
}

function PetCard({
  pet,
  rank,
  stats,
  onOpen,
  onTip,
}: {
  pet: Pet
  rank: number
  stats: PetStats
  onOpen: () => void
  onTip: () => void
  compact?: boolean
}) {
  return (
    <article className={`pet-card ${pet.status === 'hidden' ? 'hidden' : ''}`}>
      <div className="pet-image-wrap">
        <img src={pet.imageUrl} alt={pet.name} />
        <span className="rank-badge">
          <Crown size={14} />
          No.{rank}
        </span>
      </div>
      <div className="pet-body">
        <div className="pet-title-row">
          <div>
            <h3>{pet.name}</h3>
            <p className="muted">
              {pet.breed} · {pet.city}
            </p>
          </div>
          <span className="status-badge">{stats.heat}</span>
        </div>
        <p>{pet.headline}</p>
        <div className="stats-line">
          <span>
            <Heart size={13} /> {stats.likes}
          </span>
          <span>
            <Gift size={13} /> {yuan.format(stats.tips)}
          </span>
          <span>
            <Star size={13} /> {stats.supporters}
          </span>
        </div>
        <div className="row-actions">
          <button className="ghost-button" onClick={onOpen}>
            详情
          </button>
          <button className="primary-button" onClick={onTip}>
            打赏
          </button>
        </div>
      </div>
    </article>
  )
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="metric-card">
      <strong>{value}</strong>
      <span className="muted">{label}</span>
    </div>
  )
}

function AuthModal({
  onClose,
  onAuthed,
}: {
  onClose: () => void
  onAuthed: (profile: Profile) => void
}) {
  const [email, setEmail] = useState('')
  const [nickname, setNickname] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  const sendOtp = async () => {
    setBusy(true)
    if (supabase && isSupabaseConfigured) {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: window.location.origin,
          data: { nickname: nickname || email.split('@')[0] },
        },
      })
      setBusy(false)
      if (!error) setSent(true)
      return
    }

    onAuthed({
      ...demoUser,
      email: email || demoUser.email,
      nickname: nickname || demoUser.nickname,
      isAdmin: true,
    })
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="split-row">
          <div>
            <span className="eyebrow">
              <Mail size={15} />
              邮箱验证码登录
            </span>
            <h2>进入宠物星光榜</h2>
          </div>
          <button className="ghost-button" onClick={onClose} aria-label="关闭">
            <X size={17} />
          </button>
        </div>
        {sent ? (
          <div className="empty-state">
            <CheckCircle2 size={30} />
            <h3>验证码邮件已发送</h3>
            <p>请到邮箱完成登录，回到页面后会话将由 Supabase 自动保持。</p>
          </div>
        ) : (
          <div className="form-grid">
            <label className="field full">
              邮箱
              <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            </label>
            <label className="field full">
              昵称
              <input value={nickname} onChange={(event) => setNickname(event.target.value)} placeholder="用于榜单互动展示" />
            </label>
            <button className="primary-button" disabled={busy || !email} onClick={sendOtp}>
              <Bell size={17} />
              {isSupabaseConfigured ? '发送验证码' : '演示登录'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function TipModal({
  pet,
  onClose,
  onSubmit,
}: {
  pet: Pet
  onClose: () => void
  onSubmit: (pet: Pet, amount: number, message: string) => void
}) {
  const [amount, setAmount] = useState(18)
  const [message, setMessage] = useState('给它买一点喜欢的小零食')

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="split-row">
          <div>
            <span className="eyebrow">
              <Gift size={15} />
              模拟支付
            </span>
            <h2>打赏 {pet.name}</h2>
          </div>
          <button className="ghost-button" onClick={onClose} aria-label="关闭">
            <X size={17} />
          </button>
        </div>
        <div className="amount-grid">
          {[6, 18, 52, 99, 188].map((item) => (
            <button
              key={item}
              className={amount === item ? 'primary-button' : 'ghost-button'}
              onClick={() => setAmount(item)}
            >
              {yuan.format(item)}
            </button>
          ))}
        </div>
        <label className="field">
          自定义金额
          <input type="number" min="1" value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
        </label>
        <label className="field">
          留言
          <textarea value={message} onChange={(event) => setMessage(event.target.value)} />
        </label>
        <button className="primary-button" onClick={() => onSubmit(pet, amount, message)}>
          <Sparkles size={17} />
          确认模拟打赏
        </button>
      </div>
    </div>
  )
}

function ReportModal({
  pet,
  onClose,
  onSubmit,
}: {
  pet: Pet
  onClose: () => void
  onSubmit: (pet: Pet, reason: string) => void
}) {
  const [reason, setReason] = useState('内容或图片需要管理员复核')

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="split-row">
          <h2>举报 {pet.name}</h2>
          <button className="ghost-button" onClick={onClose} aria-label="关闭">
            <X size={17} />
          </button>
        </div>
        <label className="field">
          原因
          <textarea value={reason} onChange={(event) => setReason(event.target.value)} />
        </label>
        <button className="danger-button" onClick={() => onSubmit(pet, reason)}>
          <Flag size={17} />
          提交举报
        </button>
      </div>
    </div>
  )
}

export default App
