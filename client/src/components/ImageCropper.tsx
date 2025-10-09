import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import { Crop, RotateCcw, X } from "lucide-react";
import { getCroppedImg } from "../utils/imageUtils";

interface ImageCropperProps {
  imageSrc: string;
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
  aspectRatio?: number;
}

const ImageCropper = ({
  imageSrc,
  onCropComplete,
  onCancel,
  aspectRatio = 1,
}: ImageCropperProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  const onCropChange = useCallback((crop: { x: number; y: number }) => {
    setCrop(crop);
  }, []);

  const onZoomChange = useCallback((zoom: number) => {
    setZoom(zoom);
  }, []);

  const onCropCompleteInternal = useCallback(
    (
      _croppedArea: unknown,
      croppedAreaPixels: { x: number; y: number; width: number; height: number }
    ) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleCrop = async () => {
    if (!croppedAreaPixels) return;

    setIsCropping(true);
    try {
      const croppedBlob = await getCroppedImg(
        imageSrc,
        croppedAreaPixels,
        rotation
      );
      onCropComplete(croppedBlob);
    } catch (error) {
      console.error("Error cropping image:", error);
    } finally {
      setIsCropping(false);
    }
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setCrop({ x: 0, y: 0 });
  };

  return (
    <div className="space-y-4">
      {/* Cropper Container */}
      <div className="relative h-96 bg-gray-900 rounded-lg overflow-hidden shadow-2xl border-2 border-gray-700">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={aspectRatio}
          onCropChange={onCropChange}
          onZoomChange={onZoomChange}
          onCropComplete={onCropCompleteInternal}
        />
      </div>

      {/* Controls */}
      <div className="space-y-3">
        {/* Zoom Control */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Zoom
          </label>
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full"
          />
        </div>

        {/* Rotation Control */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Rotation
          </label>
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={rotation}
            onChange={(e) => setRotation(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleReset}
          className="btn-secondary flex items-center gap-2"
          disabled={isCropping}
        >
          <RotateCcw size={18} />
          Reset
        </button>
        <button
          onClick={handleCrop}
          disabled={isCropping}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          <Crop size={18} />
          {isCropping ? "Cropping..." : "Crop & Continue"}
        </button>
        <button
          onClick={onCancel}
          disabled={isCropping}
          className="btn-secondary"
        >
          <X size={18} />
          Cancel
        </button>
      </div>

      <p className="text-xs text-gray-500 text-center">
        🖼️ Drag to reposition • Scroll to zoom • Use sliders for fine control
      </p>
    </div>
  );
};

export default ImageCropper;
