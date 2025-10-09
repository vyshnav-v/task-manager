import { Check, Loader2 } from "lucide-react";

interface FileUploadFormProps {
  selectedFile: File | null;
  metadata: {
    title: string;
    description: string;
  };
  isUploading?: boolean;
  onChange: (field: string, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  formatFileSize: (bytes: number) => string;
}

const FileUploadForm = ({
  selectedFile,
  metadata,
  isUploading = false,
  onChange,
  onSubmit,
  onCancel,
  formatFileSize,
}: FileUploadFormProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {selectedFile && (
        <div className="space-y-3">
          {/* File Info */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="font-medium text-gray-900">{selectedFile.name}</p>
            <p className="text-sm text-gray-600">
              Size: {formatFileSize(selectedFile.size)}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Type: {selectedFile.type || "Unknown"}
            </p>
          </div>

          {/* Image Preview */}
          {selectedFile.type.startsWith("image/") && (
            <div className="relative">
              <img
                src={URL.createObjectURL(selectedFile)}
                alt="File preview"
                className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
              />
              <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/70 text-white text-xs rounded">
                Image Preview
              </div>
            </div>
          )}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Title (Optional)
        </label>
        <input
          type="text"
          value={metadata.title}
          onChange={(e) => onChange("title", e.target.value)}
          className="input-field"
          placeholder="File title"
          disabled={isUploading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description (Optional)
        </label>
        <textarea
          value={metadata.description}
          onChange={(e) => onChange("description", e.target.value)}
          className="input-field"
          rows={3}
          placeholder="File description"
          disabled={isUploading}
        />
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          disabled={isUploading}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          {isUploading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Check size={20} />
              <span>Upload File</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isUploading}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default FileUploadForm;
