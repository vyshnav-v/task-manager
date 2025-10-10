import { useState, useEffect } from "react";
import { Check, Loader2, Upload, X, Image as ImageIcon } from "lucide-react";
import ImageCropper from "../ImageCropper";
import Modal from "../Modal";
import { convertToWebP } from "../../utils/imageUtils";
import toast from "react-hot-toast";
const SOCKET_URL =
  import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";
interface ProductFormProps {
  formData: {
    name: string;
    description: string;
    price: string;
    category: string;
    stock: string;
    imageUrl?: string;
  };
  isEditing?: boolean;
  isSubmitting?: boolean;
  onChange: (field: string, value: string) => void;
  onImageChange: (imageFile: File) => Promise<void>;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

const ProductForm = ({
  formData,
  isEditing = false,
  isSubmitting = false,
  onChange,
  onImageChange,
  onSubmit,
  onCancel,
}: ProductFormProps) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<Blob | null>(null);

  // Update selected image when formData.imageUrl changes (for edit mode)
  useEffect(() => {
    if (formData.imageUrl && formData.imageUrl.startsWith("/uploads/")) {
      // Construct full URL for existing images from server
      setSelectedImage(`${SOCKET_URL}${formData.imageUrl}`);
    } else if (formData.imageUrl && formData.imageUrl.startsWith("blob:")) {
      // Keep blob URLs as is (during upload)
      setSelectedImage(formData.imageUrl);
    } else if (formData.imageUrl && formData.imageUrl.startsWith("http")) {
      // External URLs
      setSelectedImage(formData.imageUrl);
    } else if (!formData.imageUrl) {
      // No image
      setSelectedImage(null);
    }
  }, [formData.imageUrl]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    try {
      // Convert to WebP
      const webpBlob = await convertToWebP(
        new File([croppedBlob], "image.webp", { type: "image/webp" })
      );

      // Create preview URL (temporary, will be replaced with server URL)
      const previewUrl = URL.createObjectURL(webpBlob);
      setSelectedImage(previewUrl);
      setCroppedImage(webpBlob);

      // Close cropper first
      setImageToCrop(null);

      // Create File object and pass to parent (this will upload to server)
      const webpFile = new File([webpBlob], "product-image.webp", {
        type: "image/webp",
      });

      toast.loading("Uploading image to server...", { id: "image-upload" });

      // Call parent handler which will upload to server
      await onImageChange(webpFile);

      toast.dismiss("image-upload");
    } catch (error) {
      toast.dismiss("image-upload");
      console.error("Error processing image:", error);
      toast.error("Failed to process image");
    }
  };

  const handleRemoveImage = () => {
    if (confirm("Remove product image?")) {
      setSelectedImage(null);
      setCroppedImage(null);
      onChange("imageUrl", "");
      toast.success("Image removed");
    }
  };

  return (
    <>
      {/* Image Cropping Modal */}
      <Modal
        isOpen={!!imageToCrop}
        onClose={() => setImageToCrop(null)}
        title="Crop Product Image"
        size="xl"
        showCloseButton={false}
      >
        {imageToCrop && (
          <ImageCropper
            imageSrc={imageToCrop}
            onCropComplete={handleCropComplete}
            onCancel={() => setImageToCrop(null)}
            aspectRatio={4 / 3}
          />
        )}
      </Modal>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Image Upload Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Image
          </label>

          {selectedImage ? (
            <div className="relative">
              <img
                src={selectedImage}
                alt="Product preview"
                className="w-full h-64 object-cover rounded-lg border-2 border-gray-200"
              />
              <div className="absolute top-2 right-2 flex gap-2">
                <label className="bg-white px-3 py-2 rounded-lg shadow-md cursor-pointer hover:bg-gray-50 transition-colors">
                  <Upload size={18} className="inline mr-2" />
                  Change
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageSelect}
                    disabled={isSubmitting}
                  />
                </label>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="bg-red-500 text-white px-3 py-2 rounded-lg shadow-md hover:bg-red-600 transition-colors"
                  disabled={isSubmitting}
                >
                  <X size={18} />
                </button>
              </div>
              {croppedImage &&
                formData.imageUrl &&
                formData.imageUrl.startsWith("/uploads/") && (
                  <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                    ✅ Image uploaded to server (WebP format)
                  </p>
                )}
              {croppedImage &&
                formData.imageUrl &&
                !formData.imageUrl.startsWith("/uploads/") && (
                  <p className="text-xs text-yellow-600 mt-2 flex items-center gap-1">
                    ⏳ Uploading to server...
                  </p>
                )}
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-gray-50 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <ImageIcon className="w-12 h-12 text-gray-400 mb-3" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Click to upload</span> or drag
                  and drop
                </p>
                <p className="text-xs text-gray-500">
                  PNG, JPG, GIF up to 5MB (will be converted to WebP)
                </p>
              </div>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageSelect}
                disabled={isSubmitting}
              />
            </label>
          )}
        </div>

        {/* Product Details */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => onChange("name", e.target.value)}
            className="input-field"
            placeholder="Enter product name"
            disabled={isSubmitting}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => onChange("description", e.target.value)}
            className="input-field"
            rows={4}
            placeholder="Describe your product..."
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price ($) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={(e) => onChange("price", e.target.value)}
              className="input-field"
              placeholder="0.00"
              disabled={isSubmitting}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stock Quantity *
            </label>
            <input
              type="number"
              min="0"
              value={formData.stock}
              onChange={(e) => onChange("stock", e.target.value)}
              className="input-field"
              placeholder="0"
              disabled={isSubmitting}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <input
            type="text"
            value={formData.category}
            onChange={(e) => onChange("category", e.target.value)}
            className="input-field"
            placeholder="e.g., Electronics, Accessories"
            disabled={isSubmitting}
            required
          />
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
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
                <span>{isEditing ? "Update Product" : "Create Product"}</span>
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

        {!selectedImage && (
          <p className="text-xs text-gray-500 text-center">
            💡 Tip: Add a product image to increase sales!
          </p>
        )}
      </form>
    </>
  );
};

export default ProductForm;
