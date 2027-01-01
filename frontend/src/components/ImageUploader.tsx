import { useState, useRef, useEffect, type ReactNode } from "react";
import { Camera, X } from "lucide-react";
import { compressImage } from "../utils/imageCompression";

type ImageUploaderProps = {
  initialImage?: string | null;
  onImageChange?: (file: File | null) => void;
  className?: string;
  clearButtonClassName?: string;
  fallback?: ReactNode;
  children?: ReactNode;
};

export function ImageUploader({
  initialImage = null,
  onImageChange,
  className = "",
  clearButtonClassName = "right-2 top-2",
  fallback,
  children,
}: ImageUploaderProps) {
  const [previewImage, setPreviewImage] = useState<string | null>(initialImage);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewImage && previewImage.startsWith("blob:")) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  useEffect(() => {
    setPreviewImage(initialImage);
  }, [initialImage]);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const compressedFile = await compressImage(file);
      onImageChange?.(compressedFile);

      if (previewImage && previewImage.startsWith("blob:")) {
        URL.revokeObjectURL(previewImage);
      }

      const objectUrl = URL.createObjectURL(compressedFile);
      setPreviewImage(objectUrl);
    }
  };

  const handleImageClear = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();

    if (previewImage && previewImage.startsWith("blob:")) {
      URL.revokeObjectURL(previewImage);
    }

    setPreviewImage(null);
    onImageChange?.(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="relative inline-block">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={handleImageClick}
        className={`group/upload relative block cursor-pointer overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-green-normal ${className}`}
        aria-label={previewImage ? "이미지 바꾸기" : "이미지 추가"}
      >
        {previewImage ? (
          <img
            src={previewImage}
            alt="이미지 미리보기"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          fallback
        )}
        <span
          aria-hidden
          className={`absolute inset-0 grid place-items-center bg-black/45 text-white transition-opacity ${
            previewImage || fallback
              ? "opacity-0 group-hover/upload:opacity-100 group-focus-visible/upload:opacity-100"
              : ""
          }`}
        >
          <Camera size={24} strokeWidth={1.5} />
        </span>
        {children}
      </button>
      {previewImage ? (
        <button
          type="button"
          onClick={handleImageClear}
          aria-label="이미지 삭제"
          title="이미지 삭제"
          className={`absolute z-10 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-gray-darkest/70 text-white backdrop-blur-md transition hover:bg-gray-darkest ${clearButtonClassName}`}
        >
          <X size={15} strokeWidth={2} />
        </button>
      ) : null}
    </div>
  );
}
