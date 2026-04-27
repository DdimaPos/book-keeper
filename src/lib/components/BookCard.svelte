<script lang="ts">
	import { base } from '$app/paths';
	import type { Book } from '$lib/types';
	import { Button } from '$lib/components/ui/button';
	import { Heart, Trash2, BookOpen } from 'lucide-svelte';

	let {
		book,
		onlike,
		ondelete
	}: {
		book: Book;
		onlike: (id: number) => void;
		ondelete: (id: number) => void;
	} = $props();
</script>

<a
	href="{base}/{book.id}"
	class="group relative block overflow-hidden rounded-lg border bg-card shadow-sm transition-shadow hover:shadow-md"
>
	<div class="aspect-[2/3] w-full overflow-hidden bg-muted">
		{#if book.coverImage}
			<img
				src={book.coverImage}
				alt={book.title}
				class="h-full w-full object-cover transition-transform group-hover:scale-105"
			/>
		{:else}
			<div class="flex h-full w-full items-center justify-center">
				<BookOpen class="h-12 w-12 text-muted-foreground" />
			</div>
		{/if}
	</div>

	<div class="p-3">
		<h3 class="truncate text-sm font-semibold">{book.title}</h3>
		<p class="truncate text-xs text-muted-foreground">{book.author}</p>
	</div>

	<!-- Hover actions overlay -->
	<div
		class="absolute inset-0 flex items-start justify-end gap-1 bg-black/0 p-2 opacity-0 transition-opacity group-hover:opacity-100"
	>
		<Button
			variant="secondary"
			size="icon"
			class="h-8 w-8 shadow-md"
			onclick={(e: MouseEvent) => {
				e.preventDefault();
				e.stopPropagation();
				onlike(book.id!);
			}}
		>
			<Heart class="h-4 w-4 {book.liked ? 'fill-red-500 text-red-500' : ''}" />
		</Button>
		<Button
			variant="destructive"
			size="icon"
			class="h-8 w-8 shadow-md"
			onclick={(e: MouseEvent) => {
				e.preventDefault();
				e.stopPropagation();
				ondelete(book.id!);
			}}
		>
			<Trash2 class="h-4 w-4" />
		</Button>
	</div>

	{#if book.liked}
		<div class="absolute bottom-14 right-2">
			<Heart class="h-4 w-4 fill-red-500 text-red-500" />
		</div>
	{/if}
</a>
