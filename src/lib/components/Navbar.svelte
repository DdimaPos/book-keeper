<script lang="ts">
	import { base } from '$app/paths';
	import { Button } from '$lib/components/ui/button';
	import ThemeToggle from './ThemeToggle.svelte';
	import { BookOpen, Plus } from 'lucide-svelte';
</script>

<nav class="border-b bg-background">
	<div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
		<a href="{base}/" class="flex items-center gap-2 text-xl font-bold">
			<BookOpen class="h-6 w-6" />
			BookTracker
		</a>
		<div class="flex items-center gap-2">
			<a href="{base}/add">
				<Button variant="default" size="sm">
					<Plus class="mr-1 h-4 w-4" />
					Add Book
				</Button>
			</a>
			<ThemeToggle />
		</div>
	</div>
</nav>
