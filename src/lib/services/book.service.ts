import { db } from '$lib/db';
import type { Book, Bookmark } from '$lib/types';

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

interface LibraryBookExport {
	title: string;
	author: string;
	coverImage: string;
	liked: boolean;
	createdAt: string;
	bookmarks: Omit<Bookmark, 'id' | 'bookId'>[];
}

interface LibraryExport {
	books: LibraryBookExport[];
}

export async function exportLibrary(): Promise<string> {
	const books = await db.books.toArray();
	const exported: LibraryBookExport[] = [];

	for (const book of books) {
		const bookmarks = await db.bookmarks.where('bookId').equals(book.id!).toArray();
		const { id, ...bookData } = book;
		exported.push({
			...bookData,
			createdAt: bookData.createdAt instanceof Date ? bookData.createdAt.toISOString() : String(bookData.createdAt),
			bookmarks: bookmarks.map(({ id, bookId, ...rest }) => rest)
		});
	}

	return JSON.stringify({ books: exported }, null, 2);
}

export async function importLibrary(
	data: LibraryExport
): Promise<{ added: number; skipped: number }> {
	const existingBooks = await db.books.toArray();
	let added = 0;
	let skipped = 0;

	for (const importedBook of data.books) {
		const duplicate = existingBooks.find(
			(b) =>
				b.title.toLowerCase() === importedBook.title.toLowerCase() &&
				b.author.toLowerCase() === importedBook.author.toLowerCase()
		);

		if (duplicate) {
			skipped++;
			continue;
		}

		const { bookmarks, ...bookData } = importedBook;
		const newId = (await db.books.add({
			...bookData,
			createdAt: new Date(bookData.createdAt)
		})) as number;

		if (bookmarks && bookmarks.length > 0) {
			await db.bookmarks.bulkAdd(
				bookmarks.map((bm) => ({ ...bm, bookId: newId }))
			);
		}

		added++;
	}

	return { added, skipped };
}
