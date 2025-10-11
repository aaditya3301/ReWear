'use server'

import { createClient } from './supabase/server'
import { getCurrentUser } from './auth-actions'
import { redirect } from 'next/navigation'
import { db } from './database'

export async function createStorageBucketItem(itemData: {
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
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from('storage_bucket')
      .insert([{
        ...itemData,
        user_id: user.id,
        status: itemData.status || 'active',
        is_swappable: itemData.is_swappable !== false
      }])
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      throw error
    }
    
    return { success: true, item: data }
  } catch (error) {
    console.error('Error creating storage bucket item:', error)
    return { success: false, error: 'Failed to create item' }
  }
}

export async function getStorageBucketItems(options?: {
  limit?: number
  offset?: number
  status?: string
  category_id?: string
}) {
  try {
    const items = await db.getStorageBucketItems({
      ...options,
      status: options?.status || 'active'
    })
    
    return { success: true, items }
  } catch (error) {
    console.error('Error fetching storage bucket items:', error)
    return { success: false, error: 'Failed to fetch items' }
  }
}

export async function getUserStorageBucketItems() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  try {
    const items = await db.getUserStorageBucketItems(user.id)
    
    return { success: true, items }
  } catch (error) {
    console.error('Error fetching user storage bucket items:', error)
    return { success: false, error: 'Failed to fetch items' }
  }
}

export async function updateStorageBucketItem(itemId: string, updates: {
  title?: string
  description?: string
  category_id?: string
  size?: string
  condition?: string
  location?: string
  points_value?: number
  status?: 'pending' | 'active' | 'swapped' | 'rejected'
  is_swappable?: boolean
}) {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  try {
    const item = await db.updateStorageBucketItem(itemId, updates)
    
    return { success: true, item }
  } catch (error) {
    console.error('Error updating storage bucket item:', error)
    return { success: false, error: 'Failed to update item' }
  }
}

export async function deleteStorageBucketItem(itemId: string) {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  try {
    await db.deleteStorageBucketItem(itemId)
    
    return { success: true }
  } catch (error) {
    console.error('Error deleting storage bucket item:', error)
    return { success: false, error: 'Failed to delete item' }
  }
}
