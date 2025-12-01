import { Handle, Position } from 'reactflow';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

export default function MessageNode({ data }: { data: { label: string, content: string } }) {
  return (
    <Card className="w-64 border-blue-500 bg-blue-50">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-blue-500" />
      <CardHeader className="p-3 pb-0">
        <CardTitle className="text-sm font-bold text-blue-700">AI Message</CardTitle>
      </CardHeader>
      <CardContent className="p-3 text-xs">
        <div className="mb-1 font-semibold">{data.label}</div>
        <div className="text-gray-500 truncate">{data.content || 'No content'}</div>
      </CardContent>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-blue-500" />
    </Card>
  );
}
