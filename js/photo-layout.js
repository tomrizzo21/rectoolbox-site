/* Offline handoff between a vision assistant and the planner. No photos are uploaded by this page. */
(() => {
  const modal=$('photoLayoutModal'), input=$('photoLayoutText'), preview=$('photoLayoutPreview'), message=$('photoLayoutMessage'), apply=$('photoLayoutApply');
  const kinds=Object.keys(KIND).join(', ');
  const prompt=`Help me recreate a recording layout from a photo in Rec Toolbox. Inspect the attached photo and my optional description. First summarize the likely venue, musicians/instruments, rough positions and facing directions, raised stage, surface materials and ceiling shape. Clearly identify uncertain details; don't infer exact counts, dimensions, stage height, material or instrument from a partial view. Ask me to confirm or correct your interpretation before producing the file. Use interactive questions if your interface supports them; otherwise ask short numbered questions in chat. Ask for missing room/stage dimensions, individual counts and stage height where they matter. Preserve confirmed information and explicitly label any assumptions.\n\nAfter I confirm, return a single JSON object in a code block or a downloadable .rtb file containing JSON in this exact format (no markdown inside the file):\n{"format":"rectoolbox.photo-layout/1","space":{"type":"stage","width_ft":40,"depth_ft":30,"stage_height_ft":0,"floor_material":"wood","ceiling_shape":"flat"},"sections":[{"name":"Vocals","kind":"vox","players":1,"area_per_player_sqft":12,"shape":"block","x_ft":20,"y_ft":5,"facing_degrees":0}],"assumptions":["Example: confirmed by user"]}\n\nUse stage or grid for space.type. Dimensions in feet: width 10–300, depth 10–200, stage height 0–12. Coordinates x_ft are measured across the width from the left edge; y_ft is measured from the front edge towards the back. Each section represents a group with 1–200 players, area 4–80 sq ft per player, and shape circle, block, line, arc, fan, teardrop or bunch. facing_degrees is an absolute floor direction: 0 faces toward the back, 90 toward the right, 180 toward the front, -90 toward the left. Choose kind only from: ${kinds}. Use custom when no instrument matches. Ceiling_shape is flat, peaked (A-frame ridge running front to back), domed, sloped (rising from the left wall to the right) or unknown. Optionally add ceiling_height_ft (the lowest ceiling point, at the walls, 6–200) and, for a non-flat ceiling, ceiling_peak_ft (the highest point); include them only when I confirm them, and ask me when the photo does not show the shape or heights. floor_material is a short text description or unknown. Do not include microphones, cables, personal data, or an entire pre-existing layout. For individual drum kit pieces use separate sections only if confirmed. Do not claim the tool creates detailed instrument geometry from this format.`;
  let reviewed=null;
  function clearReview(){reviewed=null;apply.hidden=true;preview.textContent='';}
  function parse(text){
    if(text.length>100000) throw Error('The file is too large.');
    const fenced=text.match(/```(?:json)?\s*([\s\S]*?)```/i); const trimmed=fenced?fenced[1].trim():text.trim();
    let d; try {d=JSON.parse(trimmed);} catch {throw Error('Paste one valid JSON object or choose a valid .rtb file.');}
    if(!d || d.format!=='rectoolbox.photo-layout/1' || !d.space || !Array.isArray(d.sections)) throw Error('This is not a photo-layout file in the requested format.');
    const s=d.space, num=(v,min,max)=>typeof v==='number' && Number.isFinite(v) && v>=min && v<=max;
    if(!['stage','grid'].includes(s.type) || !num(s.width_ft,10,300) || !num(s.depth_ft,10,200) || !num(s.stage_height_ft,0,12)) throw Error('Check the space type, width, depth and stage height.');
    if(!['flat','peaked','domed','sloped','unknown'].includes(s.ceiling_shape) || typeof s.floor_material!=='string' || s.floor_material.length>80) throw Error('Check the ceiling shape and floor material.');
    if(s.ceiling_height_ft!==undefined && !num(s.ceiling_height_ft,6,200)) throw Error('Check the ceiling height (6–200 ft).');
    if(s.ceiling_peak_ft!==undefined && (!num(s.ceiling_peak_ft,6,300) || ['flat','unknown'].includes(s.ceiling_shape) || s.ceiling_peak_ft<=(s.ceiling_height_ft??0))) throw Error('The ceiling peak needs a peaked, domed or sloped ceiling and must be above the ceiling height.');
    if(d.sections.length>100) throw Error('Use no more than 100 sections.');
    for(const g of d.sections) if(!g || typeof g.name!=='string' || !g.name.trim() || g.name.length>100 || !Object.hasOwn(KIND,g.kind) || !Number.isInteger(g.players) || !num(g.players,1,200) || !num(g.area_per_player_sqft,4,80) || !['circle','block','line','arc','fan','teardrop','bunch'].includes(g.shape) || !num(g.x_ft,0,s.width_ft) || !num(g.y_ft,0,s.depth_ft) || !num(g.facing_degrees,-180,180)) throw Error('A section has an invalid name, instrument, count, size, position, shape or direction.');
    if(d.assumptions!==undefined && (!Array.isArray(d.assumptions) || d.assumptions.length>30 || d.assumptions.some(a=>typeof a!=='string'||a.length>300))) throw Error('Assumptions must be a short list of text.');
    return d;
  }
  function review(){
    clearReview();
    try {const d=parse(input.value);reviewed=d;const s=d.space;preview.innerHTML=`<h3>Review before applying</h3><p>${esc(s.type)} · ${s.width_ft} × ${s.depth_ft} ft · raised ${s.stage_height_ft} ft · floor ${esc(s.floor_material)} · ceiling ${esc(s.ceiling_shape)}${s.ceiling_height_ft?`, ${s.ceiling_height_ft} ft${s.ceiling_peak_ft?` rising to ${s.ceiling_peak_ft} ft`:''} (used by the room helper)`:''}</p><ul>${d.sections.map(g=>`<li>${esc(g.name)}: ${g.players} × ${esc(g.kind)}, ${g.shape}, position ${g.x_ft}, ${g.y_ft} ft, facing ${g.facing_degrees}°</li>`).join('')}</ul>${d.assumptions?.length?`<p><b>Assumptions</b></p><ul>${d.assumptions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<p class="m">Applying replaces the active scene for this background. A restorable snapshot of the complete current layout is saved first. Ceiling shape and unrecognized floor materials are saved as notes; they do not alter acoustics.</p>`;apply.hidden=false;message.textContent='Review the information, including assumptions.';} catch(e){message.textContent=e.message;}
  }
  $('photoLayoutOpen').addEventListener('click',()=>{modal.hidden=false;$('photoLayoutClose').focus();});
  function close(){modal.hidden=true;$('photoLayoutOpen').focus();}
  $('photoLayoutClose').addEventListener('click',close);modal.addEventListener('click',e=>{if(e.target===modal)close();});modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});
  $('photoPromptCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(prompt);message.textContent='Prompt copied. Attach your photo in your AI assistant.';}catch{input.value=prompt;input.select();message.textContent='Copy was blocked; select and copy the prompt shown above.';}});
  input.addEventListener('input',clearReview);$('photoLayoutReview').addEventListener('click',review);
  $('photoLayoutFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;clearReview();if(f.size>100000){message.textContent='The file is too large.';return;}try{input.value=await f.text();review();}catch{message.textContent='Could not read that file.';}});
  apply.addEventListener('click',()=>{
    if(!reviewed)return; const d=reviewed, old=JSON.stringify(st);
    try {
      saveLayoutSnapshot('Before photo layout import');
      switchBg(d.space.type); st.bgs ||= {};st.bgs[d.space.type] ||= {};Object.assign(st.bgs[d.space.type],{w:d.space.width_ft,d:d.space.depth_ft});
      const scene=starterScene(d.space.type);st.boxes=scene.boxes;Object.values(st.boxes).forEach(b=>b.on=false);st.desk=scene.desk;st.dir=scene.dir;
      const front=d.space.type==='stage'?10:0;
      st.groups=d.sections.map(g=>({k:'s'+st.nextId++,l:g.name.trim(),kind:g.kind,n:g.players,a:g.area_per_player_sqft,shape:g.shape,v:front+g.y_ft,u:g.x_ft,rot:g.facing_degrees,freeRotation:true,lock:null}));
      st.mics=[];st.meters=[];st.risers=d.space.stage_height_ft>0?[{id:'r'+st.nextId++,v:front+d.space.depth_ft/2,u:d.space.width_ft/2,d:d.space.depth_ft,w:d.space.width_ft,h:d.space.stage_height_ft}]:[];
      st.bgs[d.space.type].photoReference={floorMaterial:d.space.floor_material,ceilingShape:d.space.ceiling_shape,assumptions:d.assumptions||[]};
      if(d.space.ceiling_height_ft){const ra=st.bgs[d.space.type].roomAcoustics ||= {};ra.height=d.space.ceiling_height_ft;ra.ceiling={shape:['flat','unknown'].includes(d.space.ceiling_shape)?'flat':d.space.ceiling_shape,peak:d.space.ceiling_peak_ft||d.space.ceiling_height_ft};}
      sel=null;applyBg();heatDirty=true;zoomFit();draw();close();status('Photo layout applied. The previous layout is saved in Saved layouts.');clearReview();
    } catch(e){try{applyLayout(old);save();}catch{} message.textContent='Could not apply the layout: '+e.message;}
  });
  window.photoLayout={parse,prompt};
})();
