import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import ChatInterface from '@/components/chat/chat-interface'

export default async function ChatPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get session details
  const { data: session } = await supabase
    .from('session_ais')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!session) {
    notFound()
  }

  // Check if user has purchased this session
  const { data: purchase } = await supabase
    .from('purchases')
    .select('id')
    .eq('user_id', user.id)
    .eq('session_ai_id', session.id)
    .single()

  if (!purchase && session.price_cents > 0) {
    redirect(`/dashboard/learner/marketplace/${session.id}`)
  }

  // Get or create chat session
  let { data: chatSession } = await supabase
    .from('chat_sessions')
    .select('*')
    .eq('user_id', user.id)
    .eq('session_ai_id', session.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (!chatSession) {
    const { data: newChatSession } = await supabase
      .from('chat_sessions')
      .insert({
        user_id: user.id,
        session_ai_id: session.id,
        title: `Chat with ${session.title}`,
      })
      .select()
      .single()
    
    chatSession = newChatSession
  }

  if (!chatSession) {
    return <div>Failed to create chat session</div>
  }

  // Get chat messages
  const { data: messages } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('chat_session_id', chatSession.id)
    .order('created_at', { ascending: true })

  return (
    <div className="h-[calc(100vh-120px)]">
      <ChatInterface
        sessionAi={session}
        chatSession={chatSession}
        initialMessages={messages || []}
      />
    </div>
  )
}
