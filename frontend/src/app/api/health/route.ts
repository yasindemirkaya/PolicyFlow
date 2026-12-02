import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    {
      success: true,
      data: {
        service: 'frontend',
        status: 'healthy',
        timestamp: new Date().toISOString(),
      },
    },
    { status: 200 }
  );
}
