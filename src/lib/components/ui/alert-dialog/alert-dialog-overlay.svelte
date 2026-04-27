<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { AlertDialog as AlertDialogPrimitive } from 'bits-ui';
	import type { ComponentProps } from 'svelte';

	let {
		class: className,
		...restProps
	}: ComponentProps<typeof AlertDialogPrimitive.Overlay> = $props();
</script>

<AlertDialogPrimitive.Overlay
	class={cn(
		'fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
		className
	)}
	{...restProps}
/>
