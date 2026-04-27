import { db } from '$lib/db';
import type { Bookmark } from '$lib/types';

export async function getBookmarks(bookId: number): Promise<Bookmark[]> {
	return db.bookmarks.where('bookId').equals(bookId).reverse().sortBy('createdAt');
}

export async function addBookmark(data: Omit<Bookmark, 'id' | 'createdAt'>): Promise<number> {
	const id = await db.bookmarks.add({
		...data,
		createdAt: new Date()
	});
	return id as number;
}

export async function deleteBookmark(id: number): Promise<void> {
	await db.bookmarks.delete(id);
}
