<script lang="ts">
	import { browser } from '$app/environment';
	import type { Book } from '$lib/types';
	import { getAllBooks, toggleLike, deleteBook } from '$lib/services/book.service';
	import BookCard from '$lib/components/BookCard.svelte';
	import FilterBar from '$lib/components/FilterBar.svelte';
	import * as AlertDialog from '$lib/components/ui/alert-dialog';
	import { BookOpen, Plus } from 'lucide-svelte';
	import { Button } from '$lib/components/ui/button';

	let books = $state<Book[]>([]);
	let loading = $state(true);
	let search = $state('');
	let sort = $state<'title' | 'date'>('date');
	let likedOnly = $state(false);

	let deleteDialogOpen = $state(false);
	let bookToDelete = $state<number | null>(null);

	async function loadBooks() {
		books = await getAllBooks({
			search: search || undefined,
			liked: likedOnly || undefined,
			sort
		});
		loading = false;
	}

	$effect(() => {
		if (browser) {
			search;
			sort;
			likedOnly;
			loadBooks();
		}
	});

	async function handleLike(id: number) {
		await toggleLike(id);
		await loadBooks();
	}

	function handleDeleteClick(id: number) {
		bookToDelete = id;
		deleteDialogOpen = true;
	}

	async function confirmDelete() {
		if (bookToDelete !== null) {
			await deleteBook(bookToDelete);
			bookToDelete = null;
			deleteDialogOpen = false;
			await loadBooks();
		}
	}
</script>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<h1 class="text-3xl font-bold">My Library</h1>
	</div>

	<FilterBar bind:search bind:sort bind:likedOnly />

	{#if loading}
		<div class="flex items-center justify-center py-20">
			<p class="text-muted-foreground">Loading books...</p>
		</div>
	{:else if books.length === 0}
		<div class="flex flex-col items-center justify-center gap-4 py-20">
			<BookOpen class="h-16 w-16 text-muted-foreground" />
			{#if search || likedOnly}
				<p class="text-muted-foreground">No books match your filters.</p>
			{:else}
				<p class="text-muted-foreground">Your library is empty.</p>
				<a href="/add">
					<Button>
						<Plus class="mr-1 h-4 w-4" />
						Add your first book
					</Button>
				</a>
			{/if}
		</div>
	{:else}
		<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
			{#each books as book (book.id)}
				<BookCard {book} onlike={handleLike} ondelete={handleDeleteClick} />
			{/each}
		</div>
	{/if}
</div>

<AlertDialog.Root bind:open={deleteDialogOpen}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete book?</AlertDialog.Title>
			<AlertDialog.Description>
				This will permanently delete this book and all its bookmarks. This action cannot be undone.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (deleteDialogOpen = false)}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action onclick={confirmDelete}>Delete</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
