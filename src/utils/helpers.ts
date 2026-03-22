import { format, formatDistanceToNow, isToday, isYesterday, subDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { KnowledgeItem, FilterOptions } from '../types';

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (isToday(date)) return '今天 ' + format(date, 'HH:mm');
  if (isYesterday(date)) return '昨天 ' + format(date, 'HH:mm');
  return format(date, 'MM月dd日 HH:mm');
}

export function formatRelativeTime(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true, locale: zhCN });
}

export function getWeekDays(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    days.push(format(subDays(new Date(), i), 'MM/dd'));
  }
  return days;
}

export function filterAndSortItems(
  items: KnowledgeItem[],
  filters: FilterOptions
): KnowledgeItem[] {
  let result = [...items];

  if (filters.search) {
    const query = filters.search.toLowerCase();
    result = result.filter(
      item =>
        item.title.toLowerCase().includes(query) ||
        item.content.toLowerCase().includes(query) ||
        item.tags.some(tag => tag.toLowerCase().includes(query))
    );
  }

  if (filters.tags.length > 0) {
    result = result.filter(item =>
      filters.tags.some(tag => item.tags.includes(tag))
    );
  }

  if (filters.category) {
    result = result.filter(item => item.category === filters.category);
  }

  if (filters.type) {
    result = result.filter(item => item.type === filters.type);
  }

  result.sort((a, b) => {
    const aVal = a[filters.sortBy];
    const bVal = b[filters.sortBy];
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return filters.sortOrder === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    return filters.sortOrder === 'asc'
      ? (aVal as number) - (bVal as number)
      : (bVal as number) - (aVal as number);
  });

  return result;
}

export function getAllTags(items: KnowledgeItem[]): { tag: string; count: number }[] {
  const tagMap = new Map<string, number>();
  items.forEach(item => {
    item.tags.forEach(tag => {
      tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
    });
  });
  return Array.from(tagMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

export function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    note: '笔记',
    link: '链接',
    snippet: '代码片段',
    image: '图片',
  };
  return labels[type] || type;
}

export function getTypeColor(type: string): string {
  const colors: Record<string, string> = {
    note: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    link: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    snippet: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    image: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  };
  return colors[type] || 'bg-gray-100 text-gray-700';
}
