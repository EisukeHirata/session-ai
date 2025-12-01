import { createClient } from '@/lib/supabase/server'
import ProfileForm from '@/components/profile-form'

export default async function ProfilePageWrapper() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user?.id!)
    .single()

  if (!profile) {
    return <div>Profile not found</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Profile</h1>
      <ProfileForm profile={profile} />
    </div>
  )
}
