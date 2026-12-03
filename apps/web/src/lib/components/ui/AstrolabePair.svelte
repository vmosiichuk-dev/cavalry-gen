<script lang="ts">
	import Astrolabe from './Astrolabe.svelte';
</script>

<Astrolabe spin class="astrolabe-back" />
<Astrolabe class="astrolabe-front" />

<style>
	:global(.astrolabe-back) {
		position: absolute;
		right: -6rem;
		top: -7rem;
		width: 280px;
		height: 280px;
		opacity: 0.3;
		pointer-events: none;
		color: var(--gold);
	}

	:global(.astrolabe-front) {
		position: absolute;
		bottom: -5rem;
		left: -4rem;
		width: 240px;
		height: 240px;
		opacity: 0.2;
		pointer-events: none;
		color: var(--gold);
	}
</style>