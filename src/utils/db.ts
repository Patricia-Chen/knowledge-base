import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { KnowledgeItem, Category } from '../types';

interface KnowledgeDB extends DBSchema {
  items: {
    key: string;
    value: KnowledgeItem;
    indexes: {
      'by-category': string;
      'by-created': number;
      'by-updated': number;
      'by-next-review': number;
    };
  };
  categories: {
    key: string;
    value: Category;
  };
}

const DB_NAME = 'knowledge-base';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<KnowledgeDB>>;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<KnowledgeDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const itemStore = db.createObjectStore('items', { keyPath: 'id' });
        itemStore.createIndex('by-category', 'category');
        itemStore.createIndex('by-created', 'createdAt');
        itemStore.createIndex('by-updated', 'updatedAt');
        itemStore.createIndex('by-next-review', 'nextReviewAt');

        db.createObjectStore('categories', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}

// Knowledge Items
export async function getAllItems(): Promise<KnowledgeItem[]> {
  const db = await getDB();
  return db.getAll('items');
}

export async function getItem(id: string): Promise<KnowledgeItem | undefined> {
  const db = await getDB();
  return db.get('items', id);
}

export async function addItem(item: KnowledgeItem): Promise<void> {
  const db = await getDB();
  await db.put('items', item);
}

export async function updateItem(item: KnowledgeItem): Promise<void> {
  const db = await getDB();
  await db.put('items', item);
}

export async function deleteItem(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('items', id);
}

export async function getItemsByCategory(category: string): Promise<KnowledgeItem[]> {
  const db = await getDB();
  return db.getAllFromIndex('items', 'by-category', category);
}

export async function getReviewDueItems(): Promise<KnowledgeItem[]> {
  const db = await getDB();
  const all = await db.getAll('items');
  const now = Date.now();
  return all.filter(item => item.nextReviewAt <= now);
}

// Categories
export async function getAllCategories(): Promise<Category[]> {
  const db = await getDB();
  return db.getAll('categories');
}

export async function addCategory(category: Category): Promise<void> {
  const db = await getDB();
  await db.put('categories', category);
}

export async function deleteCategory(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('categories', id);
}

// Export / Import
export async function exportData(): Promise<string> {
  const db = await getDB();
  const items = await db.getAll('items');
  const categories = await db.getAll('categories');
  return JSON.stringify({ items, categories, exportedAt: Date.now() }, null, 2);
}

export async function importData(jsonStr: string): Promise<{ items: number; categories: number }> {
  const data = JSON.parse(jsonStr);
  const db = await getDB();

  const tx = db.transaction(['items', 'categories'], 'readwrite');
  let itemCount = 0;
  let catCount = 0;

  if (data.items) {
    for (const item of data.items) {
      await tx.objectStore('items').put(item);
      itemCount++;
    }
  }

  if (data.categories) {
    for (const cat of data.categories) {
      await tx.objectStore('categories').put(cat);
      catCount++;
    }
  }

  await tx.done;
  return { items: itemCount, categories: catCount };
}
