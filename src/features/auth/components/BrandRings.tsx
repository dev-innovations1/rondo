const RINGS = [
  { radius: 190, dash: '1074 1194', className: 'stroke-signal' },
  { radius: 140, dash: '686 880', className: 'stroke-[#5cc79b]' },
  { radius: 90, dash: '310 566', className: 'stroke-[#f4f8f5]' },
];

export function BrandRings({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 420" className={className}>
      <g fill="none" strokeLinecap="round" strokeWidth="22">
        {RINGS.map((ring) => (
          <g key={ring.radius}>
            <circle cx="210" cy="210" r={ring.radius} className="stroke-[#2b4137]" />
            <circle
              cx="210"
              cy="210"
              r={ring.radius}
              strokeDasharray={ring.dash}
              transform="rotate(-90 210 210)"
              className={ring.className}
            />
          </g>
        ))}
        <path
          d="M178 212l24 24 44-50"
          strokeWidth="16"
          strokeLinejoin="round"
          className="stroke-signal"
        />
      </g>
    </svg>
  );
}
