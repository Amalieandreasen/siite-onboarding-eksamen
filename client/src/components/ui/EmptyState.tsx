export default function EmptyState({ text }: { text: string }) {
  return (
    <p className="rounded-lg border border-neutral-300 bg-neutral-0 p-6 text-body-lg text-neutral-700">
      {text}
    </p>
  );
}
