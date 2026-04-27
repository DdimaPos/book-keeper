<script lang="ts">
	import { base } from '$app/paths';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
	import { addBook } from '$lib/services/book.service';
	import { ArrowLeft, Upload } from 'lucide-svelte';

	let title = $state('');
	let author = $state('');
	let coverImage = $state('');
	let coverPreview = $state('');
	let submitting = $state(false);

	function handleFileChange(e: Event) {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = () => {
			const result = reader.result as string;
			coverImage = result;
			coverPreview = result;
		};
		reader.readAsDataURL(file);
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		if (!title.trim() || !author.trim()) return;

		submitting = true;
		await addBook({
			title: title.trim(),
			author: author.trim(),
			coverImage
		});
		goto(`${base}/`);
	}
</script>

<div class="mx-auto max-w-lg">
	<a
		href="{base}/"
		class="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
	>
		<ArrowLeft class="h-4 w-4" />
		Back to library
	</a>

	<Card>
		<CardHeader>
			<CardTitle>Add a New Book</CardTitle>
		</CardHeader>
		<CardContent>
			<form onsubmit={handleSubmit} class="space-y-6">
				<div class="space-y-2">
					<Label for="title">Title</Label>
					<Input id="title" placeholder="Enter book title" bind:value={title} required />
				</div>

				<div class="space-y-2">
					<Label for="author">Author</Label>
					<Input id="author" placeholder="Enter author name" bind:value={author} required />
				</div>

				<div class="space-y-2">
					<Label for="cover">Cover Image</Label>
					<div class="flex flex-col items-center gap-4">
						{#if coverPreview}
							<img
								src={coverPreview}
								alt="Cover preview"
								class="h-48 w-32 rounded-md border object-cover"
							/>
						{:else}
							<div
								class="flex h-48 w-32 items-center justify-center rounded-md border border-dashed border-muted-foreground/50"
							>
								<Upload class="h-8 w-8 text-muted-foreground" />
							</div>
						{/if}
						<input
							id="cover"
							type="file"
							accept="image/*"
							onchange={handleFileChange}
							class="text-sm file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground hover:file:bg-primary/90"
						/>
					</div>
				</div>

				<Button
					type="submit"
					class="w-full"
					disabled={submitting || !title.trim() || !author.trim()}
				>
					{submitting ? 'Adding...' : 'Add Book'}
				</Button>
			</form>
		</CardContent>
	</Card>
</div>
