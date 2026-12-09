<script lang="ts">
	import type { Component } from 'svelte';
	import { Ellipsis, Plus } from '@lucide/svelte';
	import DropdownMenu from '$lib/components/DropdownMenu.svelte';
	import EventForm from '$lib/components/EventForm.svelte';
	import PeriodForm from '$lib/components/PeriodForm.svelte';
	import Timeline from '$lib/components/Timeline.svelte';
	import { timeline } from '$lib/state/timeline.svelte';
	import { formatCustomDateShort } from '$lib/time';
	import type { TimeConfig, TimelineData } from '$lib/types';

	type MenuAction = {
		icon: Component;
		label: string;
		onclick: () => void;
	};

	let {
		data,
		timeConfig,
		editable,
		actions,
		onTitleChange,
		onEventSubmit,
		onPeriodSubmit,
		onEventDelete,
		onPeriodDelete
	}: {
		data: TimelineData;
		timeConfig: TimeConfig;
		editable: boolean;
		actions: MenuAction[];
		onTitleChange: (title: string) => void;
		onEventSubmit: (data: {
			date: Date;
			label: string;
			description: string;
			color: string;
		}) => void;
		onPeriodSubmit: (data: { start: Date; end: Date; label: string; color: string }) => void;
		onEventDelete: () => void;
		onPeriodDelete: () => void;
	} = $props();

	let view = $state<'canvas' | 'list'>('canvas');
	let editorDialog = $state<HTMLDialogElement | null>(null);
	let editorKind = $state<'event' | 'period' | null>(null);

	function saveTitle(element: HTMLElement) {
		const title = element.textContent?.trim();
		if (title) onTitleChange(title);
		else element.textContent = data.title;
	}

	function openEventEditor(id: string) {
		const event = data.events.find((item) => item.id === id);
		if (!event) return;
		timeline.setEditingEvent(event);
		timeline.setEditingPeriod(null);
		editorKind = 'event';
		editorDialog?.showModal();
	}

	function openPeriodEditor(id: string) {
		const period = data.periods.find((item) => item.id === id);
		if (!period) return;
		timeline.setEditingPeriod(period);
		timeline.setEditingEvent(null);
		editorKind = 'period';
		editorDialog?.showModal();
	}

	function closeEditor() {
		timeline.setEditingEvent(null);
		timeline.setEditingPeriod(null);
		editorKind = null;
		editorDialog?.close();
	}

	function submitEvent(values: Parameters<typeof onEventSubmit>[0]) {
		onEventSubmit(values);
		editorKind = null;
		editorDialog?.close();
	}

	function submitPeriod(values: Parameters<typeof onPeriodSubmit>[0]) {
		onPeriodSubmit(values);
		editorKind = null;
		editorDialog?.close();
	}

	function deleteEvent() {
		onEventDelete();
		editorKind = null;
		editorDialog?.close();
	}

	function deletePeriod() {
		onPeriodDelete();
		editorKind = null;
		editorDialog?.close();
	}

	function addEvent() {
		timeline.setEditingEvent(null);
		timeline.setEditingPeriod(null);
		editorKind = 'event';
		editorDialog?.showModal();
	}

	function addPeriod() {
		timeline.setEditingPeriod(null);
		timeline.setEditingEvent(null);
		editorKind = 'period';
		editorDialog?.showModal();
	}
</script>

