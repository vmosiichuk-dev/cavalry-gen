<script lang="ts">
	import '../app.css';
	import { AppShell } from '$lib/components/layout/index.js';

	let { children } = $props();
</script>

<AppShell>
	{@render children()}
</AppShell>
