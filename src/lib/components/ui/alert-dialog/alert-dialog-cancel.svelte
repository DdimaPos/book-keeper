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
	}: ComponentProps<typeof AlertDialogPrimitive.Cancel> & { children?: Snippet } = $props();
</script>

<AlertDialogPrimitive.Cancel
	class={cn(buttonVariants({ variant: 'outline' }), 'mt-2 sm:mt-0', className)}
	{...restProps}
>
	{#if children}
		{@render children()}
	{/if}
</AlertDialogPrimitive.Cancel>
