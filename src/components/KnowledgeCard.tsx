import React from 'react';
import { KnowledgeItem, Category } from '../types';
import { formatRelativeTime, truncateText, getTypeLabel, getTypeColor } from '../utils/helpers';
import { Heart, ExternalLink, Tag, Clock } from 'lucide-react';

interface Props {
  item: KnowledgeItem;
  categories: Category[];
  onClick: () => void;
  onToggleFavorite: () => void;
}

export default function KnowledgeCard({ item, categories, onClick, onToggleFavorite }: Props) {
  const category = categories.find(c => c.id === item.category);

  return (
    <div
      className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-lg hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200 cursor-pointer animate-fade-in"
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${getTypeColor(item.type)}`}>
            {getTypeLabel(item.type)}
          </span>
          {category && (
            <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
              <span>{category.icon}</span>
              {category.name}
            </span>
          )}
        </div>
        <button
          onClick={e => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <Heart
            size={16}
            className={item.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}
          />
        </button>
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
        {item.title || '无标题'}
      </h3>

      {/* Content preview */}
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-3">
        {truncateText(item.content.replace(/[#*`>\-\[\]]/g, ''), 120)}
      </p>

      {/* URL */}
      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:underline mb-3"
        >
          <ExternalLink size={12} />
          {truncateText(item.url, 40)}
        </a>
      )}

      {/* Tags */}
      {item.tags.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap mb-3">
          <Tag size={12} className="text-gray-400" />
          {item.tags.slice(0, 4).map(tag => (
            <span
              key={tag}
              className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md text-xs"
            >
              {tag}
            </span>
          ))}
          {item.tags.length > 4 && (
            <span className="text-xs text-gray-400">+{item.tags.length - 4}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center gap-1 text-xs text-gray-400">
        <Clock size={12} />
        {formatRelativeTime(item.updatedAt)}
      </div>
    </div>
  );
}
