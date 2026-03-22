import React, { useState, useRef, useEffect } from 'react';
import { Zap, X, Send, ChevronDown } from 'lucide-react';
import { KnowledgeItem, Category, KnowledgeType } from '../types';
import { createNewItem } from '../utils/spaced-repetition';

interface Props {
  categories: Category[];
  onSave: (item: KnowledgeItem) => void;
}

export default function QuickCapture({ categories, onSave }: Props) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<KnowledgeType>('note');
  const [category, setCategory] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [saved, setSaved] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && titleRef.current) {
      titleRef.current.focus();
    }
  }, [open]);

  const handleSave = () => {
    if (!title.trim() && !content.trim()) return;
    const tags = tagInput
      .split(/[,，\s]+/)
      .map(t => t.trim())
      .filter(Boolean);
    const item = createNewItem({ title, content, type, category, tags });
    onSave(item);
    setTitle('');
    setContent('');
    setType('note');
    setCategory('');
    setTagInput('');
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setOpen(false);
    }, 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <>
      {/* FAB Button */}
      <button
        onClick={() => setOpen(!open)}
        className={`fixed right-6 bottom-6 z-40 w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center transition-all duration-300 ${
          open
            ? 'bg-gray-500 hover:bg-gray-600 rotate-45 scale-90'
            : 'bg-gradient-to-br from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 scale-100 hover:scale-105'
        }`}
      >
        {open ? (
          <X size={24} className="text-white -rotate-45" />
        ) : (
          <Zap size={24} className="text-white" />
        )}
      </button>

      {/* Panel */}
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="fixed right-6 bottom-24 z-40 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 animate-scale-in overflow-hidden">
            {/* Header */}
            <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-primary-500/5 to-accent-500/5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Zap size={16} className="text-primary-500" />
                快速记录
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">Ctrl+Enter 保存</p>
            </div>

            {saved ? (
              <div className="px-5 py-10 text-center animate-fade-in">
                <div className="w-12 h-12 rounded-2xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-3">
                  <Send size={20} className="text-green-500" />
                </div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">已保存！</p>
              </div>
            ) : (
              <div className="p-4 space-y-3" onKeyDown={handleKeyDown}>
                {/* Title */}
                <input
                  ref={titleRef}
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="标题..."
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />

                {/* Content */}
                <textarea
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="内容（支持 Markdown）..."
                  rows={4}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 resize-none font-mono"
                />

                {/* Meta row */}
                <div className="flex gap-2">
                  <select
                    value={type}
                    onChange={e => setType(e.target.value as KnowledgeType)}
                    className="flex-1 px-2 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-700 dark:text-gray-300 outline-none"
                  >
                    <option value="note">📝 笔记</option>
                    <option value="link">🔗 链接</option>
                    <option value="snippet">💻 片段</option>
                  </select>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="flex-1 px-2 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-700 dark:text-gray-300 outline-none"
                  >
                    <option value="">分类...</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Tags */}
                <input
                  type="text"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  placeholder="标签（逗号或空格分隔）..."
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-primary-500"
                />

                {/* Save button */}
                <button
                  onClick={handleSave}
                  disabled={!title.trim() && !content.trim()}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send size={15} />
                  保存
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
