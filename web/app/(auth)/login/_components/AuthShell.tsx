import type { ReactNode } from 'react';

export function AuthShell({
  card,
  sidebar,
}: {
  card: ReactNode;
  sidebar: ReactNode;
}) {
  return (
    <section className="relative h-screen w-full overflow-hidden bg-[#04050d] text-white">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/auth/login-background.jpg')" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(1,3,10,0.42)_0%,rgba(4,7,18,0.24)_42%,rgba(4,7,18,0.14)_72%,rgba(4,7,18,0.24)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(76,29,149,0.28),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.14),transparent_20%)]" />

      <div className="grid h-full lg:grid-cols-[0.94fr_1.06fr]">
        {sidebar}
        <div className="relative flex items-center justify-center px-6 py-6 lg:px-6 lg:py-6">
          <div className="absolute right-16 top-28 hidden h-36 w-36 rounded-full bg-violet-500/16 blur-3xl lg:block" />
          <div className="absolute bottom-24 right-24 hidden h-32 w-32 rounded-full bg-cyan-400/12 blur-3xl lg:block" />
          {card}
        </div>
      </div>
    </section>
  );
}
