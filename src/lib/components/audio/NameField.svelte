<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { NAME_MAX_LENGTH } from "$lib/config";
  import { t } from "$lib/i18n/index.svelte";
  import { help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  let {
    value,
    placeholder,
    label,
    onsave,
    class: className,
  }: { value: string; placeholder: string; label: string; onsave: (name: string) => void; class?: string } = $props();

  let editing = $state(false);

  function commit(v: string) {
    editing = false;
    if (v.trim() !== value) onsave(v);
  }

  const box = "bg-surface h-5.5 w-full px-1.5 text-center text-[0.6875rem]";
</script>

{#if editing}
  <!-- svelte-ignore a11y_autofocus -->
  <Input
    class={cn(box, "border-info", className)}
    autofocus
    maxlength={NAME_MAX_LENGTH}
    {value}
    {placeholder}
    aria-label={label}
    onfocus={(e) => e.currentTarget.select()}
    onblur={(e) => commit(e.currentTarget.value)}
    onkeydown={(e) => {
      if (e.key === "Enter") commit(e.currentTarget.value);
      if (e.key === "Escape") editing = false;
    }}
  />
{:else}
  <Button
    variant="outline"
    class={cn(box, "block truncate font-normal", !value && "text-subtle-foreground", className)}
    aria-label={t("name.edit", { label, value: value || placeholder })}
    onclick={() => (editing = true)}
    {...help(t("name.help", { label }))}
  >
    {value || placeholder}
  </Button>
{/if}
