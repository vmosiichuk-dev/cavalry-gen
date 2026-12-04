<script lang="ts">
	import { appearanceTable, type Gender, talismanTable } from '@cavalry-gen/shared-types';
	import { ChevronsDown } from '@lucide/svelte';
	import { ModeToggle, RollField } from '$lib/components/dice/index.js';
	import {
		Button,
		FieldResult,
		ImageCropModal,
		PickField,
		PortraitCarousel,
		TabCard,
		TextField,
	} from '$lib/components/ui/index.js';
	import { DetailsStepForm } from '$lib/forms/detailsStep.svelte.js';
	import { spectre } from '$lib/stores/spectreStore.svelte.js';

	const GENDER_TABS = [
		{ id: 'male', label: 'Чоловік' },
		{ id: 'female', label: 'Жінка' },
		{ id: 'other', label: 'Андрогін' },
	] as const;

	const form = new DetailsStepForm();

	let fileInput = $state<HTMLInputElement | null>(null);
	let customName = $state(form.buildNameOverride);

	const handleConfirmCustomName = () => {
		const trimmed = customName.trim();
		if (!trimmed) return;
		spectre.set.nameOverride(trimmed);
		form.name.clear();
		customName = '';
	};

	const handleNameSelect = (raw: string) => {
		form.name.selectPick(Number(raw));
		customName = '';
		spectre.set.nameOverride('');
	};

	const handleFileSelect = (e: Event & { currentTarget: HTMLInputElement }) => {
		const file = e.currentTarget.files?.[0];
		if (file) form.startFileUpload(file);
		e.currentTarget.value = '';
	};

	const handleCroppedUpload = (dataUrl: string) => {
		form.finishCroppedUpload(dataUrl);
	};

	const handleCropCancel = () => {
		form.closeCropModal();
	};

	let customSquireName = $state(form.buildSquireName);

	const isSquireUnknown = $derived<boolean>(
		spectre.build.squireGender === undefined &&
			spectre.build.squireName === undefined &&
			(spectre.build.squireNameOverride?.trim()?.length ?? 0) === 0
	);

	const handleSquireUnknownToggle = (nextUnknown: boolean) => {
		if (nextUnknown) {
			form.squireName.clear();
			spectre.set.squireNameOverride('');
			spectre.set.squireGender(undefined);
			customSquireName = '';
		} else if (!spectre.build.squireGender) {
			spectre.set.squireGender('male');
		}
	};

	const handleConfirmCustomSquireName = () => {
		const trimmed = customSquireName.trim();
		if (!trimmed) return;
		spectre.set.squireNameOverride(trimmed);
		customSquireName = '';
	};

	const handleSquireNameSelect = (raw: string) => {
		form.squireName.selectPick(Number(raw));
		customSquireName = '';
		spectre.set.squireNameOverride('');
	};
</script>

<ImageCropModal
	open={form.cropModalOpen}
	src={form.cropModalSource ?? ''}
	onCrop={handleCroppedUpload}
	onCancel={handleCropCancel}
/>

