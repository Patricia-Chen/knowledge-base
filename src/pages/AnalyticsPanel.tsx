import React, { useMemo } from 'react';
import {
  BarChart3,
  PieChart,
  Tag,
  Calendar,
  TrendingUp,
  Clock,
  BookOpen,
  Target,
  Flame,
  Award,
} from 'lucide-react';
import { KnowledgeItem, Category } from '../types';
import { getAllTags, getTypeLabel } from '../utils/helpers';
import { format, subDays, isSameDay, startOfWeek, eachDayOfInterval, getDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface Props {
  items: KnowledgeItem[];
  categories: Category[];
}

// ===== 颜色系 =====
const CHART_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
];

const TAG_COLORS = [
  'from-blue-500 to-blue-600',
  'from-green-500 to-green-600',
  'from-amber-500 to-amber-600',
  'from-red-500 to-red-600',
  'from-purple-500 to-purple-600',
  'from-pink-500 to-pink-600',
  'from-cyan-500 to-cyan-600',
  'from-lime-500 to-lime-600',
  'from-orange-500 to-orange-600',
  'from-indigo-500 to-indigo-600',
];

export default function AnalyticsPanel({ items, categories }: Props) {
  const analytics = useMemo(() => {
    const now = Date.now();
    const allTags = getAllTags(items);

    // --- 分类分布 ---
    const categoryDist = categories.map((cat, i) => ({
      name: cat.name,
      icon: cat.icon,
      count: items.filter(it => it.category === cat.id).length,
      color: cat.color || CHART_COLORS[i % CHART_COLORS.length],
    })).filter(c => c.count > 0);
    const categoryTotal = categoryDist.reduce((s, c) => s + c.count, 0);

    // --- 类型分布 ---
    const typeMap: Record<string, number> = {};
    items.forEach(it => {
      typeMap[it.type] = (typeMap[it.type] || 0) + 1;
    });
    const typeDist = Object.entries(typeMap).map(([type, count], i) => ({
      type,
      label: getTypeLabel(type),
      count,
      color: CHART_COLORS[i + 3],
    }));

    // --- 30天每日新增趋势 ---
    const thirtyDays = Array.from({ length: 30 }, (_, i) => {
      const d = subDays(new Date(), 29 - i);
      return {
        date: d,
        label: format(d, 'MM/dd'),
        count: items.filter(it => isSameDay(new Date(it.createdAt), d)).length,
      };
    });
    const maxDaily = Math.max(...thirtyDays.map(d => d.count), 1);

    // --- 热力图数据 (过去 16 周) ---
    const weeksCount = 16;
    const today = new Date();
    const heatmapStart = subDays(today, weeksCount * 7 - 1);
    const heatmapDays = eachDayOfInterval({ start: heatmapStart, end: today });
    const heatmapData = heatmapDays.map(d => ({
      date: d,
      dayOfWeek: getDay(d),
      count: items.filter(it => isSameDay(new Date(it.createdAt), d)).length,
    }));
    const maxHeat = Math.max(...heatmapData.map(d => d.count), 1);

    // --- 回顾统计 ---
    const reviewDue = items.filter(it => it.nextReviewAt <= now).length;
    const reviewDone = items.filter(it => it.reviewCount > 0).length;
    const totalReviews = items.reduce((s, it) => s + it.reviewCount, 0);
    const avgEase = items.length > 0
      ? (items.reduce((s, it) => s + it.easeFactor, 0) / items.length).toFixed(2)
      : '0';

    // --- 每周创建量对比 ---
    const thisWeekStart = startOfWeek(today, { weekStartsOn: 1 });
    const lastWeekStart = subDays(thisWeekStart, 7);
    const thisWeekCount = items.filter(
      it => new Date(it.createdAt) >= thisWeekStart
    ).length;
    const lastWeekCount = items.filter(
      it => new Date(it.createdAt) >= lastWeekStart && new Date(it.createdAt) < thisWeekStart
    ).length;
    const weekGrowth = lastWeekCount > 0
      ? Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100)
      : thisWeekCount > 0 ? 100 : 0;

    // --- 收藏数 ---
    const favoriteCount = items.filter(it => it.isFavorite).length;

    // --- 内容长度分布 ---
    const lengthBuckets = [
      { label: '<100字', min: 0, max: 100, count: 0 },
      { label: '100-300', min: 100, max: 300, count: 0 },
      { label: '300-500', min: 300, max: 500, count: 0 },
      { label: '500-1000', min: 500, max: 1000, count: 0 },
      { label: '>1000字', min: 1000, max: Infinity, count: 0 },
    ];
    items.forEach(it => {
      const len = it.content.length;
      const bucket = lengthBuckets.find(b => len >= b.min && len < b.max);
      if (bucket) bucket.count++;
    });
    const maxBucket = Math.max(...lengthBuckets.map(b => b.count), 1);

    return {
      allTags,
      categoryDist,
      categoryTotal,
      typeDist,
      thirtyDays,
      maxDaily,
      heatmapData,
      maxHeat,
      reviewDue,
      reviewDone,
      totalReviews,
      avgEase,
      thisWeekCount,
      lastWeekCount,
      weekGrowth,
      favoriteCount,
      lengthBuckets,
      maxBucket,
    };
  }, [items, categories]);

  const getHeatColor = (count: number, max: number) => {
    if (count === 0) return 'bg-gray-100 dark:bg-gray-800';
    const intensity = count / max;
    if (intensity <= 0.25) return 'bg-green-200 dark:bg-green-900';
    if (intensity <= 0.5) return 'bg-green-400 dark:bg-green-700';
    if (intensity <= 0.75) return 'bg-green-500 dark:bg-green-600';
    return 'bg-green-600 dark:bg-green-500';
  };

  // Group heatmap by weeks
  const heatmapWeeks: typeof analytics.heatmapData[] = [];
  let currentWeek: typeof analytics.heatmapData = [];
  analytics.heatmapData.forEach((d, i) => {
    currentWeek.push(d);
    if (d.dayOfWeek === 6 || i === analytics.heatmapData.length - 1) {
      heatmapWeeks.push(currentWeek);
      currentWeek = [];
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
          <BarChart3 size={28} className="text-primary-500" />
          数据面板
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          全方位洞察你的知识积累情况
        </p>
      </div>

      {/* ===== 顶部统计卡片行 ===== */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {[
          { icon: BookOpen, label: '知识总数', value: items.length, color: '#3b82f6' },
          { icon: Tag, label: '标签数', value: analytics.allTags.length, color: '#10b981' },
          { icon: Target, label: '待回顾', value: analytics.reviewDue, color: '#f59e0b' },
          { icon: Clock, label: '总复习次数', value: analytics.totalReviews, color: '#8b5cf6' },
          { icon: Flame, label: '本周新增', value: analytics.thisWeekCount, color: '#ef4444', sub: analytics.weekGrowth !== 0 ? `${analytics.weekGrowth > 0 ? '+' : ''}${analytics.weekGrowth}%` : undefined },
          { icon: Award, label: '收藏', value: analytics.favoriteCount, color: '#ec4899' },
        ].map(({ icon: Icon, label, value, color, sub }) => (
          <div key={label} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 animate-slide-up">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
                <Icon size={16} style={{ color }} />
              </div>
            </div>
            <div className="text-xl font-bold text-gray-900 dark:text-white">{value}</div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
              {sub && (
                <span className={`text-xs font-medium ${analytics.weekGrowth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {sub}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* ===== 30天新增趋势 ===== */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={18} className="text-primary-500" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">30天新增趋势</h2>
          </div>
          <div className="flex items-end gap-[3px] h-32">
            {analytics.thirtyDays.map((d, i) => {
              const h = Math.max((d.count / analytics.maxDaily) * 100, 3);
              return (
                <div key={i} className="flex-1 flex flex-col items-center justify-end group relative">
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-primary-500 to-primary-400 dark:from-primary-600 dark:to-primary-400 transition-all duration-300 group-hover:from-primary-600 group-hover:to-primary-300 min-h-[3px]"
                    style={{ height: `${h}%` }}
                  />
                  <div className="absolute -top-8 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                    {d.label}: {d.count}条
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-2 text-[10px] text-gray-400">
            <span>{analytics.thirtyDays[0].label}</span>
            <span>{analytics.thirtyDays[14].label}</span>
            <span>{analytics.thirtyDays[29].label}</span>
          </div>
        </div>

        {/* ===== 分类饼图 ===== */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-5">
            <PieChart size={18} className="text-accent-500" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">分类分布</h2>
          </div>
          <div className="flex items-center gap-6">
            {/* SVG Donut */}
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 42 42" className="w-full h-full -rotate-90">
                {(() => {
                  let offset = 0;
                  return analytics.categoryDist.map((cat, i) => {
                    const pct = analytics.categoryTotal > 0 ? (cat.count / analytics.categoryTotal) * 100 : 0;
                    const dashArray = `${pct} ${100 - pct}`;
                    const el = (
                      <circle
                        key={cat.name}
                        cx="21" cy="21" r="15.91549431"
                        fill="transparent"
                        stroke={cat.color}
                        strokeWidth="4"
                        strokeDasharray={dashArray}
                        strokeDashoffset={-offset}
                        className="transition-all duration-500"
                      />
                    );
                    offset += pct;
                    return el;
                  });
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">{items.length}</span>
                <span className="text-[10px] text-gray-400">总计</span>
              </div>
            </div>
            {/* Legend */}
            <div className="flex-1 space-y-2">
              {analytics.categoryDist.map(cat => (
                <div key={cat.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{cat.icon} {cat.name}</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">{cat.count}</span>
                  <span className="text-xs text-gray-400 w-10 text-right">
                    {analytics.categoryTotal > 0 ? Math.round((cat.count / analytics.categoryTotal) * 100) : 0}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* ===== 类型分布条形图 ===== */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">类型分布</h2>
          <div className="space-y-3">
            {analytics.typeDist.map((t, i) => {
              const maxType = Math.max(...analytics.typeDist.map(x => x.count), 1);
              const pct = (t.count / maxType) * 100;
              return (
                <div key={t.type}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-700 dark:text-gray-300">{t.label}</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{t.count}</span>
                  </div>
                  <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: t.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===== 内容长度分布 ===== */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">内容长度分布</h2>
          <div className="flex items-end gap-3 h-28">
            {analytics.lengthBuckets.map((b, i) => {
              const h = Math.max((b.count / analytics.maxBucket) * 100, 4);
              return (
                <div key={b.label} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-300">{b.count}</span>
                  <div
                    className="w-full rounded-t-lg transition-all duration-500"
                    style={{
                      height: `${h}%`,
                      background: `linear-gradient(to top, ${CHART_COLORS[i + 5]}, ${CHART_COLORS[i + 5]}aa)`,
                    }}
                  />
                  <span className="text-[10px] text-gray-400 text-center leading-tight">{b.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ===== 回顾进度 ===== */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">回顾进度</h2>
          {/* Ring */}
          <div className="flex items-center gap-5">
            <div className="relative w-24 h-24 shrink-0">
              <svg viewBox="0 0 42 42" className="w-full h-full -rotate-90">
                <circle cx="21" cy="21" r="15.91549431" fill="transparent" stroke="currentColor" strokeWidth="3" className="text-gray-100 dark:text-gray-700" />
                <circle
                  cx="21" cy="21" r="15.91549431"
                  fill="transparent"
                  stroke="url(#reviewGrad)"
                  strokeWidth="3"
                  strokeDasharray={`${items.length > 0 ? (analytics.reviewDone / items.length) * 100 : 0} ${items.length > 0 ? 100 - (analytics.reviewDone / items.length) * 100 : 100}`}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="reviewGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold text-gray-900 dark:text-white">
                  {items.length > 0 ? Math.round((analytics.reviewDone / items.length) * 100) : 0}%
                </span>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-gray-600 dark:text-gray-400">已复习</span>
                <span className="font-semibold text-gray-900 dark:text-white ml-auto">{analytics.reviewDone}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-gray-600 dark:text-gray-400">待回顾</span>
                <span className="font-semibold text-gray-900 dark:text-white ml-auto">{analytics.reviewDue}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary-500" />
                <span className="text-gray-600 dark:text-gray-400">平均难度</span>
                <span className="font-semibold text-gray-900 dark:text-white ml-auto">{analytics.avgEase}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 热力图 ===== */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={18} className="text-green-500" />
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">知识活跃热力图</h2>
          <span className="text-xs text-gray-400 ml-2">近 {heatmapWeeks.length} 周</span>
        </div>
        <div className="flex items-start gap-2 overflow-x-auto pb-2">
          {/* Day labels */}
          <div className="flex flex-col gap-[3px] text-[10px] text-gray-400 pt-0 shrink-0">
            {['日', '一', '二', '三', '四', '五', '六'].map(d => (
              <div key={d} className="h-[14px] flex items-center">{d}</div>
            ))}
          </div>
          {/* Grid */}
          <div className="flex gap-[3px]">
            {heatmapWeeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {Array.from({ length: 7 }, (_, di) => {
                  const day = week.find(d => d.dayOfWeek === di);
                  if (!day) return <div key={di} className="w-[14px] h-[14px]" />;
                  return (
                    <div
                      key={di}
                      className={`w-[14px] h-[14px] rounded-sm ${getHeatColor(day.count, analytics.maxHeat)} transition-colors group relative cursor-default`}
                      title={`${format(day.date, 'MM/dd')}: ${day.count}条`}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                        {format(day.date, 'MM/dd')}: {day.count}条
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3 justify-end">
          <span className="text-[10px] text-gray-400">少</span>
          {['bg-gray-100 dark:bg-gray-800', 'bg-green-200 dark:bg-green-900', 'bg-green-400 dark:bg-green-700', 'bg-green-500 dark:bg-green-600', 'bg-green-600 dark:bg-green-500'].map((c, i) => (
            <div key={i} className={`w-[12px] h-[12px] rounded-sm ${c}`} />
          ))}
          <span className="text-[10px] text-gray-400">多</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* ===== 标签云 ===== */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-5">
            <Tag size={18} className="text-cyan-500" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">标签云</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {analytics.allTags.slice(0, 30).map(({ tag, count }, i) => {
              const maxCount = analytics.allTags[0]?.count || 1;
              const scale = 0.75 + (count / maxCount) * 0.6;
              const colorClass = TAG_COLORS[i % TAG_COLORS.length];
              return (
                <span
                  key={tag}
                  className={`inline-block px-3 py-1.5 rounded-xl text-white font-medium bg-gradient-to-r ${colorClass} shadow-sm hover:shadow-md transition-all cursor-default`}
                  style={{ fontSize: `${scale}rem` }}
                >
                  {tag}
                  <span className="ml-1.5 opacity-70 text-xs">{count}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* ===== 标签排行榜 ===== */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-5">
            <Award size={18} className="text-amber-500" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">标签排行 TOP 10</h2>
          </div>
          <div className="space-y-2.5">
            {analytics.allTags.slice(0, 10).map(({ tag, count }, i) => {
              const maxTag = analytics.allTags[0]?.count || 1;
              const pct = (count / maxTag) * 100;
              const medals = ['🥇', '🥈', '🥉'];
              return (
                <div key={tag} className="flex items-center gap-3">
                  <span className="w-6 text-center text-sm">
                    {i < 3 ? medals[i] : <span className="text-gray-400 font-medium">{i + 1}</span>}
                  </span>
                  <span className="text-sm text-gray-700 dark:text-gray-300 w-20 truncate">{tag}</span>
                  <div className="flex-1 h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(to right, ${CHART_COLORS[i % CHART_COLORS.length]}, ${CHART_COLORS[i % CHART_COLORS.length]}99)`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white w-6 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===== 本周 vs 上周 对比 ===== */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">周对比</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">上周新增</p>
            <p className="text-3xl font-bold text-gray-400">{analytics.lastWeekCount}</p>
          </div>
          <div className="text-center flex flex-col items-center justify-center">
            <div className={`text-2xl font-bold ${analytics.weekGrowth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {analytics.weekGrowth > 0 ? '↑' : analytics.weekGrowth < 0 ? '↓' : '→'} {Math.abs(analytics.weekGrowth)}%
            </div>
            <p className="text-xs text-gray-400 mt-1">增长率</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">本周新增</p>
            <p className="text-3xl font-bold text-primary-500">{analytics.thisWeekCount}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
