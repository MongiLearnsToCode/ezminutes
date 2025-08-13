"use client";

import { useState, useRef, DragEvent } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, X } from "lucide-react";
import { processFile } from "@/lib/fileProcessor";
import { trackFileUpload, trackButtonClick } from "@/lib/analytics";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  onFileRemove: () => void;
  uploadedFile: File | null;
}

export function FileUpload({ onFileUpload, onFileRemove, uploadedFile }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    try {
      // Reset any previous errors
      setError(null);
      
      // Process the file to validate it
      await processFile(file);
      
      // Track file upload
      trackFileUpload(file.type, file.size);
      
      // If validation passes, proceed with upload
      onFileUpload(file);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to process file";
      setError(errorMessage);
      console.error("File validation error:", error);
    }
  };

  const removeFile = () => {
    // Track button click
    trackButtonClick('remove_file');
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setError(null);
    onFileRemove();
  };

  return (
    <div className="mb-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept=".txt,.docx"
        className="hidden"
        data-testid="file-input"
      />
      
      {error && (
        <div className="text-red-500 text-sm mb-2 p-2 bg-red-50 border border-red-200 rounded">
          {error}
        </div>
      )}
      
      {uploadedFile ? (
        <Card className="border border-green-200 bg-green-50">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-green-600 mr-2" />
              <div>
                <p className="font-medium text-green-800">{uploadedFile.name}</p>
                <p className="text-sm text-green-600">{(uploadedFile.size / 1024).toFixed(2)} KB</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={removeFile}>
              <X className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card 
          className={`border-2 border-dashed ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'} transition-colors duration-200`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <CardContent className="p-6 text-center">
            <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
            <p className="font-medium mb-1">Drag and drop your file here</p>
            <p className="text-sm text-gray-500 mb-3">Supported formats: .txt, .docx (Max 5MB)</p>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => fileInputRef.current?.click()}
            >
              Or select a file
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}