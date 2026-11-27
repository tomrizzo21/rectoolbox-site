/* Instrumentation grid and per-player footprint editor; defaults are rough visual starting points. */
(() => {
  const gridModal = $('instrumentModal'), footModal = $('footprintModal'), grid = $('footprintGrid'), msg = $('footprintMessage');
  const anchor = [65,66,77,78]; // four cells meet at the player's centre
  let editedKey = null, cells = new Set(), customDraft = false, previousKind = $('nsKind').value;
  function personalInstruments() { const list=setting('planner.customInstruments'); return Array.isArray(list) ? list.filter(x=>x && typeof x.id==='string' && typeof x.name==='string' && KIND[x.kind] && Number.isFinite(+x.density) && Array.isArray(x.footprint)) : []; }
  function refreshCustomOptions(selected) {
    const select=$('nsKind'), old=selected || select.value;
    select.querySelectorAll('[data-personal], [data-custom-new]').forEach(o=>o.remove());
    personalInstruments().forEach(x=>{ const o=document.createElement('option'); o.value='personal:'+x.id; o.textContent=x.name+' (custom)'; o.dataset.personal='1'; select.appendChild(o); });
    const create=document.createElement('option'); create.value='__new_custom'; create.textContent='Custom…'; create.dataset.customNew='1'; select.appendChild(create);
    if ([...select.options].some(o=>o.value===old && old!=='__new_custom')) select.value=old;
    previousKind=select.value;
  }
  refreshCustomOptions();
  $('customInstrumentSound').innerHTML = '<option value="custom">Generic estimate</option>' + Object.entries(NS_KIND).map(([k,v])=>`<option value="${esc(k)}">${esc(v[0])}</option>`).join('');
  $('nsKind').addEventListener('change', () => {
    if ($('nsKind').value !== '__new_custom') { previousKind=$('nsKind').value; return; }
    customDraft=true; editedKey=null; cells=new Set(footprintCells({kind:'custom'})); anchor.forEach(i=>cells.add(i));
    $('customInstrumentFields').hidden=false; $('customInstrumentName').value=$('nsName').value.trim(); $('customInstrumentDensity').value='12'; $('customInstrumentSound').value='custom';
    $('footprintTitle').textContent='Create custom instrument'; $('footprintSave').textContent='Save instrument'; $('footprintDefault').textContent='Use reference footprint'; msg.textContent=''; render(); footModal.hidden=false; $('customInstrumentName').focus();
  });
  window.addEventListener('load', () => { refreshCustomOptions(); if(typeof account==='object' && account.onChange) account.onChange(()=>refreshCustomOptions()); });
  $('instrumentOpen').onclick = () => { renderLists(); gridModal.hidden=false; requestAnimationFrame(()=>{ const top=$('instrumentGrid').querySelector('.instrumentScrollTop'), table=$('instrumentGrid').querySelector('.tw'); if(top&&table) top.firstElementChild.style.width=table.scrollWidth+'px'; }); $('instrumentClose').focus(); };
  $('instrumentClose').onclick = () => { gridModal.hidden=true; $('instrumentOpen').focus(); };
  gridModal.addEventListener('click', e => { if(e.target===gridModal) $('instrumentClose').click(); });
  function connected(set) {
    if(anchor.some(i => !set.has(i))) return false;
    const visited=new Set([anchor[0]]), queue=[anchor[0]];
    while(queue.length) { const i=queue.pop(), r=Math.floor(i/12), c=i%12;
      for(const [rr,cc] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]]) if(rr>=0&&rr<12&&cc>=0&&cc<12) { const j=rr*12+cc; if(set.has(j)&&!visited.has(j)) { visited.add(j); queue.push(j); } }
    }
    return visited.size===set.size;
  }
  function render() {
    grid.innerHTML='';
    for(let i=0;i<144;i++) { const b=document.createElement('button'); b.type='button'; b.dataset.cell=i; b.setAttribute('aria-pressed',String(cells.has(i))); b.setAttribute('aria-label',`Row ${Math.floor(i/12)+1}, column ${i%12+1}${anchor.includes(i)?', player':''}`); grid.appendChild(b); }
    const person=document.createElement('div'); person.className='footprintPerson'; person.setAttribute('role','img'); person.setAttribute('aria-label','Approximate person, 18 inches wide and 12 inches deep, facing the top of the grid');
    person.innerHTML='<svg viewBox="0 0 90 60" aria-hidden="true"><path d="M2 37 Q4 20 25 20 L65 20 Q86 20 88 37 L80 51 Q74 58 63 58 L27 58 Q16 58 10 51 Z" fill="var(--field)" stroke="var(--ink)" stroke-width="3"/><circle cx="45" cy="20" r="12" fill="var(--field)" stroke="var(--ink)" stroke-width="3"/><path d="M45 15 L45 5 M40 9 L45 4 L50 9" fill="none" stroke="var(--ink)" stroke-width="2"/></svg>';
    grid.appendChild(person);
  }
  window.openFootprintEditor = key => {
    const g=gOf(key); if(!g) return;
    customDraft=false; $('customInstrumentFields').hidden=true; $('footprintSave').textContent='Save footprint'; $('footprintDefault').textContent='Use instrument default';
    editedKey=key; cells=new Set(footprintCells(g)); anchor.forEach(i=>cells.add(i));
    $('footprintTitle').textContent='Player footprint · '+g.l; msg.textContent=''; render(); footModal.hidden=false; grid.querySelector('button').focus();
  };
  grid.onclick = e => {
    const b=e.target.closest('[data-cell]'); if(!b) return; const i=+b.dataset.cell;
    if(anchor.includes(i)) { msg.textContent='The four centre squares represent the player and remain selected.'; return; }
    const next=new Set(cells); next.has(i)?next.delete(i):next.add(i);
    if(!connected(next)) { msg.textContent='Every shaded square must connect edge-to-edge to the player.'; return; }
    cells=next; msg.textContent=''; b.setAttribute('aria-pressed',String(cells.has(i)));
  };
  function close() { footModal.hidden=true; const target=customDraft ? $('nsKind') : [...$('instrumentGrid').querySelectorAll('[data-foot-edit]')].find(b=>b.dataset.footEdit===editedKey); if(customDraft && $('nsKind').value==='__new_custom') $('nsKind').value=previousKind; customDraft=false; editedKey=null; target?.focus(); }
  $('footprintClose').onclick=close; $('footprintCancel').onclick=close;
  $('footprintDefault').onclick=()=>{ const g=customDraft ? {kind:$('customInstrumentSound').value} : gOf(editedKey); if(!g) return; cells=new Set(footprintCells({...g,footprint:undefined,playerWidth:undefined,playerDepth:undefined})); anchor.forEach(i=>cells.add(i)); msg.textContent='Instrument default restored in this preview.'; render(); };
  $('footprintSave').onclick=()=>{
    if(!connected(cells)) return;
    if(customDraft) {
      const name=$('customInstrumentName').value.trim(), density=+$('customInstrumentDensity').value, kind=$('customInstrumentSound').value;
      if(!name) { msg.textContent='Enter an instrument name.'; $('customInstrumentName').focus(); return; }
      if(!(density>=4 && density<=80)) { msg.textContent='Space per player must be between 4 and 80 square feet.'; return; }
      if(!KIND[kind]) { msg.textContent='Choose a sound reference.'; return; }
      const list=personalInstruments(); if(list.some(x=>x.name.toLowerCase()===name.toLowerCase())) { msg.textContent='An instrument with that name already exists; choose a different name.'; return; }
      const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
      settings.set('planner.customInstruments',[...list,{id,name,density,kind,footprint:[...cells].sort((a,b)=>a-b)}]);
      refreshCustomOptions('personal:'+id); close(); status('Custom instrument saved. Select Add to place its section.'); return;
    }
    const g=gOf(editedKey); if(!g) return; g.footprint=[...cells].sort((a,b)=>a-b); heatDirty=true; draw(); window.refreshPlannerScene3d?.(); close(); status('Player footprint saved.');
  };
  footModal.addEventListener('click', e=>{ if(e.target===footModal) close(); });
  document.addEventListener('keydown', e=>{ if(e.key!=='Escape') return; if(!footModal.hidden) { e.stopPropagation(); close(); } else if(!gridModal.hidden) { e.stopPropagation(); $('instrumentClose').click(); } },true);
})();
