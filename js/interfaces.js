/* Interfaces and preamps (Gear › Interfaces; BACKLOG B-new).
   - Built-in units, plus interfaces imported from a file or pasted text made with the "add an interface" prompt
     (IFACE_PROMPT below; the same text is in docs/prompts/add-interface.md).
   - The patch order: which units, in which order, make up inputs 1…N. Track numbers, preamp names ("ADA #2 ch3"),
     the channel list and the stage plot all follow it. The default is the fieldhouse rig: D8 (ch 8 dead) + 3 × ADA8000.
   Everything lives in the layout's inventory (st.inv), like the rest of Gear: imported units travel with the layout file. */
const IFACE_FORMAT = "rectoolbox.interface/1";
const IFACE_KINDS = ["mic", "line", "instrument", "adat", "spdif", "aes", "madi", "dante", "avb", "usb", "other"];
const BUILTIN_IFACES = {
  d8: { name: "Behringer DigiMax D8", label: "DigiMax D8", short: "D8", preamps: 8, dead: [8], builtin: 1 },
  ada: { name: "Behringer ADA8000", label: "ADA8000", short: "ADA", preamps: 8, builtin: 1 },
  basic2: { name: "2-channel USB interface", label: "USB interface", short: "USB", preamps: 2, builtin: 1 },
  dig: { name: "RME Digiface USB", label: "Digiface USB", short: "Digiface", preamps: 0, builtin: 1 },
};
const DEFAULT_RIG = ["d8", "ada", "ada", "ada"];

function ifaceDef(id) {
  return BUILTIN_IFACES[id] || (inv().ifaces || []).find((x) => x.id === id) || null;
}
function rigList() {
  const I = inv();
  return (Array.isArray(I.rig) ? I.rig : DEFAULT_RIG).filter(ifaceDef);
}
/* Every input in patch order: { t, idx (unit position, 1-based), input, id, label, short, dead }. */
function legacyRigInputs() {
  const rig = rigList(),
    total = {},
    seen = {},
    out = [];
  rig.forEach((id) => (total[id] = (total[id] || 0) + 1));
  let t = 1;
  rig.forEach((id, idx) => {
    const d = ifaceDef(id);
    seen[id] = (seen[id] || 0) + 1;
    const num = total[id] > 1 ? ` #${seen[id]}` : "";
    for (let i = 1; i <= d.preamps; i++)
      out.push({ t: t++, idx: idx + 1, input: i, id, label: (d.label || d.name) + num, short: (d.short || d.model || d.name) + num, dead: (d.dead || []).includes(i) });
  });
  return out;
}

function rigInputs() {
  if (!st.interfaceMapping) return legacyRigInputs();
  return evaluateInterfaceMapping(st.interfaceMapping).inputs;
}

/* Layout-owned connection plan. Its device IDs, unlike patch-order positions, survive reordering.
   The draft is deliberately outside st until Apply; saved layouts without a plan remain unchanged. */
