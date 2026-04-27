import { db } from '$lib/db';
import type { Bookmark } from '$lib/types';

export async function getBookmarks(bookId: number): Promise<Bookmark[]> {
	const bookmarks = await db.bookmarks.where('bookId').equals(bookId).toArray();
	return bookmarks.sort((a, b) => b.time - a.time);
}

export async function addBookmark(data: Omit<Bookmark, 'id'>): Promise<number> {
	const id = await db.bookmarks.add({
		...data,
		time: data.time || Math.floor(Date.now() / 1000)
	});
	return id as number;
}

export async function deleteBookmark(id: number): Promise<void> {
	await db.bookmarks.delete(id);
}

export async function importBookmarks(
	bookId: number,
	json: { entries: Record<string, unknown>[] }
): Promise<number> {
	const bookmarks: Bookmark[] = json.entries.map((entry) => ({
		bookId,
		text: entry.text as string,
		note: (entry.note as string) || undefined,
		chapter: (entry.chapter as string) || undefined,
		page: entry.page as number | undefined,
		time: entry.time as number,
		color: (entry.color as string) || undefined
	}));
	await db.bookmarks.bulkAdd(bookmarks);
	return bookmarks.length;
}

export async function exportBookmarks(bookId: number): Promise<string> {
	const bookmarks = await getBookmarks(bookId);
	const entries = bookmarks.map(({ id, bookId: _, ...rest }) => rest);
	return JSON.stringify({ entries }, null, 2);
}
