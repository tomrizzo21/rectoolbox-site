/* 3D mic models (planner/models/mics/<key>.glb, from Meshy; see BACKLOG A-mic3d) and how each one is used in 3D.
   Coordinates are FRACTIONS of the model's bounding box (0..1 on x, y, z; y is up, +z is the model's front, the side
   Meshy was shown first), so they survive any rescale. Directions are unit-ish vectors in the same frame.
     address  "side" (talk into the side, the "this side toward source" face: LDCs, ribbons), "end" (talk into the tip:
              handhelds, pencils, shotguns, clip-ons), "boundary" (lies on a surface, picks up from above).
     capsule  where the diaphragm sits;  aim  the direction the capsule faces (toward the source).
     rear     true when the back is a live face too (figure-8 ribbons, multi-pattern LDCs).
     mount    where a stand, clip or boom attaches;  mountDir  the direction the stand comes from (out of the mic).
     pivot    for mics with a built-in clamp or clip that tilts: where the hinge is, the hinge axis, and how far it tilts
              in degrees either way from as-shown ({ at, axis, range: [min, max] }). The mic swings about it; the clamp
              stays with the stand.
     db       the Mic database name when it differs from the model's key;  alias  other Mic database names that use this
              model (e609 uses the e906 model, U87 Ai the U87);  noSite  no site copy yet (TLM 103, on hold).
     ok       false until Tom has checked the markers in mic-refs/_compare.html (?meta=1).
   Not yet scaled to a published size (no length in mic-refs/dims.json): ATM350a, e 904, e604, Behringer CM1200, KM1200, TM1200. */
