import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Tag, RotateCcw, Sparkles, PlusCircle, TrendingUp, Award, ArrowRight } from 'lucide-react';
import { KnowledgeItem, Category } from '../types';
import { getAllTags, getWeekDays, formatRelativeTime } from '../utils/helpers';
import { computeAchievements } from '../utils/achievements';
import StatCard from '../components/StatCard';
import MiniChart from '../components/MiniChart';
import AchievementBadge from '../components/AchievementBadge';
import { subDays, isSameDay } from 'date-fns';

interface Props {
  items: KnowledgeItem[];
  categories: Category[];
}

export default function Dashboard({ items, categories }: Props) {
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const now = Date.now();
    const reviewDue = items.filter(i => i.nextReviewAt <= now);
    const tags = getAllTags(items);
    const weekDays = getWeekDays();

    const weeklyData = weekDays.map(day => {
      const dayDate = new Date();
      const idx = weekDays.indexOf(day);
      const targetDate = subDays(new Date(), 6 - idx);
      const count = items.filter(i => isSameDay(new Date(i.createdAt), targetDate)).length;
      return { label: day, value: count };
    });

    const categoryDist = categories
      .map(cat => ({
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        count: items.filter(i => i.category === cat.id).length,
      }))
      .filter(c => c.count > 0)
      .sort((a, b) => b.count - a.count);

    const achievements = computeAchievements(items);
    const unlockedCount = achievements.filter(a => a.unlocked).length;

    return {
      total: items.length,
      tagCount: tags.length,
      reviewDueCount: reviewDue.length,
      recentItems: [...items].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5),
      weeklyData,
      categoryDist,
      favoriteCount: items.filter(i => i.isFavorite).length,
      achievements,
      unlockedCount,
    };
  }, [items, categories]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
          泓雨，欢迎回来 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          你已积累 <span className="font-semibold text-primary-600 dark:text-primary-400">{stats.total}</span> 条知识
          {stats.reviewDueCount > 0 && (
            <>，今天有 <span className="font-semibold text-amber-600 dark:text-amber-400">{stats.reviewDueCount}</span> 条待回顾</>
          )}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={BookOpen} label="知识总数" value={stats.total} color="#3b82f6" />
        <StatCard icon={Tag} label="标签数量" value={stats.tagCount} color="#10b981" />
        <StatCard icon={RotateCcw} label="待回顾" value={stats.reviewDueCount} color="#f59e0b" />
        <StatCard icon={Sparkles} label="收藏" value={stats.favoriteCount} color="#ef4444" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly trend */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-primary-500" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">本周新增</h2>
          </div>
          <MiniChart data={stats.weeklyData} height={140} />
        </div>

        {/* Category distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">分类分布</h2>
          {stats.categoryDist.length > 0 ? (
            <div className="space-y-3">
              {stats.categoryDist.map(cat => (
                <div key={cat.name} className="flex items-center gap-3">
                  <span className="text-lg">{cat.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700 dark:text-gray-300">{cat.name}</span>
                      <span className="text-xs text-gray-500">{cat.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(cat.count / stats.total) * 100}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">
              暂无数据
            </p>
          )}
        </div>
      </div>

      {/* Review reminder */}
      {stats.reviewDueCount > 0 && (
        <div
          className="mt-6 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl border border-amber-200 dark:border-amber-800 p-5 cursor-pointer hover:shadow-md transition-all"
          onClick={() => navigate('/review')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-2xl">
                🧠
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                  你有 {stats.reviewDueCount} 条知识待回顾
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  定期回顾能帮你记住 90% 以上的知识
                </p>
              </div>
            </div>
            <ArrowRight size={20} className="text-amber-500 shrink-0" />
          </div>
        </div>
      )}

      {/* Achievements */}
      <div className="mt-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-amber-500" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">成就徽章</h2>
          </div>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            已解锁 <span className="font-semibold text-amber-500">{stats.unlockedCount}</span> / {stats.achievements.length}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {stats.achievements.map(a => (
            <AchievementBadge key={a.id} achievement={a} />
          ))}
        </div>
      </div>

      {/* Recent items */}
      <div className="mt-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">最近添加</h2>
          <button
            onClick={() => navigate('/knowledge')}
            className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
          >
            查看全部
          </button>
        </div>
        {stats.recentItems.length > 0 ? (
          <div className="space-y-3">
            {stats.recentItems.map(item => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                onClick={() => navigate(`/edit/${item.id}`)}
              >
                <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-lg shrink-0">
                  {categories.find(c => c.id === item.category)?.icon || '📝'}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {item.title || '无标题'}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {item.content.replace(/[#*`>\-\[\]]/g, '').substring(0, 60)}
                  </p>
                </div>
                <span className="text-xs text-gray-400 shrink-0 hidden sm:block">
                  {formatRelativeTime(item.createdAt)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-3">还没有任何知识条目</p>
            <button
              onClick={() => navigate('/new')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm"
            >
              <PlusCircle size={16} />
              添加第一条
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
