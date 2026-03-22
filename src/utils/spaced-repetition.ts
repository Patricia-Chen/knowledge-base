import { KnowledgeItem, ReviewQuality } from '../types';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/**
 * SM-2 间隔重复算法的简化版本
 * 根据回顾质量调整下次复习时间
 */
export function calculateNextReview(
  item: KnowledgeItem,
  quality: ReviewQuality
): Partial<KnowledgeItem> {
  let { easeFactor, interval, reviewCount } = item;
  const qualityMap: Record<ReviewQuality, number> = {
    again: 0,
    hard: 2,
    good: 3,
    easy: 5,
  };
  const q = qualityMap[quality];

  if (q < 2) {
    // 忘记了，重置间隔
    interval = 1;
    reviewCount = 0;
  } else {
    if (reviewCount === 0) {
      interval = 1;
    } else if (reviewCount === 1) {
      interval = 3;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    reviewCount += 1;
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  );

  const nextReviewAt = Date.now() + interval * DAY;

  return {
    easeFactor,
    interval,
    reviewCount,
    nextReviewAt,
  };
}

export function createNewItem(partial: Partial<KnowledgeItem>): KnowledgeItem {
  const now = Date.now();
  return {
    id: generateId(),
    title: '',
    content: '',
    type: 'note',
    tags: [],
    category: '',
    relatedIds: [],
    createdAt: now,
    updatedAt: now,
    reviewCount: 0,
    nextReviewAt: now + DAY,
    easeFactor: 2.5,
    interval: 0,
    isFavorite: false,
    ...partial,
  };
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}
