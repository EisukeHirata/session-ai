import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default async function MarketplacePage() {
  const supabase = await createClient()

  // Fetch published sessions
  const { data: sessions } = await supabase
    .from('session_ais')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Marketplace</h1>
          <p className="text-muted-foreground">Discover AI learning sessions</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sessions?.map((session) => (
          <Card key={session.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="line-clamp-1">{session.title}</CardTitle>
                {session.price_cents > 0 ? (
                  <Badge variant="secondary">${(session.price_cents / 100).toFixed(2)}</Badge>
                ) : (
                  <Badge variant="outline">Free</Badge>
                )}
              </div>
              <CardDescription className="line-clamp-2">
                {session.short_description || 'No description'}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="space-y-2 text-sm">
                {session.language && (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Language:</span>
                    <span className="capitalize">{session.language}</span>
                  </div>
                )}
                {session.level && (
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Level:</span>
                    <span className="capitalize">{session.level}</span>
                  </div>
                )}
                {session.tags && session.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {session.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Link href={`/dashboard/learner/marketplace/${session.id}`} className="w-full">
                <Button className="w-full">View Details</Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
        {sessions?.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No sessions available yet. Check back soon!
          </div>
        )}
      </div>
    </div>
  )
}
