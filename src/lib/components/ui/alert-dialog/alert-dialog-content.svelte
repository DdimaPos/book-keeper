<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { AlertDialog as AlertDialogPrimitive } from 'bits-ui';
	import AlertDialogOverlay from './alert-dialog-overlay.svelte';
	import type { Snippet } from 'svelte';
	import type { ComponentProps } from 'svelte';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof AlertDialogPrimitive.Content> & { children?: Snippet } = $props();
</script>

<AlertDialogPrimitive.Portal>
	<AlertDialogOverlay />
	<AlertDialogPrimitive.Content
		class={cn(
			'fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg sm:rounded-lg',
			className
		)}
		{...restProps}
	>
		{#if children}
			{@render children()}
		{/if}
	</AlertDialogPrimitive.Content>
</AlertDialogPrimitive.Portal>
