import { NextResponse } from 'next/server';

export async function POST(request) {
  const scriptUrl = process.env.APPS_SCRIPT_URL;
  const scriptSecret = process.env.APPS_SCRIPT_SECRET;
  const addPin = process.env.ADD_CARD_PIN;

  if (!scriptUrl || !scriptSecret || !addPin) {
    return NextResponse.json(
      { error: 'Missing APPS_SCRIPT_URL, APPS_SCRIPT_SECRET, or ADD_CARD_PIN in Vercel environment variables.' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { domain = '', front = '', back = '', pin = '' } = body;

    if (pin !== addPin) {
      return NextResponse.json({ error: 'Wrong PIN.' }, { status: 401 });
    }

    if (!front.trim() || !back.trim()) {
      return NextResponse.json({ error: 'Front and back are required.' }, { status: 400 });
    }

    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        secret: scriptSecret,
        action: 'addCard',
        card: {
          domain: domain.trim() || 'General',
          front: front.trim(),
          back: back.trim(),
          source: 'user added'
        }
      })
    });

    const data = await response.json();

    if (!response.ok || data.ok === false) {
      return NextResponse.json({ error: data.error || 'Could not add card.' }, { status: 500 });
    }

    return NextResponse.json({ ok: true, card: data.card });
  } catch (error) {
    return NextResponse.json({ error: 'Could not add card.' }, { status: 500 });
  }
}
