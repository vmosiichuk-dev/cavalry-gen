<script lang="ts">
	import gsap from 'gsap';
	import { onMount } from 'svelte';

	type Toast = {
		id: number;
		message: string;
		type: 'success' | 'error';
		exiting: boolean;
	};

	type Props = {
		toast: Toast;
		onDismiss: () => void;
	};

	let { toast, onDismiss }: Props = $props();

	let el = $state<HTMLDivElement | null>(null);
	let entering = $state(true);

	onMount(() => {
		if (!el) return;
		gsap.fromTo(
			el,
			{ opacity: 0, y: -16, scale: 0.96 },
			{ opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' }
		);
		entering = false;
	});

	$effect(() => {
		if (toast.exiting && el && !entering) {
			gsap.to(el, {
				opacity: 0,
				y: -16,
				scale: 0.96,
				duration: 0.25,
				ease: 'power3.in',
				onComplete: onDismiss,
			});
		}
	});
</script>

<div
	bind:this={el}
	class={[
		'toast clip-notch-wrap',
		toast.type === 'success' && 'toast--success',
		toast.type === 'error' && 'toast--error',
	]}
>
	<div class="toast__content clip-notch">
		<!--span class="toast__indicator"></span-->
		<span class="toast__message">{toast.message}</span>
		<!--span class="toast__indicator"></span-->
	</div>
</div>

<style>
	.toast--success {
		/*box-shadow: 0 0 0 1px oklch(0.74 0.12 80 / 0.5), 0 0 18px oklch(0.74 0.12 80 / 0.15);*/
		color: var(--gold);
	}

	.toast--error {
		/*box-shadow: 0 0 0 1px oklch(0.65 0.15 25 / 0.5), 0 0 18px oklch(0.65 0.15 25 / 0.15);*/
		color: var(--rust);
	}

	.toast.clip-notch-wrap {
		background: currentColor;
	}

	.toast__content {
		display: grid;
		/*grid-template-columns: 1fr auto 1fr;*/
		align-items: center;
		gap: 0.625rem;
		padding: 0.625rem 1rem;
		background: var(--cav-surface-raised);
		box-shadow: 0 0 0 1px oklch(0.72 0.05 78 / 0.25);
		font-family: var(--font-mono);
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: inherit;
		pointer-events: auto;
		will-change: transform, opacity;
	}

	/*.toast__indicator {*/
	/*	height: 1px;*/
	/*	clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);*/
	/*	background: currentColor;*/
	/*}*/

	.toast__message {
		text-wrap: balance;
		text-align: center;
		line-height: 1.4;
		/*padding-inline: 0.5rem;*/
	}
</style>
