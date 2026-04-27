<script lang="ts">
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';
	import { buttonVariants } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { Search, SlidersHorizontal, Heart, ArrowDownAZ, Clock } from 'lucide-svelte';

	let {
		search = $bindable(''),
		sort = $bindable<'title' | 'date'>('date'),
		likedOnly = $bindable(false)
	}: {
		search: string;
		sort: 'title' | 'date';
		likedOnly: boolean;
	} = $props();
</script>

<div class="flex flex-wrap items-center gap-3">
	<div class="relative flex-1 min-w-[200px]">
		<Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
		<Input placeholder="Search books..." class="pl-9" bind:value={search} />
	</div>

	<Button
		variant={likedOnly ? 'default' : 'outline'}
		size="sm"
		onclick={() => (likedOnly = !likedOnly)}
	>
		<Heart class="mr-1 h-4 w-4 {likedOnly ? 'fill-current' : ''}" />
		Liked
	</Button>

	<DropdownMenu.Root>
		<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
			<SlidersHorizontal class="mr-1 h-4 w-4" />
			Sort
		</DropdownMenu.Trigger>
		<DropdownMenu.Content>
			<DropdownMenu.Item onclick={() => (sort = 'date')}>
				<Clock class="mr-2 h-4 w-4" />
				Date added
			</DropdownMenu.Item>
			<DropdownMenu.Item onclick={() => (sort = 'title')}>
				<ArrowDownAZ class="mr-2 h-4 w-4" />
				Title
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
</div>
