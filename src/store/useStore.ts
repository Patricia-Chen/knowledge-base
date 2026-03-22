import { useState, useEffect, useCallback } from 'react';
import { KnowledgeItem, Category, FilterOptions } from '../types';
import * as db from '../utils/db';
import { SEED_CATEGORIES, SEED_ITEMS } from '../utils/seed-data';

export function useKnowledgeStore() {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    tags: [],
    category: '',
    type: '',
    sortBy: 'updatedAt',
    sortOrder: 'desc',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [loadedItems, loadedCategories] = await Promise.all([
        db.getAllItems(),
        db.getAllCategories(),
      ]);
      if (loadedCategories.length === 0) {
        for (const cat of SEED_CATEGORIES) {
          await db.addCategory(cat);
        }
        setCategories(SEED_CATEGORIES);
      } else {
        setCategories(loadedCategories);
      }

      if (loadedItems.length === 0) {
        for (const item of SEED_ITEMS) {
          await db.addItem(item);
        }
        setItems(SEED_ITEMS);
      } else {
        setItems(loadedItems);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addItem = useCallback(async (item: KnowledgeItem) => {
    await db.addItem(item);
    setItems(prev => [item, ...prev]);
  }, []);

  const updateItem = useCallback(async (item: KnowledgeItem) => {
    await db.updateItem(item);
    setItems(prev => prev.map(i => (i.id === item.id ? item : i)));
  }, []);

  const removeItem = useCallback(async (id: string) => {
    await db.deleteItem(id);
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  const addCategory = useCallback(async (category: Category) => {
    await db.addCategory(category);
    setCategories(prev => [...prev, category]);
  }, []);

  const removeCategory = useCallback(async (id: string) => {
    await db.deleteCategory(id);
    setCategories(prev => prev.filter(c => c.id !== id));
  }, []);

  return {
    items,
    categories,
    loading,
    filters,
    setFilters,
    addItem,
    updateItem,
    removeItem,
    addCategory,
    removeCategory,
    reloadData: loadData,
  };
}
