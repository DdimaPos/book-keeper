import { db } from '$lib/db';
import type { Book } from '$lib/types';

export interface BookFilter {
	search?: string;
	liked?: boolean;
	sort?: 'title' | 'date';
}

export async function getAllBooks(filter?: BookFilter): Promise<Book[]> {
	let books = await db.books.toArray();

	if (filter?.search) {
		const q = filter.search.toLowerCase();
		books = books.filter(
			(b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
		);
	}

	if (filter?.liked) {
		books = books.filter((b) => b.liked);
	}

	if (filter?.sort === 'title') {
		books.sort((a, b) => a.title.localeCompare(b.title));
	} else {
		books.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
	}

	return books;
}

export async function getBook(id: number): Promise<Book | undefined> {
	return db.books.get(id);
}

export async function addBook(data: Omit<Book, 'id' | 'createdAt' | 'liked'>): Promise<number> {
	const id = await db.books.add({
		...data,
		liked: false,
		createdAt: new Date()
	});
	return id as number;
}

export async function deleteBook(id: number): Promise<void> {
	await db.bookmarks.where('bookId').equals(id).delete();
	await db.books.delete(id);
}

export async function toggleLike(id: number): Promise<void> {
	const book = await db.books.get(id);
	if (book) {
		await db.books.update(id, { liked: !book.liked });
	}
}
