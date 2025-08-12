"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Pencil, Check, X, Plus, Trash2, MoveUp, MoveDown } from "lucide-react";

interface EditableSectionProps {
  title: string;
  content: any;
  type: "text" | "list" | "object" | "complex-list";
  onSave: (content: any) => void;
  onAddItem?: () => void;
  onRemoveSection?: () => void;
  canRemoveSection?: boolean;
}

export function EditableSection({ 
  title, 
  content, 
  type, 
  onSave, 
  onAddItem,
  onRemoveSection,
  canRemoveSection = false
}: EditableSectionProps) {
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

  const moveItem = (index: number, direction: "up" | "down") => {
    if (!Array.isArray(editContent)) return;
    
    const newContent = [...editContent];
    if (direction === "up" && index > 0) {
      [newContent[index - 1], newContent[index]] = [newContent[index], newContent[index - 1]];
    } else if (direction === "down" && index < newContent.length - 1) {
      [newContent[index], newContent[index + 1]] = [newContent[index + 1], newContent[index]];
    }
    
    setEditContent(newContent);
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
        case "complex-list":
          return (
            <div className="space-y-3 mb-2">
              {editContent.map((item: any, index: number) => (
                <div key={index} className="border border-gray-200 rounded-md p-3 bg-gray-50">
                  {Object.keys(item).map((key) => (
                    <div key={key} className="mb-2 last:mb-0">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </label>
                      <Input
                        value={item[key]}
                        onChange={(e) => {
                          const newContent = [...editContent];
                          newContent[index] = { ...newContent[index], [key]: e.target.value };
                          setEditContent(newContent);
                        }}
                      />
                    </div>
                  ))}
                  <div className="flex justify-between mt-2">
                    <div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => moveItem(index, "up")}
                        disabled={index === 0}
                      >
                        <MoveUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => moveItem(index, "down")}
                        disabled={index === editContent.length - 1}
                      >
                        <MoveDown className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newContent = [...editContent];
                        newContent.splice(index, 1);
                        setEditContent(newContent);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={onAddItem}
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
        case "complex-list":
          return (
            <div className="space-y-2">
              {content.map((item: any, index: number) => (
                <div key={index} className="border border-gray-200 rounded-md p-3 bg-gray-50">
                  {Object.keys(item).map((key) => (
                    <div key={key} className="mb-1 last:mb-0">
                      <span className="font-medium text-gray-700">
                        {key.charAt(0).toUpperCase() + key.slice(1)}: 
                      </span>
                      <span className="text-gray-700 ml-1">{item[key]}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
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
        <div className="flex space-x-1">
          {canRemoveSection && !isEditing && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onRemoveSection}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
          {isEditing ? (
            <>
              <Button variant="outline" size="sm" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleSave}>
                <Check className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
              <Pencil className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      <div className="border border-gray-200 rounded-md p-4 bg-white">
        {renderContent()}
      </div>
    </div>
  );
}