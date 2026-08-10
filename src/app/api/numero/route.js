import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { partidaId, numero, orden } = await request.json();

    return NextResponse.json({
      success: true,
      partidaId,
      numero,
      orden,
    });
  } catch (error) {
    console.error('Error en la API de números:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
