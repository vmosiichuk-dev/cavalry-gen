import { LocalStorage } from '$lib/utils/localStorage.svelte.js';

interface Identity {
	nickname: string;
	avatarShape: number;
	avatarColor: number;
}

class IdentityStore {
	#storage = new LocalStorage<Identity>('cavalry-gen:identity', {
		nickname: '',
		avatarShape: 0,
		avatarColor: 0,
	});

	get nickname() {
		return this.#storage.current.nickname;
	}
	set nickname(value) {
		this.#storage.current.nickname = value;
	}

	get avatarShape() {
		return this.#storage.current.avatarShape;
	}
	set avatarShape(value) {
		this.#storage.current.avatarShape = value;
	}

	get avatarColor() {
		return this.#storage.current.avatarColor;
	}
	set avatarColor(value) {
		this.#storage.current.avatarColor = value;
	}

	setNickname(n: string) {
		this.nickname = n;
	}

	setAvatar(shape: number, color: number) {
		this.avatarShape = shape;
		this.avatarColor = color;
	}

	randomizeAvatar() {
		this.avatarShape = Math.floor(Math.random() * 8);
		this.avatarColor = Math.floor(Math.random() * 6);
	}

	isFirstRun() {
		return this.nickname === '';
	}
}

export const identity = new IdentityStore();
