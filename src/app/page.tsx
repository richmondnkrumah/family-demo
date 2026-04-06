'use client';

import { useState } from "react";
import { ImageUploadSlot } from "@/components/ImageUploadSlot";

export default function Home() {
  const [character1, setCharacter1] = useState<string | null>(null);
  const [character2, setCharacter2] = useState<string | null>(null);
  const [character3, setCharacter3] = useState<string | null>(null);
  const [background, setBackground] = useState<string | null>(null);
  
  const [isGenerating, setIsGenerating] = useState(false);

  const canGenerate = character1 && character2 && character3 && background;

  const handleReset = () => {
    setCharacter1(null);
    setCharacter2(null);
    setCharacter3(null);
    setBackground(null);
  };

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          images: {
            character1,
            character2,
            character3,
            background
          }
        })
      });
      
      const data = await response.json();
      console.log('Generation response:', data);
      alert('Generation triggered successfully! Check console for debug output.');
    } catch (error) {
      console.error('Error triggering generation:', error);
      alert('Failed to trigger generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="flex-1 p-4 md:p-8 flex flex-col max-w-[1600px] mx-auto w-full h-full relative">
      
      {/* Background Orbs to emphasize glassmorphism */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/20 blur-[120px]" />
        <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] rounded-full bg-blue-600/10 blur-[100px]" />
      </div>

      <header className="mb-6 flex-shrink-0 flex sm:flex-row flex-col justify-between items-start sm:items-center gap-4 relative z-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 drop-shadow-sm">Family Image Generator</h1>
          <p className="text-[var(--foreground)] opacity-70">Upload 3 character images and 1 background to get started</p>
        </div>
        <button
          onClick={handleReset}
          className="px-4 py-2 text-sm font-medium border border-white/10 bg-white/5 hover:bg-white/10 backdrop-blur-md rounded-lg transition-all cursor-pointer shadow-sm"
        >
          Reset All Images
        </button>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 min-h-0 pb-4 relative z-10">
        {/* Left Column: Image Upload section */}
        <div className="grid grid-cols-2 grid-rows-2 gap-4 h-full min-h-0 border border-white/10 bg-white/5 backdrop-blur-xl p-4 rounded-3xl shadow-[0_8px_32px_0_rgba(0,0,0,0.36)]">
          <div className="h-full min-h-0">
            <ImageUploadSlot 
              label="Upload Character 1" 
              image={character1} 
              onImageChange={setCharacter1} 
            />
          </div>
          <div className="h-full min-h-0">
            <ImageUploadSlot 
              label="Upload Character 2" 
              image={character2} 
              onImageChange={setCharacter2} 
            />
          </div>
          <div className="h-full min-h-0">
            <ImageUploadSlot 
              label="Upload Character 3" 
              image={character3} 
              onImageChange={setCharacter3} 
            />
          </div>
          <div className="h-full min-h-0">
            <ImageUploadSlot 
              label="Upload Background" 
              image={background} 
              onImageChange={setBackground} 
            />
          </div>
        </div>

        {/* Right Column: Action section */}
        <div className="flex flex-col items-center justify-center p-8 border border-white/10 bg-white/5 backdrop-blur-xl rounded-3xl h-full shadow-[0_8px_32px_0_rgba(0,0,0,0.36)]">
          <div className="text-center max-w-md w-full">
            <h2 className="text-2xl font-semibold mb-4 drop-shadow-sm">Ready to Create?</h2>
            <p className="mb-8 text-[var(--foreground)] opacity-70">
              When you have uploaded all 3 characters and the background, you can start the generation process.
            </p>
            
            <button
              onClick={handleGenerate}
              disabled={!canGenerate || isGenerating}
              className={`w-full py-4 px-8 text-lg font-bold rounded-xl transition-all duration-300 backdrop-blur-md border ${
                canGenerate && !isGenerating
                  ? 'bg-blue-600/60 hover:bg-blue-500/80 border-blue-400/50 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] hover:-translate-y-1 cursor-pointer'
                  : 'bg-white/5 border-white/10 text-[var(--foreground)] opacity-40 cursor-not-allowed'
              }`}
            >
              {isGenerating ? 'Enqueuing to Modal GPU...' : 'Generate Family Image'}
            </button>
            
            {!canGenerate && (
              <p className="mt-4 text-sm text-red-400/80 drop-shadow-sm">
                * Please upload all 4 images first
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
