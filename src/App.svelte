<script>
  import { onMount } from "svelte";
  import ComponentSidebar from "./components/ComponentSidebar.svelte";
  import PreviewPanel from "./components/PreviewPanel.svelte";
  import ResultPanel from "./components/ResultPanel.svelte";
  import Toast from "./components/Toast.svelte";
  import Topbar from "./components/Topbar.svelte";
  import { init } from "./editor.js";

  onMount(init);
</script>

<div class="app-shell">
  <Topbar />
  <div class="workspace" id="workspace">
    <ComponentSidebar />
    <PreviewPanel />
    <ResultPanel />
  </div>
  <Toast />
</div>
