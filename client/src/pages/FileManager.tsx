import React from "react";
import {
  Upload,
  Download,
  Trash2,
  Edit,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  File as FileIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { fileService } from "../services/fileService";
import Modal from "../components/Modal";
import { FileUploadForm } from "../components/forms";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import { useModal, useFetch, useCRUD } from "../hooks";
import { useRole } from "../hooks/useRole";
import type { FileUpload } from "../types";

const FileManager = () => {
  const uploadModal = useModal();
  const editModal = useModal<FileUpload>();
  const { isAdmin } = useRole();
  const [replacementFile, setReplacementFile] = React.useState<File | null>(
    null
  );

  const {
    data: files,
    isLoading,
    refetch,
  } = useFetch<FileUpload[]>({
    fetchFn: fileService.getFiles,
    dependencies: [],
  });

  const crud = useCRUD<FileUpload>({
    deleteFn: fileService.deleteFile,
    onSuccess: refetch,
    messages: {
      deleteSuccess: "File deleted successfully!",
    },
  });

  const handleUploadFile = async (
    file: File,
    metadata?: { title?: string; description?: string }
  ) => {
    try {
      const response = await fileService.uploadFile(file, metadata);
      if (response.data) {
        toast.success("File uploaded successfully!");
        refetch();
        uploadModal.close();
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to upload file");
    }
  };

  const handleUpdateFile = async (metadata: any) => {
    if (!editModal.editingItem) return;

    try {
      // For now, just update metadata via API call
      // File replacement would need a separate endpoint
      await fileService.updateFile(editModal.editingItem._id, {
        title: metadata.title,
        description: metadata.description,
      });
      toast.success("File updated successfully!");
      refetch();
      editModal.close();
      setReplacementFile(null);
    } catch (error) {
      console.error("Error updating file:", error);
      toast.error("Failed to update file");
    }
  };

  const handleDownload = async (file: FileUpload) => {
    try {
      // Use the API base URL from environment or axios defaults
      const apiBaseUrl =
        import.meta.env.VITE_API_URL?.replace("/api", "") ||
        "http://localhost:5000";
      const fileUrl = file.url
        ? `${apiBaseUrl}${file.url}`
        : `${apiBaseUrl}/uploads/${file.filename}`;

      const response = await fetch(fileUrl);

      if (!response.ok) {
        throw new Error(`Failed to download file: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.originalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Download started!");
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Failed to download file");
    }
  };

  const getFileIcon = (mimetype?: string) => {
    if (!mimetype) return FileIcon;
    if (mimetype.startsWith("image/")) return ImageIcon;
    if (mimetype.startsWith("video/")) return Video;
    if (mimetype.startsWith("audio/")) return Music;
    if (mimetype.includes("pdf")) return FileText;
    return FileIcon;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">File Manager</h1>
          <p className="text-gray-600 mt-2">
            Upload and manage your files
            {files && ` (${files.length} files)`}
          </p>
        </div>
        {isAdmin && (
          <button onClick={() => uploadModal.open()} className="btn-primary">
            <Upload size={20} className="inline mr-2" />
            Upload File
          </button>
        )}
      </div>

      {/* Files Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          <LoadingSkeleton count={8} type="card" />
        ) : !files || files.length === 0 ? (
          <EmptyState
            icon={Upload}
            title="No files uploaded yet"
            description="Upload your first file to get started"
            action={{
              label: "Upload File",
              onClick: () => uploadModal.open(),
            }}
          />
        ) : (
          files.map((file) => {
            const Icon = getFileIcon(file.mimetype);
            const isImage = file.mimetype?.startsWith("image/");
            const apiBaseUrl =
              import.meta.env.VITE_API_URL?.replace("/api", "") ||
              "http://localhost:5000";
            const fileUrl = file.url
              ? `${apiBaseUrl}${file.url}`
              : `${apiBaseUrl}/uploads/${file.filename}`;

            return (
              <div
                key={file._id}
                className="card-hover relative group overflow-hidden"
              >
                {/* File Preview */}
                <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg mb-4 overflow-hidden">
                  {isImage ? (
                    <img
                      src={fileUrl}
                      alt={file.title || file.originalName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = "none";
                        const fallback = target.nextElementSibling;
                        if (fallback) {
                          (fallback as HTMLElement).classList.remove("hidden");
                        }
                      }}
                    />
                  ) : null}
                  <div
                    className={`absolute inset-0 flex items-center justify-center ${isImage ? "hidden" : ""}`}
                  >
                    <Icon size={48} className="text-gray-400" />
                  </div>

                  {/* Action Buttons (shown on hover) */}
                  <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isAdmin && (
                      <button
                        onClick={() => editModal.open(file)}
                        className="p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100 transition-colors"
                        title="Edit file"
                      >
                        <Edit size={16} className="text-gray-600" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDownload(file)}
                      className="p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100 transition-colors"
                      title="Download file"
                    >
                      <Download size={16} className="text-gray-600" />
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => crud.remove(file._id)}
                        className="p-2 bg-white rounded-lg shadow-lg hover:bg-red-50 transition-colors"
                        title="Delete file"
                        disabled={crud.isDeleting}
                      >
                        <Trash2 size={16} className="text-red-600" />
                      </button>
                    )}
                  </div>
                </div>

                {/* File Details */}
                <div className="space-y-2">
                  <h3 className="font-bold text-gray-900 line-clamp-1">
                    {file.title || file.originalName}
                  </h3>
                  {file.description && (
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {file.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{formatFileSize(file.size)}</span>
                    <span>{new Date(file.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={uploadModal.isOpen}
        onClose={uploadModal.close}
        title="Upload File"
        size="md"
      >
        <FileUploadWrapper
          onSubmit={handleUploadFile}
          onCancel={uploadModal.close}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModal.isOpen}
        onClose={() => {
          editModal.close();
          setReplacementFile(null);
        }}
        title="Edit File"
        size="md"
      >
        <EditFileForm
          file={editModal.editingItem}
          replacementFile={replacementFile}
          onReplacementFileSelect={setReplacementFile}
          onSubmit={handleUpdateFile}
          onCancel={() => {
            editModal.close();
            setReplacementFile(null);
          }}
          isSubmitting={crud.isUpdating}
        />
      </Modal>
    </div>
  );
};

// Edit File Form Component
const EditFileForm = ({
  file,
  replacementFile,
  onReplacementFileSelect,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  file: FileUpload | null;
  replacementFile: File | null;
  onReplacementFileSelect: (file: File | null) => void;
  onSubmit: (metadata: any) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) => {
  const [metadata, setMetadata] = React.useState({
    title: file?.title || "",
    description: file?.description || "",
  });

  React.useEffect(() => {
    if (file) {
      setMetadata({
        title: file.title || "",
        description: file.description || "",
      });
    }
  }, [file]);

  if (!file) return null;

  const isImage = file.mimetype?.startsWith("image/");
  const apiBaseUrl =
    import.meta.env.VITE_API_URL?.replace("/api", "") ||
    "http://localhost:5000";
  const fileUrl = file.url
    ? `${apiBaseUrl}${file.url}`
    : `${apiBaseUrl}/uploads/${file.filename}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(metadata);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Current File Preview */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Current File
        </label>
        <div className="relative h-48 bg-gray-100 rounded-lg overflow-hidden">
          {isImage ? (
            <img
              src={fileUrl}
              alt={file.title || file.originalName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <FileIcon size={48} className="text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">{file.originalName}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Replace File Option */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Replace File (Optional)
        </label>
        <input
          type="file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            onReplacementFileSelect(file || null);
          }}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-lg file:border-0
            file:text-sm file:font-semibold
            file:bg-primary-50 file:text-primary-700
            hover:file:bg-primary-100
            cursor-pointer"
        />
        {replacementFile && (
          <p className="mt-2 text-sm text-gray-600">
            Selected: {replacementFile.name}
          </p>
        )}
      </div>

      {/* Metadata Fields */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Title (Optional)
        </label>
        <input
          type="text"
          value={metadata.title}
          onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
          className="input-field"
          placeholder="Enter file title"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description (Optional)
        </label>
        <textarea
          value={metadata.description}
          onChange={(e) =>
            setMetadata({ ...metadata, description: e.target.value })
          }
          rows={3}
          className="input-field"
          placeholder="Enter file description"
        />
      </div>

      {/* Form Actions */}
      <div className="flex gap-3 justify-end pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update File"}
        </button>
      </div>
    </form>
  );
};

// File Upload Wrapper Component
const FileUploadWrapper = ({
  onSubmit,
  onCancel,
}: {
  onSubmit: (
    file: File,
    metadata?: { title?: string; description?: string }
  ) => Promise<void>;
  onCancel: () => void;
}) => {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [metadata, setMetadata] = React.useState({
    title: "",
    description: "",
  });
  const [isUploading, setIsUploading] = React.useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      await onSubmit(selectedFile, metadata);
      setSelectedFile(null);
      setMetadata({ title: "", description: "" });
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select File
        </label>
        <input
          type="file"
          onChange={handleFileSelect}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-lg file:border-0
            file:text-sm file:font-semibold
            file:bg-primary-50 file:text-primary-700
            hover:file:bg-primary-100
            cursor-pointer"
        />
      </div>

      {selectedFile && (
        <FileUploadForm
          selectedFile={selectedFile}
          metadata={metadata}
          isUploading={isUploading}
          onChange={(field, value) =>
            setMetadata({ ...metadata, [field]: value })
          }
          onSubmit={handleSubmit}
          onCancel={onCancel}
          formatFileSize={formatFileSize}
        />
      )}
    </div>
  );
};

export default FileManager;
