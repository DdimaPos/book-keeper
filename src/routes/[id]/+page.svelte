<script lang="ts">
	import { base } from '$app/paths';
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import type { Book, Bookmark } from '$lib/types';
	import { getBook, toggleLike, deleteBook } from '$lib/services/book.service';
	import {
		getBookmarks,
		addBookmark,
		deleteBookmark,
		importBookmarks,
		exportBookmarks
	} from '$lib/services/bookmark.service';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Textarea } from '$lib/components/ui/textarea';
	import { Label } from '$lib/components/ui/label';
	import { Separator } from '$lib/components/ui/separator';
	import { Badge } from '$lib/components/ui/badge';
	import { Card, CardContent } from '$lib/components/ui/card';
	import * as AlertDialog from '$lib/components/ui/alert-dialog';
	import {
		ArrowLeft,
		Heart,
		Trash2,
		BookOpen,
		Quote,
		Plus,
		Import,
		Download
	} from 'lucide-svelte';

	const HIGHLIGHT_COLORS: Record<string, string> = {
		gray: '#9ca3af',
		yellow: '#facc15',
		green: '#4ade80',
		blue: '#60a5fa',
		pink: '#f472b6'
	};

	let { data } = $props();

	let book = $state<Book | undefined>(undefined);
	let bookmarks = $state<Bookmark[]>([]);
	let loading = $state(true);

	let text = $state('');
	let note = $state('');
	let chapter = $state('');
	let page = $state('');
	let selectedColor = $state('');
	let addingBookmark = $state(false);

	let importMessage = $state('');
	let fileInput = $state<HTMLInputElement | undefined>(undefined);

	let deleteBookDialogOpen = $state(false);
	let deleteBookmarkId = $state<number | null>(null);
	let deleteBookmarkDialogOpen = $state(false);

	async function loadData() {
		book = await getBook(data.id);
		if (!book) {
			goto(`${base}/`);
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
		if (!text.trim()) return;
		addingBookmark = true;
		await addBookmark({
			bookId: data.id,
			text: text.trim(),
			note: note.trim() || undefined,
			chapter: chapter.trim() || undefined,
			page: page ? Number(page) : undefined,
			time: Math.floor(Date.now() / 1000),
			color: selectedColor || undefined
		});
		text = '';
		note = '';
		chapter = '';
		page = '';
		selectedColor = '';
		addingBookmark = false;
		bookmarks = await getBookmarks(data.id);
	}

	async function handleImport(e: Event) {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		importMessage = '';
		try {
			const content = await file.text();
			const parsed = JSON.parse(content);
			if (!parsed.entries || !Array.isArray(parsed.entries)) {
				importMessage = 'Invalid file: no "entries" array found.';
				return;
			}
			const count = await importBookmarks(data.id, parsed);
			importMessage = `Imported ${count} bookmark${count !== 1 ? 's' : ''}.`;
			bookmarks = await getBookmarks(data.id);
		} catch {
			importMessage = 'Failed to parse JSON file.';
		}
		input.value = '';
	}

	async function handleExport() {
		if (!book) return;
		const json = await exportBookmarks(data.id);
		const blob = new Blob([json], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `bookmarks-${book.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.json`;
		a.click();
		URL.revokeObjectURL(url);
	}

	async function confirmDeleteBook() {
		await deleteBook(data.id);
		goto(`${base}/`);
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

	function borderColor(color?: string): string {
		if (!color || !HIGHLIGHT_COLORS[color]) return '';
		return `border-left-color: ${HIGHLIGHT_COLORS[color]}`;
	}
</script>

{#if loading}
	<div class="flex items-center justify-center py-20">
		<p class="text-muted-foreground">Loading...</p>
	</div>
{:else if book}
	<div class="space-y-8">
		<a
			href="{base}/"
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
			<div class="flex flex-wrap items-center justify-between gap-2">
				<h2 class="text-xl font-semibold">Bookmarks & Notes</h2>
				<div class="flex items-center gap-2">
					<input
						bind:this={fileInput}
						type="file"
						accept=".json"
						onchange={handleImport}
						class="hidden"
					/>
					<Button variant="outline" size="sm" onclick={() => fileInput?.click()}>
						<Import class="mr-1 h-4 w-4" />
						Import
					</Button>
					<Button
						variant="outline"
						size="sm"
						onclick={handleExport}
						disabled={bookmarks.length === 0}
					>
						<Download class="mr-1 h-4 w-4" />
						Export
					</Button>
					<Badge variant="outline"
						>{bookmarks.length}
						{bookmarks.length === 1 ? 'note' : 'notes'}</Badge
					>
				</div>
			</div>

			{#if importMessage}
				<p class="text-sm text-muted-foreground">{importMessage}</p>
			{/if}

			<!-- Add bookmark form -->
			<Card>
				<CardContent class="pt-6">
					<form onsubmit={handleAddBookmark} class="space-y-4">
						<div class="space-y-2">
							<Label for="text">Cited Text</Label>
							<Textarea
								id="text"
								placeholder="Enter the quoted passage from the book..."
								bind:value={text}
								required
							/>
						</div>
						<div class="space-y-2">
							<Label for="note">Note (optional)</Label>
							<Textarea
								id="note"
								placeholder="Your thoughts about this passage..."
								bind:value={note}
							/>
						</div>
						<div class="grid grid-cols-2 gap-4">
							<div class="space-y-2">
								<Label for="chapter">Chapter (optional)</Label>
								<Input
									id="chapter"
									placeholder="Chapter name"
									bind:value={chapter}
								/>
							</div>
							<div class="space-y-2">
								<Label for="page">Page (optional)</Label>
								<Input
									id="page"
									type="number"
									placeholder="Page number"
									bind:value={page}
								/>
							</div>
						</div>
						<div class="space-y-2">
							<Label>Highlight Color (optional)</Label>
							<div class="flex items-center gap-2">
								{#each Object.entries(HIGHLIGHT_COLORS) as [name, hex]}
									<button
										type="button"
										class="h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 {selectedColor === name ? 'ring-2 ring-ring ring-offset-2 ring-offset-background' : ''}"
										style="background-color: {hex}"
										onclick={() => (selectedColor = selectedColor === name ? '' : name)}
										title={name}
									></button>
								{/each}
							</div>
						</div>
						<Button type="submit" size="sm" disabled={addingBookmark || !text.trim()}>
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
									{#if bookmark.chapter || bookmark.page}
										<div class="flex flex-wrap items-center gap-2">
											{#if bookmark.chapter}
												<Badge variant="outline">{bookmark.chapter}</Badge>
											{/if}
											{#if bookmark.page}
												<Badge variant="outline">p. {bookmark.page}</Badge>
											{/if}
										</div>
									{/if}
									<blockquote
										class="border-l-4 border-primary/30 pl-4 italic text-muted-foreground"
										style={borderColor(bookmark.color)}
									>
										"{bookmark.text}"
									</blockquote>
									{#if bookmark.note}
										<p class="text-sm">{bookmark.note}</p>
									{/if}
									<div class="flex items-center justify-between">
										<span class="text-xs text-muted-foreground">
											{new Date(bookmark.time * 1000).toLocaleDateString()}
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
