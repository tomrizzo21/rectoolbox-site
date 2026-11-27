/* Non-linear shortcuts to existing planner tools. They never modify the layout. */
(() => {
  const steps = document.getElementById("workflowSteps"), toggle = document.getElementById("workflowToggle");
  function visibility(visible, persist = true) {
    steps.hidden = !visible;
    toggle.setAttribute("aria-expanded", String(visible));
    toggle.textContent = visible ? "Hide workflow" : "Show workflow";
    if (persist) settings.set("planner.workflowVisible", visible);
  }
  visibility(setting("planner.workflowVisible") !== false, false);
  toggle.addEventListener("click", () => visibility(steps.hidden));
  window.openPlannerSavedLayouts = (snapshotId) => {
    if (TOOL !== 'planner') switchTool('planner');
    try { refreshLayoutSnapshots(typeof snapshotId === "string" ? snapshotId : undefined); } catch (e) { status('Could not read saved layouts: ' + e.message); return; }
    showWin('file');
    const control = document.getElementById('savedLayouts');
    control.focus(); control.classList.add('flash');
    setTimeout(() => control.classList.remove('flash'), 1500);
  };
  document.getElementById('spaceSavedLayouts').addEventListener('click', window.openPlannerSavedLayouts);
  document.getElementById('spaceSelectDesk').addEventListener('click', () => { sel = {t:'d', k:'desk'}; showWin('inspector'); draw(true); });
  document.getElementById('spaceRoomHelper').addEventListener('click', () => { window.roomUseCurrentSpace = true; switchTool('room'); });
  document.getElementById('workflowMicTechniques').addEventListener('click', () => switchTool('guide'));
  document.getElementById('workflowMicInventory').addEventListener('click', () => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=mics]').click(); });
  document.getElementById('workflowCableInventory').addEventListener('click', () => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=cables]').click(); });
  document.getElementById('workflowSnakeInventory').addEventListener('click', () => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=snakes]').click(); });
  document.getElementById('workflowPhase').addEventListener('click', () => switchTool('phase'));
  const destinations = {space: "space", musicians: "layout", arrange: "inspector", mics: "mics", cabling: "cables", check: "sound"};
  steps.addEventListener("click", e => {
    const button = e.target.closest("[data-workflow]");
    if (!button) return;
    const step = button.dataset.workflow;
    steps.querySelectorAll("[data-workflow]").forEach(b => b.removeAttribute("aria-current"));
    button.setAttribute("aria-current", "step");
    if (step === "documents") { switchTool("stageplot"); return; }
    if (!Object.hasOwn(destinations, step)) return;
    showWin(destinations[step]);
    if (step === "space") {
      const control = document.getElementById("bgType");
      control.focus();
      control.classList.add("flash");
      setTimeout(() => control.classList.remove("flash"), 1500);
    }
  });
})();
