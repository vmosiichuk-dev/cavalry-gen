<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue } from 'svelte/elements';

	type Props = {
		children: Snippet;
		class?: ClassValue;
		variant?: 'primary' | 'primary-alt' | 'secondary' | 'danger';
		disabled?: boolean;
		onclick?: (e: MouseEvent) => void;
		type?: 'button' | 'submit' | 'reset';
		href?: string;
		clipPath?: string;
	};

	let {
		children,
		variant = 'primary',
		disabled = false,
		onclick,
		type = 'button',
		href,
		clipPath,
		class: className = '',
	}: Props = $props();
</script>

{#if href}
	<a
		{href}
		class={['cav-btn', `cav-btn--${variant}`, className, disabled && 'cav-btn--disabled']}
		style:clip-path={clipPath}
		{onclick}
	>
		<span class="cav-btn__content">{@render children()}</span>
	</a>
{:else}
	<button
		{type}
		class={['cav-btn', `cav-btn--${variant}`, className, disabled && 'cav-btn--disabled']}
		{disabled}
		style:clip-path={clipPath}
		{onclick}
	>
		<span class="cav-btn__content">{@render children()}</span>
	</button>
{/if}

<style>
	.cav-btn {
		position: relative;
		overflow: hidden;
		cursor: pointer;
		font-family: var(--font-mono);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		display: inline-flex;
		justify-content: center;
		align-items: center;
		border: none;
		padding: var(--space-sm) var(--space-md);
		font-size: 0.6875rem;
		border-radius: 4px;
		text-decoration: none;
		transition: filter 0.2s ease;
	}

	.cav-btn:disabled,
	.cav-btn--disabled {
		opacity: 0.5;
		cursor: not-allowed;
		animation: none;
	}

	.cav-btn::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 0;
		transition: filter 0.2s ease;
	}

	.cav-btn:hover:not(:disabled):not(.cav-btn--disabled)::after {
		filter: brightness(1.2);
	}

	.cav-btn:disabled::after,
	.cav-btn--disabled::after {
		filter: none;
	}

	.cav-btn__content {
		position: relative;
		z-index: 1;
		display: flex;
		gap: var(--space-sm);
		align-items: center;
		justify-content: center;
	}

	/* Primary */
	.cav-btn--primary {
		background: var(--bg-base);
		color: var(--brown-2);
		border: 1px solid var(--gold-dim);
		/*animation: pulse-glow 3s ease-in-out infinite;*/
	}

	.cav-btn--primary::after {
		background: var(--gradient-gold);
		opacity: 0.35;
	}

	.cav-btn--primary:hover:not(:disabled):not(.cav-btn--disabled) {
		border-color: var(--gold);
		box-shadow: inset 0 0 8px var(--warm-20);
	}

	.cav-btn--primary:disabled,
	.cav-btn--primary.cav-btn--disabled {
		animation: none;
	}

	/* Primary alternate */
	.cav-btn--primary-alt {
		background: var(--bg-base);
		color: var(--cav-text);
		border: 1px solid var(--color-12);
	}

	.cav-btn--primary-alt::after {
		background: var(--gradient-23);
		opacity: 0.35;
	}

	.cav-btn--primary-alt:hover:not(:disabled):not(.cav-btn--disabled) {
		border-color: var(--sand-10);
	}

	/* Danger */
	.cav-btn--danger {
		background: var(--bg-base);
		color: var(--primary-foreground);
		border: 1px solid var(--rust);
	}

	.cav-btn--danger::after {
		background: linear-gradient(to bottom right var(--gradient-space), var(--rust-deep), var(--rust));
		opacity: 0.35;
	}

	/* Secondary */
	.cav-btn--secondary {
		background: transparent;
		color: var(--muted-foreground);
		border: 1px solid var(--gold-72-40);
	}

	.cav-btn--secondary::after {
		display: none;
	}

	.cav-btn--secondary:hover:not(:disabled):not(.cav-btn--disabled) {
		border-color: var(--gold);
		color: var(--gold);
	}

	/* Clip-path removes border-radius */
	.cav-btn[style*='clip-path'] {
		border-radius: 0;
	}
</style>