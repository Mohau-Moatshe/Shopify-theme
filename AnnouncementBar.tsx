const messages = [
  "WELCOME!",
  "SITEWIDE SALE",
  "FREE SHIPPING ON ORDERS OVER $50!",
];

export function AnnouncementBar() {
  // Repeat enough times for seamless marquee on wide screens
  const loop = Array.from({ length: 6 }).flatMap(() => messages);
  return (
    <div className="w-full bg-foreground text-background overflow-hidden">
      <div className="relative flex whitespace-nowrap py-2">
        <div className="flex shrink-0 animate-[marquee_40s_linear_infinite] gap-10 px-5">
          {loop.map((m, i) => (
            <span key={`a-${i}`} className="text-xs font-semibold tracking-[0.18em] uppercase">
              {m} <span className="mx-3 opacity-40">✦</span>
            </span>
          ))}
        </div>
        <div className="flex shrink-0 animate-[marquee_40s_linear_infinite] gap-10 px-5" aria-hidden="true">
          {loop.map((m, i) => (
            <span key={`b-${i}`} className="text-xs font-semibold tracking-[0.18em] uppercase">
              {m} <span className="mx-3 opacity-40">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
