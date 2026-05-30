import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Category, Pool } from '../lib/types';
import { categoryOptions } from '../lib/categories';
import { getSlushClient } from '../lib/genlayer';
import { PoolList } from '../components/PoolList';

type SortMode = 'newest' | 'closing' | 'contested';

export function HomePage() {
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [sort, setSort] = useState<SortMode>('newest');
  const { data = [], isLoading } = useQuery({
    queryKey: ['open-pools'],
    queryFn: async () => (await getSlushClient()).listOpenPools(),
  });

  const pools = useMemo(() => {
    const filtered = category === 'all' ? data : data.filter((pool) => pool.category === category);
    const sorted = [...filtered];
    sorted.sort((a: Pool, b: Pool) => {
      if (sort === 'closing') return a.deadline_ts - b.deadline_ts;
      if (sort === 'contested') return b.submission_count - a.submission_count;
      return b.id - a.id;
    });
    return sorted;
  }, [category, data, sort]);

  return (
    <main>
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="max-w-4xl font-serif text-6xl font-semibold leading-[0.95] md:text-8xl">The slush pile, solved.</h1>
          <p className="mt-6 max-w-2xl text-xl leading-8 text-[#4a463f]">Every submission read. Every submitter heard. Top picks delivered to the desk that matters.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setCategory('all')} className={`focus-ring rounded border px-3 py-2 text-sm font-semibold ${category === 'all' ? 'border-red bg-red text-white' : 'border-line bg-[#fffdf8]'}`}>All</button>
            {categoryOptions.map((option) => (
              <button key={option.value} onClick={() => setCategory(option.value)} className={`focus-ring rounded border px-3 py-2 text-sm font-semibold ${category === option.value ? 'border-red bg-red text-white' : 'border-line bg-[#fffdf8]'}`}>
                {option.label}
              </button>
            ))}
          </div>
          <select value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="focus-ring rounded border border-line bg-[#fffdf8] px-3 py-2 text-sm font-semibold">
            <option value="newest">Newest</option>
            <option value="closing">Closing soon</option>
            <option value="contested">Most contested</option>
          </select>
        </div>
        {isLoading ? <div className="text-sm text-[#6e6a63]">Loading pools.</div> : <PoolList pools={pools} />}
      </section>
    </main>
  );
}
