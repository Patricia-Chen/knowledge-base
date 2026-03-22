import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import KnowledgeBase from './pages/KnowledgeBase';
import Editor from './pages/Editor';
import ReviewPage from './pages/ReviewPage';
import DataPage from './pages/DataPage';
import AnalyticsPanel from './pages/AnalyticsPanel';
import QuickCapture from './components/QuickCapture';
import { useKnowledgeStore } from './store/useStore';
import { useTheme } from './store/useTheme';

export default function App() {
  const store = useKnowledgeStore();
  const { isDark, toggleTheme } = useTheme();

  if (store.loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center animate-fade-in">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 shadow-lg">
            知
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <QuickCapture categories={store.categories} onSave={store.addItem} />
      <Routes>
        <Route element={<Layout isDark={isDark} toggleTheme={toggleTheme} />}>
          <Route path="/" element={<Dashboard items={store.items} categories={store.categories} />} />
          <Route
            path="/analytics"
            element={
              <AnalyticsPanel items={store.items} categories={store.categories} />
            }
          />
          <Route
            path="/knowledge"
            element={
              <KnowledgeBase
                items={store.items}
                categories={store.categories}
                filters={store.filters}
                setFilters={store.setFilters}
                updateItem={store.updateItem}
              />
            }
          />
          <Route
            path="/new"
            element={
              <Editor
                items={store.items}
                categories={store.categories}
                addItem={store.addItem}
                updateItem={store.updateItem}
                removeItem={store.removeItem}
              />
            }
          />
          <Route
            path="/edit/:id"
            element={
              <Editor
                items={store.items}
                categories={store.categories}
                addItem={store.addItem}
                updateItem={store.updateItem}
                removeItem={store.removeItem}
              />
            }
          />
          <Route
            path="/review"
            element={
              <ReviewPage
                items={store.items}
                categories={store.categories}
                updateItem={store.updateItem}
              />
            }
          />
          <Route
            path="/data"
            element={
              <DataPage
                reloadData={store.reloadData}
                itemCount={store.items.length}
              />
            }
          />
        </Route>
      </Routes>
    </HashRouter>
  );
}
