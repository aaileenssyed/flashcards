import { NextResponse } from 'next/server';

export async function GET() {
  const scriptUrl = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;

  if (!scriptUrl || !secret) {
    return NextResponse.json(
      { error: 'Missing APPS_SCRIPT_URL or APPS_SCRIPT_SECRET in Vercel environment variables.' },
      { status: 500 }
    );
  }

  try {
    const url = `${scriptUrl}?secret=${encodeURIComponent(secret)}`;
    const response = await fetch(url, { cache: 'no-store' });
    const data = await response.json();

    if (!response.ok || data.ok === false) {
      return NextResponse.json({ error: data.error || 'Apps Script returned an error.' }, { status: 500 });
    }

    return NextResponse.json({ cards: data.cards || [] });
  } catch (error) {
    return NextResponse.json({ error: 'Could not fetch cards from Apps Script.' }, { status: 500 });
  }
}
