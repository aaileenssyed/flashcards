'use client';

import { useEffect, useMemo, useState } from 'react';

const FALLBACK_CARDS = [
  {
    id: 'local-001',
    domain: 'Network Security',
    front: 'NIDS',
    back: 'Network Intrusion Detection System. It watches network traffic and alerts when something looks suspicious.',
    source: 'local starter'
  },
  {
    id: 'local-002',
    domain: 'Access Control',
    front: 'Least Privilege',
    back: 'Give someone only the access they need to do their job, nothing extra.',
    source: 'local starter'
  },
  {
    id: 'local-003',
    domain: 'Security Operations',
    front: 'Incident Response',
    back: 'The planned steps a team follows when a security problem happens: detect, contain, remove, recover, and learn.',
    source: 'local starter'
  }
];

const SECTION_LABELS = [
  'Simple meaning:',
  'Easy analogy:',
  'Technical example:',
  'Example:',
  'Practical example:',
  'What it looks at:',
  'When to use:',
  'Why it matters:',
  'Do not confuse with:',
  'Common confusion:',
  'Easy memory:',
  'Order / flow:',
  'Scenario:',
  'Answer:',
  'Key idea:',
  'Full form:',
  'Full forms:',
  'Full form(s):'
];

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function makeReadableBackText(text = '') {
  let output = String(text).replace(/\r\n/g, '\n').trim();

  // Add spacing before section labels like "Easy analogy:" and "Full form:"
  SECTION_LABELS.forEach((label) => {
    const pattern = new RegExp(`\\s*${escapeRegex(label)}`, 'g');
    output = output.replace(pattern, `\n\n${label}`);
  });

  // Remove extra blank space at the start
  output = output.replace(/^\n+/, '');

  // Make numbered flow lists easier to read:
  // "1. Physical 2. Data Link 3. Network" becomes separate lines.
  output = output.replace(/\s+(\d+\.\s)/g, '\n$1');

  // Clean up too many blank lines
  output = output.replace(/\n{3,}/g, '\n\n');

  return output;
}

function renderCardText(text, isBack) {
  const readableText = isBack ? makeReadableBackText(text) : String(text || '');

  return readableText.split(/\n{2,}/).map((block, blockIndex) => {
    const lines = block.split('\n');

    return (
      <div className="textBlock" key={blockIndex}>
        {lines.map((line, lineIndex) => {
          const trimmed = line.trim();
          const isSectionLabel = SECTION_LABELS.includes(trimmed);

          return (
            <span
              key={lineIndex}
              className={isSectionLabel ? 'sectionLabel' : 'textLine'}
            >
              {trimmed}
              {lineIndex < lines.length - 1 && <br />}
            </span>
          );
        })}
      </div>
    );
  });
}

export default function Home() {
  const [cards, setCards] = useState(FALLBACK_CARDS);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ domain: '', front: '', back: '', pin: '' });

  const current = useMemo(() => cards[index] || FALLBACK_CARDS[0], [cards, index]);

  async function loadCards() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/cards', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load cards');
      if (Array.isArray(data.cards) && data.cards.length > 0) {
        setCards(data.cards);
        setIndex(0);
      }
    } catch (err) {
      setError('Using starter cards until your connection is ready.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCards();
  }, []);

  function nextCard() {
    setFlipped(false);
    setIndex((prev) => (prev + 1) % cards.length);
  }

  function previousCard() {
    setFlipped(false);
    setIndex((prev) => (prev - 1 + cards.length) % cards.length);
  }

  function shuffleCard() {
    setFlipped(false);
    setIndex(Math.floor(Math.random() * cards.length));
  }

  async function addCard(e) {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const res = await fetch('/api/add-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save card');
      setForm({ domain: '', front: '', back: '', pin: '' });
      setShowForm(false);
      await loadCards();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="shell">
      <button className="addButton" onClick={() => setShowForm(true)} aria-label="Add card">+</button>

      <section className="hero">
        <p className="eyebrow"></p>
        <h1>Security words, in plain English.</h1>
        <p className="subtext">Flip the card. Learn the term.</p>
      </section>

      <section className="studyArea">
        <div className="metaRow">
          <span>{current.domain || 'General'}</span>
          <span>{cards.length ? `${index + 1} / ${cards.length}` : '0 / 0'}</span>
        </div>

        <button className={`card ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)}>
          <span className="cardHint">{flipped ? 'Back' : 'Front'}</span>
          <div className={`cardText ${flipped ? 'backText' : 'frontText'}`}>
             {renderCardText(flipped ? current.back : current.front, flipped)}
          </div>
          <span className="tapHint">tap to flip</span>
        </button>

        <div className="actions">
          <button onClick={previousCard}>Back</button>
          <button onClick={shuffleCard}>Shuffle</button>
          <button onClick={nextCard}>Next</button>
        </div>

        {loading && <p className="status">Loading cards...</p>}
        {error && <p className="status error">{error}</p>}
      </section>

      {showForm && (
        <div className="modalBackdrop" onClick={() => setShowForm(false)}>
          <form className="modal" onSubmit={addCard} onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h2>Add a card</h2>
              <button type="button" onClick={() => setShowForm(false)}>×</button>
            </div>

            <label>
              Domain
              <input
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                placeholder="Network Security"
              />
            </label>

            <label>
              Front
              <textarea
                required
                value={form.front}
                onChange={(e) => setForm({ ...form, front: e.target.value })}
                placeholder="NIDS"
              />
            </label>

            <label>
              Back
              <textarea
                required
                value={form.back}
                onChange={(e) => setForm({ ...form, back: e.target.value })}
                placeholder="A tool that watches network traffic and alerts on suspicious activity."
              />
            </label>

            <label>
              Add PIN
              <input
                required
                type="password"
                value={form.pin}
                onChange={(e) => setForm({ ...form, pin: e.target.value })}
                placeholder="Enter PIN"
              />
            </label>

            <button className="saveButton" disabled={saving}>{saving ? 'Saving...' : 'Save card'}</button>
          </form>
        </div>
      )}
    </main>
  );
}
