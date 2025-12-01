import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default async function LibraryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return <div>Please log in to view your library.</div>
  }

  // Fetch user's purchases with session details
  const { data: purchases } = await supabase
    .from('purchases')
    .select(`
      *,
      session_ais (*)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Library</h1>
        <p className="text-muted-foreground">Your purchased learning sessions</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {purchases?.map((purchase: any) => {
          const session = purchase.session_ais
          if (!session) return null
          
          return (
            <Card key={purchase.id}>
              <CardHeader>
                <CardTitle className="line-clamp-1">{session.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {session.short_description || 'No description'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Purchased {new Date(purchase.created_at).toLocaleDateString()}
                </div>
              </CardContent>
              <CardFooter>
                <Link href={`/dashboard/learner/chat/${session.id}`} className="w-full">
                  <Button className="w-full">Continue Learning</Button>
                </Link>
              </CardFooter>
            </Card>
          )
        })}
        {purchases?.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground mb-4">You haven't purchased any sessions yet.</p>
            <Link href="/dashboard/learner/marketplace">
              <Button>Browse Marketplace</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
