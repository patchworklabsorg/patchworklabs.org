export default function Mail({ to, subject }: { to: string; subject?: string }) {
  const href = subject
    ? `mailto:${to}?subject=${encodeURIComponent(subject)}`
    : `mailto:${to}`;
  return (
    <a href={href} className="font-medium text-grape hover:underline">
      {to}
    </a>
  );
}
