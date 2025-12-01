'use client'

import { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Node,
  Edge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  NodeTypes,
  Panel,
  useReactFlow,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { v4 as uuidv4 } from 'uuid';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { saveFlow, getFlow } from '@/app/dashboard/creator/sessions/[id]/flow/actions';

import MessageNode from './nodes/message-node';
import UserInputNode from './nodes/user-input-node';
import BranchingNode from './nodes/branching-node';
import QuizNode from './nodes/quiz-node';
import NodeConfigPanel from './node-config-panel';

const nodeTypes: NodeTypes = {
  message: MessageNode,
  user_input: UserInputNode,
  branching: BranchingNode,
  quiz: QuizNode,
};

function FlowEditorContent({ sessionId }: { sessionId: string }) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const { setViewport } = useReactFlow();

  // Load initial flow
  useEffect(() => {
    async function load() {
      const { flow, error } = await getFlow(sessionId);
      if (error) {
        toast.error('Failed to load flow');
        return;
      }
      
      if (flow && flow.session_ai_flow_nodes) {
        const loadedNodes = flow.session_ai_flow_nodes.map((n: any) => ({
          id: n.id,
          type: n.type,
          position: { x: n.position_x, y: n.position_y },
          data: n.config,
        }));
        setNodes(loadedNodes);

        if (flow.session_ai_flow_edges) {
          const loadedEdges = flow.session_ai_flow_edges.map((e: any) => ({
            id: e.id,
            source: e.source_node_id,
            target: e.target_node_id,
            data: e.condition,
          }));
          setEdges(loadedEdges);
        }
      } else {
        // Default start node if empty
        setNodes([
          {
            id: uuidv4(),
            type: 'message',
            position: { x: 250, y: 50 },
            data: { label: 'Start', content: 'Welcome to the session!' },
          },
        ]);
      }
    }
    load();
  }, [sessionId, setViewport]);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  );
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  );
  const onConnect: OnConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [],
  );

  const onAddNode = (type: string) => {
    const newNode: Node = {
      id: uuidv4(),
      type,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { label: `New ${type}`, content: '' },
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const onSave = async () => {
    const result = await saveFlow(sessionId, nodes, edges);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Flow saved successfully');
    }
  };

  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onUpdateNode = (id: string, data: any) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return { ...node, data };
        }
        return node;
      })
    );
  };

  const onDeleteNode = (id: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds) => eds.filter((edge) => edge.source !== id && edge.target !== id));
  };

  return (
    <div className="h-full w-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background />
        <Controls />
        <Panel position="top-left" className="bg-white p-2 rounded shadow-md space-y-2">
          <div className="font-bold text-sm mb-2">Add Node</div>
          <div className="flex flex-col gap-2">
            <Button size="sm" variant="outline" onClick={() => onAddNode('message')}>💬 Message</Button>
            <Button size="sm" variant="outline" onClick={() => onAddNode('user_input')}>⌨️ User Input</Button>
            <Button size="sm" variant="outline" onClick={() => onAddNode('branching')}>🔀 Branch</Button>
            <Button size="sm" variant="outline" onClick={() => onAddNode('quiz')}>❓ Quiz</Button>
          </div>
        </Panel>
        <Panel position="top-right">
          <Button onClick={onSave}>Save Flow</Button>
        </Panel>
      </ReactFlow>
      <NodeConfigPanel 
        selectedNode={selectedNode} 
        isOpen={!!selectedNode} 
        onClose={() => setSelectedNode(null)}
        onUpdateNode={onUpdateNode}
        onDeleteNode={onDeleteNode}
      />
    </div>
  );
}

export default function FlowEditor({ sessionId }: { sessionId: string }) {
  return (
    <ReactFlowProvider>
      <FlowEditorContent sessionId={sessionId} />
    </ReactFlowProvider>
  );
}
