import React, { useState } from 'react';
import { Sparkles, Tag, FileText, Loader2, CheckCircle2, Wand2 } from 'lucide-react';

interface Props {
  content: string;
  currentTags: string[];
  onApplyTags: (tags: string[]) => void;
  onApplySummary: (summary: string) => void;
}

const TAG_POOL: Record<string, string[]> = {
  react: ['React', '前端', '框架'],
  hook: ['React', 'Hooks', '前端'],
  typescript: ['TypeScript', '类型', '前端'],
  css: ['CSS', '样式', '前端'],
  grid: ['CSS', 'Grid', '布局'],
  flex: ['CSS', 'Flexbox', '布局'],
  javascript: ['JavaScript', '前端'],
  api: ['API', '后端', '接口'],
  rest: ['REST', 'API', '规范'],
  git: ['Git', '工具', '版本控制'],
  markdown: ['Markdown', '写作', '工具'],
  习惯: ['习惯', '自我提升', '方法论'],
  读书: ['读书笔记', '阅读'],
  学习: ['学习方法', '自我提升'],
  效率: ['效率', '方法论', '工作流'],
  冥想: ['冥想', '健康', '心理'],
  饮食: ['饮食', '健康', '生活'],
  项目: ['项目管理', '工作流'],
  产品: ['产品设计', '工作'],
  写作: ['写作', '方法论'],
  摄影: ['摄影', '爱好'],
  设计: ['设计', '创意'],
  数据库: ['数据库', '后端'],
  算法: ['算法', '编程'],
  测试: ['测试', '质量'],
  部署: ['部署', 'DevOps'],
};

function simulateTagGeneration(content: string, existingTags: string[]): string[] {
  const lower = content.toLowerCase();
  const result = new Set<string>();

  for (const [keyword, tags] of Object.entries(TAG_POOL)) {
    if (lower.includes(keyword)) {
      tags.forEach(t => result.add(t));
    }
  }

  if (result.size < 2) {
    if (lower.includes('代码') || lower.includes('```')) result.add('编程');
    if (lower.includes('笔记') || lower.includes('总结')) result.add('笔记');
    if (lower.includes('方法') || lower.includes('技巧')) result.add('方法论');
  }

  return Array.from(result).filter(t => !existingTags.includes(t)).slice(0, 5);
}

function simulateSummary(content: string): string {
  const lines = content
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#') && !l.startsWith('```') && !l.startsWith('|') && !l.startsWith('-') && !l.startsWith('>'));

  if (lines.length === 0) return '暂无可摘要的内容。';

  const firstParagraphs = lines.slice(0, 3).join(' ');
  const truncated = firstParagraphs.length > 150
    ? firstParagraphs.substring(0, 150) + '...'
    : firstParagraphs;

  const headings = content
    .split('\n')
    .filter(l => l.startsWith('## '))
    .map(l => l.replace('## ', '').trim())
    .slice(0, 4);

  let summary = `**核心要点：** ${truncated}`;
  if (headings.length > 0) {
    summary += `\n\n**主要章节：** ${headings.join('、')}`;
  }
  summary += `\n\n*（共 ${content.length} 字，${content.split('\n').length} 行）*`;
  return summary;
}

export default function AIAssistant({ content, currentTags, onApplyTags, onApplySummary }: Props) {
  const [activeTab, setActiveTab] = useState<'tags' | 'summary'>('tags');
  const [loading, setLoading] = useState(false);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const [summary, setSummary] = useState('');
  const [applied, setApplied] = useState(false);

  const handleGenerate = () => {
    if (!content.trim()) return;
    setLoading(true);
    setApplied(false);

    // 模拟 AI 延迟
    setTimeout(() => {
      if (activeTab === 'tags') {
        setSuggestedTags(simulateTagGeneration(content, currentTags));
      } else {
        setSummary(simulateSummary(content));
      }
      setLoading(false);
    }, 800 + Math.random() * 700);
  };

  const handleApplyTags = () => {
    onApplyTags([...currentTags, ...suggestedTags]);
    setApplied(true);
    setTimeout(() => setApplied(false), 2000);
  };

  const handleApplySummary = () => {
    onApplySummary(summary);
    setApplied(true);
    setTimeout(() => setApplied(false), 2000);
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/10 dark:to-blue-900/10 border border-purple-200 dark:border-purple-800/50 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3 border-b border-purple-200/50 dark:border-purple-800/30 flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
          <Sparkles size={14} className="text-white" />
        </div>
        <span className="text-sm font-semibold text-gray-900 dark:text-white">AI 助手</span>
        <span className="text-[10px] px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-300 rounded-full font-medium">Beta</span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-purple-200/50 dark:border-purple-800/30">
        <button
          onClick={() => setActiveTab('tags')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'tags'
              ? 'text-purple-700 dark:text-purple-300 border-b-2 border-purple-500'
              : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Tag size={14} />
          智能标签
        </button>
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'summary'
              ? 'text-purple-700 dark:text-purple-300 border-b-2 border-purple-500'
              : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <FileText size={14} />
          自动摘要
        </button>
      </div>

      <div className="p-4">
        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={loading || !content.trim()}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl text-sm font-medium hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              AI 分析中...
            </>
          ) : (
            <>
              <Wand2 size={16} />
              {activeTab === 'tags' ? '生成智能标签' : '生成摘要'}
            </>
          )}
        </button>

        {/* Results */}
        {activeTab === 'tags' && suggestedTags.length > 0 && (
          <div className="mt-4 animate-slide-up">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">推荐标签：</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {suggestedTags.map(tag => (
                <span
                  key={tag}
                  className="px-2.5 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
            <button
              onClick={handleApplyTags}
              className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium transition-all ${
                applied
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
              }`}
            >
              {applied ? <><CheckCircle2 size={14} /> 已应用</> : '应用标签'}
            </button>
          </div>
        )}

        {activeTab === 'summary' && summary && (
          <div className="mt-4 animate-slide-up">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">AI 摘要：</p>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap border border-gray-100 dark:border-gray-700">
              {summary.split('**').map((part, i) =>
                i % 2 === 1 ? <strong key={i}>{part}</strong> : part
              )}
            </div>
            <button
              onClick={handleApplySummary}
              className={`w-full mt-3 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium transition-all ${
                applied
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
              }`}
            >
              {applied ? <><CheckCircle2 size={14} /> 已插入</> : '插入到内容开头'}
            </button>
          </div>
        )}

        {!content.trim() && (
          <p className="mt-3 text-xs text-gray-400 dark:text-gray-500 text-center">
            请先输入一些内容，AI 将根据内容分析
          </p>
        )}
      </div>
    </div>
  );
}
