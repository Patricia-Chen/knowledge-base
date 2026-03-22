import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Save,
  Trash2,
  ArrowLeft,
  Eye,
  Edit3,
  Link as LinkIcon,
  Heart,
} from 'lucide-react';
import { KnowledgeItem, Category, KnowledgeType } from '../types';
import { createNewItem } from '../utils/spaced-repetition';
import { getAllTags, getTypeLabel } from '../utils/helpers';
import TagInput from '../components/TagInput';
import Modal from '../components/Modal';
import AIAssistant from '../components/AIAssistant';

interface Props {
  items: KnowledgeItem[];
  categories: Category[];
  addItem: (item: KnowledgeItem) => void;
  updateItem: (item: KnowledgeItem) => void;
  removeItem: (id: string) => void;
}

export default function Editor({ items, categories, addItem, updateItem, removeItem }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id;

  const [item, setItem] = useState<KnowledgeItem>(() => {
    if (id) {
      const found = items.find(i => i.id === id);
      if (found) return { ...found };
    }
    return createNewItem({});
  });

  const [preview, setPreview] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (id) {
      const found = items.find(i => i.id === id);
      if (found) setItem({ ...found });
    }
  }, [id, items]);

  const allTagNames = useMemo(
    () => getAllTags(items).map(t => t.tag),
    [items]
  );

  const handleSave = () => {
    const updatedItem = { ...item, updatedAt: Date.now() };
    if (isNew) {
      addItem(updatedItem);
      navigate(`/edit/${updatedItem.id}`, { replace: true });
    } else {
      updateItem(updatedItem);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = () => {
    if (id) {
      removeItem(id);
      navigate('/knowledge');
    }
  };

  const update = (partial: Partial<KnowledgeItem>) => {
    setItem(prev => ({ ...prev, ...partial }));
  };

  const types: { value: KnowledgeType; label: string }[] = [
    { value: 'note', label: '📝 笔记' },
    { value: 'link', label: '🔗 链接' },
    { value: 'snippet', label: '💻 代码片段' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-600 dark:text-gray-400" />
          </button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            {isNew ? '新建知识' : '编辑知识'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {!isNew && (
            <>
              <button
                onClick={() => update({ isFavorite: !item.isFavorite })}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <Heart
                  size={20}
                  className={item.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}
                />
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </>
          )}
          <button
            onClick={handleSave}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm ${
              saved
                ? 'bg-green-500 text-white'
                : 'bg-primary-600 text-white hover:bg-primary-700'
            }`}
          >
            <Save size={16} />
            {saved ? '已保存' : '保存'}
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {/* Title */}
        <input
          type="text"
          value={item.title}
          onChange={e => update({ title: e.target.value })}
          placeholder="输入标题..."
          className="w-full text-2xl font-bold bg-transparent text-gray-900 dark:text-white placeholder-gray-400 outline-none border-none"
        />

        {/* Meta row */}
        <div className="flex flex-wrap gap-3">
          {/* Type selector */}
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            {types.map(t => (
              <button
                key={t.value}
                onClick={() => update({ type: t.value })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  item.type === t.value
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Category */}
          <select
            value={item.category}
            onChange={e => update({ category: e.target.value })}
            className="px-3 py-2 bg-gray-100 dark:bg-gray-800 border-0 rounded-xl text-sm text-gray-700 dark:text-gray-300 outline-none cursor-pointer"
          >
            <option value="">选择分类...</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
            ))}
          </select>
        </div>

        {/* URL (for link type) */}
        {item.type === 'link' && (
          <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3">
            <LinkIcon size={18} className="text-gray-400 shrink-0" />
            <input
              type="url"
              value={item.url || ''}
              onChange={e => update({ url: e.target.value })}
              placeholder="输入链接地址..."
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"
            />
          </div>
        )}

        {/* Tags */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">标签</label>
          <TagInput
            tags={item.tags}
            onChange={tags => update({ tags })}
            suggestions={allTagNames}
          />
        </div>

        {/* Content area */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400">内容</label>
            <button
              onClick={() => setPreview(!preview)}
              className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            >
              {preview ? <Edit3 size={14} /> : <Eye size={14} />}
              {preview ? '编辑' : '预览'}
            </button>
          </div>

          {preview ? (
            <div className="prose prose-sm dark:prose-invert max-w-none bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 min-h-[300px]">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {item.content || '*暂无内容*'}
              </ReactMarkdown>
            </div>
          ) : (
            <textarea
              value={item.content}
              onChange={e => update({ content: e.target.value })}
              placeholder="支持 Markdown 格式..."
              rows={14}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 resize-y font-mono transition-all"
            />
          )}
        </div>

        {/* AI Assistant */}
        <AIAssistant
          content={item.content}
          currentTags={item.tags}
          onApplyTags={tags => update({ tags })}
          onApplySummary={summary => update({ content: `> ${summary}\n\n---\n\n${item.content}` })}
        />

        {/* Related items */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            关联知识
          </label>
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
            {item.relatedIds.length > 0 ? (
              <div className="space-y-2">
                {item.relatedIds.map(rid => {
                  const related = items.find(i => i.id === rid);
                  if (!related) return null;
                  return (
                    <div key={rid} className="flex items-center justify-between bg-white dark:bg-gray-800 px-3 py-2 rounded-lg">
                      <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{related.title}</span>
                      <button
                        onClick={() => update({ relatedIds: item.relatedIds.filter(r => r !== rid) })}
                        className="text-xs text-gray-400 hover:text-red-500 ml-2"
                      >
                        移除
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-2">暂无关联知识</p>
            )}
            <select
              value=""
              onChange={e => {
                if (e.target.value && !item.relatedIds.includes(e.target.value)) {
                  update({ relatedIds: [...item.relatedIds, e.target.value] });
                }
              }}
              className="mt-3 w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 outline-none"
            >
              <option value="">添加关联...</option>
              {items
                .filter(i => i.id !== item.id && !item.relatedIds.includes(i.id))
                .map(i => (
                  <option key={i.id} value={i.id}>{i.title || '无标题'}</option>
                ))
              }
            </select>
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="确认删除"
        size="sm"
      >
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          确定要删除「{item.title || '无标题'}」吗？此操作无法撤销。
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setShowDeleteConfirm(false)}
            className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            取消
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-red-600 text-white hover:bg-red-700"
          >
            确认删除
          </button>
        </div>
      </Modal>
    </div>
  );
}
