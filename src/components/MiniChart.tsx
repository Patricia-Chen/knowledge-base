import React from 'react';

interface Props {
  data: { label: string; value: number }[];
  height?: number;
}

export default function MiniChart({ data, height = 120 }: Props) {
  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((item, i) => {
        const barHeight = Math.max((item.value / maxValue) * (height - 24), 4);
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              {item.value}
            </span>
            <div
              className="w-full rounded-t-lg bg-gradient-to-t from-primary-500 to-primary-400 transition-all duration-500"
              style={{ height: barHeight }}
            />
            <span className="text-[10px] text-gray-400 dark:text-gray-500 truncate w-full text-center">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
