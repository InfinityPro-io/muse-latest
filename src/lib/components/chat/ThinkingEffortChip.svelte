<script lang="ts">
	import { DropdownMenu } from "bits-ui";
	import CarbonCaretDown from "~icons/carbon/caret-down";
	import LucideCheck from "~icons/lucide/check";
	import { useSettingsStore } from "$lib/stores/settings";
	import type { ReasoningEffort } from "$lib/types/Settings";

	interface Props {
		modelId: string;
		/**
		 * Effort a preset pins for this conversation, overriding the user's setting.
		 * Shown instead of their value and not editable, because the request really
		 * does go out at this effort — the preset applies it server-side.
		 */
		presetEffort?: ReasoningEffort;
	}

	let { modelId, presetEffort }: Props = $props();

	const settings = useSettingsStore();

	const OPTIONS: { value: ReasoningEffort; label: string }[] = [
		{ value: "low", label: "Low" },
		{ value: "medium", label: "Medium" },
		{ value: "high", label: "High" },
		{ value: "xhigh", label: "Extra high" },
	];

	let current = $derived(presetEffort ?? $settings.reasoningEffortOverrides?.[modelId] ?? "high");
	let label = $derived(OPTIONS.find((opt) => opt.value === current)?.label);

	function setEffort(value: ReasoningEffort) {
		const next = { ...($settings.reasoningEffortOverrides ?? {}), [modelId]: value };
		// Persist immediately so the next message picks up the new effort,
		// avoiding the 300ms debounce in `setSettings`.
		settings.instantSet({ reasoningEffortOverrides: next });
	}
</script>

{#if presetEffort}
	<span title="Set by ML Intern mode">Effort: {label}</span>
{:else}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger
			class="inline-flex items-center gap-1 hover:underline"
			aria-label="Select thinking effort"
			title="Thinking effort"
		>
			Effort: {label}
			<CarbonCaretDown class="-ml-0.5 text-xxs" />
		</DropdownMenu.Trigger>
		<DropdownMenu.Portal>
			<DropdownMenu.Content
				class="z-50 min-w-40 rounded-xl border border-gray-200 bg-white/95 p-1 text-gray-800 shadow-lg backdrop-blur-sm dark:border-gray-700/60 dark:bg-gray-800/95 dark:text-gray-100"
				side="top"
				align="end"
				sideOffset={6}
			>
				{#each OPTIONS as opt (opt.label)}
					<DropdownMenu.Item
						class="flex h-8 cursor-pointer items-center justify-between gap-2 rounded-md px-2 text-sm select-none focus-visible:outline-hidden data-highlighted:bg-gray-100 dark:data-highlighted:bg-white/10"
						onSelect={() => setEffort(opt.value)}
					>
						<span>{opt.label}</span>
						{#if current === opt.value}
							<LucideCheck class="size-4 text-gray-500" />
						{/if}
					</DropdownMenu.Item>
				{/each}
			</DropdownMenu.Content>
		</DropdownMenu.Portal>
	</DropdownMenu.Root>
{/if}
