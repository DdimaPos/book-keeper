<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { badgeVariants, type Variant } from './index';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		class: className,
		variant = 'default' as Variant,
		children,
		...restProps
	}: HTMLAttributes<HTMLDivElement> & { variant?: Variant; children?: Snippet } = $props();
</script>

<div class={cn(badgeVariants({ variant }), className)} {...restProps}>
	{#if children}
		{@render children()}
	{/if}
</div>
