export default function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-neutral-300 bg-neutral-0 p-6">
      <h2 className="mb-4 text-h3 font-bold">{title}</h2>
      {children}
    </div>
  );
}
