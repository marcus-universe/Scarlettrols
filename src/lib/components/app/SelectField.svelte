<script lang="ts">
  import * as Select from "$lib/components/ui/select";
  import { cn } from "$lib/utils";

  /** Single-choice dropdown. The value is controlled: it only changes when the owner accepts `onchange`. */
  let {
    value,
    options,
    onchange,
    label,
    placeholder = "–",
    disabled = false,
    class: className,
  }: {
    value: string | null | undefined;
    options: readonly { value: string; label: string; disabled?: boolean; group?: string }[];
    onchange: (value: string) => void;
    /** accessible name */
    label: string;
    placeholder?: string;
    disabled?: boolean;
    class?: string;
  } = $props();

  const current = $derived(options.find((o) => o.value === value));
  const groups = $derived.by(() => {
    const out: { name: string; items: typeof options[number][] }[] = [];
    for (const o of options) {
      const name = o.group ?? "";
      const g = out.find((x) => x.name === name) ?? (out.push({ name, items: [] }), out[out.length - 1]);
      g.items.push(o);
    }
    return out;
  });
</script>

<Select.Root type="single" bind:value={() => value ?? "", (v) => v && v !== value && onchange(v)} {disabled}>
  <Select.Trigger class={cn("w-full", className)} aria-label={label}>
    <span class="truncate">{current?.label ?? placeholder}</span>
  </Select.Trigger>
  <Select.Content>
    {#each groups as g (g.name)}
      <Select.Group>
        {#if g.name}<Select.Label>{g.name}</Select.Label>{/if}
        {#each g.items as o (o.value)}
          <Select.Item value={o.value} label={o.label} disabled={o.disabled}>{o.label}</Select.Item>
        {/each}
      </Select.Group>
    {/each}
  </Select.Content>
</Select.Root>
