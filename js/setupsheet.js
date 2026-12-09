/* Fieldhouse setup sheet (BACKLOG A1, Tom 2026-11-30): the Stage plot sheet plus what the crew needs on the day,
   printed, each part on its own page: setup order, tape/spike marks, interface map with gain notes, truck prep
   and venue notes (Horton Field House / IPF dome). Built from the current layout; changes nothing.
   Turned on by the "Fieldhouse setup sheet" box in Stage plot (Documents step); prints with the stage plot. */
const SS_VENUES = {
  horton: "Horton Field House: hard, reverberant hall; ceiling height and exact floor size not yet measured. Floor lines (track, courts) vary, so measure every mark from the desk, not from the lines.",
  ipf: "IPF dome: a football field under a dome (turf). The 10-yard lines are usable as reference lines; the layout is expected to be the same as Horton.",
};

function ssMarks() {
  // Every stand and box as feet from the desk: across (left/right on the plot) and along (up/down on the plot).
  const D = st.desk,
    f = (p) => {
      const a = D.v - p.v,
        b = p.u - D.u;
      return `${Math.abs(a).toFixed(0)} ft ${a >= 0 ? "right" : "left"}, ${Math.abs(b).toFixed(0)} ft ${b >= 0 ? "down" : "up"}`;
    },
    rows = [];
  for (const r of inputRows().filter((r) => r.i === 0)) rows.push([`Mic ${(res.track[r.m.id] || []).filter(Boolean).join("/") || "–"}`, `${r.m.model}, ${r.m.h} ft`, f(micPos(r.m))]);
  for (const b of Object.values(st.boxes).filter((b) => b && b.on)) rows.push([esc(b.name), "Snake box", f(b)]);
  return rows.map((r) => `<tr><td>${r[0]}</td><td>${esc(r[1])}</td><td>${r[2]}</td></tr>`).join("");
}

function ssIfaceMap() {
  const used = new Set(inputRows().map((r) => r.t));
  if (st.interfaceMapping) {
    const result = evaluateInterfaceMapping(st.interfaceMapping);
    if (result.errors.length) return `<tr><td colspan="4">Connection mapping unavailable: ${esc(result.errors.join('; '))}</td></tr>`;
    return st.interfaceMapping.devices.map((d, k) => {
      const ins = result.inputs.filter(x => x.instanceId === d.id);
      return `<tr><td>${k + 1}</td><td>${esc(d.name)}</td><td>${ins.length ? ins.map(x => `${esc(x.kind || (x.mic ? 'mic' : 'line'))} ${x.input} → DAW ${x.t}${x.dawLabel ? ' (' + esc(x.dawLabel) + ')' : ''}${x.dead ? ' (dead)' : x.disabled ? ' (disabled)' : ''}`).join(', ') : '—'}</td><td>${ins.length ? `${ins.filter(x => used.has(x.t)).length} used${d.port ? ' · ' + esc(d.port) : ''}` : 'Not connected'}</td></tr>`;
    }).join('');
  }
  return rigList()
    .map((id, k) => {
      const ins = rigInputs().filter((x) => x.idx === k + 1);
      if (!ins.length) {
        const unit = ifaceDef(id);
        return `<tr><td>${k + 1}</td><td>${esc(unit.label || unit.name)}</td><td>—</td><td>No modeled mic inputs</td></tr>`;
      }
      const a = ins[0].t,
        z = ins[ins.length - 1].t,
        dead = ins.filter((x) => x.dead).map((x) => x.input),
        n = ins.filter((x) => used.has(x.t)).length;
      return `<tr><td>${k + 1}</td><td>${esc(ins[0].label)}</td><td>${a}–${z}</td><td>${n} of ${ins.length}${dead.length ? ` (input ${dead.join(", ")} dead: leave blank)` : ""}</td></tr>`;
    })
    .join("");
}

