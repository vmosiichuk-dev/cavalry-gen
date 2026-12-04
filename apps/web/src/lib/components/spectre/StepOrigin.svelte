<script lang="ts">
	import { RollField } from '$lib/components/dice/index.js';
	import { FieldResult, PickField } from '$lib/components/ui/index.js';
	import { OriginStepForm } from '$lib/forms/originStep.svelte.js';

	const form = new OriginStepForm();
</script>

<div class="origin">
	<h2>Походження</h2>
	<p class="origin__hint">Киньте 2к6 для визначення культури з якої походить спектр, а потім к6 для професії. Якщо вашою Культурою стануть Вільнороджені Стрижня, зробіть кидок к6, аби визначити, якій Генолінії ви служили.</p>

	<section class="origin__section">
		<RollField
			label="Культура"
			diceType="2d6"
			value={form.culture.value}
			mode={form.culture.mode}
			onRoll={() => form.culture.roll()}
			onModeChange={(mode) => form.culture.setMode(mode)}
			onRollingChange={(rolling) => form.culture.setRolling(rolling)}
			onDismiss={() => form.culture.dismiss()}
			onOverride={(value) => {
				if (Array.isArray(value) && value.length === 2) {
					form.culture.overrideRoll([value[0], value[1]]);
				}
			}}
		>
			{#snippet pick()}
				<PickField
					placeholder="Оберіть культуру"
					value={form.culture.pickValue}
					options={form.cultureOptions}
					onSelect={(raw) => form.culture.selectPick(Number(raw))}
				/>
			{/snippet}

			{#if form.cultureEntry}
				<FieldResult
					revealed={form.culture.revealed}
					title={form.cultureEntry.name}
					description={form.cultureEntry.description}
					skeletonWidths={[60, 100, 100, 100, 60]}
				/>
			{/if}
		</RollField>
	</section>

	<section class="origin__section">
		<RollField
			label="Професія"
			value={form.profession.value}
			diceType="d6"
			disabled={!form.cultureEntry}
			mode={form.profession.mode}
			onRoll={() => form.profession.roll()}
			onModeChange={(mode) => form.profession.setMode(mode)}
			onRollingChange={(rolling) => form.profession.setRolling(rolling)}
			onDismiss={() => form.profession.dismiss()}
			onOverride={(value) => {
				if (typeof value === 'number') {
					form.profession.overrideRoll(value);
				}
			}}
		>
			{#snippet pick()}
				<PickField
					placeholder={form.cultureEntry ? 'Оберіть професію' : 'Спочатку оберіть культуру'}
					disabled={!form.cultureEntry}
					value={form.profession.pickValue}
					options={form.professionOptions}
					onSelect={(raw) => form.profession.selectPick(Number(raw))}
				/>
			{/snippet}

			{#if form.professionEntry}
				<FieldResult
					revealed={form.profession.revealed}
					title={form.professionEntry.name}
					description={form.professionEntry.description}
					skeletonWidths={[70, 100, 100, 100, 60]}
				/>
			{/if}
		</RollField>
	</section>

	{#if form.isStrizhBorn}
		<section class="origin__section">
			<RollField
				label="Генолінія"
				value={form.genoline.value}
				diceType="d6"
				mode={form.genoline.mode}
				onRoll={() => form.genoline.roll()}
				onModeChange={(mode) => form.genoline.setMode(mode)}
				onRollingChange={(rolling) => form.genoline.setRolling(rolling)}
				onDismiss={() => form.genoline.dismiss()}
				onOverride={(value) => {
					if (typeof value === 'number') {
						form.genoline.overrideRoll(value);
					}
				}}
			>
				{#snippet pick()}
					<PickField
						placeholder="Оберіть генолінію"
						value={form.genoline.pickValue}
						options={form.genolineOptions}
						onSelect={(raw) => form.genoline.selectPick(Number(raw))}
					/>
				{/snippet}

				{#if form.genolineEntry}
					<FieldResult
						revealed={form.genoline.revealed}
						title={form.genolineEntry.name}
						description={form.genolineEntry.description}
						preWrap
						skeletonWidths={[70, 100, 80]}
					/>
				{/if}
			</RollField>
		</section>
	{/if}
</div>

<style>
	.origin {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.origin__section {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.origin__hint {
		font-size: var(--text-md);
		color: var(--muted-foreground);
		margin: -1rem 0 0;
		text-wrap: balance;
	}
</style>