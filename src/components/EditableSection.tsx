"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Pencil, Check, X, Plus, Trash2 } from "lucide-react";

interface EditableSectionProps {
  title: string;
  content: any;
  type: "text" | "list" | "object";
  onSave: (content: any) => void;
}

export function EditableSection({ title, content, type, onSave }: EditableSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Focus the textarea when editing starts
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const handleSave = () => {
    onSave(editContent);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditContent(content);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      handleCancel();
    }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleSave();
    }
  };

  const renderContent = () => {
    if (isEditing) {
      switch (type) {
        case "text":
          return (
            <Textarea
              ref={textareaRef}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-h-[100px] mb-2"
            />
          );
        case "list":
          return (
            <div className="space-y-2 mb-2">
              {editContent.map((item: string, index: number) => (
                <div key={index} className="flex items-center">
                  <Input
                    value={item}
                    onChange={(e) => {
                      const newContent = [...editContent];
                      newContent[index] = e.target.value;
                      setEditContent(newContent);
                    }}
                    className="flex-1 mr-2"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const newContent = [...editContent];
                      newContent.splice(index, 1);
                      setEditContent(newContent);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditContent([...editContent, ""])}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Item
              </Button>
            </div>
          );
        default:
          return (
            <Textarea
              ref={textareaRef}
              value={typeof editContent === "object" ? JSON.stringify(editContent, null, 2) : editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-h-[100px] mb-2 font-mono text-sm"
            />
          );
      }
    } else {
      switch (type) {
        case "text":
          return <p className="text-gray-700 whitespace-pre-wrap">{content}</p>;
        case "list":
          return (
            <ul className="list-disc pl-5 space-y-1">
              {content.map((item: string, index: number) => (
                <li key={index} className="text-gray-700">{item}</li>
              ))}
            </ul>
          );
        default:
          return (
            <pre className="bg-gray-50 p-4 rounded-md overflow-x-auto text-sm">
              {typeof content === "object" ? JSON.stringify(content, null, 2) : content}
            </pre>
          );
      }
    }
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {isEditing ? (
          <div className="flex space-x-1">
            <Button variant="outline" size="sm" onClick={handleCancel}>
              <X className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleSave}>
              <Check className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
            <Pencil className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="border border-gray-200 rounded-md p-4 bg-white">
        {renderContent()}
      </div>
    </div>
  );
}