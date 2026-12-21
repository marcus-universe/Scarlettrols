<script lang="ts">
  interface Props {
    class?: string
  }
  let { class: className = "" }: Props = $props()
</script>

<span class="wordmark {className}"><span class="scarlett">Scarlett</span><span class="rols">rols</span></span>

<style>
  .wordmark {
    font-weight: 800;
    letter-spacing: -0.02em;
    white-space: nowrap;
  }
  .scarlett {
    color: var(--color-brand-text);
  }
  .rols {
    color: #fff;
  }
</style>
