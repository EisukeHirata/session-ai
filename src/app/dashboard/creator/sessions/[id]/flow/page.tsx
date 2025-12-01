import { createClient } from '@/lib/supabase/server'
import FlowEditor from '@/components/flow-editor/flow-editor'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function FlowEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  
  let session = null
  const { data } = await supabase
    .from('session_ais')
    .select('*')
    .eq('id', id)
    .single()
  
  session = data

  if (!session && id?.startsWith('mock-session')) {
    session = {
      id: id,
      title: id === 'mock-session-1' ? 'Python for Beginners' : 'Startup Ideas',
    }
  }

  if (!session) {
    return <div>Session not found</div>
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Flow Editor: {session.title}</h1>
          <p className="text-sm text-muted-foreground">Design the conversation flow for your AI session.</p>
        </div>
        <div className="space-x-2">
          <Link href="/dashboard/creator/sessions">
            <Button variant="outline">Back</Button>
          </Link>
          <Button>Save Flow</Button>
        </div>
      </div>
      
      <div className="flex-1 min-h-[600px] border rounded-lg overflow-hidden">
        <FlowEditor sessionId={id} />
      </div>
    </div>
  )
}
