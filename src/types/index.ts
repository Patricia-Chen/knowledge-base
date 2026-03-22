export type KnowledgeType = 'note' | 'link' | 'snippet' | 'image';

export interface KnowledgeItem {
  id: string;
  title: string;
  content: string;
  type: KnowledgeType;
  tags: string[];
  category: string;
  url?: string;
  relatedIds: string[];
  createdAt: number;
  updatedAt: number;
  // 间隔重复相关
  reviewCount: number;
  nextReviewAt: number;
  easeFactor: number;
  interval: number;
  isFavorite: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type ViewMode = 'card' | 'list';
export type SortBy = 'updatedAt' | 'createdAt' | 'title';
export type SortOrder = 'asc' | 'desc';

export interface FilterOptions {
  search: string;
  tags: string[];
  category: string;
  type: KnowledgeType | '';
  sortBy: SortBy;
  sortOrder: SortOrder;
}

export type ReviewQuality = 'again' | 'hard' | 'good' | 'easy';

export interface AppStats {
  totalItems: number;
  totalCategories: number;
  totalTags: number;
  reviewDueCount: number;
  recentItems: KnowledgeItem[];
  categoryDistribution: { name: string; count: number; color: string }[];
  weeklyAdditions: { day: string; count: number }[];
}
