import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

async function createCheckoutSession(sessionAiId: string, userId: string) {
  'use server'
  
  const supabase = await createClient()
  
  // Get session details
  const { data: session } = await supabase
    .from('session_ais')
    .select('*')
    .eq('id', sessionAiId)
    .single()
  
  if (!session) {
    return { error: 'Session not found' }
  }
  
  // For free sessions, create purchase directly
  if (session.price_cents === 0) {
    const { error } = await supabase
      .from('purchases')
      .insert({
        user_id: userId,
        session_ai_id: sessionAiId,
        amount_cents: 0,
        currency: session.currency || 'usd',
        status: 'completed'
      })
    
    if (error) {
      return { error: error.message }
    }
    
    redirect(`/dashboard/learner/chat/${sessionAiId}`)
  }
  
  // For paid sessions, redirect to Stripe (mock for now)
  // In production, use Stripe API to create checkout session
  return { message: 'Stripe integration pending' }
}

export default async function CheckoutPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: session } = await supabase
    .from('session_ais')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!session) {
    notFound()
  }

  // Check if already purchased
  const { data: existingPurchase } = await supabase
    .from('purchases')
    .select('id')
    .eq('user_id', user.id)
    .eq('session_ai_id', session.id)
    .single()

  if (existingPurchase) {
    redirect(`/dashboard/learner/chat/${session.id}`)
  }

  const handleCheckout = createCheckoutSession.bind(null, session.id, user.id)

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Checkout</CardTitle>
          <CardDescription>Complete your purchase to start learning</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-2">{session.title}</h3>
            <p className="text-sm text-muted-foreground mb-4">{session.short_description}</p>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Price</span>
              <span className="text-2xl font-bold">
                {session.price_cents > 0
                  ? `$${(session.price_cents / 100).toFixed(2)}`
                  : 'Free'}
              </span>
            </div>
          </div>

          <form action={handleCheckout}>
            <Button type="submit" size="lg" className="w-full">
              {session.price_cents > 0 ? 'Proceed to Payment' : 'Get Started'}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center">
            By proceeding, you agree to our Terms of Service and Privacy Policy.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
