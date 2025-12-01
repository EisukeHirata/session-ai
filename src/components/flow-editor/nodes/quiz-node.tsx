import { Handle, Position } from 'reactflow';

export default function QuizNode({ data }: any) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-purple-50 border-2 border-purple-500 min-w-[150px]">
      <Handle type="target" position={Position.Top} />
      <div className="font-bold">❓ Quiz</div>
      <div className="text-xs text-gray-500">{data.label || 'Question'}</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
