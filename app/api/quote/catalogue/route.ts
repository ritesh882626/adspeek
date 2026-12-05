import { NextResponse } from 'next/server';
import { getCatalogue } from '@/lib/quote/catalogue';

export const revalidate = 60;

export async function GET() {
  const catalogue = await getCatalogue();
  return NextResponse.json(catalogue);
}
