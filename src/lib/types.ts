export interface Book {
	id?: number;
	title: string;
	author: string;
	coverImage: string;
	liked: boolean;
	createdAt: Date;
}

export interface Bookmark {
	id?: number;
	bookId: number;
	citedText: string;
	comment: string;
	createdAt: Date;
}
