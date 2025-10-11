import { createClient } from '@/lib/supabase/client'

export interface Item {
  id: string
  title: string
  description?: string
  category_id: string
  user_id: string
  size: string
  condition: string
  location: string
  points_value: number
  image_urls: string[]
  status: 'pending' | 'active' | 'swapped' | 'rejected'
  is_swappable: boolean
  views_count: number
  likes_count: number
  created_at: string
  updated_at: string
  // Joined data
  category?: {
    name: string
    icon_name: string
  }
  user?: {
    full_name: string
    avatar_url: string
  }
}

export interface Profile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  location?: string
  bio?: string
  points_balance: number
  sustainability_score: number
  total_swaps: number
  joined_at: string
  updated_at: string
}

export interface Swap {
  id: string
  requester_id: string
  owner_id: string
  item_id: string
  offered_item_id: string
  status: 'pending' | 'accepted' | 'rejected' | 'completed'
  message?: string
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  description?: string
  icon_name?: string
  created_at: string
}

export interface StorageBucketItem {
  id: string
  user_id: string
  title: string
  description?: string
  category_id: string
  size: string
  condition: string
  location: string
  points_value: number
  image_urls: string[]
  status: 'pending' | 'active' | 'swapped' | 'rejected'
  is_swappable: boolean
  views_count: number
  likes_count: number
  created_at: string
  updated_at: string
  // Joined data
  category?: {
    name: string
    icon_name: string
  }
  user?: {
    full_name: string
    avatar_url: string
    location?: string
  }
}

class DatabaseService {
  private supabase = createClient()

  // Items
  async getItems(limit = 20, offset = 0) {
    const { data, error } = await this.supabase
      .from('items')
      .select(`
        *,
        category:categories(name, icon_name),
        user:profiles(full_name, avatar_url)
      `)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    return data as Item[]
  }

