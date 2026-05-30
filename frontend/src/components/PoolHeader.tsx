import type { Pool } from '../lib/types';
import { categories } from '../lib/categories';

export function PoolHeader({ pool }: { pool: Pool }) {
  const meta = categories[pool.category];
  return (
    <section className="border-b border-line pb-8">
      <div className="mb-5 inline-flex items-center gap-2 rounded border border-line bg-[#fffdf8] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-red">
        <meta.Icon size={15} aria-hidden />
        {meta.label}
      </div>
      <h1 className="max-w-4xl font-serif text-5xl font-semibold leading-tight md:text-6xl">{pool.title}</h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-[#4a463f]">{pool.description}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-[1fr_280px]">
        <blockquote className="border-l-2 border-red pl-5 font-serif text-2xl leading-9 text-[#24211d]">
          {pool.criteria_text}
        </blockquote>
        <div className="space-y-3 text-sm">
          <div className="font-bold uppercase tracking-[0.12em] text-[#6e6a63]">Comparable works</div>
          {pool.comparable_urls.split('\n').map((url) => (
            <a key={url} href={url} target="_blank" rel="noreferrer" className="block break-words text-red underline-offset-4 hover:underline">
              {url}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
