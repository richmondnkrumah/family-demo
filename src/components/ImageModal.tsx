'use client';

import React from 'react';

interface ImageModalProps {
  image: string | null;
  onClose: () => void;
}

export function ImageModal({ image, onClose }: ImageModalProps) {
  if (!image) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image;
    link.download = 'family-image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div 
        className="absolute inset-0 cursor-pointer" 
        onClick={onClose}
        title="Close modal"
      />
      <div className="relative max-w-7xl w-full h-[90vh] flex flex-col items-center justify-center p-4 pointer-events-none">
        
        {/* Close Button - Top Right */}
        <div className="absolute top-6 right-6 sm:top-8 sm:right-8 z-50 pointer-events-auto">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md text-white rounded-lg transition-all shadow-lg cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            Close
          </button>
        </div>

        {/* Download Button - Bottom Center for premium feel */}
        <div className="absolute bottom-6 sm:bottom-8 z-50 pointer-events-auto">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600/80 hover:bg-blue-500 border border-blue-400/50 backdrop-blur-md text-white rounded-xl transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] cursor-pointer hover:-translate-y-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download Image
          </button>
        </div>
        
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt="Full screen view"
          className="w-full h-full object-contain rounded-xl shadow-2xl pointer-events-auto"
        />
      </div>
    </div>
  );
}
