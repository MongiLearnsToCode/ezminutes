export function LoadingIndicator() {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="relative w-16 h-16 mb-4">
        <div className="absolute w-full h-full rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
        <div className="absolute w-3 h-3 bg-blue-500 rounded-full top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
      </div>
      <p className="text-lg font-medium text-gray-700 animate-pulse">
        Processing your meeting...
      </p>
      <p className="text-sm text-gray-500 mt-2">
        Analyzing content and structuring your professional minutes
      </p>
    </div>
  );
}