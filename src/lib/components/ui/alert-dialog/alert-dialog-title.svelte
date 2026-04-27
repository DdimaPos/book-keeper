<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { AlertDialog as AlertDialogPrimitive } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { ComponentProps } from 'svelte';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof AlertDialogPrimitive.Title> & { children?: Snippet } = $props();
</script>

<AlertDialogPrimitive.Title class={cn('text-lg font-semibold', className)} {...restProps}>
	{#if children}
		{@render children()}
	{/if}
</AlertDialogPrimitive.Title>
