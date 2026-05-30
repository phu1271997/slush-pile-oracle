import type { Submission } from '../lib/types';
import { DimensionBars } from './DimensionBars';
import { ScoreBadge } from './ScoreBadge';
import { TierBadge } from './TierBadge';

export function FeedbackPanel({ submission }: { submission: Submission }) {
  if (submission.status === 'PENDING') {
    return <div className="border border-line bg-mist px-5 py-4 text-sm text-[#6e6a63]">The AI judge has not evaluated this submission yet.</div>;
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-red">AI brief</div>
          <ScoreBadge score={submission.score} />
        </div>
        <TierBadge tier={submission.tier} />
      </div>

      <DimensionBars dimensions={submission.dimensions} />

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="mb-3 font-serif text-2xl font-semibold">Strengths</h2>
          <ul className="space-y-3 text-sm leading-6">
            {submission.strengths.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-serif text-2xl font-semibold">Weaknesses</h2>
          <ul className="space-y-3 text-sm leading-6">
            {submission.weaknesses.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>

      <article className="max-w-[720px] whitespace-pre-line font-serif text-xl leading-8 text-[#24211d]">
        {submission.feedback_text}
      </article>

      <footer className="border-t border-line pt-4 text-sm text-[#6e6a63]">
        AI-suspicion: <span className="font-semibold text-ink">{submission.ai_generated_suspicion}</span>. {submission.ai_suspicion_reasoning}
      </footer>
    </section>
  );
}
