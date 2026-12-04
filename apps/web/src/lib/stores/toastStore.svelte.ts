class ToastStore {
	toasts = $state<{ id: number; message: string; type: 'success' | 'error'; exiting: boolean }[]>(
		[]
	);
	#nextId = 0;

	show(message: string, type: 'success' | 'error' = 'success') {
		const id = this.#nextId++;
		this.toasts = [...this.toasts, { id, message, type, exiting: false }];
		setTimeout(() => {
			this.dismiss(id);
		}, 3000);
	}

	dismiss(id: number) {
		const toast = this.toasts.find((t) => t.id === id);
		if (!toast || toast.exiting) return;
		toast.exiting = true;
	}

	remove(id: number) {
		this.toasts = this.toasts.filter((t) => t.id !== id);
	}
}

export const toastStore = new ToastStore();
