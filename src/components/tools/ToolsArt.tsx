/** Header drawing for the tools pages: a calculator card with a growing bar chart. */
export function ToolsArt() {
  return (
    <div className="relative mx-auto w-full max-w-[420px]" aria-hidden>
      <div className="bg-dots absolute -left-6 -top-6 h-32 w-32 rounded-xl" />
      <div className="relative rounded-[28px] bg-navy-950 p-6 shadow-[0_40px_70px_-30px_rgba(13,40,68,0.7)]">
        <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-400">Monthly EMI</p>
          <p className="mt-1 font-display text-4xl font-semibold text-white">₹19,132</p>
        </div>
        <svg viewBox="0 0 300 120" className="mt-5 h-auto w-full">
          {[30, 52, 44, 70, 64, 90, 108].map((h, i) => (
            <rect key={i} x={10 + i * 41} y={120 - h} width="26" height={h} rx="5" fill={i === 6 ? '#F9C51F' : 'rgba(255,255,255,0.18)'}>
              <animate attributeName="height" from="0" to={h} dur="0.9s" begin={`${i * 0.08}s`} fill="freeze" />
              <animate attributeName="y" from="120" to={120 - h} dur="0.9s" begin={`${i * 0.08}s`} fill="freeze" />
            </rect>
          ))}
        </svg>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '='].map((k) => (
            <span key={k} className={`grid h-9 place-items-center rounded-lg text-sm font-semibold ${k === '=' ? 'bg-gold-500 text-navy-950' : 'bg-white/[0.07] text-white/80'}`}>
              {k}
            </span>
          ))}
        </div>
      </div>
      <span className="anim-float absolute -right-3 top-10 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-navy-900 shadow-soft">1 ground = 2,400 sq ft</span>
      <span className="anim-float-slow absolute -bottom-4 left-4 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-navy-900 shadow-soft">Stamp duty 7%</span>
    </div>
  );
}
