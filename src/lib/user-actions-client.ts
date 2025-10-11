import { createClient } from '@/lib/supabase/client'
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

export async function getUserProfileClient(): Promise<UserProfile | null> {
  const supabase = createClient()
  
  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    console.error('Error getting authenticated user:', authError)
    return null
  }
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  
  if (error) {
    console.error('Error fetching user profile:', error)
    // If profile doesn't exist, create it
    if (error.code === 'PGRST116') {
      const newProfile = await createUserProfileClient(user)
      return newProfile
    }
    return null
  }
  
  return data
}

export async function createUserProfileClient(user: User): Promise<UserProfile | null> {
  const supabase = createClient()
  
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

export async function updateUserProfileClient(
  userId: string,
  updates: Partial<Omit<UserProfile, 'id' | 'email' | 'joined_at' | 'updated_at'>>
): Promise<UserProfile | null> {
  const supabase = createClient()
  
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
