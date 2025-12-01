import { createClient } from '@/lib/supabase/server'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return <div>Please log in</div>
  }

  // Get creator's sessions
  const { data: sessions } = await supabase
    .from('session_ais')
    .select('id, title')
    .eq('creator_id', user.id)

  const sessionIds = sessions?.map(s => s.id) || []

  // Get purchase data
  const { data: purchases } = await supabase
    .from('purchases')
    .select('*, session_ais(title)')
    .in('session_ai_id', sessionIds)
    .order('created_at', { ascending: false })

  // Calculate statistics
  const totalRevenue = purchases?.reduce((sum, p) => sum + (p.amount_cents || 0), 0) || 0
  const totalSales = purchases?.length || 0
  const avgSaleValue = totalSales > 0 ? totalRevenue / totalSales : 0

  // Group by session
  const salesBySession = new Map<string, { title: string; count: number; revenue: number }>()
  purchases?.forEach((p: any) => {
    const sessionId = p.session_ai_id
    const existing = salesBySession.get(sessionId)
    if (existing) {
      existing.count++
      existing.revenue += p.amount_cents || 0
    } else {
      salesBySession.set(sessionId, {
        title: p.session_ais?.title || 'Unknown',
        count: 1,
        revenue: p.amount_cents || 0,
      })
    }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">Track your sales performance</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(totalRevenue / 100).toFixed(2)}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSales}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Sale Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(avgSaleValue / 100).toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Sales by Session */}
      <Card>
        <CardHeader>
          <CardTitle>Sales by Session</CardTitle>
          <CardDescription>Performance breakdown for each session</CardDescription>
        </CardHeader>
        <CardContent>
          {salesBySession.size > 0 ? (
            <div className="space-y-4">
              {Array.from(salesBySession.entries()).map(([sessionId, data]) => (
                <div key={sessionId} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <div className="font-medium">{data.title}</div>
                    <div className="text-sm text-muted-foreground">{data.count} sales</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">${(data.revenue / 100).toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No sales yet</p>
          )}
        </CardContent>
      </Card>

      {/* Recent Sales */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Sales</CardTitle>
          <CardDescription>Your latest transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {purchases && purchases.length > 0 ? (
            <div className="space-y-3">
              {purchases.slice(0, 10).map((purchase: any) => (
                <div key={purchase.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <div>
                    <div className="font-medium text-sm">{purchase.session_ais?.title || 'Unknown'}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(purchase.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={purchase.status === 'completed' ? 'default' : 'secondary'}>
                      {purchase.status}
                    </Badge>
                    <span className="font-medium">${(purchase.amount_cents / 100).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No sales yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
