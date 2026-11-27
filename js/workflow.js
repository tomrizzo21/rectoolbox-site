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
  document.getElementById('spaceSelectDesk').addEventListener('click', () => { sel = {t:'d', k:'desk'}; showWin('inspector'); draw(true); });
  document.getElementById('spaceRoomHelper').addEventListener('click', () => { window.roomUseCurrentSpace = true; switchTool('room'); });
  const destinations = {space: "space", musicians: "layout", arrange: "inspector", mics: "mics", cabling: "cables", check: "console"};
  steps.addEventListener("click", e => {
    const button = e.target.closest("[data-workflow]");
    if (!button) return;
    const step = button.dataset.workflow;
    if (step === "documents") { switchTool("stageplot"); return; }
    showWin(destinations[step]);
    steps.querySelectorAll("[data-workflow]").forEach(b => b.removeAttribute("aria-current"));
    button.setAttribute("aria-current", "step");
    if (step === "space") {
      const control = document.getElementById("bgType");
      control.focus();
      control.classList.add("flash");
      setTimeout(() => control.classList.remove("flash"), 1500);
    }
  });
})();
