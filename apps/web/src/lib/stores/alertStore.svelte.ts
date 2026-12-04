export const AlertChoice = {
	CANCEL: 0,
	SAVE: 1,
	DISCARD: 2,
} as const;

export type AlertChoice = (typeof AlertChoice)[keyof typeof AlertChoice];

type AlertLabels = {
	confirmLabel?: string;
	cancelLabel?: string;
	extraActionLabel?: string;
	extraActionDisabled?: boolean;
};

class AlertStore {
	open = $state(false);
	message = $state('');
	title = $state('');
	mode = $state<'two' | 'three'>('two');
	confirmLabel = $state('Підтвердити');
	cancelLabel = $state('Скасувати');
	extraActionLabel = $state('Зберегти');
	extraActionDisabled = $state(false);
	#resolve: ((value: boolean | AlertChoice) => void) | null = null;
	#mode: 'two' | 'three' = 'two';
	/** Value used to settle the currently open modal when it is cancelled or replaced. */
	#cancelValue: boolean | AlertChoice = false;

	private applyLabels(labels?: AlertLabels) {
		this.confirmLabel = labels?.confirmLabel ?? 'Підтвердити';
		this.cancelLabel = labels?.cancelLabel ?? 'Скасувати';
		this.extraActionLabel = labels?.extraActionLabel ?? 'Зберегти';
		this.extraActionDisabled = labels?.extraActionDisabled ?? false;
	}

	/**
	 * Opening a new modal while one is still pending used to overwrite #resolve,
	 * leaving the first promise unresolved forever. Settle it as cancelled first
	 * so a stray second click can never hang an awaiting handler.
	 */
	private begin(
		mode: 'two' | 'three',
		title: string,
		message: string,
		labels: AlertLabels | undefined,
		cancelValue: boolean | AlertChoice
	): Promise<boolean | AlertChoice> {
		const previous = this.#resolve;
		this.#resolve = null;
		previous?.(this.#cancelValue);

		this.#mode = mode;
		this.#cancelValue = cancelValue;
		this.mode = mode;
		this.title = title;
		this.message = message;
		this.applyLabels(labels);
		this.open = true;
		return new Promise((resolve) => {
			this.#resolve = resolve;
		});
	}

	private settle(value: boolean | AlertChoice) {
		const resolve = this.#resolve;
		this.#resolve = null;
		this.open = false;
		resolve?.(value);
	}

	ask(title: string, message: string, labels?: AlertLabels): Promise<boolean> {
		return this.begin('two', title, message, labels, false) as Promise<boolean>;
	}

	ask3(
		title: string,
		message: string,
		labels?: {
			cancelLabel: string;
			extraActionLabel: string;
			confirmLabel: string;
			extraActionDisabled?: boolean;
		}
	): Promise<AlertChoice> {
		return this.begin('three', title, message, labels, AlertChoice.CANCEL) as Promise<AlertChoice>;
	}

	confirm() {
		this.settle(this.#mode === 'three' ? AlertChoice.SAVE : true);
	}

	extraAction() {
		this.settle(this.#mode === 'three' ? AlertChoice.DISCARD : true);
	}

	cancel() {
		this.settle(this.#cancelValue);
	}
}

export const alertStore = new AlertStore();