  async getItemById(id: string) {
    const { data, error } = await this.supabase
      .from('items')
      .select(`
        *,
        category:categories(name, icon_name),
        user:profiles(full_name, avatar_url)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data as Item
  }

  async getUserItems(userId: string) {
    const { data, error } = await this.supabase
      .from('items')
      .select(`
        *,
        category:categories(name, icon_name)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as Item[]
  }

  async createItem(item: Partial<Item>) {
    const { data, error } = await this.supabase
      .from('items')
      .insert([item])
      .select()
      .single()

    if (error) throw error
    return data as Item
  }

  async updateItem(id: string, updates: Partial<Item>) {
    const { data, error } = await this.supabase
      .from('items')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data as Item
  }

  async deleteItem(id: string) {
    const { error } = await this.supabase
      .from('items')
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  async incrementViews(itemId: string) {
    const { error } = await this.supabase
      .rpc('increment_item_views', { item_uuid: itemId })

    if (error) throw error
  }

  // Profile
  async getProfile(userId: string) {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error
    return data as Profile
  }

  async updateProfile(userId: string, updates: Partial<Profile>) {
    const { data, error } = await this.supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    return data as Profile
  }

  // Categories
  async getCategories() {
    const { data, error } = await this.supabase
      .from('categories')
      .select('*')
      .order('name')

    if (error) throw error
    return data as Category[]
  }

  // Swaps
  async createSwap(swap: Partial<Swap>) {
    const { data, error } = await this.supabase
      .from('swaps')
      .insert([swap])
      .select()
      .single()

    if (error) throw error
    return data as Swap
  }

  async getUserSwaps(userId: string) {
    const { data, error } = await this.supabase
      .from('swaps')
      .select(`
        *,
        item:items(title, image_urls),
        offered_item:items(title, image_urls),
        requester:profiles(full_name, avatar_url),
        owner:profiles(full_name, avatar_url)
      `)
      .or(`requester_id.eq.${userId},owner_id.eq.${userId}`)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async updateSwap(id: string, updates: Partial<Swap>) {
    const { data, error } = await this.supabase
      .from('swaps')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data as Swap
  }

  // Likes
  async toggleLike(userId: string, itemId: string) {
    // Check if like exists
    const { data: existingLike } = await this.supabase
      .from('item_likes')
      .select('id')
      .eq('user_id', userId)
      .eq('item_id', itemId)
      .single()

    if (existingLike) {
      // Remove like
      const { error } = await this.supabase
        .from('item_likes')
        .delete()
        .eq('id', existingLike.id)
      
      if (error) throw error
      return false
    } else {
      // Add like
      const { error } = await this.supabase
        .from('item_likes')
        .insert([{ user_id: userId, item_id: itemId }])
      
      if (error) throw error
      return true
    }
  }

  async getUserLikes(userId: string) {
    const { data, error } = await this.supabase
      .from('item_likes')
      .select('item_id')
      .eq('user_id', userId)

    if (error) throw error
    return data?.map(like => like.item_id) || []
  }

  // Reports
  async createReport(report: {
    reporter_id: string
    item_id: string
    reason: string
    description?: string
  }) {
    const { data, error } = await this.supabase
      .from('reports')
      .insert([report])
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Admin functions
  async getPendingItems() {
    const { data, error } = await this.supabase
      .from('items')
      .select(`
        *,
        category:categories(name),
        user:profiles(full_name, avatar_url)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as Item[]
  }

  async getReportedItems() {
    const { data, error } = await this.supabase
      .from('reports')
      .select(`
        *,
        item:items(*),
        reporter:profiles(full_name)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async getAdminStats() {
    const [
      { count: pendingItems },
      { count: totalUsers },
      { count: totalItems },
      { count: reportedItems }
    ] = await Promise.all([
      this.supabase.from('items').select('*', { count: 'exact' }).eq('status', 'pending'),
      this.supabase.from('profiles').select('*', { count: 'exact' }),
      this.supabase.from('items').select('*', { count: 'exact' }).eq('status', 'active'),
      this.supabase.from('reports').select('*', { count: 'exact' }).eq('status', 'pending')
    ])

    return {
      pendingItems: pendingItems || 0,
      totalUsers: totalUsers || 0,
      totalItems: totalItems || 0,
      reportedItems: reportedItems || 0
    }
  }

  // Storage bucket methods
  async createStorageBucketItem(item: {
    user_id: string
    title: string
    description?: string
    category_id: string
    size: string
    condition: string
    location: string
    points_value: number
    image_urls: string[]
    status?: 'pending' | 'active' | 'swapped' | 'rejected'
    is_swappable?: boolean
  }) {
    const { data, error } = await this.supabase
      .from('storage_bucket')
      .insert([{
        ...item,
        status: item.status || 'pending',
        is_swappable: item.is_swappable !== false
      }])
      .select()
      .single()

    if (error) throw error
    return data as StorageBucketItem
  }

  async getStorageBucketItems(options?: {
    limit?: number
    offset?: number
    status?: string
    category_id?: string
    user_id?: string
  }) {
    let query = this.supabase
      .from('storage_bucket')
      .select(`
        *,
        category:categories(name, icon_name),
        user:profiles(full_name, avatar_url, location)
      `)

    if (options?.status) {
      query = query.eq('status', options.status)
    }
    
    if (options?.category_id) {
      query = query.eq('category_id', options.category_id)
    }
    
    if (options?.user_id) {
      query = query.eq('user_id', options.user_id)
    }

    query = query.order('created_at', { ascending: false })

    if (options?.limit) {
      query = query.limit(options.limit)
    }
    
    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
    }

    const { data, error } = await query

    if (error) throw error
    return data as StorageBucketItem[]
  }

  async getUserStorageBucketItems(userId: string) {
    const { data, error } = await this.supabase
      .from('storage_bucket')
      .select(`
        *,
        category:categories(name, icon_name)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as StorageBucketItem[]
  }

  async updateStorageBucketItem(id: string, updates: Partial<StorageBucketItem>) {
    const { data, error } = await this.supabase
      .from('storage_bucket')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data as StorageBucketItem
  }

  async deleteStorageBucketItem(id: string) {
    const { error } = await this.supabase
      .from('storage_bucket')
      .delete()
      .eq('id', id)

    if (error) throw error
    return true
  }

  async incrementStorageBucketViews(id: string) {
    const { error } = await this.supabase
      .rpc('increment_storage_bucket_views', { item_uuid: id })

    if (error) throw error
    return true
  }
}

export const db = new DatabaseService()
