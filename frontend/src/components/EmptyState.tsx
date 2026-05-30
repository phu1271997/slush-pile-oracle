export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="border border-dashed border-line px-6 py-10 text-center">
      <h2 className="font-serif text-3xl font-semibold">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#6e6a63]">{body}</p>
    </div>
  );
}