let interfaceDraft = null, interfaceDraftOwner = null;
const interfaceId = () => "device-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
function interfaceDevice(model, name) {
  const d = ifaceDef(model);
  const lineCount = (d.inputs || []).filter(x => x.kind === 'line').reduce((n, x) => n + x.count, 0);
  const instrumentCount = (d.inputs || []).filter(x => x.kind === 'instrument').reduce((n, x) => n + x.count, 0);
  return { id: interfaceId(), model, name: name || d.label || d.name, mode: "none", kind: d.preamps ? "mic" : lineCount ? "line" : "instrument", count: d.preamps || lineCount || instrumentCount, first: "", output: "", port: "", capacity: "", confirmed: false, labels: "", sourceChannels: "", disabled: "" };
}
function newInterfaceDraft() {
  const seen = {}, totals = {};
  rigList().forEach(id => totals[id] = (totals[id] || 0) + 1);
  const devices = rigList().map(id => {
    const d = ifaceDef(id), n = (seen[id] = (seen[id] || 0) + 1);
    return interfaceDevice(id, (d.label || d.name) + (totals[id] > 1 ? ` #${n}` : ""));
  });
  return { version: 1, socketPolicyVersion: 1, host: "", sampleRate: "", devices };
}
function evaluateInterfaceMapping(plan) {
  const errors = [], notices = [], inputs = [];
  if (!plan || plan.version !== 1 || !Array.isArray(plan.devices) || plan.devices.length > 128)
    return { errors: ["This connection plan is not supported."], notices, inputs };
  const devices = plan.devices, ids = new Set(), tracks = new Map(), ports = new Set(), sources = new Set(), outputs = new Set();
  const host = devices.find(d => d && d.id === plan.host);
  if (!host || !ifaceDef(host.model)) errors.push("Select a receiving interface in this layout.");
  const rate = Number(plan.sampleRate);
  if (!Number.isInteger(rate) || rate < 8000 || rate > 768000) errors.push("Enter the session sample rate in Hz.");
  const hostDef = host && ifaceDef(host.model);
  if (hostDef?.sampleRates && !hostDef.sampleRates.includes(rate)) errors.push("The receiver's saved specifications do not list this sample rate.");
  devices.forEach((device, idx) => {
    const d = device;
    if (!d || typeof d.id !== "string" || !d.id || ids.has(d.id)) { errors.push("Each device needs a unique identity."); return; }
    ids.add(d.id);
    const def = ifaceDef(d.model), name = String(d.name || "").trim();
    if (!def) { errors.push(`${name || "Device"}: its model is no longer available.`); return; }
    if (!name || name.length > 80) { errors.push("Each device needs a name of at most 80 characters."); return; }
    const connections = [d, ...(Array.isArray(d.connections) ? d.connections : [])];
    const kinds = new Set(connections.filter(c => c && c.mode !== 'none').map(c => c.kind));
    const counts = {mic: def.preamps || 0, line: 0, instrument: 0};
    (def.inputs || []).forEach(x => { if (x.kind === 'line' || x.kind === 'instrument') counts[x.kind] += x.count; });
    if (String(device.instrumentInputs ?? '').trim()) {
      const n = Number(device.instrumentInputs);
      if (!Number.isInteger(n) || n < 0 || n > 128) errors.push(`${name}: confirmed instrument input count must be 0–128.`);
      else counts.instrument = n;
      if (device.socketConfirmed !== true) errors.push(`${name}: confirm the instrument input count and shared socket configuration.`);
    }
    const groups = new Map(), usedGroups = new Map(), topology = String(device.socketGroups || '').trim();
    const needsTopology = kinds.size > 1 || kinds.has('instrument');
    if (needsTopology && (plan.socketPolicyVersion === 1 || kinds.has('instrument')) && (device.socketConfirmed !== true || !topology))
      errors.push(`${name}: describe shared sockets or enter none, and confirm the socket configuration.`);
    if (topology && device.socketConfirmed !== true) errors.push(`${name}: confirm the shared socket configuration.`);
    if (topology && topology.toLowerCase() !== 'none') topology.split(';').forEach((group, index) => {
      const members = group.split('=').map(x => x.trim().toLowerCase()), valid = members.length >= 2 && new Set(members).size === members.length;
      if (!valid) { errors.push(`${name}: each shared socket group needs at least two different entries.`); return; }
      members.forEach(member => {
        const match = /^(mic|line|instrument):([1-9]\d*)$/.exec(member);
        if (!match || Number(match[2]) > counts[match[1]] || groups.has(member)) errors.push(`${name}: invalid or repeated shared socket entry ${member}.`);
        else groups.set(member, index);
      });
    });
    connections.forEach(c => {
    if (!c || typeof c !== "object" || Array.isArray(c)) { errors.push(`${name}: invalid connection.`); return; }
    const receiverId = c.receiver || plan.host, receiver = devices.find(x => x && x.id === receiverId), receiverDef = receiver && ifaceDef(receiver.model);
    const d = Object.assign({}, device, c, {id: device.id, model: device.model, name: device.name});
    if (d.mode === "none") { if (d.id !== receiverId || def.preamps) notices.push(`${name}: no connection selected; its inputs are unassigned.`); return; }
    if (!["direct", "digital"].includes(d.mode)) { errors.push(`${name}: unsupported connection.`); return; }
    if (d.mode === "direct" && d.id !== receiverId) errors.push(`${name}: direct inputs must belong to the selected receiver.`);
    if (d.mode === "digital" && d.id === receiverId) errors.push(`${name}: the receiver cannot connect to itself.`);
    if (!receiverDef) errors.push(`${name}: select a receiving interface in this layout.`);
    else if (receiverDef.sampleRates && !receiverDef.sampleRates.includes(rate)) errors.push(`${name}: receiver specifications do not list this sample rate.`);
    if (!["mic", "line", "instrument"].includes(d.kind)) errors.push(`${name}: choose mic, line or instrument inputs.`);
    const available = counts[d.kind] || 0;
    const count = Number(d.count), first = Number(d.first);
    if (!Number.isInteger(count) || count < 1 || count > available || count > 128) { errors.push(`${name}: channel count exceeds its saved ${d.kind} inputs.`); return; }
    const dawChannels = String(d.dawChannels || "").trim() ? String(d.dawChannels).split(",").map(x => Number(x.trim())) : Array.from({length: count}, (_, i) => first + i);
    if (dawChannels.length !== count || dawChannels.some(x => !Number.isInteger(x) || x < 1 || x > 512) || new Set(dawChannels).size !== count) { errors.push(`${name}: enter unique DAW input numbers (1–512), one per channel, or a valid first DAW input.`); return; }
    if (def.sampleRates && !def.sampleRates.includes(rate)) errors.push(`${name}: its saved specifications do not list this sample rate.`);
    if (d.mode === "digital") {
      const port = String(d.port || "").trim().toLowerCase(), capacity = Number(d.capacity);
      if (!String(d.output || '').trim()) errors.push(`${name}: enter the source digital output.`);
      if (!port) errors.push(`${name}: enter the receiving port.`);
      else if (ports.has(receiverId + "|" + port)) errors.push(`${name}: receiving port ${d.port} is already used.`);
      else ports.add(receiverId + "|" + port);
      const outputKey = device.id + "|" + String(d.output || "").trim().toLowerCase();
      if (String(d.output || "").trim() && outputs.has(outputKey)) errors.push(`${name}: source digital output ${d.output} is already used.`);
      else outputs.add(outputKey);
      if (!Number.isInteger(capacity) || capacity < 1 || capacity > 128 || count > capacity || d.confirmed !== true)
        errors.push(`${name}: confirm the actual port capacity at this sample rate; it must cover the selected channels.`);
    }
    const labels = String(d.labels || "").trim() ? String(d.labels).split(",").map(x => x.trim()) : [];
    if (labels.length && (labels.length !== count || labels.some(x => !x || x.length > 80))) errors.push(`${name}: enter one DAW label per channel, separated by commas, or leave labels blank.`);
    const sourceChannels = String(d.sourceChannels || '').trim() ? String(d.sourceChannels).split(',').map(x => Number(x.trim())) : Array.from({length: count}, (_, i) => i + 1);
    if (sourceChannels.length !== count || sourceChannels.some(x => !Number.isInteger(x) || x < 1 || x > available) || new Set(sourceChannels).size !== count) errors.push(`${name}: source channels must be unique input numbers within the device, one per mapped DAW input.`);
    const disabled = String(d.disabled || '').trim() ? String(d.disabled).split(',').map(x => Number(x.trim())) : [];
    if (disabled.some(x => !Number.isInteger(x) || !sourceChannels.includes(x)) || new Set(disabled).size !== disabled.length) errors.push(`${name}: disabled inputs must be unique numbers from its mapped source channels.`);
    for (let n = 1; n <= count; n++) {
      const t = dawChannels[n - 1], source = sourceChannels[n - 1];
      const group = groups.get(d.kind + ':' + source);
      if (group !== undefined) {
        if (usedGroups.has(group)) errors.push(`${name}: shared socket group is assigned more than once (${usedGroups.get(group)} and ${d.kind}:${source}).`);
        else usedGroups.set(group, d.kind + ':' + source);
      }
      const sourceKey = device.id + "|" + d.kind + "|" + source;
      if (sources.has(sourceKey)) errors.push(`${name}: source ${d.kind} input ${source} is already assigned.`);
      else sources.add(sourceKey);
      if (tracks.has(t)) errors.push(`DAW input ${t} is assigned to both ${tracks.get(t)} and ${name}.`);
      else tracks.set(t, name);
      inputs.push({ t, idx: idx + 1, input: source, id: d.model, instanceId: d.id, label: name, short: name,
        dead: d.kind === "mic" && (def.dead || []).includes(source), disabled: disabled.includes(source), kind: d.kind, mic: d.kind === "mic", host: receiver?.name || "", dawLabel: labels[n - 1] || "", output: d.mode === "digital" ? d.output : "", port: d.mode === "digital" ? d.port : "" });
    }
    });
  });
  if (!inputs.length) errors.push("Map at least one input before applying.");
  // A malformed or conflicting saved plan must never silently allocate a potentially wrong channel.
  return { errors, notices, inputs: errors.length ? [] : inputs.sort((a, b) => a.t - b.t) };
}

