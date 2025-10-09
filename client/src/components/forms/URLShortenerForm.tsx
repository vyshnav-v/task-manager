import { Link2, Loader2 } from "lucide-react";

interface URLShortenerFormProps {
  formData: {
    originalUrl: string;
    customCode: string;
  };
  isSubmitting?: boolean;
  onChange: (field: string, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

const URLShortenerForm = ({
  formData,
  isSubmitting = false,
  onChange,
  onSubmit,
}: URLShortenerFormProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Original URL *
        </label>
        <input
          type="url"
          placeholder="https://example.com/very-long-url"
          className="input-field"
          value={formData.originalUrl}
          onChange={(e) => onChange("originalUrl", e.target.value)}
          disabled={isSubmitting}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Custom Short Code (Optional)
        </label>
        <input
          type="text"
          placeholder="my-custom-code"
          className="input-field"
          value={formData.customCode}
          onChange={(e) => onChange("customCode", e.target.value)}
          disabled={isSubmitting}
          pattern="[a-zA-Z0-9_-]+"
          title="Only letters, numbers, hyphens, and underscores allowed"
        />
        <p className="text-xs text-gray-500 mt-1">
          Leave empty for auto-generated code
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary flex items-center gap-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            <span>Shortening...</span>
          </>
        ) : (
          <>
            <Link2 size={20} />
            <span>Shorten URL</span>
          </>
        )}
      </button>
    </form>
  );
};

export default URLShortenerForm;
