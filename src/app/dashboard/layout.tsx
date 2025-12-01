import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { signout } from '@/app/(auth)/actions'
import { Button } from '@/components/ui/button'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Mock user for UI Demo if auth fails
  const mockUser = { id: 'mock-user-id', email: 'demo@example.com' }
  const currentUser = user || mockUser

  // if (!user) {
  //   redirect('/login')
  // }

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    profile = data
  } else {
    // Mock profile
    profile = {
      id: 'mock-user-id',
      display_name: 'Demo User',
      role: 'creator', // Set to creator to see all links
    }
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="w-full border-r bg-gray-50 md:w-64">
        <div className="flex h-16 items-center border-b px-6">
          <Link href="/dashboard" className="text-lg font-bold">
            Session AI
          </Link>
        </div>
        <nav className="space-y-1 p-4">
          <Link
            href="/dashboard"
            className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard/profile"
            className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100"
          >
            Profile
          </Link>
          {profile?.role === 'creator' && (
            <>
              <div className="mt-4 px-3 text-xs font-semibold text-gray-500 uppercase">
                Creator
              </div>
              <Link 
              href="/dashboard/creator/sessions" 
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
            >
              <span>📝 My Sessions</span>
            </Link>
            <Link 
              href="/dashboard/creator/analytics" 
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
            >
              <span>📊 Analytics</span>
            </Link>
            </>
          )}
          <div className="mt-4 px-3 text-xs font-semibold text-gray-500 uppercase">
            Learner
          </div>
          <Link
            href="/dashboard/learner/library"
            className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100"
          >
            My Library
          </Link>
          <Link
            href="/dashboard/learner/marketplace"
            className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-gray-100"
          >
            Marketplace
          </Link>
          
          <div className="mt-8 border-t pt-4">
            <form action={signout}>
              <Button variant="ghost" className="w-full justify-start px-3">
                Sign Out
              </Button>
            </form>
          </div>
        </nav>
      </aside>
      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  )
}
