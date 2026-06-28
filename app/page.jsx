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
          <span className="cardText">{flipped ? current.back : current.front}</span>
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
