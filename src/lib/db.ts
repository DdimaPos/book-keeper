import Dexie, { type EntityTable } from 'dexie';
import type { Book, Bookmark } from './types';

const db = new Dexie('BookTrackerDB') as Dexie & {
	books: EntityTable<Book, 'id'>;
	bookmarks: EntityTable<Bookmark, 'id'>;
};

db.version(1).stores({
	books: '++id, title, author, liked, createdAt',
	bookmarks: '++id, bookId, createdAt'
});

db.version(2).stores({
	books: '++id, title, author, liked, createdAt',
	bookmarks: '++id, bookId, time'
});

export { db };
