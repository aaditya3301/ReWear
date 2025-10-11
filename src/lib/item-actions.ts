import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function createItem(formData: FormData) {
  const supabase = await createClient()

  // Get user
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect('/login')
  }

  // Extract form data
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const category_id = formData.get('category_id') as string
  const size = formData.get('size') as string
  const condition = formData.get('condition') as string
  const type = formData.get('type') as string
  const tags = formData.get('tags') as string
  const points_value = parseInt(formData.get('points_value') as string)
  const images = formData.get('images') as string
  const main_image = formData.get('main_image') as string

  // Validate required fields
  if (!title || !description || !category_id || !size || !condition || !type) {
    throw new Error('All required fields must be filled')
  }

  // Parse images
  let imageUrls: string[] = []
  if (images) {
    try {
      imageUrls = JSON.parse(images)
    } catch (error) {
      console.error('Error parsing images:', error)
    }
  }

  // Insert item
  const { data, error } = await supabase
    .from('items')
    .insert({
      title,
      description,
      category_id: parseInt(category_id),
      size,
      condition,
      type,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      points_value: points_value || 0,
      images: imageUrls,
      main_image,
      user_id: user.id,
      status: 'available'
    })
    .select()
    .single()

  if (error) {
    console.error('Database error creating item:', error)
    throw new Error(`Failed to create item: ${error.message}`)
  }

  return data
}

export async function getCategories() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  if (error) {
    console.error('Database error fetching categories:', error)
    throw new Error(`Failed to fetch categories: ${error.message}`)
  }

  return data || []
}
