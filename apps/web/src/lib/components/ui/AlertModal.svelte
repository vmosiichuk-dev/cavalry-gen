<script lang="ts">
	import { alertStore } from '$lib/stores/alertStore.svelte.js';

	const handleKeydown = (e: KeyboardEvent) => {
		if (e.key === 'Escape') {
			alertStore.cancel();
		}
	};
</script>

{#if alertStore.open}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div class="alert__backdrop" onclick={() => alertStore.cancel()}>
		<div class="alert__modal grain scanlines" onclick={(e) => e.stopPropagation()}>
			<div class="alert__header">
				<span class="alert__indicator"></span>
				<span class="alert__title">{alertStore.title}</span>
			</div>

			<p class="alert__message">{alertStore.message}</p>

			<div
				class={[
					'alert__actions',
					alertStore.mode === 'three' && 'alert__actions--three',
				]}
			>
				<button type="button" class="alert__btn alert__btn--secondary" onclick={() => alertStore.cancel()}>
					{alertStore.cancelLabel}
				</button>

				{#if alertStore.mode === 'three' && alertStore.extraActionLabel}
					<button
						type="button"
						class="alert__btn alert__btn--secondary alert__btn--full"
						disabled={alertStore.extraActionDisabled}
						onclick={() => alertStore.extraAction()}
					>
						{alertStore.extraActionLabel}
					</button>
				{/if}

				<span class="clip-notch-wrap-sm">
					<button type="button" class="alert__btn alert__btn--primary" onclick={() => alertStore.confirm()}>
						<span class="alert__btn-content">{alertStore.confirmLabel}</span>
					</button>
				</span>
			</div>

			<div class="alert__footer">
				<span>ПІДТВЕРДЖЕННЯ  //</span>
				<span class="alert__status">ОЧІКУВАННЯ ВІДПОВІДІ</span>
			</div>
		</div>
	</div>
{/if}

<svelte:window onkeydown={handleKeydown} />

<style>
	.alert__backdrop {
		position: fixed;
		inset: 0;
		z-index: 200;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--space-md);
		background: var(--surface-10-70);
		backdrop-filter: blur(4px);
		animation: backdropIn 0.2s ease-out both;
	}

	@keyframes backdropIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	.alert__modal {
		position: relative;
		width: 100%;
		max-width: 28rem;
		overflow: hidden;
		border-radius: 6px;
		border: 1px solid var(--border);
		background: var(--surface-18-95);
		animation: modalIn 0.25s ease-out both;
	}

	@keyframes modalIn {
		from {
			opacity: 0;
			transform: translateY(12px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.alert__header {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		padding: var(--space-md) var(--space-md) var(--space-sm);
	}

	.alert__indicator {
		width: 8px;
		height: 8px;
		clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
		background: var(--gold);
		flex-shrink: 0;
		animation: pulse 2s ease-in-out infinite;
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.4; }
	}

	.alert__title {
		font-family: var(--font-sans);
		font-size: var(--text-lg);
		font-weight: 800;
		color: var(--foreground);
	}

	.alert__message {
		margin: 0;
		padding: 0 var(--space-md) var(--space-lg);
		font-family: var(--font-mono);
		font-size: var(--text-sm);
		line-height: 1.6;
		color: var(--muted-foreground);
		white-space: pre-line;
	}

	.alert__actions {
		display: flex;
		gap: var(--space-sm);
		padding: 0 var(--space-md) var(--space-md);
	}

	.alert__actions--three {
		flex-direction: column;
		align-items: stretch;
	}

	.alert__actions:not(.alert__actions--three) > * {
		flex: 1;
	}

	.alert__btn {
		flex: 1;
		padding: var(--space-sm) var(--space-md);
		padding: 0.625rem 0.5rem;
		cursor: pointer;
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		border-radius: 2px;
		transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
	}

	.alert__btn--full {
		width: 100%;
	}

	.alert__btn:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}

	.alert__btn:disabled:hover {
		border-color: var(--gold-72-40);
		color: var(--muted-foreground);
	}

	.alert__btn--secondary {
		background: transparent;
		border: 1px solid var(--gold-72-40);
		color: var(--muted-foreground);
	}

	.alert__btn--secondary:hover {
		border-color: var(--gold);
		color: var(--gold);
	}

	.alert__btn--primary {
		position: relative;
		overflow: hidden;
		background: var(--bg-base);
		color: var(--brown-2);
		clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px));
		/*animation: pulse-glow 3s ease-in-out infinite;*/
	}

	.alert__btn--primary::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--gradient-gold);
		opacity: 0.35;
		z-index: 0;
		transition: filter 0.2s ease;
	}

	.alert__btn--primary:hover {
		border-color: var(--gold);
		box-shadow: inset 0 0 8px var(--warm-20);
	}

	.alert__btn--primary:hover::after {
		filter: brightness(1.2);
	}

	.alert__btn-content {
		position: relative;
		z-index: 1;
	}

	.alert__footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		/*justify-content: space-between;*/
		/*gap: var(--space-xs);*/
		gap: var(--space-sm);
		border-top: 1px solid var(--gold-border-16);
		background: var(--surface-26-40);
		padding: var(--space-xs) var(--space-md);
		font-family: var(--font-mono);
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.2em;
		color: var(--muted-foreground);
	}

	.alert__status {
		color: var(--gold-dim);
	}
</style>