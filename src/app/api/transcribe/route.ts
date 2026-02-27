import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { audioBase64 } = body;

    if (!audioBase64) {
      return NextResponse.json({ error: 'No se proporcionó audio' }, { status: 400 });
    }

    const zai = await ZAI.create();
    
    const response = await zai.audio.asr.create({
      file_base64: audioBase64,
      language: 'es',
    });

    return NextResponse.json({ 
      success: true, 
      transcription: response.text 
    });
  } catch (error) {
    console.error('Error in transcription:', error);
    return NextResponse.json({ 
      error: 'Error en la transcripción de audio' 
    }, { status: 500 });
  }
}
