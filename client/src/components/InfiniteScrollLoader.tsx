import { Loader2 } from "lucide-react";

interface InfiniteScrollLoaderProps {
  isLoading: boolean;
  hasMore: boolean;
}

const InfiniteScrollLoader = ({
  isLoading,
  hasMore,
}: InfiniteScrollLoaderProps) => {
  if (!hasMore && !isLoading) {
    return (
      <div className="text-center py-8 text-gray-500">
        No more items to load
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 size={32} className="animate-spin text-primary-600" />
        <span className="ml-2 text-gray-600">Loading more...</span>
      </div>
    );
  }

  return null;
};

export default InfiniteScrollLoader;
