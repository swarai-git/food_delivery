import { useState, useRef, useEffect } from "react";
import { UploadCloud, X } from "lucide-react";

/**
 * ImageUpload component for selecting, previewing, and removing images.
 * It passes the actual File object back to the parent form via onChange.
 */
const ImageUpload = ({ label = "Upload Image", currentImageUrl, onChange, error }) => {
  const [preview, setPreview] = useState(currentImageUrl || null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    // If the parent updates the current image (e.g., loading edit data), update preview
    if (currentImageUrl && typeof currentImageUrl === "string") {
      setPreview(currentImageUrl);
    }
  }, [currentImageUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please upload a valid image file.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds 5MB limit.");
        return;
      }
      
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
      onChange(file); // Pass file to parent
    }
  };

  const handleRemove = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onChange(null); // Clear file in parent
  };

  return (
    <div className="flex flex-col gap-2">
      {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
      
      {!preview ? (
        <div
          className="relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-300 rounded-lg bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="w-8 h-8 text-slate-400 mb-2" />
          <span className="text-sm text-slate-500 font-medium">Click to upload image</span>
          <span className="text-xs text-slate-400 mt-1">SVG, PNG, JPG or GIF (max. 5MB)</span>
        </div>
      ) : (
        <div className="relative w-full max-w-sm rounded-lg overflow-hidden border border-slate-200">
          <img src={preview} alt="Preview" className="w-full h-48 object-cover" />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1.5 bg-white/80 hover:bg-white text-slate-700 rounded-full shadow-sm backdrop-blur-sm transition-all"
            title="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
};

export default ImageUpload;
