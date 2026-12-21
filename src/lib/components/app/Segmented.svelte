<script lang="ts" generics="T extends string">
  import * as ToggleGroup from "$lib/components/ui/toggle-group";
  import type { ToggleVariant } from "$lib/components/ui/toggle";
  import { cn } from "$lib/utils";

  /** Exclusive choice between a few options (Enable/Disable, LINE/INST, Main/Alt). */
  let {
    value,
    options,
    onchange,
    label,
    disabled = false,
    variant = "solid",
    size = "default",
    class: className,
    itemClass,
  }: {
    value: T | null | undefined;
    options: readonly { value: T; label: string; disabled?: boolean }[];
    onchange: (value: T) => void;
    label: string;
    disabled?: boolean;
    variant?: ToggleVariant;
    size?: "default" | "sm" | "lg";
    class?: string;
    itemClass?: string;
  } = $props();
</script>

<ToggleGroup.Root
  type="single"
  bind:value={() => value ?? "", (v) => v && onchange(v as T)}
  {variant}
  {size}
  {disabled}
  aria-label={label}
  class={className}
>
  {#each options as o (o.value)}
    <ToggleGroup.Item value={o.value} disabled={o.disabled} class={cn("not-first:-ms-px", itemClass)}>{o.label}</ToggleGroup.Item>
  {/each}
</ToggleGroup.Root>
