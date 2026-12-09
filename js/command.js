/* Command search (Ctrl+K, or the Search box in the menu bar): finds any command, window, tool or setting by name and
   runs or opens it. The list is built fresh each time it opens, from the page itself (menus, toolbar, windows, the
   Options dialog), so anything added to those shows up here without being registered.
   Each entry: { label, where, keys, run, state }. */
const cmdBox = $("cmdModal"),
  cmdInput = $("cmdQ"),
  cmdList = $("cmdList");
let cmdItems = [],
  cmdShown = [],
  cmdPick = 0;

const cleanText = (n) => {
  const c = n.cloneNode(true);
  c.querySelectorAll(".sc, select, option").forEach((x) => x.remove());
  return c.textContent.replace(/\s+/g, " ").trim();
};
/* The words a person would use for a form control: its label, else the row's label, else aria-label. */
function controlLabel(el) {
  const lab = el.closest("label");
  let t = lab ? cleanText(lab) : "";
  if (!t) t = el.closest(".optRow")?.querySelector(".optLbl")?.textContent || "";
  if (!t) t = el.getAttribute("aria-label") || el.title || "";
  if (!t && el.tagName === "BUTTON") t = cleanText(el);
  return t.replace(/\s+/g, " ").trim();
}
function inPlanner(fn) {
  return () => {
    if (TOOL !== "planner") switchTool("planner");
    fn();
  };
}
function inPlannerValue(fn) {
  return value => { if (TOOL !== 'planner') switchTool('planner'); fn(value); };
}
/* Open the window holding el and point at it. */
function revealControl(win, el) {
  // Simple mode hides advanced controls (js/ui-mode.js); showing one switches to Advanced and says so.
  if (uiMode() === "simple" && isAdvancedOnly(el)) {
    setUiMode("advanced");
    setTimeout(() => status("Switched to Advanced mode to show this control. Use the Simple button in the top bar to go back."), 0);
  }
  if (win) showWin(win);
  requestAnimationFrame(() => {
    el.scrollIntoView({ block: "center" });
    el.focus();
    const row = el.closest(".row, .optRow, label") || el;
    row.classList.add("flash");
    setTimeout(() => row.classList.remove("flash"), 1500);
  });
}
function buildCommands() {
  const items = [],
    seen = new Set();
  const add = (label, where, run, extra = {}) => {
    const key = where + "|" + label;
    if (!label || seen.has(key)) return;
    seen.add(key);
    items.push({ label, where, run, keys: extra.keys || "", state: extra.state, reveal: extra.reveal, set: extra.set, tool: extra.tool, adv: !!extra.adv });
  };
  for (const [m, name] of Object.entries(UI_MODES)) add("Switch to " + name + " mode", "Interface mode", () => setUiMode(m), { keys: "simple advanced mode interface beginner expert all controls hide show more fewer", state: () => uiMode() === m, reveal: () => { const b = document.querySelector(`[data-ui-mode="${m}"]`); b.focus(); b.classList.add("flash"); setTimeout(() => b.classList.remove("flash"), 1500); } });
  // Tools on the rail
  for (const [k, x] of Object.entries(TOOLS)) add(x.name, "Tool", () => switchTool(k), { keys: "go to switch " + x.tip + ' ' + (TOOL_GROUPS.find(g => g.keys.includes(k))?.name || ''), tool: k, reveal: () => switchTool(k) });
  add('Cables', 'Canvas › View', inPlanner(() => $('tCables').click()), {keys:'show hide cable lines desk wires canvas', tool:'planner', state:()=>$('tCables').checked, set:inPlannerValue(value=>{ if($('tCables').checked!==value) $('tCables').click(); }), reveal:inPlanner(()=>revealControl('view',$('tCables')))});
  add('Feature guide', 'Help', () => $('featureGuideOpen').click(), {keys:'onboarding help find features getting started tasks workflow', reveal:() => $('featureGuideOpen').click()});
  add('Room modes and Schroeder frequency', 'Room helper', () => switchTool('room'), { keys: 'bass resonances room frequency graph chart schroeder transition', tool: 'room', reveal: () => { switchTool('room'); requestAnimationFrame(() => { const chart = document.querySelector('.rmGraph'); if (chart) { chart.focus(); chart.classList.add('flash'); setTimeout(() => chart.classList.remove('flash'), 1500); } }); } });
  document.querySelectorAll("[data-workflow]").forEach(b => add(b.textContent.trim(), "Planner workflow", inPlanner(() => b.click()), { keys: b.title, tool: "planner", reveal: inPlanner(() => { if (document.getElementById("workflowSteps").hidden) document.getElementById("workflowToggle").click(); b.focus(); b.classList.add("flash"); setTimeout(() => b.classList.remove("flash"), 1500); }) }));
  // Menu commands (window items are listed as windows below)
  document.querySelectorAll("#menubar .menu").forEach((m) => {
    const menu = m.querySelector(".mt").textContent.trim(),
      planner = m.hasAttribute("data-planner-only");
    m.querySelectorAll(".dd button").forEach((b) => {
      if (b.dataset.act && b.dataset.act.startsWith("toggle:")) return;
      const run = () => b.click(),
        state = b.dataset.check ? () => $(b.dataset.check).checked : null;
      const target = b.dataset.check && $(b.dataset.check);
      add(cleanText(b), menu, planner ? inPlanner(run) : run, { state, keys: b.title, tool: planner ? "planner" : null, adv: isAdvancedOnly(b) || isAdvancedOnly(target),
        reveal: target ? () => revealControl(target.closest('.wc[data-win]')?.dataset.win, target) : undefined,
        set: target ? value => { if (target.checked !== value) target.click(); } : undefined });
    });
  });
  // Toolbar drop-downs (heatmap, background): one entry per choice, e.g. "Background: Stage"
  document.querySelectorAll("#toolbar select, #bgType").forEach((sel) =>
    [...sel.options].forEach((o) =>
      add(
        controlLabel(sel) + ": " + o.text,
        sel.id === "bgType" ? "Space" : "Canvas › Heatmap",
        inPlanner(() => {
          sel.value = o.value;
          sel.dispatchEvent(new Event("change"));
        }),
        { keys: sel.id === "heatQ" ? "sound map" : "room space field stage floor background", tool: "planner", reveal: sel.id === "bgType" ? () => revealControl("space", sel) : () => window.openPlannerSubmenu('Heatmap') },
      ),
    ),
  );
  document.querySelectorAll("#toolbar button").forEach((b) => {
    if (b.classList.contains("mt") || b.closest(".dd") || b.closest('[hidden]')) return;
    if (b.dataset.check && document.querySelector(`#menubar [data-check="${b.dataset.check}"]`)) return; // listed under its menu
    const label = b.id === "smartRun" ? "Run smart route (" + SMART_NAMES[setting("smartRoute.mode")] + ")" : cleanText(b);
    add(label, "Toolbar", inPlanner(() => b.click()), {
      keys: b.title,
      adv: isAdvancedOnly(b),
      state: b.dataset.check ? () => $(b.dataset.check).checked : null,
    });
  });
  // Windows
  for (const [k, name] of Object.entries(WINS)) add(name, "Window", () => showWin(k), { keys: "open show window panel" });
  add('Create custom instrument', 'Instrumentation', () => { showWin('layout'); $('nsKind').value='__new_custom'; $('nsKind').dispatchEvent(new Event('change', {bubbles:true})); }, { keys:'add create custom instrument source density footprint', tool:'planner', reveal:()=>revealControl('layout',$('nsKind')) });
  add('Planner context menu', 'Canvas', inPlanner(() => window.openPlannerContext()), {keys:'right click context menu canvas', tool:'planner', reveal:inPlanner(() => window.openPlannerContext())});
  for (const [label, mode] of [['Cursor mode','cursor'],['Hand pan mode','hand'],['Box selection','box'],['Freehand selection','lasso']]) add(label, 'Canvas tool', inPlanner(() => { $('selectionModeMenu').querySelector(`[data-selection-mode="${mode}"]`).click(); }), {keys:'select lasso drag rectangle multiple sections cursor hand', tool:'planner', reveal:inPlanner(()=>{ $('selectionModeButton').focus(); $('selectionModeButton').classList.add('flash'); setTimeout(()=>$('selectionModeButton').classList.remove('flash'),1500); })});
  add('Space type', 'Space', inPlanner(() => revealControl('space',$('bgType'))), {keys:'background field stage floor room change dimensions', tool:'planner', reveal:inPlanner(()=>revealControl('space',$('bgType')))});
  add('Use owned cables only', 'Cabling', inPlanner(() => { showWin('cables'); $('oStock').click(); }), {keys:'stock only limit owned cable no shopping list', tool:'planner', state:()=>$('oStock').checked, set:value=>{ if($('oStock').checked!==value) $('oStock').click(); }, reveal:inPlanner(()=>revealControl('cables',$('oStock')))});
  add('Pin selected object', 'Inspector', inPlanner(() => { const o=pinTarget(sel); if(!o) { status('Select a section, mic, snake box or the desk to pin it.'); return; } setPin(o,!o.pin); }), {keys:'lock freeze fix keep pin unpin smart route optimise optimize automatic stop moving section instrument cable snake box stand mic desk', tool:'planner', state:()=>!!pinTarget(sel)?.pin, reveal:inPlanner(() => { const o=pinTarget(sel); if(o) { showWin('inspector'); $('pinObj')?.focus(); } else status('Select a section, mic, snake box or the desk, then use Pin in the Inspector or right-click menu.'); })});
  add('Run smart route', 'Canvas › Smart route', inPlanner(() => runSmart(setting('smartRoute.mode'))), {keys:'optimize reroute cable clean shortest', tool:'planner', reveal:inPlanner(() => window.openPlannerSubmenu('Smart route'))});
  add('Measure distance on canvas', 'Canvas', inPlanner(() => window.startPlannerMeasure()), {keys:'measuring tape ruler distance', tool:'planner', reveal:inPlanner(() => window.openPlannerContext())});
  add('Heatmap explanations', 'Canvas › Heatmap', inPlanner(() => openHeatInfo()), {keys:'heat map meaning types explain coverage tone timing direct sound', tool:'planner', reveal:inPlanner(() => window.openPlannerSubmenu('Heatmap'))});
  add('Heatmap in View pane', 'View', inPlanner(() => { showWin('view'); $('heatView').focus(); }), {keys:'heat map type show hide direct tone coverage', tool:'planner', reveal:inPlanner(() => revealControl('view',$('heatView')))});
  add('Drum-kit overhead distances', 'Sound', inPlanner(() => { showWin('sound'); if($('kitTools').hidden) status('Load a new drum-kit template to see overhead-to-snare distances.'); else $('kitDistances').scrollIntoView({block:'center'}); }), {keys:'drum snare overhead distance tape measure phase glyn johns matched', tool:'planner', reveal:inPlanner(() => { showWin('sound'); if($('kitTools').hidden) status('Load a new drum-kit template to see overhead-to-snare distances.'); else { $('kitDistances').scrollIntoView({block:'center'}); $('kitDistances').classList.add('flash'); setTimeout(()=>$('kitDistances').classList.remove('flash'),1500); } })});
  add('Focus canvas on a phone', 'Toolbar', inPlanner(() => { if (matchMedia('(max-width: 700px)').matches) $('mobileCanvasFocus').click(); else status('Focus canvas is available at phone widths.'); }), {keys:'mobile touch screen maximize hide show panels', tool:'planner', reveal:inPlanner(() => { if (matchMedia('(max-width: 700px)').matches) $('mobileCanvasFocus').focus(); else status('Focus canvas is available at phone widths.'); })});
  add('Hide mics while editing a drum kit', 'Instrumentation', inPlanner(() => { showWin('layout'); if ($('kitSelectHelp').hidden) status('Load a drum-kit template first.'); else $('kitToggleMics').click(); }), {keys:'drum kit select move overlapping microphone markers hide show', tool:'planner', reveal:inPlanner(() => { showWin('layout'); if ($('kitSelectHelp').hidden) status('Load a drum-kit template first.'); else revealControl('layout',$('kitToggleMics')); })});
  add('Limit mic database to my inventory', 'Mic database', () => { showWin('micdb'); $('dbOwnedOnly').click(); }, {keys:'owned microphones filter my gear locker stock', tool:'micdb', state:()=>$('dbOwnedOnly').checked, set:value=>{ showWin('micdb'); if($('dbOwnedOnly').checked!==value) $('dbOwnedOnly').click(); }, reveal:()=>revealControl('micdb',$('dbOwnedOnly'))});
  add('Hide discontinued', 'Mic database', () => { showWin('micdb'); $('dbHideDiscontinued').click(); }, {keys:'microphone filter production include discontinued current', tool:'micdb', state:()=>$('dbHideDiscontinued').checked, set:value=>{ showWin('micdb'); if($('dbHideDiscontinued').checked!==value) $('dbHideDiscontinued').click(); }, reveal:()=>revealControl('micdb',$('dbHideDiscontinued'))});
  add('Find mic tags', 'Mic database', () => { showWin('micdb'); $('dbTagSearch').focus(); }, {keys:'microphone tag filter search label category', tool:'micdb', reveal:()=>revealControl('micdb',$('dbTagSearch'))});
  add('Add a microphone', 'Mic database', () => { showWin('micdb'); openAddMic(); }, {keys:'add microphone custom quick entry ai prompt published specs', tool:'micdb', reveal:()=>revealControl('micdb',$('addMicOpen'))});
  add('Microphone retail price', 'Mic database', () => { showWin('micdb'); $('dbQ').focus(); }, {keys:'mic cost price sweetwater retail per microphone', tool:'micdb', reveal:()=>revealControl('micdb',$('dbQ'))});
  add('Notes on my gear', 'Inventory', () => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=acc]')?.click(); const f=document.querySelector('#ivAcc [data-gnote]'); if (f) f.focus(); }, {keys:'note notes comment remark cable cables stand stands snake snakes interface preamp accessory accessories gear inventory', tool:'inventory', reveal:() => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=acc]')?.click(); revealControl('gear',document.querySelector('#ivAcc [data-gnote]')); }});
  add('Connection mapping', 'Inventory › Interfaces', () => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=iface]').click(); $('mapEdit')?.click(); }, {keys:'interface input mapping connection adat digital preamp receiver sample rate capacity daw channels patch', tool:'inventory', reveal:() => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=iface]').click(); revealControl('gear', $('mapEdit') || $('mapHost')); }});
  add('Notes on my mics', 'Inventory', () => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=mics]').click(); const f=document.querySelector('[data-mnote]'); if (f) f.focus(); }, {keys:'note notes comment remark mic microphone inventory gear personal', tool:'inventory', reveal:() => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=mics]').click(); revealControl('gear',document.querySelector('[data-mnote]')); }});
  add('My microphone preferences', 'Inventory', () => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=mics]').click(); openMicRanking(); }, {keys:'rank reorder favorite preferred mic category tube ldc sdc personal', tool:'inventory', reveal:() => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=mics]').click(); revealControl('gear',$('micRankOpen')); }});
  if ($('railAdmin') && !$('railAdmin').hidden) add('Admin dashboard', 'Administration', () => $('railAdmin').click(), {keys:'admin review feedback users submissions', tool:TOOL});
  add('Give feedback', 'Help', () => $('feedbackOpen').click(), {keys:'feedback bug issue report screenshot annotation', tool:TOOL, reveal:()=>{ $('feedbackOpen').focus(); }});
  add('Saved layouts', 'Space', inPlanner(() => window.openPlannerSavedLayouts()), {keys:'restore backup previous snapshot undo scene template', tool:'planner', reveal:inPlanner(() => revealControl('space',$('spaceSavedLayouts')))});
  add('Add a snake', 'Inventory › Snakes', () => { switchTool('inventory'); showWin('gear'); document.querySelector('.wc[data-win=gear] [data-tab=snakes]').click(); $('snakeName').focus(); }, {keys:'snake custom stage box inputs outputs returns trunk cable channels', tool:'inventory'});
  add('Add musicians', 'Instrumentation', inPlanner(() => { showWin('layout'); $('nsName').focus(); }), {keys:'add section instrument musicians players group', tool:'planner', reveal:inPlanner(()=>revealControl('layout',$('nsName')))});
  add('Start from a template', 'Space', inPlanner(() => $('templateGallerySpace').click()), {keys:'gallery presets jazz rock drum kit hancock band layout', tool:'planner', reveal:inPlanner(()=>revealControl('space',$('templateGallerySpace')))});
  add('Create layout from a photo', 'File', () => $('photoLayoutOpen').click(), {keys:'photo picture image ai stage import layout rtb', tool:'planner', reveal:()=>{ $('photoLayoutOpen').focus(); }});
  for (const [id,label,keys] of [['compressor','Compressor guide','compression dynamics threshold ratio attack release knee vocal drums mix bus'],['eq','Equalizer guide','eq frequency gain bandwidth q filters'],['gate','Gate guide','noise gate threshold range hold release'],['limiter','Limiter guide','limiting peak ceiling true peak'],['saturation','Saturation guide','exciter harmonic distortion drive parallel'],['transient','Transient shaper guide','attack sustain drum punch'],['eqmulti','Multiband EQ guide','equalizer three band multiple parametric frequencies bandwidth q'],['sidechain','Detector filter compressor guide','compressor frequency detector sidechain high pass filter'],['dynamicEq','Dynamic EQ guide','dynamic equalizer frequency compression band threshold'],['deesser','De-esser guide','sibilance vocal ess frequency compression'],['reverb','Reverb guide','room hall plate decay pre-delay space ambience damping'],['delay','Delay guide','echo slapback feedback tempo bpm repeats throw'],['expander','Expander guide','downward expansion bleed noise spill threshold range'],['multiband','Multiband compressor guide','multi band dynamics crossover low end mastering'],['chorus','Chorus and doubler guide','doubling double track modulation rate depth thicken'],['imager','Stereo imager guide','width wide mono bass mid side stereo'],['pitch','Pitch correction guide','autotune auto-tune tuning retune speed humanize key scale'],['harmonizer','Vocal harmonizer guide','harmony interval pitch shift octave backing vocals detune']]) {
    const show=()=>{ switchTool('processing'); const picker=$('procType'); if(picker.value!==id) { picker.value=id; picker.dispatchEvent(new Event('change')); } };
    add(label, 'Processing techniques', ()=>{ show(); $('procPreset').focus(); }, {keys, tool:'processing', reveal:()=>{ show(); revealControl('processing',$('procType')); }});
  }
  add('Mic preamp guide', 'Processing techniques', () => { switchTool('processing'); $('procType').value='preamp'; $('procType').dispatchEvent(new Event('change')); }, {keys:'microphone preamp gain trim headroom phantom power 48v', tool:'processing', reveal:() => { switchTool('processing'); $('procType').value='preamp'; $('procType').dispatchEvent(new Event('change')); revealControl('processing',$('procType')); }});
  add('Before and after waveform', 'Processing techniques', () => { switchTool('processing'); $('procType').value='compressor'; $('procType').dispatchEvent(new Event('change')); $('procWaveGraph').scrollIntoView({block:'center'}); }, {keys:'pre post effect processing example signal comparison compression waveform', tool:'processing'});
  for (const [id, name, keys] of [['flanger','Flanger','flanging modulation sweep comb filter'],['phaser','Phaser','phasing modulation sweep all pass'],['denoise','Noise reduction','denoise cleanup hiss background noise artifacts']]) {
    const open = () => { switchTool('processing'); $('procType').value=id; $('procType').dispatchEvent(new Event('change')); };
    add(name + ' guide', 'Processing techniques', open, {keys, tool:'processing', reveal:() => { open(); revealControl('processing',$('procType')); }});
  }
  for (const [label, id, keys] of [['Section rotation','eR','rotate section angle orientation'],['Independent section rotation','eFreeRotation','lock unlock face director fixed orientation']]) {
    const reveal = inPlanner(() => { if (!sel || sel.t !== 'g') { status('Select a section first.'); return; } showWin('inspector'); draw(true); const el=$(id); if(el) { el.focus(); el.scrollIntoView({block:'nearest'}); el.classList.add('flash'); setTimeout(()=>el.classList.remove('flash'),1500); } });
    add(label, 'Selected section', reveal, {keys, tool:'planner', reveal});
  }
  for (const [label, keys, selector] of [
    ['Section players', 'instrumentation musicians count number players', '[data-section-count]'],
    ['Section density', 'instrumentation square feet per player area spacing', '[data-section-area]'],
    ['Section shape', 'instrumentation arc block formation', '[data-section-shape]'],
    ['Player footprint', 'instrumentation instrument player width depth people size', '[data-foot-edit]'],
  ]) {
    const reveal = () => { showWin('layout'); $('instrumentOpen').click(); requestAnimationFrame(() => { const el = document.querySelector(selector); if (el) { el.scrollIntoView({block:'center'}); el.focus(); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'),1500); } else status('Add a section first.'); }); };
    add(label, 'Instrumentation', reveal, {keys, tool:'planner', reveal});
  }
  // Every labelled control inside a window
  document.querySelectorAll(".wc[data-win]").forEach((w) => {
    const win = w.dataset.win,
      wname = WINS[win];
    if (!wname) return;
    w.querySelectorAll("input, select, button").forEach((el) => {
      if (el.type === "hidden" || el.closest("[hidden]:not(#wins)") || el.closest("#dbBody, table")) return;
      const label = controlLabel(el);
      if (!label || label.length < 3 || /^[−+✕ⓘ⟲⟳▦◩]$/.test(label)) return;
      const toggle = el.type === "checkbox";
      // Checkboxes toggle in place; buttons open their window and run; other fields open their window and get focus.
      const run = toggle
        ? () => el.click()
        : el.tagName === "BUTTON"
          ? () => {
              showWin(win);
              el.click();
            }
          : () => revealControl(win, el);
      add(label, wname, run, {
        state: toggle ? () => el.checked : null,
        reveal: () => revealControl(win, el),
        set: toggle ? value => { if (el.checked !== value) el.click(); } : undefined,
        tool: Object.keys(TOOLS).find(t => TOOLS[t].wins.includes(win)),
        keys: win === "view" ? "show hide view" : "",
        adv: isAdvancedOnly(el),
      });
    });
  });
  // Options dialog
  document.querySelectorAll("#optModal section").forEach((sec) =>
    sec.querySelectorAll(".optRow").forEach((r) => {
      const ctl = r.querySelector("input, select, button");
      add(r.querySelector(".optLbl").textContent, "Options › " + sec.dataset.title, () => openOptions(sec.dataset.page, ctl && ctl.id), {
        keys: "options settings preferences " + r.dataset.keys + " " + cleanText(r),
      });
    }),
  );
  add("Options", "Edit", () => openOptions(), { keys: "settings preferences" });
  // Mic techniques notes (js/guide.js): open the guide and unfold the section
  for (const [id, label, keys] of [
    ["src", "Sound source", "sound source radiation bell body instrument notes where the sound comes from"],
    ["acc", "Accessories for this instrument", "pad check max SPL overload windscreen pop filter clip shock mount notes"],
    ["proc", "Processing starting points", "eq compressor gate de-esser reverb plugin settings mix live notes"],
  ])
    add(
      label,
      "Mic techniques",
      () => {
        if (TOOL !== "guide") switchTool("guide");
        requestAnimationFrame(() => {
          const d = document.querySelector(`#mgNotes details[data-notes="${id}"]`);
          if (!d) return;
          d.open = true;
          d.scrollIntoView({ block: "start" });
        });
      },
      { keys },
    );
  return items;
}
function commandIntent(q) {
  const guide = /\b(where|how|find|locate)\b|\bshow me\b/i.test(q);
  const action = !guide && /^\s*(hide|show|enable|disable|turn on|turn off)\b/i.exec(q);
  const desired = action ? !/^(hide|disable|turn off)$/i.test(action[1]) : null;
  const terms = q.toLowerCase().replace(/\b(where|how|do|i|is|the|a|an|to|on|in|my|me|please|can|you|show|hide|enable|disable|turn|off|find|locate|canvas)\b/g, ' ').replace(/\bmicrophones?\b/g, 'mic').replace(/[^a-z0-9]+/g, ' ').trim();
  return { guide, desired, terms, words: terms.split(/\s+/).filter(Boolean).map(w => w === 'microphone' || w === 'microphones' || w === 'mics' ? 'mic' : w) };
}
function startsWord(text, w) {
  for (let i = text.indexOf(w); i >= 0; i = text.indexOf(w, i + 1)) if (i === 0 || !/[a-z0-9]/.test(text[i - 1])) return true;
  return false;
}
function scoreCommand(it, words, q) {
  const label = it.label.toLowerCase(),
    all = (label + " " + it.where + " " + it.keys).toLowerCase();
  if (!words.every((w) => all.includes(w))) return -1;
  if (label === q) return 5;
  if (label.startsWith(q)) return 3;
  if (words.every((w) => startsWord(label, w))) return 2;
  // A word found only inside another word ("lock" in "clockwise") ranks below a real match in the search terms.
  return words.every((w) => startsWord(all, w)) ? 1 : 0.5;
}
function renderCommands() {
  const q = cmdInput.value.trim().toLowerCase(),
    intent = commandIntent(q), words = intent.words;
  cmdShown = cmdItems
    .filter(it => !intent.guide || it.reveal)
    .filter(it => intent.desired === null || it.set)
    .map((it, i) => ({ it, i, s: words.length ? scoreCommand(it, words, intent.terms) : 0 }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s || Number(b.it.tool === TOOL) - Number(a.it.tool === TOOL) || a.i - b.i)
    .slice(0, 14)
    .map((x) => x.it);
  cmdPick = Math.min(cmdPick, Math.max(0, cmdShown.length - 1));
  cmdList.innerHTML = cmdShown.length
    ? cmdShown
        .map((it, i) => {
          const st_ = it.state ? (it.state() ? " · on" : " · off") : "";
          const adv = it.adv && uiMode() === "simple" ? " · Advanced" : "";
          const verb = intent.guide ? "Show where: " : intent.desired !== null ? (intent.desired ? "Show: " : "Hide: ") : "";
          return `<li role="option" id="cmd${i}" data-i="${i}" aria-selected="${i === cmdPick}" class="${i === cmdPick ? "on" : ""}"><span>${verb}${esc(it.label)}</span><span class="m">${esc(it.where)}${st_}${adv}</span></li>`;
        })
        .join("")
    : `<li class="m">Nothing matches "${esc(cmdInput.value)}".</li>`;
  cmdInput.setAttribute("aria-activedescendant", cmdShown.length ? "cmd" + cmdPick : "");
}
function runCommand(i) {
  const it = cmdShown[i];
  if (!it) return;
  closeCommands();
  const intent = commandIntent(cmdInput.value);
  if (intent.guide && it.reveal) it.reveal();
  else if (intent.desired !== null && it.set) it.set(intent.desired);
  else it.run();
  const msg = it.where + ": " + it.label + (intent.desired !== null ? (intent.desired ? " on" : " off") : "");
  // Advanced controls still run in Simple mode; say where to see them.
  if (it.adv && uiMode() === "simple" && !(intent.guide && it.reveal)) status(msg + " · an Advanced control: switch to Advanced in the top bar (or search \"where is " + it.label + "\") to see it.");
  else if (!(intent.guide && it.reveal && it.adv)) status(msg);
}
function openCommands() {
  closeMenus();
  cmdItems = buildCommands();
  cmdInput.value = "";
  cmdPick = 0;
  renderCommands();
  cmdBox.hidden = false;
  cmdInput.focus();
}
function closeCommands() {
  cmdBox.hidden = true;
}
cmdInput.oninput = () => {
  cmdPick = 0;
  renderCommands();
};
cmdInput.onkeydown = (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const n = cmdShown.length;
    if (n) cmdPick = (cmdPick + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
    renderCommands();
    $("cmd" + cmdPick)?.scrollIntoView({ block: "nearest" });
  } else if (e.key === "Enter") {
    e.preventDefault();
    runCommand(cmdPick);
  } else if (e.key === "Escape") {
    e.stopPropagation();
    closeCommands();
  }
};
cmdList.onclick = (e) => {
  const li = e.target.closest("[data-i]");
  if (li) runCommand(+li.dataset.i);
};
cmdBox.addEventListener("click", (e) => {
  if (e.target === cmdBox) closeCommands();
});
$("cmdOpen").onclick = openCommands;
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === "k" || e.key === "K")) {
    e.preventDefault();
    cmdBox.hidden ? openCommands() : closeCommands();
  }
});
