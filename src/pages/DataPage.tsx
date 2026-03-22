import React, { useState, useRef } from 'react';
import { Download, Upload, AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react';
import { exportData, importData } from '../utils/db';
import Modal from '../components/Modal';

interface Props {
  reloadData: () => void;
  itemCount: number;
}

export default function DataPage({ reloadData, itemCount }: Props) {
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `陈泓雨的知识库_备份_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage({ type: 'success', text: '导出成功！' });
    } catch {
      setMessage({ type: 'error', text: '导出失败，请重试' });
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const result = await importData(text);
      setMessage({
        type: 'success',
        text: `导入成功！已导入 ${result.items} 条知识和 ${result.categories} 个分类`,
      });
      reloadData();
    } catch {
      setMessage({ type: 'error', text: '导入失败，请检查文件格式' });
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClearAll = async () => {
    try {
      const dbs = await window.indexedDB.databases();
      for (const dbInfo of dbs) {
        if (dbInfo.name) window.indexedDB.deleteDatabase(dbInfo.name);
      }
      setShowClearConfirm(false);
      setMessage({ type: 'success', text: '所有数据已清除' });
      setTimeout(() => window.location.reload(), 1000);
    } catch {
      setMessage({ type: 'error', text: '清除失败，请重试' });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">数据管理</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
        当前共有 {itemCount} 条知识。你的数据存储在浏览器本地，支持导入/导出备份。
      </p>

      {/* Message */}
      {message && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl mb-6 animate-slide-up ${
            message.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
              : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
          }`}
        >
          {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
          <span className="text-sm">{message.text}</span>
          <button onClick={() => setMessage(null)} className="ml-auto text-sm opacity-60 hover:opacity-100">
            关闭
          </button>
        </div>
      )}

      <div className="space-y-4">
        {/* Export */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
              <Download size={22} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">导出数据</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                将所有知识和分类导出为 JSON 文件，用于备份或迁移。
              </p>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm"
              >
                导出 JSON
              </button>
            </div>
          </div>
        </div>

        {/* Import */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
              <Upload size={22} className="text-green-600 dark:text-green-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">导入数据</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                从 JSON 备份文件中恢复数据。已存在的条目会被覆盖。
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                className="px-4 py-2 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                {importing ? '导入中...' : '选择文件'}
              </button>
            </div>
          </div>
        </div>

        {/* Clear */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-red-200 dark:border-red-900/50 p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
              <Trash2 size={22} className="text-red-600 dark:text-red-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">清除所有数据</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                删除所有知识和分类数据。此操作不可撤销，请先导出备份。
              </p>
              <button
                onClick={() => setShowClearConfirm(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors"
              >
                清除数据
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        title="确认清除"
        size="sm"
      >
        <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl mb-6">
          <AlertTriangle size={20} className="text-red-500 shrink-0" />
          <p className="text-sm text-red-700 dark:text-red-300">
            此操作将永久删除所有数据，且无法恢复！
          </p>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setShowClearConfirm(false)}
            className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            取消
          </button>
          <button
            onClick={handleClearAll}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-red-600 text-white hover:bg-red-700"
          >
            确认清除
          </button>
        </div>
      </Modal>
    </div>
  );
}