const MIC_MODELS = {
  "AKG C414 XLII": { alias: ["AKG C414B-ULS", "AKG C414 XLS", "AKG C214"], address: "side", capsule: [0.5, 0.8, 0.5], aim: [0, 0, 1], rear: true, mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Neumann TLM 103": { noSite: true, address: "side", capsule: [0.5, 0.78, 0.5], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Neumann U 47 fet": { address: "side", capsule: [0.5, 0.82, 0.5], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Royer R-10": { address: "side", capsule: [0.5, 0.75, 0.5], aim: [0, 0, 1], rear: true, mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Royer R-121": { address: "side", capsule: [0.5, 0.75, 0.5], aim: [0, 0, 1], rear: true, mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Neumann KMS 105": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Shure KSM9": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Shure SM58": { alias: ["Shure Beta 58A"], address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Electro-Voice RE20": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.2, 0.5], mountDir: [0, -1, 0], ok: false },
  "Sennheiser MD 441-U": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.22, 0], mountDir: [0, 0, -1], pivot: { at: [0.5, 0.22, 0], axis: [1, 0, 0], range: [-90, 90] }, ok: false },
  "Sennheiser MKH 416": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.35, 0.5], mountDir: [0, -1, 0], ok: false },
  "Rode NT4": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.2, 0.5], mountDir: [0, -1, 0], ok: false },
  "Audio Technica ATM350a": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Sennheiser e 908 B": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.05, 0.5], mountDir: [0, -1, 0], ok: false },
  "AKG D112 MkII": { address: "end", capsule: [0.5, 0.75, 0.75], aim: [0, 0.6, 0.8], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], pivot: { at: [0.5, 0.377, 0.481], axis: [1, 0, 0], range: [-90, 90] }, ok: false },
  "Shure Beta 52A": { address: "end", capsule: [0.5, 0.75, 0.75], aim: [0, 0.6, 0.8], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], pivot: { at: [0.5, 0.436, 0.367], axis: [1, 0, 0], range: [-90, 90] }, ok: false },
  "Sennheiser e 904": { db: "Sennheiser e904", address: "end", capsule: [0.5, 0.8, 0.7], aim: [0, 0.6, 0.8], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], pivot: { at: [0.5, 0.318, 0.372], axis: [1, 0, 0], range: [-60, 60] }, ok: false },
  "Sennheiser e604": { address: "end", capsule: [0.5, 0.8, 0.7], aim: [0, 0.6, 0.8], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], pivot: { at: [0.5, 0.293, 0.489], axis: [1, 0, 0], range: [-60, 60] }, ok: false },
  "Sennheiser MD 421-II": { address: "end", capsule: [0.1, 0.8, 0.5], aim: [-1, 0.3, 0], mount: [0.35, 0, 0.5], mountDir: [0, -1, 0], pivot: { at: [0.358, 0.15, 0.5], axis: [0, 0, 1], range: [-90, 90] }, ok: false },
  "Shure SM7B": { address: "end", capsule: [0.95, 0.35, 0.5], aim: [1, 0, 0], mount: [0.5, 1, 0.5], mountDir: [0, 1, 0], pivot: { at: [0.48, 0.312, 0.5], axis: [0, 0, 1], range: [-60, 60] }, ok: false },
  "Shure Beta 91A": { address: "boundary", capsule: [0.5, 1, 0.5], aim: [0, 1, 0], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  /* batch 2 (2026-11-14): guesses until Tom checks the markers */
  "Audio Technica AT2020": { address: "side", capsule: [0.5, 0.8, 0.5], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "MXL 990": { address: "side", capsule: [0.5, 0.75, 0.5], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Neumann U87": { alias: ["Neumann U87 Ai"], address: "side", capsule: [0.5, 0.82, 0.5], aim: [0, 0, 1], rear: true, mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Rode K2": { address: "side", capsule: [0.5, 0.82, 0.5], aim: [0, 0, 1], rear: true, mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Rode NT1": { address: "side", capsule: [0.5, 0.82, 0.5], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Rode NT1-A": { address: "side", capsule: [0.5, 0.82, 0.5], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Behringer C2": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Behringer CM1200": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "MXL 991": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Neumann KM 184": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Rode NT5": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Samson CO2": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Sennheiser e614": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Sterling Audio ST44": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.2, 0.5], mountDir: [0, -1, 0], ok: false },
  "Audix i5": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Shure SM57": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Sennheiser e906": { alias: ["Sennheiser e609"], address: "side", capsule: [0.5, 0.82, 0.8], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Behringer KM1200": { address: "end", capsule: [0.5, 0.8, 0.5], aim: [0, 1, 0], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Behringer TM1200": { address: "end", capsule: [0.5, 0.85, 0.5], aim: [0, 1, 0], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  // batch 3 (2026-11-16): guesses until Tom checks the markers
  "Shure SM81": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Shure Beta 57A": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Shure KSM32": { address: "side", capsule: [0.5, 0.85, 0.8], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "AKG C451 B": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Audix D6": { address: "end", capsule: [0.5, 0.92, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Audix D2": { address: "end", capsule: [0.5, 0.92, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Audix D4": { address: "end", capsule: [0.5, 0.92, 0.5], aim: [0, 1, 0], mount: [0.5, 0.25, 0.5], mountDir: [0, -1, 0], ok: false },
  "Audio Technica AT4040": { address: "side", capsule: [0.5, 0.82, 0.8], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Audio Technica AT4050": { address: "side", capsule: [0.5, 0.82, 0.8], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Audio Technica AT2035": { address: "side", capsule: [0.5, 0.82, 0.8], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Rode NT2-A": { address: "side", capsule: [0.5, 0.8, 0.8], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
  "Warm Audio WA-84": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Rode NT55": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Rode M5": { address: "end", capsule: [0.5, 0.97, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Beyerdynamic M 88 TG": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Beyerdynamic M 201 TG": { address: "end", capsule: [0.5, 0.95, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Beyerdynamic M 160": { address: "end", capsule: [0.5, 0.93, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Electro-Voice RE320": { address: "end", capsule: [0.5, 0.93, 0.5], aim: [0, 1, 0], mount: [0.5, 0.3, 0.5], mountDir: [0, -1, 0], ok: false },
  "Neumann TLM 102": { address: "side", capsule: [0.5, 0.78, 0.8], aim: [0, 0, 1], mount: [0.5, 0, 0.5], mountDir: [0, -1, 0], ok: false },
};
/* The model entry for a Mic database / locker name, or null. */
function micModelFor(name) {
  if (typeof MIC_MODELS !== "object" || !name) return null;
  const n = String(name).replace(" (XY stereo)", "");
  if (MIC_MODELS[n]) return Object.assign({ key: n }, MIC_MODELS[n]);
  for (const k in MIC_MODELS) if (MIC_MODELS[k].db === n || (MIC_MODELS[k].alias || []).includes(n)) return Object.assign({ key: k }, MIC_MODELS[k]);
  return null;
}
