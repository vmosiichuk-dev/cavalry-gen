<script lang="ts">
	import { toastStore } from '$lib/stores/toastStore.svelte.js';
	import ToastItem from './ToastItem.svelte';
</script>

{#if toastStore.toasts.length > 0}
	<div class="toast__container" aria-live="polite" aria-atomic="true">
		{#each toastStore.toasts as toast (toast.id)}
			<ToastItem {toast} onDismiss={() => toastStore.remove(toast.id)} />
		{/each}
	</div>
{/if}

<style>
	.toast__container {
		position: fixed;
		top: 1.5rem;
		right: 1.5rem;
		z-index: 100;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		pointer-events: none;
		max-width: calc(100dvw - 3rem);
	}
</style>
