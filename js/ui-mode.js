/* Simple / Advanced interface mode (docs/UI-REVAMP.md "Global mode"). New visitors start in Simple; the choice is kept
   in the settings store ("ui.mode"). It only changes presentation: html.ui-simple hides elements marked
   data-advanced (css/planner.css). Layouts, scenes and saved work are never touched. Command search (js/command.js)
   still lists advanced controls and switches to Advanced when one is opened. */
const UI_MODES = { simple: "Simple", advanced: "Advanced" };
// Browser tests start in Advanced (tests/conftest.py) so older tests see every control; real visitors never set this.
if (window.__uiModeDefault in UI_MODES) RT_DEFAULTS["ui.mode"] = window.__uiModeDefault;
function uiMode() {
  return setting("ui.mode") === "advanced" ? "advanced" : "simple";
}
function applyUiMode() {
  const m = uiMode();
  document.documentElement.classList.toggle("ui-simple", m === "simple");
  document.documentElement.dataset.uiMode = m;
  document.querySelectorAll("[data-ui-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.uiMode === m)));
}
function setUiMode(m) {
  if (!UI_MODES[m] || m === uiMode()) return;
  settings.set("ui.mode", m);
  applyUiMode();
}
/* True when el is hidden only because the page is in Simple mode. */
function isAdvancedOnly(el) {
  return !!(el && el.closest && el.closest("[data-advanced]"));
}
applyUiMode();
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-ui-mode]");
  if (!b) return;
  setUiMode(b.dataset.uiMode);
  if (typeof status === "function") status(UI_MODES[uiMode()] + " mode" + (uiMode() === "simple" ? ": advanced controls are hidden; search (Ctrl+K) still finds them." : ": every control is shown."));
});