<div class="flex min-h-0 flex-1 flex-col lg:hidden">
	<header
		class="relative z-20 flex h-14 items-center justify-between gap-3 border-b border-black/10 bg-white/70 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/70"
	>
		<div class="flex min-w-0 items-center gap-2">
			<h1
				contenteditable={editable}
				class="-mx-1 max-w-[72vw] truncate rounded px-1 text-sm font-medium outline-none focus:ring-1 focus:ring-indigo-500"
				onblur={(event) => saveTitle(event.currentTarget)}
				onkeydown={(event) => {
					if (event.key === 'Enter') {
						event.preventDefault();
						event.currentTarget.blur();
					}
				}}
			>
				{data.title}
			</h1>
		</div>

		<DropdownMenu triggerLabel="" triggerIcon={Ellipsis} items={actions} />
	</header>

	<div class="border-b border-black/10 px-4 py-2 dark:border-white/10">
		<div
			class="flex w-full items-center gap-0.5 rounded-lg border border-black/10 bg-white/60 p-0.5 dark:border-white/10 dark:bg-white/5"
			role="group"
			aria-label="Timeline view"
		>
			<button
				class="inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors duration-150 {view ===
				'canvas'
					? 'bg-white text-zinc-900 shadow-sm dark:bg-white/15 dark:text-white'
					: 'text-zinc-500 dark:text-zinc-400'}"
				aria-pressed={view === 'canvas'}
				onclick={() => (view = 'canvas')}
			>
				Canvas
			</button>
			<button
				class="inline-flex h-7 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors duration-150 {view ===
				'list'
					? 'bg-white text-zinc-900 shadow-sm dark:bg-white/15 dark:text-white'
					: 'text-zinc-500 dark:text-zinc-400'}"
				aria-pressed={view === 'list'}
				onclick={() => (view = 'list')}
			>
				List
			</button>
		</div>
	</div>

	{#if view === 'canvas'}
		<main class="min-h-0 flex-1 p-4">
			<Timeline
				{data}
				{timeConfig}
				onEventClick={openEventEditor}
				onPeriodClick={openPeriodEditor}
			/>
		</main>
	{:else}
		<main class="min-h-0 flex-1 overflow-y-auto p-4">
			<div class="flex flex-col gap-6">
				<section class="flex flex-col gap-2">
					<div class="flex items-center justify-between gap-1">
						<h2 class="px-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">Events</h2>
						<button
							onclick={addEvent}
							class="ui-btn h-7 w-7 px-0"
							title="Add event"
							aria-label="Add event"
						>
							<Plus size={14} />
						</button>
					</div>

					<div class="flex flex-col gap-0.5">
						{#if data.events.length === 0}
							<p class="py-2 text-center text-xs text-zinc-500 dark:text-zinc-400">No events yet</p>
						{:else}
							{#each data.events as event (event.id)}
								<button
									class="group flex h-9 items-center gap-2 rounded-lg border border-transparent px-2 text-left transition-colors duration-150 hover:border-black/10 hover:bg-white/70 dark:hover:border-white/10 dark:hover:bg-white/5"
									aria-label={`${event.label}, ${formatCustomDateShort(event.date, timeConfig)}`}
									onclick={() => openEventEditor(event.id)}
								>
									<span
										class="size-2.5 shrink-0 rounded-full"
										style="background-color: {event.color}"
									></span>
									<span class="min-w-0 flex-1">
										<strong class="block truncate text-[13px] leading-4 font-medium">
											{event.label}
										</strong>
										<small
											class="block truncate text-xs leading-4 text-zinc-500 dark:text-zinc-400"
										>
											{formatCustomDateShort(event.date, timeConfig)}
										</small>
									</span>
								</button>
							{/each}
						{/if}
					</div>
				</section>

				<section class="flex flex-col gap-2 border-t border-black/10 pt-6 dark:border-white/10">
					<div class="flex items-center justify-between gap-1">
						<h2 class="px-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">Periods</h2>
						<button
							onclick={addPeriod}
							class="ui-btn h-7 w-7 px-0"
							title="Add period"
							aria-label="Add period"
						>
							<Plus size={14} />
						</button>
					</div>

					<div class="flex flex-col gap-0.5">
						{#if data.periods.length === 0}
							<p class="py-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
								No periods yet
							</p>
						{:else}
							{#each data.periods as period (period.id)}
								<button
									class="group flex h-9 items-center gap-2 rounded-lg border border-transparent px-2 text-left transition-colors duration-150 hover:border-black/10 hover:bg-white/70 dark:hover:border-white/10 dark:hover:bg-white/5"
									aria-label={`${period.label}, ${formatCustomDateShort(period.start, timeConfig)} to ${formatCustomDateShort(period.end, timeConfig)}`}
									onclick={() => openPeriodEditor(period.id)}
								>
									<span
										class="size-2.5 shrink-0 rounded-[3px]"
										style="background-color: {period.color}"
									></span>
									<span class="min-w-0 flex-1">
										<strong class="block truncate text-[13px] leading-4 font-medium">
											{period.label}
										</strong>
										<small
											class="block truncate text-xs leading-4 text-zinc-500 dark:text-zinc-400"
										>
											{formatCustomDateShort(period.start, timeConfig)} to {formatCustomDateShort(
												period.end,
												timeConfig
											)}
										</small>
									</span>
								</button>
							{/each}
						{/if}
					</div>
				</section>
			</div>
		</main>
	{/if}
</div>

<dialog
	bind:this={editorDialog}
	aria-labelledby={editorKind === 'event' ? 'mobile-event-title' : 'mobile-period-title'}
	oncancel={(event) => {
		event.preventDefault();
		closeEditor();
	}}
	class="ui-panel fixed inset-x-0 bottom-0 m-0 max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-2xl rounded-b-none p-5 lg:hidden"
>
	{#if editorKind === 'event'}
		<EventForm
			idPrefix="mobile-event"
			event={timeline.editingEvent}
			{timeConfig}
			onSubmit={submitEvent}
			onDelete={deleteEvent}
			onCancel={closeEditor}
		/>
	{:else if editorKind === 'period'}
		<PeriodForm
			idPrefix="mobile-period"
			period={timeline.editingPeriod}
			{timeConfig}
			onSubmit={submitPeriod}
			onDelete={deletePeriod}
			onCancel={closeEditor}
		/>
	{/if}
</dialog>
