interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutSegment[];
  size?: number;
}

export function DonutChart({ data, size = 120 }: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = 40;
  const cx = 50;
  const cy = 50;
  const circumference = 2 * Math.PI * r;

  let offset = 0;

  return (
    <div className="flex items-center gap-4">
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f5e6c8" strokeWidth="12" />
        {data.map((seg, i) => {
          const pct = seg.value / total;
          const dasharray = pct * circumference;
          const dashoffset = -offset * circumference;
          offset += pct;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="12"
              strokeDasharray={`${dasharray} ${circumference}`}
              strokeDashoffset={dashoffset}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              className="transition-all duration-700"
            />
          );
        })}
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" className="text-xs font-bold fill-brown-800" fontSize="14">
          {total}
        </text>
      </svg>
      <div className="flex flex-col gap-2">
        {data.map((seg, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
            <div>
              <div className="text-xs font-medium text-brown-700">{seg.label}</div>
              <div className="text-xs text-brown-400">{seg.value} ({Math.round((seg.value / total) * 100)}%)</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
