import { useEffect, useState } from 'react';
import { Node } from 'reactflow';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

interface NodeConfigPanelProps {
  selectedNode: Node | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateNode: (id: string, data: any) => void;
  onDeleteNode: (id: string) => void;
}

export default function NodeConfigPanel({ selectedNode, isOpen, onClose, onUpdateNode, onDeleteNode }: NodeConfigPanelProps) {
  const [label, setLabel] = useState('');
  const [content, setContent] = useState('');
  const [inputType, setInputType] = useState('text');

  useEffect(() => {
    if (selectedNode) {
      setLabel(selectedNode.data.label || '');
      setContent(selectedNode.data.content || '');
      setInputType(selectedNode.data.inputType || 'text');
    }
  }, [selectedNode]);

  const handleSave = () => {
    if (!selectedNode) return;
    
    const useLLMCheckbox = document.getElementById('useLLM') as HTMLInputElement
    
    const newData = {
      ...selectedNode.data,
      label,
      content,
      inputType: selectedNode.type === 'user_input' ? inputType : undefined,
      useLLM: selectedNode.type === 'message' ? useLLMCheckbox?.checked : undefined,
    };
    
    onUpdateNode(selectedNode.id, newData);
    onClose();
  };

  const handleDelete = () => {
    if (!selectedNode) return;
    onDeleteNode(selectedNode.id);
    onClose();
  }

  if (!selectedNode) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Edit Node: {selectedNode.type}</SheetTitle>
          <SheetDescription>
            Configure the properties for this step in the conversation.
          </SheetDescription>
        </SheetHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="label">Label (Internal Name)</Label>
            <Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} />
          </div>

          {selectedNode.type === 'message' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="content">Message Content</Label>
                <Textarea 
                  id="content" 
                  value={content} 
                  onChange={(e) => setContent(e.target.value)} 
                  rows={5}
                  placeholder="What should the AI say?"
                />
                <p className="text-xs text-muted-foreground">
                  This content will be used as context for the AI if LLM is enabled.
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="useLLM"
                  defaultChecked={selectedNode.data.useLLM !== false}
                  className="rounded"
                />
                <Label htmlFor="useLLM" className="text-sm font-normal">
                  Use AI (LLM) for dynamic responses
                </Label>
              </div>
            </>
          )}

          {selectedNode.type === 'user_input' && (
            <div className="space-y-2">
              <Label htmlFor="inputType">Input Type</Label>
              <Select value={inputType} onValueChange={setInputType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Free Text</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="choice">Multiple Choice (TODO)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex justify-between pt-4">
            <Button variant="destructive" onClick={handleDelete}>Delete Node</Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
