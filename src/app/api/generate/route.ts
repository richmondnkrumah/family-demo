import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { images } = data;
    
    if (!images || !images.character1 || !images.character2 || !images.character3 || !images.background) {
      return NextResponse.json({ error: 'Missing images payload. Please upload all 4 images.' }, { status: 400 });
    }

    const generationId = uuidv4();

    // Create a row in Supabase indicating processing
    const { error: dbError } = await supabase
      .from('generations')
      .insert([
        { id: generationId, status: 'processing' }
      ]);
      
    if (dbError) {
      console.error('Failed to create generation row:', dbError);
      return NextResponse.json({ error: 'Failed to initialize generation in database.' }, { status: 500 });
    }

    const payload = {
      img1_url: images.character1,
      img2_url: images.character2,
      img3_url: images.character3,
      bg_url: images.background,
      generation_id: generationId
    };

    // Replace this with your actual Modal endpoint URL in production, e.g., via .env
    const modalUrl = process.env.MODAL_API_URL!;

    console.log('Sending request to Modal API at:', modalUrl);

    const response = await fetch(modalUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error('Modal API HTTP Error:', response.status, errorText);
        
        await supabase.from('generations').update({ status: 'error', error_message: 'GPU Provider error' }).eq('id', generationId);
        return NextResponse.json({ error: `GPU Provider error (${response.status}): ${errorText}` }, { status: response.status });
    }

    const result = await response.json();
    
    // Check if the backend process returned a business-level error
    if (result.status === 'error' || result.error) {
        console.error('Modal API Application Error:', result.message || result.error);
        await supabase.from('generations').update({ status: 'error', error_message: result.message }).eq('id', generationId);
        
        return NextResponse.json({ error: result.message || result.error || 'Generation failed on GPU backend.' }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true, 
      generationId,
      image_url: result.image_url
    });

  } catch (error: any) {
    console.error('Server Action Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
