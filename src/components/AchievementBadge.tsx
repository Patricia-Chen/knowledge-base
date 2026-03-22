import React from 'react';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  target: number;
  color: string;
}

interface Props {
  achievement: Achievement;
}

export default function AchievementBadge({ achievement }: Props) {
  const pct = Math.min((achievement.progress / achievement.target) * 100, 100);

  return (
    <div
      className={`relative bg-white dark:bg-gray-800 rounded-2xl border p-4 transition-all duration-300 ${
        achievement.unlocked
          ? 'border-amber-300 dark:border-amber-600 shadow-md shadow-amber-100 dark:shadow-amber-900/20'
          : 'border-gray-200 dark:border-gray-700 opacity-70'
      }`}
    >
      {achievement.unlocked && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center text-xs shadow-sm">
          ✓
        </div>
      )}
      <div className="text-center">
        <div
          className={`text-3xl mb-2 ${achievement.unlocked ? '' : 'grayscale opacity-50'}`}
        >
          {achievement.icon}
        </div>
        <h3 className={`text-sm font-semibold mb-1 ${
          achievement.unlocked ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
        }`}>
          {achievement.title}
        </h3>
        <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-2">
          {achievement.description}
        </p>
        {/* Progress bar */}
        <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              backgroundColor: achievement.unlocked ? achievement.color : '#9ca3af',
            }}
          />
        </div>
        <p className="text-[10px] text-gray-400 mt-1">
          {achievement.progress} / {achievement.target}
        </p>
      </div>
    </div>
  );
}
