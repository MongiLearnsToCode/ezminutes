"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MeetingInput } from "@/components/MeetingInput";
import { MinutesDisplay } from "@/components/MinutesDisplay";
import { LoadingIndicator } from "@/components/LoadingIndicator";
import { UpgradePrompt } from "@/components/UpgradePrompt";
import { useMeetingState } from "@/hooks/useMeetingState";
import { useTrialState } from "@/hooks/useTrialState";

export default function Home() {
  const {
    textInput,
    uploadedFile,
    isProcessing,
    generatedMinutes,
    updateTextInput,
    setUploadedFile,
    setIsProcessing,
    setGeneratedMinutes,
  } = useMeetingState();

  const {
    trialState,
    showUpgradePrompt,
    recordGeneration,
    upgradeToPro,
    dismissUpgradePrompt,
  } = useTrialState();

  const handleGenerate = async () => {
    // Check if user can generate more minutes
    if (!trialState.isProUser && trialState.generationCount >= trialState.maxGenerations) {
      // Show upgrade prompt if they've reached the limit
      if (!showUpgradePrompt) {
        // Trigger the upgrade prompt
        // In a real implementation, we would show the prompt
        console.log("User has reached generation limit. Showing upgrade prompt.");
      }
      return;
    }

    // Start processing
    setIsProcessing(true);
    console.log("Generating minutes for:", textInput);
    if (uploadedFile) {
      console.log("File uploaded:", uploadedFile.name);
    }
    
    try {
      // Record the generation
      recordGeneration();
      
      // Prepare the input for the API
      let inputForProcessing = textInput;
      
      // Process file content if there's an uploaded file
      if (uploadedFile) {
        try {
          const { processFile } = await import('@/lib/fileProcessor');
          const fileContent = await processFile(uploadedFile);
          inputForProcessing = textInput ? `${textInput}\n\n${fileContent}` : fileContent;
        } catch (fileError) {
          console.error("Error processing file:", fileError);
          // Continue with just the text input if file processing fails
        }
      }
      
      // Call the API to generate minutes
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ meetingInput: inputForProcessing }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to generate minutes");
      }
      
      const { minutes } = await response.json();
      setGeneratedMinutes(minutes);
    } catch (error) {
      console.error("Error generating minutes:", error);
      // In a real app, we would show an error message to the user
      // For now, we'll just use the mock data
      setGeneratedMinutes({
        title: "Team Standup",
        date: "2023-06-15",
        attendees: ["John Doe", "Sarah Smith"],
        agenda: ["Project status update", "Upcoming deadlines"],
        discussion: [
          {
            topic: "Project Status",
            summary: "John reported that the frontend implementation is 80% complete."
          }
        ],
        actionItems: [
          { assignee: "John", task: "Complete frontend implementation by Friday" },
          { assignee: "Sarah", task: "Prepare marketing materials by Wednesday" },
        ],
        decisions: [
          {
            description: "Prioritize remaining features for product launch",
            madeBy: "Team consensus",
            date: "2023-06-15"
          }
        ],
        nextSteps: [
          {
            description: "Review marketing materials",
            owner: "Mike Johnson"
          }
        ]
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (file: File) => {
    setUploadedFile(file);
    
    // Process the file and add its content to the text input
    import('@/lib/fileProcessor').then(({ processFile }) => {
      processFile(file)
        .then(content => {
          updateTextInput(prev => prev ? `${prev}

${content}` : content);
        })
        .catch(error => {
          console.error('Error processing file:', error);
          alert('Failed to process file. Please try another file.');
        });
    });
  };

  const handleFileRemove = () => {
    setUploadedFile(null);
  };

  const handleUpdateMinutes = async (updatedMinutes: any) => {
    // In a real implementation, we would make an API call to save the updated minutes
    // For now, we'll just update the state directly
    console.log("Saving updated minutes:", updatedMinutes);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    setGeneratedMinutes(updatedMinutes);
  };

  // Handle upgrade to Pro
  const handleUpgrade = () => {
    // In a real implementation, this would redirect to the payment page
    console.log("Upgrading to Pro...");
    upgradeToPro();
    alert("Congratulations! You've been upgraded to Pro.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">EasyMinutes</h1>
          <p className="text-lg text-gray-600">
            Transform your meeting chaos into professional minutes in under 2 minutes
          </p>
          
          {/* Trial status indicator */}
          {!trialState.isProUser && (
            <div className="mt-4 p-3 bg-blue-50 rounded-md border border-blue-200">
              <p className="text-sm text-blue-800">
                {trialState.generationCount >= trialState.maxGenerations ? (
                  <span className="font-medium">Free trial expired.</span>
                ) : (
                  <span>
                    <span className="font-medium">{trialState.maxGenerations - trialState.generationCount}</span>
                    {" "}free generations remaining.
                  </span>
                )}
                {" "}
                <button 
                  onClick={handleUpgrade}
                  className="font-medium text-blue-600 hover:text-blue-800 underline"
                >
                  Upgrade to Pro
                </button>
              </p>
            </div>
          )}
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
            ) : generatedMinutes ? (
              <MinutesDisplay 
                minutes={generatedMinutes} 
                isEditing={true} 
                onEditToggle={() => setGeneratedMinutes(null)} 
                onUpdateMinutes={handleUpdateMinutes}
                isProUser={trialState.isProUser}
                onUpgradeClick={handleUpgrade}
              />
            ) : (
              <MeetingInput
                textInput={textInput}
                uploadedFile={uploadedFile}
                isProcessing={isProcessing}
                onTextInputChange={updateTextInput}
                onFileUpload={handleFileUpload}
                onFileRemove={handleFileRemove}
                onGenerate={handleGenerate}
              />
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

      {/* Upgrade Prompt Modal */}
      {showUpgradePrompt && (
        <UpgradePrompt
          message={trialState.generationCount >= trialState.maxGenerations 
            ? "You've reached the limit of free generations. Upgrade to Pro for unlimited access!" 
            : `You have ${trialState.maxGenerations - trialState.generationCount} free generation${trialState.maxGenerations - trialState.generationCount !== 1 ? 's' : ''} left. Upgrade to Pro for unlimited access!`}
          onUpgrade={handleUpgrade}
          onDismiss={dismissUpgradePrompt}
        />
      )}
    </div>
  );
}
