import { createClient } from '@/lib/supabase/server'
import { User } from '@supabase/supabase-js'

export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  location: string | null
  bio: string | null
  points_balance: number
  sustainability_score: number
  total_swaps: number
  joined_at: string
  updated_at: string
}

export async function getUserProfile(userId?: string): Promise<UserProfile | null> {
  const supabase = await createClient()
  
  let user: User | null = null
  
  if (userId) {
    // If userId is provided, we're fetching someone else's profile
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    
    if (error) {
      console.error('Error fetching user profile:', error)
      return null
    }
    
    return data
  } else {
    // Get current user and their profile
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !authUser) {
      console.error('Error getting authenticated user:', authError)
      return null
    }
    
    user = authUser
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    
    if (error) {
      console.error('Error fetching user profile:', error)
      // If profile doesn't exist, create it
      if (error.code === 'PGRST116') {
        const newProfile = await createUserProfile(user)
        return newProfile
      }
      return null
    }
    
    return data
  }
}

export async function createUserProfile(user: User): Promise<UserProfile | null> {
  const supabase = await createClient()
  
  const profileData = {
    id: user.id,
    email: user.email!,
    full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
    avatar_url: user.user_metadata?.avatar_url || null,
    points_balance: 0,
    sustainability_score: 0,
    total_swaps: 0
  }
  
  const { data, error } = await supabase
    .from('profiles')
    .insert(profileData)
    .select()
    .single()
  
  if (error) {
    console.error('Error creating user profile:', error)
    return null
  }
  
  return data
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Omit<UserProfile, 'id' | 'email' | 'joined_at' | 'updated_at'>>
): Promise<UserProfile | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single()
  
  if (error) {
    console.error('Error updating user profile:', error)
    return null
  }
  
  return data
}

export async function getUserStats(userId: string) {
  const supabase = await createClient()
  
  // Get user's items count
  const { count: itemsCount } = await supabase
    .from('items')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
  
  // Get user's active listings
  const { count: activeListings } = await supabase
    .from('items')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('status', 'available')
  
  // Get user's completed swaps (sold/traded items)
  const { count: completedSwaps } = await supabase
    .from('items')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .in('status', ['sold', 'traded'])
  
  return {
    totalItems: itemsCount || 0,
    activeListings: activeListings || 0,
    completedSwaps: completedSwaps || 0
  }
}
