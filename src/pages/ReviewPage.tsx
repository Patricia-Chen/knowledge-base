import React, { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  CheckCircle2,
  Brain,
  Zap,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { KnowledgeItem, Category, ReviewQuality } from '../types';
import { calculateNextReview } from '../utils/spaced-repetition';
import { formatDate, getTypeLabel, getTypeColor } from '../utils/helpers';
import EmptyState from '../components/EmptyState';

interface Props {
  items: KnowledgeItem[];
  categories: Category[];
  updateItem: (item: KnowledgeItem) => void;
}

export default function ReviewPage({ items, categories, updateItem }: Props) {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  const dueItems = useMemo(() => {
    const now = Date.now();
    return items
      .filter(i => i.nextReviewAt <= now)
      .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
  }, [items]);

  const currentItem = dueItems[currentIndex];

  const handleReview = useCallback(
    (quality: ReviewQuality) => {
      if (!currentItem) return;
      const updates = calculateNextReview(currentItem, quality);
      updateItem({ ...currentItem, ...updates, updatedAt: Date.now() });
      setCompletedCount(prev => prev + 1);
      setShowContent(false);

      if (currentIndex < dueItems.length - 1) {
        setCurrentIndex(prev => prev + 1);
      }
    },
    [currentItem, currentIndex, dueItems.length, updateItem]
  );

  const reviewButtons: { quality: ReviewQuality; label: string; icon: React.ReactNode; color: string }[] = [
    { quality: 'again', label: '忘记了', icon: <AlertTriangle size={18} />, color: 'bg-red-500 hover:bg-red-600' },
    { quality: 'hard', label: '有点难', icon: <Brain size={18} />, color: 'bg-orange-500 hover:bg-orange-600' },
    { quality: 'good', label: '记住了', icon: <CheckCircle2 size={18} />, color: 'bg-green-500 hover:bg-green-600' },
    { quality: 'easy', label: '很简单', icon: <Zap size={18} />, color: 'bg-primary-500 hover:bg-primary-600' },
  ];

  if (dueItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">回顾</h1>
        {completedCount > 0 ? (
          <div className="text-center py-16 animate-fade-in">
            <div className="w-20 h-20 rounded-3xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
              <Sparkles size={36} className="text-green-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">太棒了！</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-1">
              今天回顾了 {completedCount} 条知识
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500">明天再来继续巩固吧</p>
          </div>
        ) : (
          <EmptyState
            icon={RotateCcw}
            title="暂无待回顾"
            description={items.length === 0 ? '先添加一些知识，系统会自动安排回顾计划' : '所有知识都已回顾，明天再来看看吧'}
            action={items.length === 0 ? { label: '去添加知识', onClick: () => navigate('/new') } : undefined}
          />
        )}
      </div>
    );
  }

  const category = categories.find(c => c.id === currentItem?.category);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">回顾</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {completedCount > 0 ? `已回顾 ${completedCount} 条，` : ''}
            还剩 {dueItems.length - currentIndex} 条待回顾
          </p>
        </div>
        {/* Progress */}
        <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {currentIndex + 1} / {dueItems.length}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500"
          style={{ width: `${((currentIndex + completedCount) / (dueItems.length + completedCount)) * 100}%` }}
        />
      </div>

      {currentItem && (
        <div className="animate-fade-in">
          {/* Card */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Card header */}
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${getTypeColor(currentItem.type)}`}>
                  {getTypeLabel(currentItem.type)}
                </span>
                {category && (
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {category.icon} {category.name}
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-400">
                已复习 {currentItem.reviewCount} 次
              </span>
            </div>

            {/* Card body */}
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                {currentItem.title || '无标题'}
              </h2>

              {/* Toggle content */}
              <button
                onClick={() => setShowContent(!showContent)}
                className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:underline mb-4"
              >
                {showContent ? <EyeOff size={16} /> : <Eye size={16} />}
                {showContent ? '隐藏内容' : '显示内容'}
              </button>

              {showContent && (
                <div className="prose prose-sm dark:prose-invert max-w-none bg-gray-50 dark:bg-gray-900 rounded-xl p-5 animate-slide-up">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {currentItem.content || '*暂无内容*'}
                  </ReactMarkdown>
                </div>
              )}

              {/* Tags */}
              {currentItem.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {currentItem.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Review buttons */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 text-center">你还记得这条知识吗？</p>
              <div className="grid grid-cols-4 gap-3">
                {reviewButtons.map(btn => (
                  <button
                    key={btn.quality}
                    onClick={() => handleReview(btn.quality)}
                    className={`flex flex-col items-center gap-1 py-3 rounded-xl text-white font-medium transition-all ${btn.color} shadow-sm hover:shadow-md`}
                  >
                    {btn.icon}
                    <span className="text-xs">{btn.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <button
              onClick={() => {
                setCurrentIndex(prev => Math.max(0, prev - 1));
                setShowContent(false);
              }}
              disabled={currentIndex === 0}
              className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={18} />
              上一条
            </button>
            <button
              onClick={() => {
                setCurrentIndex(prev => Math.min(dueItems.length - 1, prev + 1));
                setShowContent(false);
              }}
              disabled={currentIndex >= dueItems.length - 1}
              className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              下一条
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
