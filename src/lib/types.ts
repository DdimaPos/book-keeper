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
	text: string;
	note?: string;
	chapter?: string;
	page?: number;
	time: number;
	color?: string;
}
