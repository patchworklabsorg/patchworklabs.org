export default function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mt-6 max-w-2xl space-y-3 text-ink-soft">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden className="select-none text-grape">
            ✦
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
