import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

export default async function SessionDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: session } = await supabase
    .from('session_ais')
    .select('*')
    .eq('id', params.id)
    .eq('status', 'published')
    .single()

  if (!session) {
    notFound()
  }

  // Check if user has purchased
  let hasPurchased = false
  if (user) {
    const { data: purchase } = await supabase
      .from('purchases')
      .select('id')
      .eq('user_id', user.id)
      .eq('session_ai_id', session.id)
      .single()
    
    hasPurchased = !!purchase
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/dashboard/learner/marketplace">
          <Button variant="outline">← Back to Marketplace</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1 flex-1">
              <CardTitle className="text-3xl">{session.title}</CardTitle>
              <CardDescription>{session.short_description}</CardDescription>
            </div>
            <div className="text-right">
              {session.price_cents > 0 ? (
                <div className="text-3xl font-bold">${(session.price_cents / 100).toFixed(2)}</div>
              ) : (
                <Badge variant="outline" className="text-lg">Free</Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {session.description || 'No detailed description available.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {session.language && (
              <div>
                <h4 className="font-semibold text-sm">Language</h4>
                <p className="text-muted-foreground capitalize">{session.language}</p>
              </div>
            )}
            {session.level && (
              <div>
                <h4 className="font-semibold text-sm">Level</h4>
                <p className="text-muted-foreground capitalize">{session.level}</p>
              </div>
            )}
          </div>

          {session.tags && session.tags.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-2">Tags</h4>
              <div className="flex flex-wrap gap-2">
                {session.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t">
            {hasPurchased ? (
              <Link href={`/dashboard/learner/chat/${session.id}`}>
                <Button size="lg" className="w-full">Start Learning</Button>
              </Link>
            ) : (
              <Link href={`/dashboard/learner/checkout/${session.id}`}>
                <Button size="lg" className="w-full">
                  {session.price_cents > 0 ? 'Purchase Now' : 'Start for Free'}
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
