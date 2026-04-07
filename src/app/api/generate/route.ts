import { NextResponse } from 'next/server';

const stripBase64Prefix = (dataUrl: string) => {
  if (!dataUrl) return "";

  const match = dataUrl.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!match) {
    console.error("Invalid base64 format:", dataUrl.slice(0, 50));
    return "";
  }

  return match[2]; // clean base64 ONLY
};

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { images } = data;
    
    if (!images || !images.character1 || !images.character2 || !images.character3 || !images.background) {
      return NextResponse.json({ error: 'Missing images payload. Please upload all 4 images.' }, { status: 400 });
    }

    const payload = {
      img1: stripBase64Prefix(images.character1),
      img2: stripBase64Prefix(images.character2),
      img3: stripBase64Prefix(images.character3),
      bg: stripBase64Prefix(images.background)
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
        return NextResponse.json({ error: `GPU Provider error (${response.status}): ${errorText}` }, { status: response.status });
    }

    const result = await response.json();
    
    // Check if the backend process returned a business-level error
    if (result.status === 'error' || result.error) {
        console.error('Modal API Application Error:', result.message || result.error);
        return NextResponse.json({ error: result.message || result.error || 'Generation failed on GPU backend.' }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true, 
      image_base64: result.image_base64
    });

  } catch (error: any) {
    console.error('Server Action Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
