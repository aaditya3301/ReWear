import { createClient } from '@/lib/supabase/client'
import { getCurrentUser } from './auth-actions'

export const STORAGE_BUCKET = 'item-images'

export async function uploadImages(files: File[]): Promise<string[]> {
  const supabase = createClient()
  
  // Get current user for folder organization
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('User must be authenticated to upload images')
  }

  const uploadPromises = files.map(async (file, index) => {
    // Create unique filename with user folder
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}_${index}.${fileExt}`
    const filePath = `${user.id}/${fileName}` // Use user ID as folder name for RLS

    // Upload file
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (uploadError) {
      console.error('Storage upload error:', uploadError)
      throw new Error(`Failed to upload image ${index + 1}: ${uploadError.message}`)
    }

    // Get public URL
    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath)
    return data.publicUrl
  })

  try {
    return await Promise.all(uploadPromises)
  } catch (error) {
    console.error('Error uploading images:', error)
    throw error
  }
}

export function getPublicUrl(path: string): string {
  const supabase = createClient()
  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export async function deleteFile(path: string): Promise<boolean> {
  const supabase = createClient()
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([path])
  
  if (error) {
    console.error('Error deleting file:', error)
    return false
  }
  
  return true
}
