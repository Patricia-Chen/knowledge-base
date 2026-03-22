import { KnowledgeItem } from '../types';
import { Achievement } from '../components/AchievementBadge';
import { isSameDay, subDays } from 'date-fns';

export function computeAchievements(items: KnowledgeItem[]): Achievement[] {
  const total = items.length;
  const favoriteCount = items.filter(i => i.isFavorite).length;
  const totalReviews = items.reduce((s, i) => s + i.reviewCount, 0);
  const tagSet = new Set(items.flatMap(i => i.tags));

  // 计算连续记录天数
  const streak = computeStreak(items);

  // 最长笔记
  const longestContent = Math.max(...items.map(i => i.content.length), 0);

  // 有关联的知识数
  const linkedCount = items.filter(i => i.relatedIds.length > 0).length;

  return [
    {
      id: 'first-note',
      title: '初识知识库',
      description: '添加第一条知识',
      icon: '🌱',
      unlocked: total >= 1,
      progress: Math.min(total, 1),
      target: 1,
      color: '#10b981',
    },
    {
      id: 'ten-notes',
      title: '初具规模',
      description: '积累 10 条知识',
      icon: '📚',
      unlocked: total >= 10,
      progress: Math.min(total, 10),
      target: 10,
      color: '#3b82f6',
    },
    {
      id: 'fifty-notes',
      title: '知识达人',
      description: '积累 50 条知识',
      icon: '🏆',
      unlocked: total >= 50,
      progress: Math.min(total, 50),
      target: 50,
      color: '#f59e0b',
    },
    {
      id: 'hundred-notes',
      title: '百科全书',
      description: '积累 100 条知识',
      icon: '👑',
      unlocked: total >= 100,
      progress: Math.min(total, 100),
      target: 100,
      color: '#ef4444',
    },
    {
      id: 'streak-3',
      title: '三日打卡',
      description: '连续 3 天添加知识',
      icon: '🔥',
      unlocked: streak >= 3,
      progress: Math.min(streak, 3),
      target: 3,
      color: '#f97316',
    },
    {
      id: 'streak-7',
      title: '周周不断',
      description: '连续 7 天添加知识',
      icon: '⚡',
      unlocked: streak >= 7,
      progress: Math.min(streak, 7),
      target: 7,
      color: '#8b5cf6',
    },
    {
      id: 'streak-30',
      title: '月度坚持',
      description: '连续 30 天添加知识',
      icon: '💎',
      unlocked: streak >= 30,
      progress: Math.min(streak, 30),
      target: 30,
      color: '#06b6d4',
    },
    {
      id: 'review-10',
      title: '温故知新',
      description: '完成 10 次回顾',
      icon: '🧠',
      unlocked: totalReviews >= 10,
      progress: Math.min(totalReviews, 10),
      target: 10,
      color: '#ec4899',
    },
    {
      id: 'review-50',
      title: '记忆大师',
      description: '完成 50 次回顾',
      icon: '🎓',
      unlocked: totalReviews >= 50,
      progress: Math.min(totalReviews, 50),
      target: 50,
      color: '#8b5cf6',
    },
    {
      id: 'tags-10',
      title: '标签达人',
      description: '使用 10 个不同标签',
      icon: '🏷️',
      unlocked: tagSet.size >= 10,
      progress: Math.min(tagSet.size, 10),
      target: 10,
      color: '#10b981',
    },
    {
      id: 'favorite-5',
      title: '精选收藏',
      description: '收藏 5 条知识',
      icon: '⭐',
      unlocked: favoriteCount >= 5,
      progress: Math.min(favoriteCount, 5),
      target: 5,
      color: '#f59e0b',
    },
    {
      id: 'long-note',
      title: '深度思考',
      description: '写一篇超过 500 字的笔记',
      icon: '📝',
      unlocked: longestContent >= 500,
      progress: Math.min(longestContent, 500),
      target: 500,
      color: '#6366f1',
    },
    {
      id: 'linked-5',
      title: '知识网络',
      description: '5 条知识建立关联',
      icon: '🔗',
      unlocked: linkedCount >= 5,
      progress: Math.min(linkedCount, 5),
      target: 5,
      color: '#14b8a6',
    },
  ];
}

function computeStreak(items: KnowledgeItem[]): number {
  if (items.length === 0) return 0;

  const today = new Date();
  let streak = 0;

  for (let i = 0; i < 365; i++) {
    const day = subDays(today, i);
    const hasItem = items.some(item => isSameDay(new Date(item.createdAt), day));
    if (hasItem) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