function ssTruck() {
  const have = stockAvail(),
    cab = LENS.filter((L) => have[L] || res.used[L])
      .map((L) => {
        const used=res.used[L] || 0, stock=have[L] || 0;
        const spare=used ? Math.min(stock-used, Math.max(2,Math.ceil(used*0.15))) : 0;
        const bring=used>stock ? '<b class="warn">short</b>' : used ? (spare ? `${spare} spare` : 'no spare in stock') : '–';
        return `<tr><td>${L} ft</td><td>${used}</td><td>${stock}</td><td>${bring}</td></tr>`;
      })
      .join("");
  return `${pullList()}
   <h4>XLR: needed vs stock</h4><table class="spTable"><thead><tr><th>Length</th><th>Needed</th><th>In stock</th><th>Bring</th></tr></thead><tbody>${cab}</tbody></table>
   <h4>Also pack</h4><ul class="ssCheck">${["Interfaces: " + rigList().map((id) => ifaceDef(id).label || ifaceDef(id).name).join(", "), "ADAT/optical cables, power strips, extension cords", "Laptop, power supply, headphones", "Gaffer tape and spike tape (two colours), tape measure (100 ft)", "Spare mic clips and windscreens", "Printed copies of this sheet"]
     .map((x) => `<li>☐ ${esc(x)}</li>`)
     .join("")}</ul>`;
}

function ssSteps() {
  const n = st.mics.length,
    boxes = Object.values(st.boxes).filter((b) => b && b.on).length;
  return [
    ...(stagePlotWarnings().length ? ["Before setup, resolve the shortages and unassigned inputs listed in Check before setup on the stage plot."] : []),
    "Before the band arrives: tape the desk spot, then measure and spike every mark in the table below from the desk.",
    "Set the desk table, power, laptop and interfaces; patch the interfaces in order (interface map).",
    boxes ? `Lay the ${boxes} snake box${boxes > 1 ? "es" : ""} on their marks and run the trunks to the desk.` : "No snake boxes: every mic runs straight to the desk.",
    `Set ${n} stand${n === 1 ? "" : "s"} on their marks at the listed heights; mount the mics (pattern as listed).`,
    "Run XLR by the input list (lengths in the XLR column); tape cables across walkways.",
    "Line check: scratch each mic in input order and confirm it lands on the right DAW track.",
    "Set gain with the band at full volume (see gain notes), then record a test and play it back.",
  ]
    .map((x) => `<li>${x}</li>`)
    .join("");
}

function renderSetupSheet() {
  const sheet = $("spSheet");
  if (!sheet || !res || !$("ssOn").checked) return;
  const venue = $("venue") && SS_VENUES[$("venue").value];
  sheet.insertAdjacentHTML(
    "beforeend",
    `<section class="ssPage"><h3>Setup order</h3><ol class="ssSteps">${ssSteps()}</ol>
   <h3>Tape and spike marks</h3><p class="m">Measured from the centre of the desk, as seen on the plot (top of the plot = "up").</p>
   <table class="spTable"><thead><tr><th>Mark</th><th>What</th><th>From the desk</th></tr></thead><tbody>${ssMarks()}</tbody></table></section>
   <section class="ssPage"><h3>Interface map</h3>
   <table class="spTable"><thead><tr><th>#</th><th>Interface</th><th>Inputs</th><th>Used</th></tr></thead><tbody>${ssIfaceMap()}</tbody></table>
   <h4>Gain notes (starting points)</h4><ul>
    <li>Set gain with the band playing its loudest passage: peaks around −12 dBFS, never over −6 dBFS.</li>
    <li>Turn pads on where the input list says "pad on"; close mics on brass and drums usually need them.</li>
    <li>Match gain within a section so its mics balance; record at 24-bit so low levels are fine.</li>
    <li>If interfaces are digitally linked, select one clock master and check each follower is locked using the connection's clocking method before recording.</li></ul></section>
   <section class="ssPage"><h3>Truck prep</h3>${ssTruck()}
   <h3>Venue notes</h3><ul><li>${esc(SS_VENUES.horton)}</li><li>${esc(SS_VENUES.ipf)}</li></ul>
   ${venue ? `<p class="m">Planner venue setting: ${esc($("venue").selectedOptions[0]?.textContent || $("venue").value)}.</p>` : ""}</section>`,
  );
}

/* Runs after the stage plot renders, so the sheet always follows the layout. */
const ssBaseRender = renderStagePlot;
renderStagePlot = function () {
  ssBaseRender();
  renderSetupSheet();
};
$("ssOn").checked = !!setting("stagePlot.setupSheet");
$("ssOn").addEventListener("change", () => {
  settings.set("stagePlot.setupSheet", $("ssOn").checked);
  renderStagePlot();
});
