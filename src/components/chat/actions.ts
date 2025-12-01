'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function sendMessage(chatSessionId: string, content: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Verify chat session belongs to user
  const { data: chatSession } = await supabase
    .from('chat_sessions')
    .select('*')
    .eq('id', chatSessionId)
    .eq('user_id', user.id)
    .single()

  if (!chatSession) {
    return { error: 'Chat session not found' }
  }

  // Insert user message
  await supabase
    .from('chat_messages')
    .insert({
      chat_session_id: chatSessionId,
      role: 'user',
      content,
    })

  // Get the current flow and nodes
  const { data: flow } = await supabase
    .from('session_ai_flows')
    .select(`
      *,
      session_ai_flow_nodes (*),
      session_ai_flow_edges (*)
    `)
    .eq('session_ai_id', chatSession.session_ai_id)
    .single()

  let responseContent = ''
  let nextNodeId: string | null = null
  let currentNodeId: string | null | undefined = chatSession.current_node_id

  if (flow && flow.session_ai_flow_nodes) {
    // Get current node from chat session state or find start node
    if (!currentNodeId) {
      // Find the first node (start node) - the one with no incoming edges
      const allTargetNodeIds = new Set(
        flow.session_ai_flow_edges?.map((e: any) => e.target_node_id) || []
      )
      const startNode = flow.session_ai_flow_nodes.find(
        (n: any) => !allTargetNodeIds.has(n.id)
      )
      currentNodeId = startNode?.id
    }

    if (currentNodeId) {
      const currentNode = flow.session_ai_flow_nodes.find(
        (n: any) => n.id === currentNodeId
      )

      if (currentNode) {
        // Process based on node type
        const nodeConfig = currentNode.config as any
        
        if (currentNode.type === 'message') {
          // AI message node - use LLM if enabled, otherwise use static content
          const messageContent = nodeConfig?.content || 'No content configured for this step.'
          
          // Check if LLM should be used (if OPENAI_API_KEY is set)
          const useLLM = !!process.env.OPENAI_API_KEY && nodeConfig?.useLLM !== false
          
          if (useLLM) {
            try {
              const { generateLLMResponse } = await import('@/lib/llm')
              
              // Get recent conversation history (last 5 messages)
              const { data: recentMessages } = await supabase
                .from('chat_messages')
                .select('role, content')
                .eq('chat_session_id', chatSessionId)
                .order('created_at', { ascending: false })
                .limit(5)
              
              const conversationHistory = (recentMessages || [])
                .reverse()
                .filter((m: any) => m.role !== 'system')
                .map((m: any) => ({ role: m.role, content: m.content }))
              
              // Use the message content as system prompt/context
              const systemPrompt = `You are a helpful AI tutor in a learning session. 
The current lesson step is: "${messageContent}"

Please provide a helpful and engaging response based on this context and the user's message. 
Keep your response concise (2-3 sentences) and educational.`
              
              responseContent = await generateLLMResponse({
                systemPrompt,
                userMessage: content,
                conversationHistory,
              })
            } catch (error) {
              console.error('LLM error, falling back to static content:', error)
              responseContent = messageContent
            }
          } else {
            responseContent = messageContent
          }
          
          // Find next node
          const outgoingEdge = flow.session_ai_flow_edges?.find(
            (e: any) => e.source_node_id === currentNodeId
          )
          if (outgoingEdge) {
            nextNodeId = outgoingEdge.target_node_id
          }
        } else if (currentNode.type === 'user_input') {
          // User input node - acknowledge input and move to next
          responseContent = `Thank you for your response: "${content}". Let's continue...`
          
          // Find next node
          const outgoingEdge = flow.session_ai_flow_edges?.find(
            (e: any) => e.source_node_id === currentNodeId
          )
          if (outgoingEdge) {
            nextNodeId = outgoingEdge.target_node_id
          }
        }
      }
    }
  }

  // Fallback to mock response if no flow or error
  if (!responseContent) {
    responseContent = 'Thank you for your message. This session does not have a flow configured yet.'
  }

  // Insert assistant response
  await supabase
    .from('chat_messages')
    .insert({
      chat_session_id: chatSessionId,
      role: 'assistant',
      content: responseContent,
    })

  // Update chat session with next node
  const progressState = (chatSession.progress_state as any) || {}
  const completedNodes = (progressState.completedNodes as string[]) || []
  
  await supabase
    .from('chat_sessions')
    .update({ 
      last_message_at: new Date().toISOString(),
      current_node_id: nextNodeId,
      progress_state: {
        ...progressState,
        lastNode: currentNodeId || null,
        completedNodes: currentNodeId 
          ? [...completedNodes, currentNodeId].filter(Boolean)
          : completedNodes
      }
    })
    .eq('id', chatSessionId)

  // Fetch all messages
  const { data: messages } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('chat_session_id', chatSessionId)
    .order('created_at', { ascending: true })

  revalidatePath(`/dashboard/learner/chat/${chatSession.session_ai_id}`)
  
  return { messages }
}
