import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'

export default async function CreatorSessionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let sessions = []
  if (user) {
    const { data } = await supabase
      .from('session_ais')
      .select('*')
      .eq('creator_id', user.id)
      .order('created_at', { ascending: false })
    sessions = data || []
  } else {
    // Mock sessions
    sessions = [
      {
        id: 'mock-session-1',
        title: 'Python for Beginners',
        short_description: 'Learn Python basics through chat.',
        status: 'published',
        price_cents: 1000,
      },
      {
        id: 'mock-session-2',
        title: 'Startup Ideas',
        short_description: 'Brainstorm startup ideas with AI.',
        status: 'draft',
        price_cents: 0,
      }
    ]
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Sessions</h1>
        <Link href="/dashboard/creator/sessions/new">
          <Button>Create New Session</Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sessions?.map((session) => (
          <Card key={session.id}>
            <CardHeader>
              <CardTitle>{session.title}</CardTitle>
              <CardDescription>{session.short_description || 'No description'}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                Status: <span className="capitalize font-medium text-foreground">{session.status}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                Price: {session.price_cents > 0 ? `$${(session.price_cents / 100).toFixed(2)}` : 'Free'}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Link href={`/dashboard/creator/sessions/${session.id}/edit`}>
                <Button variant="outline" size="sm">Edit Details</Button>
              </Link>
              <Link href={`/dashboard/creator/sessions/${session.id}/flow`}>
                <Button size="sm">Edit Flow</Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
        {sessions?.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            You haven't created any sessions yet.
          </div>
        )}
      </div>
    </div>
  )
}
