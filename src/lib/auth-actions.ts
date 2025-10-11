'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { db } from '@/lib/database'

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    console.error('Sign in error:', error.message)
    redirect('/auth/login?error=Could not authenticate user')
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    options: {
      data: {
        full_name: formData.get('full_name') as string,
      }
    }
  }

  const { error } = await supabase.auth.signUp(data)

  if (error) {
    console.error('Sign up error:', error.message)
    redirect('/auth/signup?error=Could not authenticate user')
  }

  redirect('/auth/signup?success=Check your email to confirm your account')
}

export async function signOut() {
  const supabase = await createClient()

  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error('Sign out error:', error.message)
    redirect('/error')
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function getCurrentUser() {
  const supabase = await createClient()
  
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    return null
  }

  // Get user profile from database
  try {
    const profile = await db.getProfile(user.id)
    return { ...user, profile }
  } catch (error) {
    console.error('Error fetching user profile:', error)
    return user
  }
}

export async function updateUserProfile(userId: string, updates: {
  full_name?: string
  location?: string
  bio?: string
  avatar_url?: string
}) {
  try {
    const profile = await db.updateProfile(userId, updates)
    return { success: true, profile }
  } catch (error) {
    console.error('Error updating profile:', error)
    return { success: false, error: 'Failed to update profile' }
  }
}

export async function loginWithProvider(provider: 'google' | 'github' | 'discord') {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  })

  if (error) {
    console.error('OAuth sign in error:', error.message)
    redirect('/auth/login?error=Could not authenticate with provider')
  }

  if (data.url) {
    redirect(data.url)
  }
}
