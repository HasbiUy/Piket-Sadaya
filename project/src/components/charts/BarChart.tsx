interface BarChartProps {
  data: { label: string; value: number }[];
  color?: string;
  height?: number;
}

export function BarChart({ data, color = '#7B3F00', height = 180 }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const barWidth = 100 / (data.length * 2 + 1);

  return (
    <div className="w-full" style={{ height }}>
      <svg width="100%" height="100%" viewBox={`0 0 100 100`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.9" />
            <stop offset="100%" stopColor={color} stopOpacity="0.4" />
          </linearGradient>
        </defs>
        {data.map((d, i) => {
          const barH = (d.value / max) * 80;
          const x = barWidth + i * (barWidth * 2);
          return (
            <g key={i}>
              <rect
                x={`${x}%`}
                y={`${90 - barH}%`}
                width={`${barWidth}%`}
                height={`${barH}%`}
                fill="url(#barGrad)"
                rx="2"
                className="transition-all duration-500"
              />
            </g>
          );
        })}
        {/* baseline */}
        <line x1="0" y1="90%" x2="100%" y2="90%" stroke="#e4c98f" strokeWidth="0.5" />
      </svg>
      <div className="flex justify-around mt-1">
        {data.map((d, i) => (
          <div key={i} className="flex flex-col items-center gap-0.5">
            <span className="text-xs font-semibold text-brown-700">{d.value}</span>
            <span className="text-[10px] text-brown-400">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