/* ---- import ---- */
const IFACE_PROMPT = `I want to add an audio interface or mic preamp to Rec Toolbox, a planner for recording live ensembles.
Brand and model: [TYPE THE BRAND AND MODEL NUMBER HERE]

Look up the manufacturer's published specifications (product page or manual) for that exact model and reply with one
JSON object in this format, then a short check list. Nothing else.

{
  "format": "rectoolbox.interface/1",
  "brand": "Behringer",
  "model": "ADA8000",
  "preamps": 8,
  "inputs": [{ "kind": "mic", "count": 8 }, { "kind": "adat", "count": 1 }],
  "phantom": "global",
  "pads": "none",
  "sampleRates": [44100, 48000],
  "expansion": "ADAT out to an interface's optical input",
  "deadInputs": [],
  "source": "https://www.behringer.com/..."
}

Fields:
- preamps: how many microphones it can take at once (XLR or combo inputs with a mic preamp).
- inputs: every physical input type and how many; kind is one of mic, line, instrument, adat, spdif, aes, madi, dante,
  avb, usb, other. Count an ADAT or S/PDIF port as 1.
- phantom: "per channel", "per group", "global" or "none". pads: "per channel", "some channels" or "none".
- sampleRates: the supported rates in Hz. expansion: how more inputs can be added, or "none".
- deadInputs: leave empty (the owner fills in broken channels).
- source: the page you used.

Rules: use only the manufacturer's numbers; if something isn't published, use null and say so in the check list.
Plain JSON (no comments, no trailing commas). After the JSON, write "Please check:" and up to five things the owner
should confirm on the unit itself.`;

