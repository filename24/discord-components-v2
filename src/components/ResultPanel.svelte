<aside class="result-panel panel" id="result-panel">
  <div class="panel-heading result-heading">
    <div>
      <h2 id="result-title">Message payload</h2>
    </div>
    <button class="icon-button compact close-panel" type="button" data-close="result-panel" aria-label="Close code panel">×</button>
  </div>
  <div class="code-tabs" role="tablist" aria-label="Code language">
    <button class="code-tab active" type="button" role="tab" aria-selected="true" data-language="json">json</button>
    <button class="code-tab" type="button" role="tab" aria-selected="false" data-language="javascript">JavaScript</button>
    <button class="code-tab" type="button" role="tab" aria-selected="false" data-language="python">Python</button>
  </div>
  <div class="code-window">
    <div class="code-toolbar">
      <span class="code-file"><span id="code-filename">message.json</span></span>
      <div class="code-toolbar-actions">
        <button class="copy-button" id="toggle-json-import" type="button" aria-expanded="false" aria-controls="json-import-panel">Import JSON</button>
        <button class="copy-button" id="copy-code" type="button">
          <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /></svg>
          <span>Copy</span>
        </button>
      </div>
    </div>
  </div>
  <form class="json-import-panel" id="json-import-panel" hidden>
    <label for="json-import-input">Paste a Discord message or modal payload</label>
    <textarea id="json-import-input" spellcheck="false" placeholder="Paste JSON here"></textarea>
    <div class="json-import-footer">
      <span class="json-import-error" id="json-import-error" role="alert" hidden></span>
      <button class="copy-button" type="submit">Render JSON</button>
    </div>
  </form>
  <div class="code-window code-output-window">
    <pre class="code-content" aria-live="polite"><code id="code-output"></code></pre>
  </div>
  <div class="code-note" id="code-note"><span class="note-icon">ⓘ</span><span>Components V2 requires the <code>IS_COMPONENTS_V2</code> message flag (<code>32768</code>).</span></div>
  <div class="validation-status" id="validation-status" role="alert" aria-live="polite" hidden></div>

  <div class="properties-panel" id="properties-panel">
    <div class="properties-heading">
      <div><h3 id="properties-title">Properties</h3></div>
      <div class="property-actions" id="property-actions" hidden>
        <button class="icon-button compact" id="duplicate-component" type="button" aria-label="Duplicate component" title="Duplicate">▢</button>
        <button class="icon-button compact danger-hover" id="delete-component" type="button" aria-label="Delete component" title="Delete">⌫</button>
      </div>
    </div>
    <div class="properties-body" id="properties-body">
      <div class="no-selection"><span class="selection-cursor">↖</span><span>Select a component in the preview to edit its properties.</span></div>
    </div>
  </div>
</aside>
