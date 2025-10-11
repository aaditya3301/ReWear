import { createClient } from '@/lib/supabase/client'

export interface ItemData {
  title: string
  description: string
  category_id: number
  size: string
  condition: string
  type: string
  tags: string[]
  points_value: number
  images: string[]
  main_image: string
}

export interface Item {
  id: string
  title: string
  description: string
  category_id: number
  size: string
  condition: string
  type: string
  tags: string[]
  points_value: number
  images: string[]
  main_image: string
  status: string
  user_id: string
  created_at: string
  updated_at: string
  // Joined data
  profiles?: {
    id: string
    full_name: string
    username: string
    avatar_url: string
    location: string
  }
  categories?: {
    id: number
    name: string
  }
}

export async function getAllItems(): Promise<Item[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('items')
    .select(`
      *,
      profiles (
        id,
        full_name,
        username,
        avatar_url,
        location
      ),
      categories (
        id,
        name
      )
    `)
    .eq('status', 'available')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching items:', error)
    throw new Error(`Failed to fetch items: ${error.message}`)
  }

  return data || []
}

export async function getItemsByCategory(categoryId: number): Promise<Item[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('items')
    .select(`
      *,
      profiles (
        id,
        full_name,
        username,
        avatar_url,
        location
      ),
      categories (
        id,
        name
      )
    `)
    .eq('status', 'available')
    .eq('category_id', categoryId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching items by category:', error)
    throw new Error(`Failed to fetch items: ${error.message}`)
  }

  return data || []
}

export async function searchItems(query: string): Promise<Item[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('items')
    .select(`
      *,
      profiles (
        id,
        full_name,
        username,
        avatar_url,
        location
      ),
      categories (
        id,
        name
      )
    `)
    .eq('status', 'available')
    .or(`title.ilike.%${query}%,description.ilike.%${query}%,tags.cs.{${query}}`)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error searching items:', error)
    throw new Error(`Failed to search items: ${error.message}`)
  }

  return data || []
}

export async function createItemClient(itemData: ItemData) {
  const supabase = createClient()

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    throw new Error('You must be logged in to create an item')
  }

  const { data, error } = await supabase
    .from('items')
    .insert({
      ...itemData,
      user_id: user.id,
      status: 'available'
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating item:', error)
    throw new Error(`Failed to create item: ${error.message}`)
  }

  return data
}

export async function getCategoriesClient() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  if (error) {
    console.error('Error fetching categories:', error)
    throw new Error(`Failed to fetch categories: ${error.message}`)
  }

  return data || []
}
