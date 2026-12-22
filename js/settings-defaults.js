/* Site-wide default settings. Anything a person changes is stored on top of these (js/settings.js), so changing a
   default here reaches everyone who hasn't changed that setting themselves. Keys are "area.name". */
const RT_DEFAULTS = {
  "smartRoute.mode": "clean", // what the Smart route button runs: "clean" or "short"
  "rail.tool": "planner", // tool shown when the page opens the first time
  "rail.collapsed": false, // tool rail shows icons and names
  "planner.workflowVisible": true, // workflow shortcuts can be collapsed independently of docks
  "planner.selectionMode": "cursor", // cursor, hand, box, or freehand
  "planner.customInstruments": [], // reusable personal custom instrument presets
  "mic.hideDiscontinued": false, // hide mics known to be discontinued
  "mic.columnWidths": {}, // Mic database column widths in px, by column key
  "mic.hiddenColumns": [], // optional Mic database columns hidden by the user
  "mic.ranking": { groups: {}, categories: {} }, // personal preferences; not team inventory
  "onboarding.welcomeDone": false, // the new-user welcome (js/onboarding.js) was answered or closed
  "ui.mode": "simple", // interface mode (js/ui-mode.js): "simple" hides controls marked data-advanced; "advanced" shows all
  "ui.theme": "auto", // colour theme (js/theme.js): "auto" follows the computer's light/dark setting; "dark", "light", "isu"
  "planner.view": null, // planner view toggles and sliders ({ c: checkboxes, v: values, view: "2d" | "3d" }); null = page defaults
};
