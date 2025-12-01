import { Handle, Position } from 'reactflow';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function UserInputNode({ data }: { data: { label: string, inputType: string } }) {
  return (
    <Card className="w-64 border-green-500 bg-green-50">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-green-500" />
      <CardHeader className="p-3 pb-0">
        <CardTitle className="text-sm font-bold text-green-700">User Input</CardTitle>
      </CardHeader>
      <CardContent className="p-3 text-xs">
        <div className="mb-1 font-semibold">{data.label}</div>
        <div className="text-gray-500">Type: {data.inputType || 'Text'}</div>
      </CardContent>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-green-500" />
    </Card>
  );
}
