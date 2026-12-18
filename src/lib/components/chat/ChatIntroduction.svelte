<script lang="ts">
	import Logo from "$lib/components/icons/Logo.svelte";
	import type { Model } from "$lib/types/Model";
	import CarbonTime from "~icons/carbon/time";

	interface Props {
		currentModel: Model;
		onmessage?: (content: string) => void;
		children?: import("svelte").Snippet;
	}

	let { currentModel, onmessage, children }: Props = $props();
</script>

<div
	class="my-auto flex -translate-y-12 flex-col items-center gap-6 px-4 text-center [@media(max-height:620px)]:-translate-y-16 [@media(max-height:620px)]:gap-3"
>
	<div>
		<h1
			class="flex items-center justify-center gap-1 text-[clamp(1.25rem,6.5vw,1.7rem)] font-semibold tracking-tight md:text-[2.55rem]"
		>
			<span aria-hidden="true">
				<Logo classNames="size-9 min-[370px]:size-11 md:size-16 dark:invert" />
			</span>
			Muse Glimmer 1.5
		</h1>
		<p class="mt-2 text-sm text-gray-500 dark:text-gray-400 [@media(max-height:620px)]:hidden">
			Ask a question, attach an image or work through some code.
		</p>
	</div>
	<p
		role="note"
		class="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-balance text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
	>
		<CarbonTime class="size-4 shrink-0" aria-hidden="true" />
		<span>This is a temporary test endpoint. I’ll shut it down within 24 hours.</span>
	</p>
	{#if currentModel.promptExamples?.length}
		<div class="flex flex-wrap justify-center gap-2">
			{#each currentModel.promptExamples as example}
				<button
					class="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
					title={example.prompt}
					onclick={() => onmessage?.(example.prompt)}
				>
					{example.title}
				</button>
			{/each}
		</div>
	{/if}
	{@render children?.()}
</div>
