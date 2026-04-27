<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import type { Book, Bookmark } from '$lib/types';
	import { getBook, toggleLike, deleteBook } from '$lib/services/book.service';
	import {
		getBookmarks,
		addBookmark,
		deleteBookmark
	} from '$lib/services/bookmark.service';
	import { Button } from '$lib/components/ui/button';
	import { Textarea } from '$lib/components/ui/textarea';
	import { Label } from '$lib/components/ui/label';
	import { Separator } from '$lib/components/ui/separator';
	import { Badge } from '$lib/components/ui/badge';
	import { Card, CardContent } from '$lib/components/ui/card';
	import * as AlertDialog from '$lib/components/ui/alert-dialog';
	import { ArrowLeft, Heart, Trash2, BookOpen, Quote, Plus } from 'lucide-svelte';

	let { data } = $props();

	let book = $state<Book | undefined>(undefined);
	let bookmarks = $state<Bookmark[]>([]);
	let loading = $state(true);

	let citedText = $state('');
	let comment = $state('');
	let addingBookmark = $state(false);

	let deleteBookDialogOpen = $state(false);
	let deleteBookmarkId = $state<number | null>(null);
	let deleteBookmarkDialogOpen = $state(false);

	async function loadData() {
		book = await getBook(data.id);
		if (!book) {
			goto('/');
			return;
		}
		bookmarks = await getBookmarks(data.id);
		loading = false;
	}

	$effect(() => {
		if (browser) {
			loadData();
		}
	});

	async function handleToggleLike() {
		await toggleLike(data.id);
		book = await getBook(data.id);
	}

	async function handleAddBookmark(e: Event) {
		e.preventDefault();
		if (!citedText.trim() || !comment.trim()) return;
		addingBookmark = true;
		await addBookmark({
			bookId: data.id,
			citedText: citedText.trim(),
			comment: comment.trim()
		});
		citedText = '';
		comment = '';
		addingBookmark = false;
		bookmarks = await getBookmarks(data.id);
	}

	async function confirmDeleteBook() {
		await deleteBook(data.id);
		goto('/');
	}

	function handleDeleteBookmarkClick(id: number) {
		deleteBookmarkId = id;
		deleteBookmarkDialogOpen = true;
	}

	async function confirmDeleteBookmark() {
		if (deleteBookmarkId !== null) {
			await deleteBookmark(deleteBookmarkId);
			deleteBookmarkId = null;
			deleteBookmarkDialogOpen = false;
			bookmarks = await getBookmarks(data.id);
		}
	}
</script>

