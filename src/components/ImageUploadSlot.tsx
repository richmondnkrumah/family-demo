'use client';

import React, { useRef } from 'react';

interface ImageUploadSlotProps {
  label: string;
  image: string | null;
  onImageChange: (image: string | null) => void;
  onViewImage?: (image: string) => void;
}

export function ImageUploadSlot({ label, image, onImageChange, onViewImage }: ImageUploadSlotProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onImageChange(event.target?.result as string);
      };
      reader.readAsDataURL(file);
      if (fileInputRef.current) { fileInputRef.current.value = ''; }
    }
  };

  const handleContainerClick = () => {
    if (!image) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col rounded-2xl overflow-hidden group border border-white/10 bg-white/5 backdrop-blur-md shadow-sm transition-all hover:bg-white/10">
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      
      {image ? (
        <div className="relative w-full h-full flex items-center justify-center bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={image} 
            alt={label} 
            onClick={() => onViewImage && onViewImage(image)}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${onViewImage ? 'cursor-pointer' : ''}`} 
          />
          <button
            onClick={() => onImageChange(null)}
            className="absolute top-3 right-3 bg-red-500/80 hover:bg-red-400 backdrop-blur-md border border-white/20 text-white text-xs px-3 py-1.5 rounded-md transition-colors z-10 shadow-lg font-medium cursor-pointer"
            title="Remove image"
          >
            Remove
          </button>
        </div>
      ) : (
        <button
          onClick={handleContainerClick}
          className="flex-1 w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-white/20 hover:border-white/40 transition-all duration-300 cursor-pointer group-hover:scale-[1.02]"
        >
          <span className="text-white/80 text-4xl mb-3 leading-none drop-shadow-md">+</span>
          <span className="text-white font-medium tracking-wide text-sm drop-shadow-sm">{label}</span>
          <span className="text-white/60 text-xs mt-1">Click to upload</span>
        </button>
      )}
    </div>
  );
}
