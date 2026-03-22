import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  PlusCircle,
  Filter,
  Search,
  BookOpen,
  X,
} from 'lucide-react';
import { KnowledgeItem, Category, ViewMode, FilterOptions } from '../types';
import { filterAndSortItems, getAllTags, getTypeLabel } from '../utils/helpers';
import KnowledgeCard from '../components/KnowledgeCard';
import KnowledgeListItem from '../components/KnowledgeListItem';
import EmptyState from '../components/EmptyState';

interface Props {
  items: KnowledgeItem[];
  categories: Category[];
  filters: FilterOptions;
  setFilters: (f: FilterOptions | ((prev: FilterOptions) => FilterOptions)) => void;
  updateItem: (item: KnowledgeItem) => void;
}

export default function KnowledgeBase({ items, categories, filters, setFilters, updateItem }: Props) {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [showFilters, setShowFilters] = useState(false);

  const allTags = useMemo(() => getAllTags(items), [items]);
  const filteredItems = useMemo(() => filterAndSortItems(items, filters), [items, filters]);

  const activeFilterCount = [
    filters.category,
    filters.type,
    filters.tags.length > 0,
  ].filter(Boolean).length;

  const toggleFavorite = (item: KnowledgeItem) => {
    updateItem({ ...item, isFavorite: !item.isFavorite, updatedAt: Date.now() });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">知识库</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            共 {filteredItems.length} 条{filteredItems.length !== items.length ? ` / ${items.length} 条` : ''}
          </p>
        </div>
        <button
          onClick={() => navigate('/new')}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm self-start sm:self-auto"
        >
          <PlusCircle size={16} />
          新建知识
        </button>
      </div>

      {/* Search & toolbar */}
      <div className="flex items-center gap-2 mb-5">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={filters.search}
            onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            placeholder="搜索标题、内容、标签..."
            className="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
          />
          {filters.search && (
            <button
              onClick={() => setFilters(f => ({ ...f, search: '' }))}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X size={15} className="text-gray-400" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border transition-colors shrink-0 ${
            showFilters || activeFilterCount > 0
              ? 'bg-primary-50 text-primary-700 border-primary-200 dark:bg-primary-900/30 dark:text-primary-300 dark:border-primary-800'
              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
          }`}
        >
          <Filter size={16} />
          <span className="hidden sm:inline">筛选</span>
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
        <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shrink-0">
          <button
            onClick={() => setViewMode('card')}
            className={`p-2.5 ${viewMode === 'card' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2.5 ${viewMode === 'list' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 mb-6 animate-slide-up">
          <div className="grid sm:grid-cols-3 gap-4">
            {/* Category */}
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">分类</label>
              <select
                value={filters.category}
                onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              >
                <option value="">全部分类</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>
            {/* Type */}
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">类型</label>
              <select
                value={filters.type}
                onChange={e => setFilters(f => ({ ...f, type: e.target.value as any }))}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              >
                <option value="">全部类型</option>
                <option value="note">笔记</option>
                <option value="link">链接</option>
                <option value="snippet">代码片段</option>
              </select>
            </div>
            {/* Sort */}
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">排序</label>
              <select
                value={`${filters.sortBy}-${filters.sortOrder}`}
                onChange={e => {
                  const [sortBy, sortOrder] = e.target.value.split('-') as [any, any];
                  setFilters(f => ({ ...f, sortBy, sortOrder }));
                }}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              >
                <option value="updatedAt-desc">最近更新</option>
                <option value="createdAt-desc">最近创建</option>
                <option value="title-asc">标题 A-Z</option>
                <option value="title-desc">标题 Z-A</option>
              </select>
            </div>
          </div>

          {/* Tags */}
          {allTags.length > 0 && (
            <div className="mt-4">
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">标签</label>
              <div className="flex flex-wrap gap-2">
                {allTags.slice(0, 20).map(({ tag, count }) => (
                  <button
                    key={tag}
                    onClick={() =>
                      setFilters(f => ({
                        ...f,
                        tags: f.tags.includes(tag)
                          ? f.tags.filter(t => t !== tag)
                          : [...f.tags, tag],
                      }))
                    }
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      filters.tags.includes(tag)
                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {tag}
                    <span className="ml-1 opacity-60">{count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Clear filters */}
          {activeFilterCount > 0 && (
            <button
              onClick={() => setFilters(f => ({ ...f, category: '', type: '', tags: [] }))}
              className="mt-4 flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <X size={14} />
              清除所有筛选
            </button>
          )}
        </div>
      )}

      {/* Content */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={items.length === 0 ? '知识库为空' : '没有匹配的结果'}
          description={
            items.length === 0
              ? '开始收集你的第一条知识吧'
              : '尝试调整筛选条件或搜索关键词'
          }
          action={
            items.length === 0
              ? { label: '添加知识', onClick: () => navigate('/new') }
              : undefined
          }
        />
      ) : viewMode === 'card' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map(item => (
            <KnowledgeCard
              key={item.id}
              item={item}
              categories={categories}
              onClick={() => navigate(`/edit/${item.id}`)}
              onToggleFavorite={() => toggleFavorite(item)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredItems.map(item => (
            <KnowledgeListItem
              key={item.id}
              item={item}
              categories={categories}
              onClick={() => navigate(`/edit/${item.id}`)}
              onToggleFavorite={() => toggleFavorite(item)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
