import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { categoryOptions } from '../lib/categories';
import type { Category } from '../lib/types';
import { getSlushClient } from '../lib/genlayer';
import { PoolCard } from '../components/PoolCard';

export function CreatePoolPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('Literary Agent: Voice-Driven Fiction');
  const [description, setDescription] = useState('Looking for character-driven literary fiction in the lineage of Robinson and Cusk.');
  const [category, setCategory] = useState<Category>('manuscript');
  const [criteria, setCriteria] = useState('Character-driven literary fiction; quiet but propulsive; strong interior voice.');
  const [comparables, setComparables] = useState('https://www.nytimes.com/2020/09/29/books/review-jack-marilynne-robinson.html\nhttps://www.theguardian.com/books/2018/may/05/kudos-rachel-cusk-review');
  const [stake, setStake] = useState(2000);
  const [topN, setTopN] = useState(3);
  const [deadline, setDeadline] = useState(() => new Date(Date.now() + 86400 * 1000 * 7).toISOString().slice(0, 10));
  const [busy, setBusy] = useState(false);

  const preview = {
    id: 999,
    title,
    description,
    category,
    criteria_text: criteria,
    comparable_urls: comparables,
    stake_required: stake,
    top_n: topN,
    deadline_ts: Math.floor(new Date(deadline).getTime() / 1000),
    creator: '0xpreview',
    reviewer_name: 'Connected reviewer',
    status: 'OPEN' as const,
    submission_count: 0,
    finalized_at: 0,
    reviewer_pot_claimed: false,
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const urls = comparables.split('\n').map((line) => line.trim()).filter(Boolean);
    if (urls.length < 2 || urls.length > 4) {
      toast.error('Add 2 to 4 comparable URLs.');
      return;
    }
    setBusy(true);
    try {
      const client = await getSlushClient();
      const id = await client.createPool({
        title,
        description,
        category,
        criteria_text: criteria,
        comparable_urls: urls.join('\n'),
        stake_required: stake,
        top_n: topN,
        deadline_ts: preview.deadline_ts,
      });
      toast.success(`Pool ${id} created.`);
      navigate(`/pool/${id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Pool creation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-serif text-5xl font-semibold">Create a submission pool</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <form onSubmit={submit} className="space-y-5">
          <label className="block"><span className="text-sm font-semibold">Title</span><input className="focus-ring mt-2 w-full rounded border border-line bg-[#fffdf8] px-3 py-3" value={title} onChange={(event) => setTitle(event.target.value)} /></label>
          <label className="block"><span className="text-sm font-semibold">Description</span><textarea className="focus-ring mt-2 min-h-24 w-full rounded border border-line bg-[#fffdf8] px-3 py-3" value={description} onChange={(event) => setDescription(event.target.value)} /></label>
          <div>
            <div className="text-sm font-semibold">Category</div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {categoryOptions.map((option) => (
                <label key={option.value} className={`flex cursor-pointer items-center gap-3 rounded border px-3 py-3 text-sm ${category === option.value ? 'border-red bg-[#fff6f1]' : 'border-line bg-[#fffdf8]'}`}>
                  <input type="radio" name="category" checked={category === option.value} onChange={() => setCategory(option.value)} />
                  {option.label}
                </label>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="text-sm font-semibold">Evaluation criteria</span>
            <textarea className="focus-ring mt-2 min-h-32 w-full rounded border border-line bg-[#fffdf8] px-3 py-3 leading-6" value={criteria} onChange={(event) => setCriteria(event.target.value)} />
            <span className="mt-2 block text-xs leading-5 text-[#6e6a63]">Be specific. The AI judge reads this verbatim.</span>
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Comparable works</span>
            <textarea className="focus-ring mt-2 min-h-28 w-full rounded border border-line bg-[#fffdf8] px-3 py-3 leading-6" value={comparables} onChange={(event) => setComparables(event.target.value)} />
            <span className="mt-2 block text-xs leading-5 text-[#6e6a63]">Use 2 to 4 URLs, one per line.</span>
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label><span className="text-sm font-semibold">Stake cents</span><input type="number" className="focus-ring mt-2 w-full rounded border border-line bg-[#fffdf8] px-3 py-3" value={stake} onChange={(event) => setStake(Number(event.target.value))} /></label>
            <label><span className="text-sm font-semibold">Top N</span><input type="number" className="focus-ring mt-2 w-full rounded border border-line bg-[#fffdf8] px-3 py-3" value={topN} onChange={(event) => setTopN(Number(event.target.value))} /></label>
            <label><span className="text-sm font-semibold">Deadline</span><input type="date" className="focus-ring mt-2 w-full rounded border border-line bg-[#fffdf8] px-3 py-3" value={deadline} onChange={(event) => setDeadline(event.target.value)} /></label>
          </div>
          <button disabled={busy} className="focus-ring rounded border border-red bg-red px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? 'Creating' : 'Create pool'}</button>
        </form>
        <aside>
          <div className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#6e6a63]">Live preview</div>
          <PoolCard pool={preview} />
        </aside>
      </div>
    </main>
  );
}
