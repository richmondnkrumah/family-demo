'use client';

import { useState, useEffect } from "react";
import { ImageUploadSlot } from "@/components/ImageUploadSlot";
import { ImageModal } from "@/components/ImageModal";
import { supabase } from "@/lib/supabase";
import { v4 as uuidv4 } from "uuid";

export default function Home() {
  const [character1, setCharacter1] = useState<string | null>(null);
  const [character2, setCharacter2] = useState<string | null>(null);
  const [character3, setCharacter3] = useState<string | null>(null);
  const [background, setBackground] = useState<string | null>(null);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedModalImage, setSelectedModalImage] = useState<string | null>(null);
  const [generationTimer, setGenerationTimer] = useState(0);
  const [loadingText, setLoadingText] = useState("Generating Image...");

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isGenerating) {
      setGenerationTimer(0);
      interval = setInterval(() => {
        setGenerationTimer(prev => prev + 1);
      }, 1000);
    } else {
      setGenerationTimer(0);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const canGenerate = character1 && character2 && character3 && background;

  const handleReset = () => {
    setCharacter1(null);
    setCharacter2(null);
    setCharacter3(null);
    setBackground(null);
    setGeneratedImage(null);
    setErrorMsg(null);
  };

  const uploadImageToSupabase = async (dataUrl: string, prefix: string) => {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const fileExt = blob.type.split('/')[1] || 'png';
    const fileName = `${prefix}-${uuidv4()}.${fileExt}`;
    
    const { error } = await supabase.storage
      .from('uploads')
      .upload(fileName, blob, {
        contentType: blob.type,
        upsert: false
      });
      
    if (error) {
      throw new Error(`Failed to upload ${prefix} image: ${error.message}`);
    }
    
    const { data: { publicUrl } } = supabase.storage.from('uploads').getPublicUrl(fileName);
    return publicUrl;
  };

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setIsGenerating(true);
    setErrorMsg(null);
    setGeneratedImage(null);
    setLoadingText("Uploading Input Images...");
    
    try {
      // 1. Upload images
      const char1Url = await uploadImageToSupabase(character1!, 'char1');
      const char2Url = await uploadImageToSupabase(character2!, 'char2');
      const char3Url = await uploadImageToSupabase(character3!, 'char3');
      const bgUrl = await uploadImageToSupabase(background!, 'bg');
      
      setLoadingText("Triggering GPU Pipeline...");
      // 2. Call API
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: {
            character1: char1Url,
            character2: char2Url,
            character3: char3Url,
            background: bgUrl
          }
        })
      });
      
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || 'Failed to trigger generation');

      const { generationId, image_url } = data;
      console.log('Generation API returned for ID:', generationId);
      
      // If the backend used .remote(), the image is already created and returned!
      if (image_url) {
        setGeneratedImage(image_url);
        setIsGenerating(false);
        setLoadingText("Generation Complete!");
      } else {
        setLoadingText(`Waiting for GPU Worker (ID: ${generationId})...`);
      }
      
      // 3. Subscribe to Realtime Updates (handles .spawn() async pattern if image_url wasn't ready)
      const channel = supabase.channel(`generation_${generationId}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'generations', filter: `id=eq.${generationId}` },
          (payload) => {
            const newRecord = payload.new;
            console.log("Realtime update:", newRecord);
            if (newRecord.status === 'success' && newRecord.image_url) {
              setGeneratedImage(newRecord.image_url);
              setIsGenerating(false);
              supabase.removeChannel(channel);
            } else if (newRecord.status === 'error') {
              setErrorMsg(newRecord.error_message || 'Image generation failed on server.');
              setIsGenerating(false);
              supabase.removeChannel(channel);
            }
          }
        )
        .subscribe();

    } catch (error: any) {
      console.error('Error triggering generation:', error);
      setErrorMsg(error.message || 'An unexpected error occurred during generation.');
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
              onViewImage={setSelectedModalImage}
            />
          </div>
          <div className="h-full min-h-0">
            <ImageUploadSlot 
              label="Upload Character 2" 
              image={character2} 
              onImageChange={setCharacter2} 
              onViewImage={setSelectedModalImage}
            />
          </div>
          <div className="h-full min-h-0">
            <ImageUploadSlot 
              label="Upload Character 3" 
              image={character3} 
              onImageChange={setCharacter3} 
              onViewImage={setSelectedModalImage}
            />
          </div>
          <div className="h-full min-h-0">
            <ImageUploadSlot 
              label="Upload Background" 
              image={background} 
              onImageChange={setBackground} 
              onViewImage={setSelectedModalImage}
            />
          </div>
        </div>

        {/* Right Column: Action section / Result section */}
        <div className="flex flex-col items-center justify-center p-8 border border-white/10 bg-white/5 backdrop-blur-xl rounded-3xl h-full shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] relative overflow-hidden">
          
          {generatedImage ? (
             <div className="w-full h-full flex flex-col items-center justify-center animate-in fade-in duration-500">
               <h2 className="text-xl font-semibold mb-4 drop-shadow-sm">Generated Image</h2>
               <div className="relative w-full flex-1 max-h-[80%] rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-black/20">
                 <img 
                   src={generatedImage} 
                   alt="Generated Family" 
                   onClick={() => setSelectedModalImage(generatedImage)}
                   className="w-full h-full object-contain cursor-pointer transition-transform hover:scale-[1.02]" 
                 />
               </div>
               <button
                  onClick={() => setGeneratedImage(null)}
                  className="mt-6 px-6 py-2 border border-white/20 bg-white/5 hover:bg-white/10 backdrop-blur-md rounded-lg transition-all cursor-pointer shadow-sm"
               >
                 Create Another
               </button>
             </div>
          ) : (
            <div className="text-center max-w-md w-full">
              <h2 className="text-2xl font-semibold mb-4 drop-shadow-sm">Ready to Create?</h2>
              <p className="mb-8 text-[var(--foreground)] opacity-70">
                When you have uploaded all 4 images, you can start the generation process.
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
                {isGenerating ? (
                  <div className="flex items-center justify-center gap-3">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>{loadingText} ({generationTimer}s)</span>
                  </div>
                ) : (
                  'Generate Family Image'
                )}
              </button>
              
              {!canGenerate && (
                <p className="mt-4 text-sm text-red-400/80 drop-shadow-sm">
                  * Please upload all 4 images first
                </p>
              )}

              {/* Error Display */}
              {errorMsg && (
                <div className="mt-6 p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-200 text-sm animate-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-2 font-semibold mb-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                    Error
                  </div>
                  <p>{errorMsg}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ImageModal 
        image={selectedModalImage} 
        onClose={() => setSelectedModalImage(null)} 
      />
    </main>
  );
}