<div class="details">
	<h2>Особисті деталі</h2>
	<p class="details__hint">
		Визначте, що вирізняє вашого Спектра:<br>оберіть стать, портрет, ім'я, унікальну рису зовнішності та талісман. Додатково ви можете вказати стать та ім'я зброєносця.
	</p>

	<section class="details__section">
		<h3>Спектр</h3>
		<TabCard
			tabs={[...GENDER_TABS]}
			activeTab={form.buildGender ?? ''}
			onTabChange={(id) => spectre.set.gender(id as Gender)}
		>
			<span class="details__portrait-label">
				{#if form.selectedPortraitLabel}
					{form.selectedPortraitLabel}
				{/if}
			</span>

			<PortraitCarousel
				items={form.carouselPortraits}
				initialIndex={form.carouselInitialIndex}
				onChange={(_, i) => form.selectPortraitByIndex(i)}
			>
				{#snippet slide(path: string)}
					<img class="details__portrait-img" src={path} alt="" />
				{/snippet}
			</PortraitCarousel>

			<div class="details__upload">
				<button
					type="button"
					class="details__upload-trigger"
					onclick={() => fileInput?.click()}
				>
					{form.hasCustomPortrait ? 'Завантажити інший портрет' : 'Завантажити власний портрет'}
				</button>
				{#if form.hasCustomPortrait}
					<button
						type="button"
						class="details__upload-clear"
						onclick={() => form.clearUpload()}
					>
						Видалити власний портрет
					</button>
				{/if}
				<input
					type="file"
					accept="image/png,image/jpeg,image/webp"
					class="visually-hidden"
					bind:this={fileInput}
					onchange={handleFileSelect}
				/>
				{#if form.uploadError}
					<span class="details__upload-error">{form.uploadError}</span>
				{/if}
			</div>
		</TabCard>
	</section>

	<section class="details__section">
		<RollField
			label="Ім'я Спектра"
			value={form.name.value}
			mode={form.name.mode}
			onRoll={() => {
				form.name.roll();
				customName = '';
				spectre.set.nameOverride('');
			}}
			onModeChange={(m) => form.name.setMode(m)}
			onRollingChange={(rolling) => form.name.setRolling(rolling)}
			onDismiss={() => form.name.dismiss()}
			onOverride={(val) => {
				if (typeof val === 'number') {
					form.name.overrideRoll(val);
					customName = '';
					spectre.set.nameOverride('');
				}
			}}
			diceType="d66"
			physicalPlaceholder="к66"
		>
			{#snippet pick()}
				<PickField
					placeholder="— Оберіть ім'я —"
					value={form.name.pickValue}
					options={form.nameOptions()}
					onSelect={handleNameSelect}
				/>
			{/snippet}
			{#snippet input()}
				<div class="details__custom-name">
					<TextField
						label="Або введіть власне:"
						value={customName}
						placeholder="Ім'я персонажа"
						oninput={(value) => (customName = value)}
						onkeydown={(e) => {
							if (e.key === 'Enter') {
								e.preventDefault();
								handleConfirmCustomName();
							}
						}}
					/>
					<Button
						variant="primary"
						class="details__confirm-name-btn"
						disabled={!customName.trim()}
						onclick={handleConfirmCustomName}
					>
						<ChevronsDown size={14} strokeWidth={2} />
						Записати
					</Button>
				</div>
			{/snippet}
			{#if form.nameEntry || form.buildNameOverride.trim()}
				<FieldResult
					revealed={!form.nameEntry || form.name.revealed}
					title={form.displayName}
					skeletonWidths={[60]}
				/>
			{/if}
	</RollField>
	</section>

	<RollField
		label="Зовнішність"
		value={form.appearance.value}
		mode={form.appearance.mode}
		onRoll={() => form.appearance.roll()}
		onModeChange={(m) => form.appearance.setMode(m)}
		onRollingChange={(rolling) => form.appearance.setRolling(rolling)}
		onDismiss={() => form.appearance.dismiss()}
		onOverride={(val) => {
			if (typeof val === 'number') form.appearance.overrideRoll(val);
		}}
		diceType="d20"
	>
		{#snippet pick()}
			<PickField
				placeholder="— Оберіть ознаку —"
				value={form.appearance.pickValue}
				options={appearanceTable.map((entry, i) => ({
					value: String(i),
					label: entry.trait,
				}))}
				onSelect={(raw) => form.appearance.selectPick(Number(raw))}
			/>
		{/snippet}
		{#if form.appearanceEntry}
			<FieldResult
				revealed={form.appearance.revealed}
				title={form.appearanceEntry.trait}
				skeletonWidths={[60]}
			/>
		{/if}
	</RollField>

	<RollField
		label="Талісман"
		diceType="d20"
		value={form.talisman.value}
		mode={form.talisman.mode}
		onRoll={() => form.talisman.roll()}
		onModeChange={(m) => form.talisman.setMode(m)}
		onRollingChange={(rolling) => form.talisman.setRolling(rolling)}
		onDismiss={() => form.talisman.dismiss()}
		onOverride={(val) => {
			if (typeof val === 'number') form.talisman.overrideRoll(val);
		}}
	>
		{#snippet pick()}
			<PickField
				placeholder="— Оберіть талісман —"
				value={form.talisman.pickValue}
				options={talismanTable.map((entry, i) => ({
					value: String(i),
					label: entry.name,
				}))}
				onSelect={(raw) => form.talisman.selectPick(Number(raw))}
			/>
		{/snippet}
		{#if form.talismanEntry}
			<FieldResult
				revealed={form.talisman.revealed}
				title={form.talismanEntry.name}
				skeletonWidths={[60]}
			/>
		{/if}
	</RollField>

	<div class="details__squire">
		<div class="details__squire-header">
			<span class="details__squire-title">Зброєносець</span>
			<ModeToggle
				pressed={!isSquireUnknown}
				label={isSquireUnknown ? 'не відомий' : 'відомий'}
				onToggle={() => handleSquireUnknownToggle(!isSquireUnknown)}
			/>
		</div>

		<div class={['details__squire-card', isSquireUnknown && 'details__squire-card--unknown']}>
			<TabCard
				tabs={[...GENDER_TABS]}
				activeTab={form.buildSquireGender ?? ''}
				onTabChange={(id) => spectre.set.squireGender(id as Gender)}
			>
				<RollField
					borderless
					label="Ім'я зброєносця"
					value={form.squireName.value}
					mode={form.squireName.mode}
					onRoll={() => {
						form.squireName.roll();
						customSquireName = '';
						spectre.set.squireNameOverride('');
					}}
					onModeChange={(m) => form.squireName.setMode(m)}
					onRollingChange={(rolling) => form.squireName.setRolling(rolling)}
					onDismiss={() => form.squireName.dismiss()}
					onOverride={(val) => {
						if (typeof val === 'number') {
							form.squireName.overrideRoll(val);
							customSquireName = '';
							spectre.set.squireNameOverride('');
						}
					}}
					diceType="d66"
					physicalPlaceholder="к66"
				>
					{#snippet pick()}
						<PickField
							placeholder="— Оберіть ім'я —"
							value={form.squireName.pickValue}
							options={form.squireNameOptions()}
							onSelect={handleSquireNameSelect}
						/>
					{/snippet}
					{#snippet input()}
						<div class="details__custom-name">
							<TextField
								label="Або введіть власне:"
								value={customSquireName}
								placeholder="Ім'я зброєносця"
								oninput={(value) => (customSquireName = value)}
								onkeydown={(e) => {
									if (e.key === 'Enter') {
										e.preventDefault();
										handleConfirmCustomSquireName();
									}
								}}
							/>
							<Button
								variant="primary"
								class="details__confirm-name-btn"
								disabled={!customSquireName.trim()}
								onclick={handleConfirmCustomSquireName}
							>
								<ChevronsDown size={14} strokeWidth={2} />
								Записати
							</Button>
						</div>
					{/snippet}
					{#if form.squireNameEntry || (spectre.build.squireNameOverride?.trim()?.length ?? 0) > 0}
						<FieldResult
							revealed={!form.squireName.value || form.squireName.revealed}
							title={form.displaySquireName}
							skeletonWidths={[60]}
						/>
					{/if}
				</RollField>
			</TabCard>
		</div>
	</div>

</div>

<style>
	.details {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.details__hint {
		font-size: var(--text-md);
		color: var(--muted-foreground);
		margin: -1rem 0 0;
		text-wrap: balance;
	}

	.details__squire {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.details__squire-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-sm);
		flex-wrap: wrap;
	}

	.details__squire-title {
		font-weight: 800;
		font-size: var(--font-size-1);
		font-family: var(--font-sans);
		color: var(--foreground);
	}

	.details__squire-header :global(.mode-toggle__label) {
		max-width: 4rem;
	}

	.details__squire-card--unknown {
		opacity: 0.55;
		filter: grayscale(100%);
	}

	.details__section {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.details__section h3 {
		font-size: var(--text-lg);
		margin: 0;
	}

	.details__portrait-img {
		width: 100%;
		height: 100%;
		aspect-ratio: 1 / 1;
		object-fit: cover;
		display: block;
	}

	.details__portrait-label {
		text-align: center;
		font-size: var(--text-sm);
		color: var(--cav-primary);
		font-family: var(--font-mono);
		letter-spacing: 0.05em;
		margin-block: calc(var(--space-sm) * -1);
		height: 1.125rem;
	}

	.details__upload {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.details__upload-trigger {
		padding: var(--space-sm) var(--space-md);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: 4px;
		color: var(--muted-foreground);
		font-family: inherit;
		font-size: var(--text-sm);
		cursor: pointer;
		transition: border-color 0.15s ease, color 0.15s ease;
		width: 100%;
		height: 3rem;
	}

	.details__upload-trigger:hover {
		border-color: var(--gold-dim);
		color: var(--foreground);
	}

	.details__upload-clear {
		padding: var(--space-sm) var(--space-md);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: 4px;
		color: var(--muted-foreground);
		font-family: inherit;
		font-size: var(--text-sm);
		cursor: pointer;
		transition: border-color 0.15s ease, color 0.15s ease;
		width: 100%;
		height: 3rem;
	}

	.details__upload-clear:hover {
		border-color: var(--rust);
		color: var(--rust);
	}

	.details__upload-error {
		font-size: var(--text-sm);
		color: var(--rust);
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	.details__custom-name {
		display: flex;
		align-items: flex-end;
		gap: var(--space-sm);
	}

	.details__custom-name :global(.text-field) {
		flex: 1 1 auto;
		min-width: 0;
	}

	.details__custom-name :global(.details__confirm-name-btn) {
		width: 7.125rem;
		height: 2.6275rem;
		flex-shrink: 0;
	}

	.details :global(.text-field__input::placeholder) {
		color: var(--muted-foreground);
		opacity: 0.5;
	}
</style>
