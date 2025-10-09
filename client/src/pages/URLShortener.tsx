import React from "react";
import { Copy, ExternalLink, Trash2, Link } from "lucide-react";
import toast from "react-hot-toast";
import { urlService } from "../services/urlService";
import { URLShortenerForm } from "../components/forms";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import { useFetch, useCRUD } from "../hooks";
import { useRole } from "../hooks/useRole";
import type { ShortUrl } from "../types";

const URLShortener = () => {
  const { isAdmin } = useRole();
  const [formData, setFormData] = React.useState({
    originalUrl: "",
    customCode: "",
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const {
    data: urls,
    isLoading,
    refetch,
  } = useFetch<ShortUrl[]>({
    fetchFn: urlService.getMyUrls,
    dependencies: [],
  });

  const crud = useCRUD<ShortUrl>({
    deleteFn: urlService.deleteUrl,
    onSuccess: refetch,
    messages: {
      deleteSuccess: "URL deleted successfully!",
    },
  });

  const handleFormChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.originalUrl) {
      toast.error("Please enter a URL");
      return;
    }

    // Basic URL validation
    try {
      new URL(formData.originalUrl);
    } catch {
      toast.error("Please enter a valid URL");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await urlService.createShortUrl({
        originalUrl: formData.originalUrl,
        customCode: formData.customCode || undefined,
      });

      if (response.data) {
        toast.success("URL shortened successfully!");
        setFormData({ originalUrl: "", customCode: "" });
        refetch();
      }
    } catch (error) {
      const errorMessage =
        (error as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to shorten URL";
      console.error("Error shortening URL:", error);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (code: string) => {
    const shortUrl = `${window.location.origin}/s/${code}`;
    navigator.clipboard.writeText(shortUrl);
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">URL Shortener</h1>
        <p className="text-gray-600 mt-2">Create and manage short URLs</p>
      </div>

      {/* Create URL Form - Admin Only */}
      {isAdmin && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Shorten a URL</h2>
          <URLShortenerForm
            formData={formData}
            isSubmitting={isSubmitting}
            onChange={handleFormChange}
            onSubmit={handleShorten}
          />
        </div>
      )}

      {/* URLs List */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Your URLs</h2>
        <div className="space-y-3">
          {isLoading ? (
            <LoadingSkeleton count={3} type="list" />
          ) : !urls || urls.length === 0 ? (
            <EmptyState
              icon={Link}
              title="No URLs created yet"
              description="Create your first short URL above"
            />
          ) : (
            urls.map((url) => (
              <div
                key={url._id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-primary-600">
                      {window.location.origin}/s/{url.shortCode}
                    </p>
                    <button
                      onClick={() => copyToClipboard(url.shortCode)}
                      className="text-gray-400 hover:text-primary-600"
                      title="Copy to clipboard"
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                  <p className="text-sm text-gray-600 truncate">
                    {url.originalUrl}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>Clicks: {url.clicks}</span>
                    <span>
                      Created: {new Date(url.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <a
                    href={url.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 hover:bg-gray-200 rounded transition-colors"
                    title="Open original URL"
                  >
                    <ExternalLink size={18} className="text-gray-600" />
                  </a>
                  {isAdmin && (
                    <button
                      onClick={() => crud.remove(url._id)}
                      className="p-2 hover:bg-gray-200 rounded text-red-600 transition-colors"
                      title="Delete URL"
                      disabled={crud.isDeleting}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default URLShortener;