/* Find the JSON object in a file or a pasted AI reply and check it. Returns { unit } or { errors }. */
function parseIface(text) {
  const errors = [],
    a = String(text || "").indexOf("{"),
    b = String(text || "").lastIndexOf("}");
  if (a < 0 || b < a) return { errors: ["No JSON object found. Paste the whole reply, or choose the .json file."] };
  let o;
  try {
    o = JSON.parse(text.slice(a, b + 1));
  } catch (e) {
    return { errors: ["The JSON can't be read: " + e.message + ". Ask the AI for plain JSON without comments."] };
  }
  const str = (v, max = 80) => typeof v === "string" && v.trim() && v.length <= max;
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  if (o.format !== IFACE_FORMAT) errors.push(`"format" must be "${IFACE_FORMAT}".`);
  if (!str(o.brand)) errors.push('"brand" is missing.');
  if (!str(o.model)) errors.push('"model" is missing.');
  if (!int(o.preamps, 0, 128)) errors.push('"preamps" must be a whole number from 0 to 128.');
  if (!Array.isArray(o.inputs) || !o.inputs.length) errors.push('"inputs" must list at least one input type.');
  else
    o.inputs.forEach((x, i) => {
      if (!x || !IFACE_KINDS.includes(x.kind)) errors.push(`inputs[${i}].kind must be one of ${IFACE_KINDS.join(", ")}.`);
      if (!x || !int(x.count, 1, 256)) errors.push(`inputs[${i}].count must be a whole number from 1 to 256.`);
    });
  const dead = o.deadInputs == null ? [] : o.deadInputs;
  if (!Array.isArray(dead) || dead.some((n) => !int(n, 1, o.preamps || 0))) errors.push('"deadInputs" must be input numbers within the preamps.');
  if (o.sampleRates != null && (!Array.isArray(o.sampleRates) || o.sampleRates.some((r) => !int(r, 8000, 768000)))) errors.push('"sampleRates" must be rates in Hz, e.g. [44100, 48000].');
  if (errors.length) return { errors };
  const opt = (v) => (v == null ? null : String(v).slice(0, 120)),
    src = typeof o.source === "string" && /^https?:\/\//.test(o.source) ? o.source.slice(0, 300) : null,
    name = `${o.brand.trim()} ${o.model.trim()}`;
  return {
    unit: {
      id: "u:" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
      label: o.model.trim(),
      short: o.model.trim().slice(0, 14),
      preamps: o.preamps,
      dead: dead.slice(),
      inputs: o.inputs.map((x) => ({ kind: x.kind, count: x.count })),
      phantom: opt(o.phantom),
      pads: opt(o.pads),
      sampleRates: o.sampleRates || null,
      expansion: opt(o.expansion),
      source: src,
      checks: (String(text).split(/please check:?/i)[1] || "").trim().slice(0, 600),
    },
  };
}
function addIface(unit) {
  const I = inv();
  I.ifaces = I.ifaces || [];
  const at = I.ifaces.findIndex((x) => x.id === unit.id);
  if (at >= 0) I.ifaces[at] = unit;
  else I.ifaces.push(unit);
}

