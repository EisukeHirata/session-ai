'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const displayName = formData.get('display_name') as string
  const bio = formData.get('bio') as string
  const role = formData.get('role') as 'learner' | 'creator' | 'admin'

  const { error } = await supabase
    .from('profiles')
    .update({
      display_name: displayName,
      bio: bio,
      role: role,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { message: 'Profile updated successfully' }
}
