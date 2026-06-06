export type PetStatus = 'active' | 'featured' | 'hidden'
export type ReportStatus = 'open' | 'reviewed' | 'dismissed'
export type ViewName = 'home' | 'rankings' | 'submit' | 'profile' | 'admin'
export type RankTab = 'today' | 'all' | 'rising' | 'category'

export interface Profile {
  id: string
  email: string
  nickname: string
  avatarUrl?: string
  city?: string
  isAdmin?: boolean
}

export interface Pet {
  id: string
  ownerId?: string
  name: string
  species: string
  breed: string
  city: string
  age: string
  headline: string
  story: string
  imageUrl: string
  tags: string[]
  status: PetStatus
  views: number
  createdAt: string
}

export interface Tip {
  id: string
  petId: string
  userId?: string
  amount: number
  message: string
  status: 'completed' | 'refunded'
  createdAt: string
}

export interface Like {
  id: string
  petId: string
  userId: string
  createdAt: string
}

export interface Report {
  id: string
  petId: string
  userId?: string
  reason: string
  status: ReportStatus
  createdAt: string
}

export interface PetStats {
  likes: number
  tips: number
  supporters: number
  reports: number
  heat: number
}
