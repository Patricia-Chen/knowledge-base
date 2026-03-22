import React from 'react';
import { KnowledgeItem, Category } from '../types';
import { formatRelativeTime, truncateText, getTypeLabel, getTypeColor } from '../utils/helpers';
import { Heart, Clock, Tag } from 'lucide-react';

interface Props {
  item: KnowledgeItem;
  categories: Category[];
  onClick: () => void;
  onToggleFavorite: () => void;
}

export default function KnowledgeListItem({ item, categories, onClick, onToggleFavorite }: Props) {
  const category = categories.find(c => c.id === item.category);

  return (
    <div
      className="group flex items-center gap-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-4 hover:shadow-md hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200 cursor-pointer animate-fade-in"
      onClick={onClick}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${getTypeColor(item.type)}`}>
            {getTypeLabel(item.type)}
          </span>
          {category && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {category.icon} {category.name}
            </span>
          )}
          {item.tags.slice(0, 2).map(tag => (
            <span
              key={tag}
              className="hidden sm:inline-block px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-md text-xs"
            >
              {tag}
            </span>
          ))}
        </div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
          {item.title || '无标题'}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
          {truncateText(item.content.replace(/[#*`>\-\[\]]/g, ''), 80)}
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-xs text-gray-400 hidden md:block">
          <Clock size={12} className="inline mr-1" />
          {formatRelativeTime(item.updatedAt)}
        </span>
        <button
          onClick={e => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <Heart
            size={16}
            className={item.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}
          />
        </button>
      </div>
    </div>
  );
}
