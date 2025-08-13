// src/app/api/jobs/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getJobStatus } from "@/lib/jobQueue";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: jobId } = await params;
    
    if (!jobId) {
      return NextResponse.json(
        { error: "Job ID is required" },
        { status: 400 }
      );
    }
    
    // Get job status
    const status = await getJobStatus(jobId, 'audioTranscription');
    
    return NextResponse.json({ status });
  } catch (error: any) {
    console.error("Error getting job status:", error);
    
    return NextResponse.json(
      { error: "Failed to get job status" },
      { status: 500 }
    );
  }
}