<main class="preview-panel">
  <div class="preview-toolbar">
    <div class="preview-toolbar-leading">
      <button class="icon-button compact panel-reopen" id="show-sidebar" type="button" aria-label="Show components panel" title="Show components panel">
        <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3" width="15" height="14" rx="2" /><path d="M7 3v14" /></svg>
      </button>
      <button class="icon-button compact panel-reopen" id="show-result" type="button" aria-label="Show result panel" title="Show result panel">
        <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3" width="15" height="14" rx="2" /><path d="M13 3v14M6 8l-2 2 2 2m3 0 2-2-2-2" /></svg>
      </button>
      <div class="preview-mode-switch" role="tablist" aria-label="Preview mode">
        <button class="mode-tab active" type="button" role="tab" aria-selected="true" data-mode="message">Message</button>
        <button class="mode-tab" type="button" role="tab" aria-selected="false" data-mode="modal">Modal</button>
      </div>
      <span class="toolbar-divider"></span>
      <div class="view-label" id="preview-label">Message preview</div>
    </div>
    <div class="toolbar-actions">
      <button class="text-button" id="reset-canvas" type="button" title="Reset to the starter message">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 5v4h4M5 9a6 6 0 1 1 1.5 5" /></svg>
        Reset
      </button>
      <span class="toolbar-divider"></span>
      <button class="text-button" id="clear-canvas" type="button" title="Remove every component">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M8 6V4h4v2m-6 0 1 10h6l1-10" /></svg>
        Clear
      </button>
      <span class="toolbar-divider"></span>
      <div class="zoom-control" aria-label="Preview zoom">
        <button class="zoom-button" id="zoom-out" type="button" aria-label="Zoom out">−</button>
        <span id="zoom-label">100%</span>
        <button class="zoom-button" id="zoom-in" type="button" aria-label="Zoom in">+</button>
      </div>
    </div>
  </div>
  <div class="canvas-wrap" id="canvas-wrap">
    <div class="canvas-content" id="canvas-content">
      <div class="discord-message">
        <div class="message-body">
          <div class="message-meta">
            <strong>Example bot</strong>
            <span class="discord-verified" role="img" aria-label="Verified">✓</span>
            <time>12:00</time>
          </div>
          <div class="component-canvas" id="component-canvas" aria-label="Discord message component preview"></div>
          <div class="empty-message" id="empty-message" hidden>
            <div class="empty-graphic"><span>＋</span></div>
            <strong>Your canvas is empty</strong>
            <span>Drag a component here or choose one from the sidebar.</span>
            <button class="starter-button" id="add-starter" type="button">Add starter message</button>
          </div>
        </div>
      </div>
      <div class="modal-preview" id="modal-preview" hidden>
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
          <div class="modal-header">
            <h2 id="modal-heading">Feedback</h2>
            <button class="icon-button compact modal-close" type="button" aria-label="Close modal preview">×</button>
          </div>
          <div class="modal-component-canvas" id="modal-component-canvas"></div>
          <div class="modal-actions">
            <button class="modal-cancel" type="button">Cancel</button>
            <button class="modal-submit" type="button">Submit</button>
          </div>
        </div>
      </div>
      <div class="canvas-drop-hint" id="canvas-drop-hint">Drop to add to message</div>
    </div>
  </div>
  <div class="preview-footer">
    <span><kbd>⌘</kbd><kbd>K</kbd> Search components</span>
    <span id="component-count">4 components</span>
    <span class="remove-hint">Drag out to remove</span>
  </div>
</main>
