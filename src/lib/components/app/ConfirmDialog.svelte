<script lang="ts">
  import { registerConfirm } from "$lib/actions.svelte";
  import * as AlertDialog from "$lib/components/ui/alert-dialog";
  import { t } from "$lib/i18n/index.svelte";

  /** One app-wide confirmation dialog, opened through `confirm()` in actions. */
  let open = $state(false);
  let opts = $state({ title: "", text: "", confirm: "", danger: false });
  let resolve: ((ok: boolean) => void) | null = null;

  registerConfirm((o) => {
    opts = { danger: false, ...o };
    open = true;
    return new Promise((r) => (resolve = r));
  });

  function finish(ok: boolean) {
    resolve?.(ok);
    resolve = null;
    open = false;
  }
</script>

<AlertDialog.Root bind:open onOpenChange={(o) => !o && finish(false)}>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>{opts.title}</AlertDialog.Title>
      <AlertDialog.Description>{opts.text}</AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <!-- the safe action comes first and gets the initial focus -->
      <AlertDialog.Cancel onclick={() => finish(false)}>{t("common.cancel")}</AlertDialog.Cancel>
      <AlertDialog.Action variant={opts.danger ? "destructive" : "default"} onclick={() => finish(true)}>{opts.confirm}</AlertDialog.Action>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>
