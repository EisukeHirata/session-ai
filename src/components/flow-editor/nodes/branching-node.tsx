import { Handle, Position } from 'reactflow';

export default function BranchingNode({ data }: any) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-green-50 border-2 border-green-500 min-w-[150px]">
      <Handle type="target" position={Position.Top} />
      <div className="font-bold">🔀 Branch</div>
      <div className="text-xs text-gray-500">{data.label || 'Conditional'}</div>
      <Handle type="source" position={Position.Bottom} id="true" style={{ left: '33%' }} />
      <Handle type="source" position={Position.Bottom} id="false" style={{ left: '66%' }} />
    </div>
  );
}
