<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { buttonVariants } from '$lib/components/ui/button';
	import { AlertDialog as AlertDialogPrimitive } from 'bits-ui';
	import type { Snippet } from 'svelte';
	import type { ComponentProps } from 'svelte';

	let {
		class: className,
		children,
		...restProps
	}: ComponentProps<typeof AlertDialogPrimitive.Action> & { children?: Snippet } = $props();
</script>

<AlertDialogPrimitive.Action class={cn(buttonVariants(), className)} {...restProps}>
	{#if children}
		{@render children()}
	{/if}
</AlertDialogPrimitive.Action>
