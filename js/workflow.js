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
  const featureGuide = $('featureGuide'), featureFilter = $('featureGuideFilter'), featureTasks = $('featureGuideTasks');
  let featureReturn = null;
  function closeFeatureGuide() { featureGuide.hidden = true; featureReturn?.focus(); }
  $('featureGuideOpen').addEventListener('click', () => {
    featureReturn = document.activeElement;
    featureGuide.hidden = false; featureFilter.value = '';
    featureTasks.querySelectorAll('[data-feature]').forEach(button => { button.hidden = false; });
    $('featureGuideEmpty').hidden = true; featureFilter.focus();
  });
  $('featureGuideClose').addEventListener('click', closeFeatureGuide);
  featureGuide.addEventListener('click', e => { if (e.target === featureGuide) closeFeatureGuide(); });
  featureGuide.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); closeFeatureGuide(); return; }
    if (e.key !== 'Tab') return;
    const controls = [...featureGuide.querySelectorAll('button, input')].filter(el => !el.hidden && el.getClientRects().length);
    if (!controls.length) return;
    if (e.shiftKey && document.activeElement === controls[0]) { e.preventDefault(); controls.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === controls.at(-1)) { e.preventDefault(); controls[0].focus(); }
  });
  featureFilter.addEventListener('input', () => {
    const words = featureFilter.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let found = 0;
    featureTasks.querySelectorAll('[data-feature]').forEach(button => {
      const text = (button.textContent + ' ' + button.dataset.terms).toLowerCase();
      button.hidden = !words.every(word => text.includes(word));
      if (!button.hidden) found++;
    });
    $('featureGuideEmpty').hidden = found > 0;
  });
  featureTasks.addEventListener('click', e => {
    const button = e.target.closest('[data-feature]'); if (!button) return;
    const target = button.dataset.feature; closeFeatureGuide();
    if (['guide', 'processing', 'inventory'].includes(target)) { switchTool(target); return; }
    if (TOOL !== 'planner') switchTool('planner');
    if (target === 'template') { $('templateGallerySpace').click(); return; }
    steps.querySelector(`[data-workflow="${target}"]`)?.click();
  });
})();
