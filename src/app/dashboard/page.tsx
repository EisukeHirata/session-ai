import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    profile = data
  } else {
    profile = { display_name: 'Demo User' }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Welcome back, {profile?.display_name || 'User'}!</h1>
      <p className="text-muted-foreground">
        Select an option from the sidebar to get started.
      </p>
    </div>
  )
}
