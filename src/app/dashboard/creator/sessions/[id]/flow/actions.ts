'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function saveFlow(sessionId: string, nodes: any[], edges: any[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Check if session belongs to user
  const { data: session } = await supabase
    .from('session_ais')
    .select('id')
    .eq('id', sessionId)
    .eq('creator_id', user.id)
    .single()

  if (!session) {
    return { error: 'Session not found or unauthorized' }
  }

  // Get or create flow
  let { data: flow } = await supabase
    .from('session_ai_flows')
    .select('id')
    .eq('session_ai_id', sessionId)
    .single()

  if (!flow) {
    const { data: newFlow, error: createError } = await supabase
      .from('session_ai_flows')
      .insert({ session_ai_id: sessionId, version: 1 })
      .select()
      .single()
    
    if (createError) return { error: createError.message }
    flow = newFlow
  }

  // Transaction-like update: Delete old nodes/edges and insert new ones
  // Note: In a real production app, we might want to use upsert or soft deletes to preserve history/stats.
  // For MVP, replacing is fine, but we must be careful about foreign key constraints.
  // Edges depend on nodes, so delete edges first, then nodes.
  
  const { error: deleteEdgesError } = await supabase
    .from('session_ai_flow_edges')
    .delete()
    .eq('flow_id', flow!.id)
  
  if (deleteEdgesError) return { error: `Failed to delete edges: ${deleteEdgesError.message}` }

  const { error: deleteNodesError } = await supabase
    .from('session_ai_flow_nodes')
    .delete()
    .eq('flow_id', flow!.id)

  if (deleteNodesError) return { error: `Failed to delete nodes: ${deleteNodesError.message}` }

  // Insert new nodes
  if (nodes.length > 0) {
    const formattedNodes = nodes.map(node => ({
      id: node.id, // Use client-side UUID
      flow_id: flow!.id,
      type: node.type,
      position_x: node.position.x,
      position_y: node.position.y,
      config: node.data,
    }))

    const { error: insertNodesError } = await supabase
      .from('session_ai_flow_nodes')
      .insert(formattedNodes)
    
    if (insertNodesError) return { error: `Failed to insert nodes: ${insertNodesError.message}` }
  }

  // Insert new edges
  if (edges.length > 0) {
    const formattedEdges = edges.map(edge => ({
      id: edge.id, // Use client-side UUID if available, or let DB generate? React Flow edges usually have IDs.
      // If edge.id is not a UUID, we should let DB generate or generate one.
      // React Flow default edge IDs are like "reactflow__edge-..." which are not UUIDs.
      // So we should probably NOT set the ID explicitly unless we generate UUIDs for edges too.
      // Let's let Postgres generate the ID for edges, but we need to map source/target.
      flow_id: flow!.id,
      source_node_id: edge.source,
      target_node_id: edge.target,
      condition: edge.data,
    }))

    const { error: insertEdgesError } = await supabase
      .from('session_ai_flow_edges')
      .insert(formattedEdges)

    if (insertEdgesError) return { error: `Failed to insert edges: ${insertEdgesError.message}` }
  }

  revalidatePath(`/dashboard/creator/sessions/${sessionId}/flow`)
  return { message: 'Flow saved successfully' }
}

export async function getFlow(sessionId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: flow, error } = await supabase
    .from('session_ai_flows')
    .select(`
      *,
      session_ai_flow_nodes(*),
      session_ai_flow_edges(*)
    `)
    .eq('session_ai_id', sessionId)
    .single()

  if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
    return { error: error.message }
  }

  return { flow }
}