{#if loading}
	<div class="flex items-center justify-center py-20">
		<p class="text-muted-foreground">Loading...</p>
	</div>
{:else if book}
	<div class="space-y-8">
		<a
			href="/"
			class="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
		>
			<ArrowLeft class="h-4 w-4" />
			Back to library
		</a>

		<!-- Book info -->
		<div class="flex flex-col gap-6 sm:flex-row">
			<div class="w-48 shrink-0">
				{#if book.coverImage}
					<img
						src={book.coverImage}
						alt={book.title}
						class="w-full rounded-lg border object-cover shadow-md"
					/>
				{:else}
					<div
						class="flex aspect-[2/3] w-full items-center justify-center rounded-lg border bg-muted"
					>
						<BookOpen class="h-16 w-16 text-muted-foreground" />
					</div>
				{/if}
			</div>

			<div class="flex flex-col gap-3">
				<h1 class="text-3xl font-bold">{book.title}</h1>
				<p class="text-lg text-muted-foreground">{book.author}</p>
				<p class="text-sm text-muted-foreground">
					Added {new Date(book.createdAt).toLocaleDateString()}
				</p>

				<div class="flex items-center gap-2 pt-2">
					<Button
						variant={book.liked ? 'default' : 'outline'}
						size="sm"
						onclick={handleToggleLike}
					>
						<Heart class="mr-1 h-4 w-4 {book.liked ? 'fill-current' : ''}" />
						{book.liked ? 'Liked' : 'Like'}
					</Button>
					<Button
						variant="destructive"
						size="sm"
						onclick={() => (deleteBookDialogOpen = true)}
					>
						<Trash2 class="mr-1 h-4 w-4" />
						Delete
					</Button>
				</div>

				{#if book.liked}
					<Badge variant="secondary" class="w-fit">Liked</Badge>
				{/if}
			</div>
		</div>

		<Separator />

		<!-- Bookmarks / Notes section -->
		<div class="space-y-6">
			<div class="flex items-center justify-between">
				<h2 class="text-xl font-semibold">Bookmarks & Notes</h2>
				<Badge variant="outline">{bookmarks.length} {bookmarks.length === 1 ? 'note' : 'notes'}</Badge>
			</div>

			<!-- Add bookmark form -->
			<Card>
				<CardContent class="pt-6">
					<form onsubmit={handleAddBookmark} class="space-y-4">
						<div class="space-y-2">
							<Label for="citedText">Cited Text</Label>
							<Textarea
								id="citedText"
								placeholder="Enter the quoted passage from the book..."
								bind:value={citedText}
								required
							/>
						</div>
						<div class="space-y-2">
							<Label for="comment">Your Comment</Label>
							<Textarea
								id="comment"
								placeholder="Your thoughts about this passage..."
								bind:value={comment}
								required
							/>
						</div>
						<Button
							type="submit"
							size="sm"
							disabled={addingBookmark || !citedText.trim() || !comment.trim()}
						>
							<Plus class="mr-1 h-4 w-4" />
							{addingBookmark ? 'Adding...' : 'Add Bookmark'}
						</Button>
					</form>
				</CardContent>
			</Card>

			<!-- Bookmark list -->
			{#if bookmarks.length === 0}
				<div class="flex flex-col items-center justify-center gap-2 py-10">
					<Quote class="h-10 w-10 text-muted-foreground" />
					<p class="text-muted-foreground">No bookmarks yet. Add your first note above.</p>
				</div>
			{:else}
				<div class="space-y-4">
					{#each bookmarks as bookmark (bookmark.id)}
						<Card>
							<CardContent class="pt-6">
								<div class="space-y-3">
									<blockquote
										class="border-l-4 border-primary/30 pl-4 italic text-muted-foreground"
									>
										"{bookmark.citedText}"
									</blockquote>
									<p class="text-sm">{bookmark.comment}</p>
									<div class="flex items-center justify-between">
										<span class="text-xs text-muted-foreground">
											{new Date(bookmark.createdAt).toLocaleDateString()}
										</span>
										<Button
											variant="ghost"
											size="sm"
											onclick={() => handleDeleteBookmarkClick(bookmark.id!)}
										>
											<Trash2 class="mr-1 h-3 w-3" />
											Delete
										</Button>
									</div>
								</div>
							</CardContent>
						</Card>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<!-- Delete book dialog -->
	<AlertDialog.Root bind:open={deleteBookDialogOpen}>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Delete "{book.title}"?</AlertDialog.Title>
				<AlertDialog.Description>
					This will permanently delete this book and all its bookmarks. This action cannot be
					undone.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel onclick={() => (deleteBookDialogOpen = false)}>Cancel</AlertDialog.Cancel>
				<AlertDialog.Action onclick={confirmDeleteBook}>Delete</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>

	<!-- Delete bookmark dialog -->
	<AlertDialog.Root bind:open={deleteBookmarkDialogOpen}>
		<AlertDialog.Content>
			<AlertDialog.Header>
				<AlertDialog.Title>Delete bookmark?</AlertDialog.Title>
				<AlertDialog.Description>
					This will permanently remove this bookmark.
				</AlertDialog.Description>
			</AlertDialog.Header>
			<AlertDialog.Footer>
				<AlertDialog.Cancel onclick={() => (deleteBookmarkDialogOpen = false)}>Cancel</AlertDialog.Cancel>
				<AlertDialog.Action onclick={confirmDeleteBookmark}>Delete</AlertDialog.Action>
			</AlertDialog.Footer>
		</AlertDialog.Content>
	</AlertDialog.Root>
{/if}
