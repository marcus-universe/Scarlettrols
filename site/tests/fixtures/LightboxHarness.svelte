<script lang="ts">
  import Lightbox from "../../src/lib/components/Lightbox.svelte"
  import Screenshot from "../../src/lib/components/Screenshot.svelte"
  import { createLightbox } from "../../src/lib/lightbox"

  const lightbox = createLightbox()
</script>

<Screenshot id="control2Mixer" />
<Screenshot id="classicMixer" />
<Lightbox controller={lightbox} />
