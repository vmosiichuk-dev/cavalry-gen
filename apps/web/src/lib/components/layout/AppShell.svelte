<script lang="ts">
	import { DiceOverlay } from '$lib/components/dice';
	import { MobileNav } from '$lib/components/layout/index.js';
	// import { NavRail } from '$lib/components/layout/index.js'; // desktop-only
	import { AlertModal, Toast } from '$lib/components/ui/index.js';

	let { children } = $props();
</script>

<div class="app-frame">
	<!-- <NavRail /> --> <!-- desktop-only -->

	<div class="app-shell">
		<main class="app-shell__main">
			{@render children()}
		</main>
	</div>

	<MobileNav />
	<DiceOverlay />
	<AlertModal />
	<Toast />
</div>

<style>
	.app-frame {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
	}

	.app-shell {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
		box-sizing: border-box;
		overflow-y: auto;
		overflow-x: hidden;
		padding-bottom: calc(56px + env(safe-area-inset-bottom, 0));
	}

	/* MOBILE-ONLY: desktop styles disabled (kept for reference)
	@media (min-width: 1280px) {
		.app-shell {
			padding-left: 5.5rem;
			padding-bottom: 0;
		}
	}
	*/

	.app-shell__main {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
</style>
