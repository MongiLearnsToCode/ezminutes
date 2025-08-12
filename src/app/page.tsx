"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUpload } from "@/components/FileUpload";
import { LoadingIndicator } from "@/components/LoadingIndicator";
import { useMeetingState } from "@/hooks/useMeetingState";

export default function Home() {
  const {
    textInput,
    uploadedFile,
    isProcessing,
    updateTextInput,
    setUploadedFile,
    setIsProcessing,
  } = useMeetingState();

  const handleGenerate = () => {
    // Placeholder for generation logic
    setIsProcessing(true);
    console.log("Generating minutes for:", textInput);
    if (uploadedFile) {
      console.log("File uploaded:", uploadedFile.name);
    }
    
    // Simulate processing delay
    setTimeout(() => {
      setIsProcessing(false);
    }, 3000);
  };

  const handleFileUpload = (file: File) => {
    setUploadedFile(file);
    
    // For text files, we can read the content and add it to the text input
    if (file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        updateTextInput(prev => prev ? `${prev}

${content}` : content);
      };
      reader.readAsText(file);
    }
  };

  const handleFileRemove = () => {
    setUploadedFile(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">EasyMinutes</h1>
          <p className="text-lg text-gray-600">
            Transform your meeting chaos into professional minutes in under 2 minutes
          </p>
        </header>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Meeting Input</CardTitle>
            <CardDescription>
              Paste your messy meeting notes below or upload a document
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isProcessing ? (
              <LoadingIndicator />
            ) : (
              <>
                <FileUpload 
                  onFileUpload={handleFileUpload} 
                  onFileRemove={handleFileRemove} 
                  uploadedFile={uploadedFile} 
                />
                <Textarea
                  placeholder="Paste your meeting notes here...

Example:
09:00 AM - Team standup
John: Working on the login feature
Sarah: Need to review the marketing materials
Decision: Launch delayed to next Friday
Action items:
- John: Finish login by Thursday
- Sarah: Share materials by Wednesday"
                  value={textInput}
                  onChange={(e) => updateTextInput(e.target.value)}
                  className="min-h-[200px] mb-4"
                />
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Pro tip: Include names, decisions, and action items for best results
                  </div>
                  <Button 
                    onClick={handleGenerate} 
                    size="lg"
                    disabled={isProcessing || (!textInput && !uploadedFile)}
                  >
                    Generate Minutes
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-lg mb-2 text-blue-600">Speed Magic</h3>
            <p className="text-gray-600">10-second generation of structured minutes from chaotic notes</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-lg mb-2 text-blue-600">Intelligence Magic</h3>
            <p className="text-gray-600">Automatically identifies and formats action items with assignees</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-lg mb-2 text-blue-600">Professional Magic</h3>
            <p className="text-gray-600">Transforms casual conversation into executive-level documentation</p>
          </div>
        </div>

        <div className="text-center text-gray-500 text-sm">
          <p>No signup required. Start transforming your meetings immediately.</p>
        </div>
      </div>
    </div>
  );
}
