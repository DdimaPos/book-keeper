<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { buttonVariants, type Props } from './index';
	import type { Snippet } from 'svelte';

	let {
		class: className,
		variant = 'default',
		size = 'default',
		children,
		...restProps
	}: Props & { children?: Snippet } = $props();
</script>

<button class={cn(buttonVariants({ variant, size }), className)} {...restProps}>
	{#if children}
		{@render children()}
	{/if}
</button>
