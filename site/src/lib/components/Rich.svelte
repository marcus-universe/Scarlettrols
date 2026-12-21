<script lang="ts">
  type Part =
    | string
    | { code: string }
    | { kbd: string }
    | { href: string; label: string; external?: boolean }

  interface Props {
    text: string
    values?: Record<string, Part>
  }

  let { text, values = {} }: Props = $props()

  const segments = $derived(
    text.split(/(\{\w+\})/g).filter(Boolean).map((piece) => {
      const name = /^\{(\w+)\}$/.exec(piece)?.[1]
      return name && name in values ? { part: values[name] } : { part: piece as Part, plain: true }
    }),
  )
</script>

{#each segments as segment}
  {#if typeof segment.part === "string"}{segment.part}{:else if "code" in segment.part}<code
      >{segment.part.code}</code
    >{:else if "kbd" in segment.part}<kbd>{segment.part.kbd}</kbd>{:else}<a
      href={segment.part.href}
      rel={segment.part.external ? "noopener" : undefined}>{segment.part.label}</a
    >{/if}
{/each}
