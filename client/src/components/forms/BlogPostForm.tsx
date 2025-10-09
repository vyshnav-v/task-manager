import { Check, Loader2 } from "lucide-react";

interface BlogPostFormProps {
  formData: {
    title: string;
    content: string;
  };
  isEditing?: boolean;
  isSubmitting?: boolean;
  onChange: (field: string, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

const BlogPostForm = ({
  formData,
  isEditing = false,
  isSubmitting = false,
  onChange,
  onSubmit,
  onCancel,
}: BlogPostFormProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Post Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => onChange("title", e.target.value)}
          className="input-field"
          placeholder="Enter post title"
          disabled={isSubmitting}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Content *
        </label>
        <textarea
          value={formData.content}
          onChange={(e) => onChange("content", e.target.value)}
          className="input-field"
          rows={10}
          placeholder="Write your blog post content..."
          disabled={isSubmitting}
          required
        />
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              <span>{isEditing ? "Updating..." : "Creating..."}</span>
            </>
          ) : (
            <>
              <Check size={20} />
              <span>{isEditing ? "Update Post" : "Create Post"}</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default BlogPostForm;
