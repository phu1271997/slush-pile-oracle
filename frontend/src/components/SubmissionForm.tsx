import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getSlushClient } from '../lib/genlayer';
import type { Pool } from '../lib/types';

export function SubmissionForm({ pool, onClose, onSubmitted }: { pool: Pool; onClose: () => void; onSubmitted: (id: number) => void }) {
  const [url, setUrl] = useState('');
  const [pitch, setPitch] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Use an HTTP or HTTPS URL');
    } catch {
      toast.error('Enter a valid public URL.');
      return;
    }
    if (pitch.trim().length < 30) {
      toast.error('Add a pitch with at least 30 characters.');
      return;
    }
    setBusy(true);
    try {
      const client = await getSlushClient();
      const id = await client.submit({ pool_id: pool.id, submission_url: url, pitch_text: pitch, stake: pool.stake_required });
      toast.success(`Submission ${id} received.`);
      onSubmitted(id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Submission failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-30 bg-ink/30 px-4 py-8">
      <div className="mx-auto max-w-2xl rounded bg-paper p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-serif text-3xl font-semibold">Submit your work</h2>
          <button className="focus-ring rounded p-2 hover:bg-mist" onClick={onClose} aria-label="Close">
            <X size={18} aria-hidden />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-5">
          <label className="block">
            <span className="text-sm font-semibold">Public submission URL</span>
            <input className="focus-ring mt-2 w-full rounded border border-line bg-[#fffdf8] px-3 py-3" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://docs.google.com/document/d/..." />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Pitch</span>
            <textarea className="focus-ring mt-2 min-h-36 w-full rounded border border-line bg-[#fffdf8] px-3 py-3 leading-6" value={pitch} onChange={(event) => setPitch(event.target.value)} placeholder="What is this, and what should the reviewer notice?" />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div className="text-sm text-[#6e6a63]">Stake: <span className="font-mono font-bold text-ink">${pool.stake_required / 100}</span></div>
            <button disabled={busy} className="focus-ring rounded border border-red bg-red px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
              {busy ? 'Submitting' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