let interfaceReviewed = false;
function interfaceEditor() {
  if (interfaceDraftOwner !== st) { interfaceDraft = null; interfaceDraftOwner = st; interfaceReviewed = false; }
  // A redraw may follow changes elsewhere in the layout, so an earlier preview is no longer authoritative.
  interfaceReviewed = false;
  let h = invHead("Connection mapping", "Optional: map physical inputs to the receiver's DAW inputs. Existing patch numbering stays in use until you review and apply a plan.");
  h += `<p class="m">${st.interfaceMapping ? "Connection mapping is active. Patch order below is retained for the legacy numbering." : "Legacy patch numbering is active."} Multiple receivers and connections are supported. Digital port capacity must be confirmed for the actual devices and sample rate; socket details and analog/digital output exclusivity are not inferred.</p>`;
  if (!interfaceDraft) {
    const problems = st.interfaceMapping ? evaluateInterfaceMapping(st.interfaceMapping).errors : [];
    return h + (problems.length ? `<p class="err">The saved mapping is unavailable; its channels are unassigned: ${esc(problems.join('; '))}</p>` : '') + `<button id="mapEdit">${st.interfaceMapping ? "Edit connection mapping" : "Set up connection mapping"}</button>${st.interfaceMapping ? ' <button id="mapLegacy">Return to patch-order numbering</button>' : ''}`;
  }
  const p = interfaceDraft, options = [...Object.entries(BUILTIN_IFACES), ...(inv().ifaces || []).map(x => [x.id, x])];
  h += `<div class="row"><label>Receiving interface <select id="mapHost" aria-label="Receiving interface"><option value="">Select receiver</option>${p.devices.map(d => `<option value="${esc(d.id)}"${d.id === p.host ? " selected" : ""}>${esc(d.name)}</option>`).join("")}</select></label> <label>Sample rate (Hz) <input id="mapRate" aria-label="Connection sample rate in Hz" type="number" min="8000" max="768000" value="${esc(String(p.sampleRate))}"></label></div>`;
  h += `<p class="m">Add the receiver if it is not in the patch order. Give identical units distinct names. For mixed socket types or instrument inputs, describe the shared sockets and confirm the configuration. Use mic:1=line:1=instrument:1; mic:2=line:2, or enter none if no sockets share a channel. Optionally list source and DAW input numbers in their actual order. Each connection can select its receiver.</p>`;
  p.devices.forEach((device, i) => {
    const connections = [device, ...(device.connections || [])];
    connections.forEach((d, ci) => {
    const field = (key, label, type = "text", extra = "") => `<label>${label} <input data-map-index="${i}" data-map-connection="${ci}" data-map-field="${key}" aria-label="${esc(label + ' for device ' + (i + 1))}" type="${type}" value="${esc(String(d[key] ?? ''))}" ${extra}></label>`;
    h += `<fieldset class="ifCard"><legend>${esc(device.name)} · connection ${ci + 1} · ${esc(ifaceDef(device.model)?.name || 'missing model')}</legend><div class="row">${ci === 0 ? field('name','Device name','text','maxlength="80"') : ''} <label>Receiver <select data-map-index="${i}" data-map-connection="${ci}" data-map-field="receiver" aria-label="Receiver for device ${i + 1} connection ${ci + 1}"><option value="">Default receiver</option>${p.devices.map(x => `<option value="${esc(x.id)}"${d.receiver === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label> <label>Connection <select data-map-index="${i}" data-map-connection="${ci}" data-map-field="mode" aria-label="Connection for device ${i + 1}">${[['none','Not connected'],['direct','Receiver onboard'],['digital','Digital to receiver']].map(([v,l])=>`<option value="${v}"${d.mode === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label> <label>Socket type <select data-map-index="${i}" data-map-connection="${ci}" data-map-field="kind" aria-label="Socket type for device ${i + 1}"><option value="mic"${d.kind === 'mic' ? ' selected' : ''}>Mic</option><option value="line"${d.kind === 'line' ? ' selected' : ''}>Line</option><option value="instrument"${d.kind === 'instrument' ? ' selected' : ''}>Instrument</option></select></label></div>`;
    if (ci === 0) h += `<div class="row"><label>Instrument input count (optional override) <input data-map-device-field="instrumentInputs" data-map-index="${i}" aria-label="Instrument input count for device ${i + 1}" type="number" min="0" max="128" value="${esc(String(device.instrumentInputs ?? ''))}"></label> <label>Shared socket groups <input data-map-device-field="socketGroups" data-map-index="${i}" aria-label="Shared socket groups for device ${i + 1}" type="text" maxlength="2048" value="${esc(String(device.socketGroups || ''))}" placeholder="mic:1=line:1; mic:2=instrument:1, or none"></label> <label><input type="checkbox" data-map-device-field="socketConfirmed" data-map-index="${i}" aria-label="Confirm socket configuration for device ${i + 1}"${device.socketConfirmed ? ' checked' : ''}> I confirmed the instrument count and shared socket configuration for this device</label></div>`;
    h += `<div class="row">${field('count','Number of channels','number','min="1" max="128"')} ${field('first','First DAW input','number','min="1" max="512"')} ${field('output','Source digital output')} ${field('port','Receiving digital port')} ${field('capacity','Confirmed port capacity','number','min="1" max="128"')}</div>`;
    h += `<div class="row"><label><input type="checkbox" data-map-index="${i}" data-map-connection="${ci}" data-map-field="confirmed" aria-label="Confirm capacity for device ${i + 1}"${d.confirmed ? ' checked' : ''}> I confirmed this port capacity for these devices at the selected sample rate</label></div><div class="row">${field('dawChannels','DAW input numbers in source order (optional)','text','maxlength="2048"')} ${field('sourceChannels','Source input numbers in DAW order (optional)','text','maxlength="512"')} ${field('disabled','Disabled source input numbers (optional)','text','maxlength="512"')} ${field('labels','DAW input labels, comma separated','text','maxlength="1024"')}</div><div class="row">${ci ? `<button data-map-action="removeConnection" data-map-index="${i}" data-map-connection="${ci}" aria-label="Remove connection ${ci + 1} from ${esc(device.name)}">Remove connection</button>` : `<button data-map-action="addConnection" data-map-index="${i}" aria-label="Add connection to ${esc(device.name)}">Add connection</button>`} <button data-map-action="up" data-map-index="${i}" aria-label="Move ${esc(d.name)} up"${i ? '' : ' disabled'}>↑</button><button data-map-action="down" data-map-index="${i}" aria-label="Move ${esc(d.name)} down"${i < p.devices.length - 1 ? '' : ' disabled'}>↓</button><button data-map-action="remove" data-map-index="${i}" aria-label="Remove ${esc(d.name)} from connection plan">Remove</button></div></fieldset>`;
    });
  });
  h += `<div class="row"><label>Device to add <select id="mapAddModel" aria-label="Device to add to connection plan">${options.map(([id,d])=>`<option value="${esc(id)}">${esc(d.name)}</option>`).join('')}</select></label><button id="mapAdd">Add device</button></div><div class="row"><button id="mapPreview">Preview mapping</button><button id="mapApply"${interfaceReviewed ? '' : ' disabled'}>Apply reviewed mapping</button><button id="mapCancel">Cancel editing</button></div><div id="mapPreviewResult" aria-live="polite"></div>`;
  return h;
}
function interfacePreview() {
  const box = $("mapPreviewResult"), result = evaluateInterfaceMapping(interfaceDraft);
  if (!box) return;
  if (result.errors.length) {
    box.innerHTML = `<p class="err">Resolve these issues before applying:</p><ul>${result.errors.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
    interfaceReviewed = false; $("mapApply").disabled = true; return;
  }
  const live = result.inputs.filter(x => !x.dead && !x.disabled && x.mic), d8 = live.filter(x => x.id === 'd8').map(x=>x.t), other = live.filter(x=>x.id !== 'd8').map(x=>x.t), projected = {};
  st.mics.slice().sort((a,b) => (MODELS[a.model].pre === MODELS[b.model].pre ? 0 : MODELS[a.model].pre === 'D8' ? -1 : 1)).forEach(m => {
    const pool = MODELS[m.model].pre === 'D8' ? d8 : other;
    projected[m.id] = Array.from({length: MODELS[m.model].ch || 1}, () => pool.shift() ?? (pool === d8 ? other.shift() : undefined) ?? null);
  });
  const rows = st.mics.map(m=>`<tr><td>${esc(micName(m))}</td><td>${esc((res.track[m.id] || []).map(x=>x ?? 'unassigned').join(', '))}</td><td>${esc(projected[m.id].map(x=>x ?? 'unassigned').join(', '))}</td></tr>`).join('');
  box.innerHTML = `<p>Review the physical input and receiving DAW input for each channel. Blank labels mean the device's DAW label is unknown.</p>${result.notices.length ? `<ul>${result.notices.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>` : ''}<table><tr><th>Plug into</th><th>Source output</th><th>Receiver / port</th><th>DAW input</th><th>DAW label</th><th>Availability</th></tr>${result.inputs.map(x=>`<tr><td>${esc(x.label)} ${esc(x.kind || (x.mic ? 'mic' : 'line'))} ${x.input}</td><td>${esc(x.output || 'onboard')}</td><td>${esc(x.host)}${x.port ? ' / ' + esc(x.port) : ' / onboard'}</td><td>${x.t}</td><td>${esc(x.dawLabel || 'unknown')}</td><td>${x.dead ? 'Dead' : x.disabled ? 'Disabled' : x.mic ? 'Available for mics' : x.kind === 'instrument' ? 'Instrument only' : 'Line only'}</td></tr>`).join('')}</table><h4>Microphone assignments</h4><table><tr><th>Mic</th><th>Current input</th><th>Proposed input</th></tr>${rows || '<tr><td colspan="3">No microphones in this layout.</td></tr>'}</table>`;
  interfaceReviewed = true; $("mapApply").disabled = false;
}
function bindInterfaceEditor() {
  const redraw = () => { $("ivIface").innerHTML = ifaceSection(inv(), Object.values(res.track).flat().filter(x=>x)); bindIfaceSection(); };
  if ($("mapEdit")) $("mapEdit").onclick = () => { interfaceDraft = st.interfaceMapping ? clone(st.interfaceMapping) : newInterfaceDraft(); interfaceDraft.socketPolicyVersion = 1; interfaceDraftOwner = st; interfaceReviewed = false; redraw(); };
  if ($("mapLegacy")) $("mapLegacy").onclick = () => { try { saveLayoutSnapshot('Before returning to patch-order numbering'); } catch(e) { status('Could not save the restore point: ' + e.message); return; } delete st.interfaceMapping; draw(true); status('Patch-order numbering restored. Undo or Saved layouts can restore the connection mapping.'); };
  if (!interfaceDraft) return;
  const changed = () => { interfaceReviewed = false; if ($("mapApply")) $("mapApply").disabled = true; if ($("mapPreviewResult")) $("mapPreviewResult").textContent = 'Changes made. Preview again before applying.'; };
  $("mapHost").onchange = e => { interfaceDraft.host = e.target.value; interfaceDraft.devices.forEach(d => [d, ...(d.connections || [])].forEach(c => c.confirmed = false)); document.querySelectorAll('[data-map-field="confirmed"]').forEach(x=>x.checked=false); changed(); };
  $("mapRate").onchange = e => { interfaceDraft.sampleRate = e.target.value; interfaceDraft.devices.forEach(d => [d, ...(d.connections || [])].forEach(c => c.confirmed = false)); document.querySelectorAll('[data-map-field="confirmed"]').forEach(x=>x.checked=false); changed(); };
  document.querySelectorAll('[data-map-device-field]').forEach(el => el.onchange = () => { const d = interfaceDraft.devices[+el.dataset.mapIndex], key = el.dataset.mapDeviceField; d[key] = el.type === 'checkbox' ? el.checked : el.value; if (key === 'socketGroups' || key === 'instrumentInputs') { d.socketConfirmed = false; const check = document.querySelector(`[data-map-index="${el.dataset.mapIndex}"][data-map-device-field="socketConfirmed"]`); if (check) check.checked = false; } changed(); });
  document.querySelectorAll('[data-map-field]').forEach(el => el.onchange = () => { const device = interfaceDraft.devices[+el.dataset.mapIndex], ci = +el.dataset.mapConnection || 0, d = ci ? device.connections[ci - 1] : device, key = el.dataset.mapField; d[key] = el.type === 'checkbox' ? el.checked : el.value; if (['output','port','capacity','mode','receiver'].includes(key)) { d.confirmed = false; const check = document.querySelector(`[data-map-index="${el.dataset.mapIndex}"][data-map-connection="${ci}"][data-map-field="confirmed"]`); if(check) check.checked = false; } changed(); });
  document.querySelectorAll('[data-map-action]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.mapIndex, a=b.dataset.mapAction, ds=interfaceDraft.devices; if(a==='addConnection') { const d=ds[i]; (d.connections ||= []).push({mode:'none',kind:d.kind,count:d.count,first:'',output:'',port:'',capacity:'',confirmed:false,receiver:'',labels:'',sourceChannels:'',disabled:'',dawChannels:''}); } else if(a==='removeConnection') { ds[i].connections.splice(+b.dataset.mapConnection-1,1); } else if(a==='remove') { const removed=ds.splice(i,1)[0]; if(interfaceDraft.host===removed.id) interfaceDraft.host=''; } else { const j=i+(a==='up' ? -1 : 1); if(j>=0 && j<ds.length) [ds[i],ds[j]]=[ds[j],ds[i]]; } interfaceReviewed=false; redraw(); });
  $("mapAdd").onclick=()=>{ interfaceDraft.devices.push(interfaceDevice($("mapAddModel").value)); interfaceReviewed=false; redraw(); };
  $("mapPreview").onclick=interfacePreview;
  $("mapCancel").onclick=()=>{ interfaceDraft=null; interfaceReviewed=false; redraw(); };
  $("mapApply").onclick=()=>{ if(!interfaceReviewed || evaluateInterfaceMapping(interfaceDraft).errors.length) return; try { saveLayoutSnapshot('Before applying interface connection mapping'); } catch(e) { $("mapPreviewResult").textContent = 'Could not save the restore point: ' + e.message; return; } st.interfaceMapping=clone(interfaceDraft); interfaceDraft=null; interfaceReviewed=false; draw(true); status('Connection mapping applied. Use Undo or Saved layouts to restore the previous layout.'); };
}

/* ---- Gear › Interfaces ---- */
function ifaceSection(I, used) {
  const rig = rigList(),
    ins = legacyRigInputs(),
    usedBy = (idx) => ins.filter((x) => x.idx === idx && used.includes(x.t)).length,
    live = (idx) => ins.filter((x) => x.idx === idx && !x.dead).length;
  let h = interfaceEditor() + invHead("Patch order", "Legacy numbering: which units make up inputs 1, 2, 3…. This order is used when connection mapping is not active.");
  h += `<p class="m">Only microphone preamp inputs are numbered here. Other listed inputs, including line and ADAT, are not mapped automatically.</p>`;
  h += `<table class="ifRig"><tr><th>#</th><th>Unit</th><th>Inputs</th><th>${st.interfaceMapping ? 'Legacy capacity' : 'In use'}</th><th></th></tr>`;
  rig.forEach((id, i) => {
    const r = ins.filter((x) => x.idx === i + 1),
      dead = r.filter((x) => x.dead).map((x) => x.input);
    h += `<tr><td>${i + 1}</td><td>${esc(r[0] ? r[0].label : ifaceDef(id).name)}${dead.length ? ` <span class="m">(ch ${dead.join(", ")} dead)</span>` : ""}</td><td>${r.length ? `${r[0].t}–${r[r.length - 1].t}` : "none"}</td><td>${st.interfaceMapping ? live(i + 1) : `${usedBy(i + 1)}/${live(i + 1)}`}</td><td><button class="hb" data-rig="up|${i}" aria-label="Move up"${i ? "" : " disabled"}>↑</button><button class="hb" data-rig="down|${i}" aria-label="Move down"${i < rig.length - 1 ? "" : " disabled"}>↓</button><button class="hb" data-rig="del|${i}" aria-label="Remove from the patch order">✕</button></td></tr>`;
  });
  const opts = [...Object.entries(BUILTIN_IFACES).map(([id, d]) => [id, d.name]), ...(I.ifaces || []).map((u) => [u.id, u.name])];
  h += `</table><div class="row"><select id="rigPick" aria-label="Unit to add">${opts.map(([id, n]) => `<option value="${esc(id)}">${esc(n)}</option>`).join("")}</select><button id="rigAdd">Add to patch order</button><button id="rigReset" title="Restore the starting patch order">Reset to default</button></div>`;
  // owned / added
  const tot = (id) => rig.filter((x) => x === id).length;
  const IF = I.starterPackage ? [["basic2", "2-channel USB interface", 1]] : [
    ["d8", "Behringer DigiMax D8 (ch 8 dead)", 1],
    ["ada", "Behringer ADA8000", 3],
    ["dig", "RME Digiface USB", 1, "4 optical ins"],
    ...(I.ifaces || []).map((u) => [u.id, u.name, 1]),
  ];
  if (I.starterPackage) IF.push(...(I.ifaces || []).map((u) => [u.id, u.name, 1]));
  h += invHead("Interfaces and preamps", "");
  h += `<table><tr><th>Unit</th><th>Owned</th><th>Added</th><th>In patch order</th><th>Notes</th></tr>${IF.map(
    ([id, n, o, u]) => `<tr><td>${esc(n)}</td><td>${o}</td><td>${qtyCtl("ifaceAdd|" + id, I.ifaceAdd[id])}</td><td>${u || tot(id) + " ×"}</td>${gearNoteTd("iface:" + id, n)}</tr>`,
  ).join("")}</table>`;
  // imported
  if ((I.ifaces || []).length) {
    h += invHead("Added from a file", "Specs as the AI found them; check them against the unit.");
    h += (I.ifaces || [])
      .map(
        (u, i) =>
          `<div class="ifCard"><b>${esc(u.name)}</b> · ${u.preamps} mic preamp${u.preamps === 1 ? "" : "s"} · ${u.inputs.map((x) => `${x.count} ${x.kind}`).join(", ")}${u.phantom ? ` · phantom ${esc(u.phantom)}` : ""}${u.sampleRates ? ` · ${u.sampleRates.map((r) => r / 1000).join("/")} kHz` : ""}${
            u.source ? ` · <a href="${esc(u.source)}" target="_blank" rel="noopener">source</a>` : ""
          } <button class="hb" data-ifdel="${i}" aria-label="Remove ${esc(u.name)}">✕</button>${u.source ? ` <button class="hb" data-ifshare="${i}" title="Share this unit's published specs in the shared catalog after review" aria-label="Share ${esc(u.name)} in the shared catalog">Share</button>` : ""}${u.checks ? `<div class="m">Please check: ${esc(u.checks)}</div>` : ""}</div>`,
      )
      .join("");
  }
  h += invHead("Add an interface", "No code changes needed: ask any AI assistant for the unit's specs in Rec Toolbox's format, then add the reply here.");
  h += `<div class="row"><button id="ifPromptCopy">Copy the AI prompt</button><span class="m">Paste it into any AI assistant and fill in the brand and model.</span></div>
<textarea id="ifPaste" rows="4" placeholder="Paste the AI's reply here…" aria-label="AI reply with the interface JSON"></textarea>
<div class="row"><button id="ifPasteAdd">Add from pasted reply</button><label class="m">or <input type="file" id="ifFile" accept=".json,application/json,text/plain" aria-label="Interface file"></label></div><div id="ifErr" class="err" aria-live="polite"></div>`;
  h += invHead("Shared catalog", "Interfaces other people added and had checked. Add one to your gear, or share one of yours (Share, above): it appears for everyone only after it has been reviewed. Needs a connection.");
  h += `<div class="row"><button id="catOpen">Browse the shared catalog</button><span id="catMsg" class="err" aria-live="polite"></span></div><div id="ifCat"></div>`;
  return h;
}
function bindIfaceSection() {
  bindInterfaceEditor();
  const I = inv(),
    setRig = (r) => {
      I.rig = r;
      draw(true);
    };
  document.querySelectorAll("[data-rig]").forEach(
    (b) =>
      (b.onclick = () => {
        const [op, s] = b.dataset.rig.split("|"),
          i = +s,
          r = rigList().slice();
        if (op === "up" && i > 0) [r[i - 1], r[i]] = [r[i], r[i - 1]];
        if (op === "down" && i < r.length - 1) [r[i + 1], r[i]] = [r[i], r[i + 1]];
        if (op === "del") r.splice(i, 1);
        setRig(r);
      }),
  );
  const add = $("rigAdd");
  if (add) add.onclick = () => setRig([...rigList(), $("rigPick").value]);
  const reset = $("rigReset");
  if (reset) reset.onclick = () => setRig(I.starterPackage ? ["basic2"] : DEFAULT_RIG.slice());
  document.querySelectorAll("[data-ifdel]").forEach(
    (b) =>
      (b.onclick = () => {
        const u = I.ifaces[+b.dataset.ifdel];
        I.ifaces.splice(+b.dataset.ifdel, 1);
        I.rig = rigList().filter((id) => id !== u.id);
        draw(true);
        status(`${u.name} removed.`);
      }),
  );
  document.querySelectorAll("[data-ifshare]").forEach(
    (b) =>
      (b.onclick = async () => {
        const u = I.ifaces[+b.dataset.ifshare];
        if (typeof catalogUI !== "object" || !catalogUI.signedIn()) return ($("catMsg").textContent = "Sign in (Account, on the left) to share an interface.");
        if (!confirm(`Share ${u.name} in the shared catalog?

Its published specs (brand, model, inputs, phantom, pads, sample rates, source page) are submitted for review and shown to everyone once approved. Your layout and notes are not shared.`)) return;
        try {
          await catalogUI.share(u);
          $("catMsg").textContent = "";
          status(`${u.name} submitted: it appears for everyone once it has been reviewed.`);
          catalogUI.render($("ifCat"));
        } catch (err) {
          $("catMsg").textContent = err.message || String(err);
        }
      }),
  );
  const catOpen = $("catOpen");
  if (catOpen) catOpen.onclick = () => (typeof catalogUI === "object" ? catalogUI.render($("ifCat")) : ($("catMsg").textContent = "The shared catalog isn't available here."));
  if (typeof catalogUI === "object" && catalogUI.opened("interface")) catalogUI.render($("ifCat"));
  const take = (text) => {
    const r = parseIface(text);
    if (r.errors) {
      $("ifErr").innerHTML = r.errors.map((e) => `<div>${esc(e)}</div>`).join("");
      return;
    }
    addIface(r.unit);
    draw(true);
    status(`${r.unit.name} added: ${r.unit.preamps} mic preamps. Add it to the patch order to use its inputs.`);
  };
  const copy = $("ifPromptCopy");
  if (copy)
    copy.onclick = () =>
      navigator.clipboard
        .writeText(IFACE_PROMPT)
        .then(() => status("AI prompt copied. Paste it into any AI assistant and fill in the brand and model."))
        .catch(() => {
          $("ifPaste").value = IFACE_PROMPT;
          status("Couldn't reach the clipboard; the prompt is in the box below to copy by hand.");
        });
  const paste = $("ifPasteAdd");
  if (paste) paste.onclick = () => take($("ifPaste").value);
  const file = $("ifFile");
  if (file)
    file.onchange = () => {
      const f = file.files && file.files[0];
      if (!f) return;
      if (f.size > 200000) {
        $("ifErr").textContent = "That file is too big for an interface description.";
        return;
      }
      f.text().then(take);
    };
}
