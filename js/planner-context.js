/* Planner-only contextual actions and a temporary 2D measuring tape. */
(() => {
  const menu = document.createElement('div');
  menu.className = 'plannerContext'; menu.hidden = true; menu.setAttribute('role','menu');
  document.body.appendChild(menu);
  const sub = document.createElement('div'); sub.className='plannerContext plannerSubmenu'; sub.hidden=true; sub.setAttribute('role','menu'); document.body.appendChild(sub);
  let right = null, tape = null, tapeStart = null, tapePointer = null, subOwner = null;
  function closeSub() { sub.hidden=true; if(subOwner) subOwner.setAttribute('aria-expanded','false'); subOwner=null; }
  function close() { closeSub(); menu.hidden = true; }
  function item(label, action, checked, parent=menu, radio=false) {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', checked === undefined ? 'menuitem' : radio ? 'menuitemradio' : 'menuitemcheckbox');
    if (checked !== undefined) b.setAttribute('aria-checked', String(checked));
    if (checked !== undefined) { const mark=document.createElement('input'); mark.type=radio?'radio':'checkbox'; mark.checked=checked; mark.tabIndex=-1; mark.setAttribute('aria-hidden','true'); b.appendChild(mark); }
    b.appendChild(document.createTextNode(label));
    b.addEventListener('click', () => { close(); action(); }); if(parent===menu) b.addEventListener('mouseenter',closeSub); parent.appendChild(b); return b;
  }
  function submenu(label, build) {
    const b=document.createElement('button'); b.type='button'; b.setAttribute('role','menuitem'); b.setAttribute('aria-haspopup','menu'); b.setAttribute('aria-expanded','false'); b.className='ctxSubTrigger'; b.dataset.submenu=label; const title=document.createElement('span'), arrow=document.createElement('span'); title.textContent=label; arrow.textContent='▸'; arrow.setAttribute('aria-hidden','true'); b.append(title,arrow); menu.appendChild(b);
    const open = focus => {
      if(subOwner===b && !sub.hidden) { if(focus) sub.querySelector('button')?.focus(); return; }
      closeSub(); subOwner=b; b.setAttribute('aria-expanded','true'); sub.innerHTML=''; build(sub); sub.hidden=false; sub.style.left='0px'; sub.style.top='0px';
      const r=b.getBoundingClientRect(), p=menu.getBoundingClientRect(), sr=sub.getBoundingClientRect();
      sub.style.left=Math.max(4,p.right+sr.width+4<=innerWidth?p.right-2:p.left-sr.width+2)+'px'; sub.style.top=Math.max(4,Math.min(r.top,innerHeight-sr.height-4))+'px';
      if(focus) sub.querySelector('button')?.focus();
    };
    b.onclick=()=>open(true); b.onmouseenter=()=>open(false); b.onkeydown=e=>{ if(e.key==='ArrowRight') {e.preventDefault();open(true);} };
  }
  function header(text) { const h = document.createElement('div'); h.className = 'ctxTitle'; h.textContent = text; menu.appendChild(h); }
  function editSelection(target, control) { sel = target; showWin('inspector'); draw(true); const el = $(control); if (el) { el.focus(); el.scrollIntoView({block:'nearest'}); } }
  function setBox(id, value) { const el = $(id); if (el.checked !== value) { el.checked = value; el.dispatchEvent(new Event('change', {bubbles:true})); } }
  function chooseMic(m) {
    const overlay = document.createElement('div'); overlay.className = 'modalBg'; overlay.setAttribute('role','dialog'); overlay.setAttribute('aria-modal','true'); overlay.setAttribute('aria-label','Choose microphone');
    const box = document.createElement('div'); box.className = 'mmBox';
    const title = document.createElement('h2'); title.textContent = 'Choose microphone';
    const label = document.createElement('label'); label.textContent = 'Microphone ';
    const select = document.createElement('select'); select.setAttribute('aria-label','Microphone model');
    Object.keys(MODELS).sort().forEach(k => { const spare = avail(k)-used(k)+(k===m.model?1:0); const o = document.createElement('option'); o.value=k; o.textContent=k+' · '+spare+' available'; o.disabled=spare<=0; o.selected=k===m.model; select.appendChild(o); });
    const apply = document.createElement('button'); apply.textContent='Change mic'; const cancel = document.createElement('button'); cancel.textContent='Cancel';
    const done = () => overlay.remove(); cancel.onclick=done; overlay.onclick=e => { if(e.target===overlay) done(); };
    overlay.addEventListener('keydown', e => { if(e.key==='Escape') done(); });
    apply.onclick=() => { if (!st.mics.includes(m)) return done(); const next=select.value; if (next!==m.model && avail(next)-used(next)<=0) { status('That microphone is no longer available.'); return; } m.model=next; m.pat=MODELS[next].pat==='xy'?'cardioid':MODELS[next].pat; done(); draw(true); };
    label.appendChild(select); box.append(title,label,document.createElement('br'),apply,cancel); overlay.appendChild(box); document.body.appendChild(overlay); select.focus();
  }
  function beginTape() { status('Drag between two floor points to measure; Esc cancels.'); tape = true; tapeStart = null; tapePointer = null; close(); }
  function clearTape() { tape = false; tapeStart = null; tapePointer = null; document.getElementById('measureOverlay')?.remove(); window.setPlannerMeasurement3d?.(null,null); }
  function paintTape(a,b) {
    let layer = document.getElementById('measureOverlay'); if (!layer) { layer = el('g',{id:'measureOverlay','pointer-events':'none'},$('world')); }
    layer.innerHTML = ''; const x1=X(a.v),y1=Y(a.u),x2=X(b.v),y2=Y(b.u), length=Math.hypot(a.v-b.v,a.u-b.u);
    el('line',{x1,y1,x2,y2,stroke:'var(--mic)','stroke-width':2,'stroke-dasharray':'5 3'},layer);
    [a,b].forEach(p=>el('circle',{cx:X(p.v),cy:Y(p.u),r:3,fill:'var(--mic)'},layer));
    el('text',{x:(x1+x2)/2,y:(y1+y2)/2-5,fill:'var(--ink)','font-size':13,'text-anchor':'middle','paint-order':'stroke',stroke:'var(--field)','stroke-width':3},layer,length.toFixed(1)+' ft');
    window.setPlannerMeasurement3d?.(a,b);
    return length;
  }
  const svg = $('f');
  const tapePoint = e => { const p=svgPt(e); return {v:V(p.x),u:U(p.y)}; };
  [svg,$('c3')].forEach(surface => {
    const point = e => surface === svg ? tapePoint(e) : window.planner3dFloorPoint?.(e.clientX,e.clientY);
    surface.addEventListener('pointerdown', e => { if (!tape || tapePointer!==null || e.button!==0) return; e.preventDefault(); e.stopImmediatePropagation(); tapeStart=point(e); if(!tapeStart) { status('Point the camera toward the floor to measure.'); return; } tapePointer=e.pointerId; surface.setPointerCapture(e.pointerId); paintTape(tapeStart,tapeStart); }, true);
    surface.addEventListener('pointermove', e => { if (!tape || !tapeStart || e.pointerId!==tapePointer) return; e.stopImmediatePropagation(); const end=point(e); if(end) paintTape(tapeStart,end); }, true);
    surface.addEventListener('pointerup', e => { if (!tape || !tapeStart || e.pointerId!==tapePointer) return; e.stopImmediatePropagation(); const end=point(e); if(!end) { clearTape(); status('Measurement cancelled: no floor at that point.'); return; } const length=paintTape(tapeStart,end); tape=false; tapeStart=null; tapePointer=null; status('Measured '+length.toFixed(1)+' ft. Right-click the canvas to clear the measurement.'); }, true);
    surface.addEventListener('pointercancel', e => { if(tape && e.pointerId===tapePointer) { clearTape(); status('Measurement cancelled.'); } }, true);
  });
  function show(e, target) {
    closeSub();
    menu.innerHTML='';
    const multiple = target?.t==='g' && window.plannerSelection?.has(target.k) ? window.plannerSelection.groups() : [];
    if (multiple.length > 1) {
      header(multiple.length+' selected sections');
      submenu('Section shape', parent => Object.keys(SHAPES).filter(key=>key!=='custom').forEach(key => item(SHAPES[key].label,()=>{
        multiple.forEach(g=>{ const old=shapeOf(g).xmax*scaleK(g);g.shape=key;const next=shapeOf(g).xmax*scaleK(g);st.mics.filter(m=>m.g===g.k).forEach(m=>{const length=Math.hypot(m.dv,m.du)||1,ratio=Math.max(2,length-old+next)/length;m.dv*=ratio;m.du*=ratio;}); });
        heatDirty=true;draw();window.refreshPlannerScene3d?.();
      },multiple.every(g=>g.shape===key),parent,true)));
      item('Change density for selected…',()=>{ const value=prompt('Square feet per player (4–80)',String(multiple[0].a));if(value===null)return;const n=Number(value);if(!Number.isFinite(n)||n<4||n>80){status('Density must be between 4 and 80 square feet per player.');return;}multiple.forEach(g=>resizeGroup(g,n));heatDirty=true;draw();window.refreshPlannerScene3d?.(); });
      const allVisible=$('tSpec').checked && multiple.every(g=>g.spectrumHidden!==true);
      item('Show selected sections’ spectra',()=>{multiple.forEach(g=>g.spectrumHidden=allVisible);if(!allVisible)setBox('tSpec',true);draw(true);window.refreshPlannerSpectra3d?.();},allVisible);
      submenu('Spectrum style', parent => [['Use default',''],['Bars','bars'],['Line','line'],['Filled area','area']].forEach(([label,value])=>item(label,()=>{ multiple.forEach(g=>{if(value)g.spectrumStyle=value;else delete g.spectrumStyle;g.spectrumHidden=false;});setBox('tSpec',true);draw(true);window.refreshPlannerSpectra3d?.();},multiple.every(g=>(g.spectrumStyle||'')===value),parent,true)));
      item('Remove selected sections…',()=>{
        if(!confirm('Remove '+multiple.length+' selected sections from this layout? Their mics will return to the locker unless shared with a remaining section.'))return;
        const keys=new Set(multiple.map(g=>g.k));
        st.mics=st.mics.filter(m=>{ if(!m.g||!keys.has(m.g))return true;const original=gOf(m.g), survivor=original?.link && st.groups.find(g=>!keys.has(g.k)&&g.link===original.link);if(survivor){attachMic(m,survivor.k);return true;}return false; });
        st.groups=st.groups.filter(g=>!keys.has(g.k));
        for(const field of ['lock','link']) {const counts={};st.groups.forEach(g=>{if(g[field])counts[g[field]]=(counts[g[field]]||0)+1;});st.groups.forEach(g=>{if(g[field]&&counts[g[field]]===1)g[field]=null;});}
        sel=null;heatDirty=true;window.plannerSelection.clear();draw();window.refreshPlannerScene3d?.();status('Selected sections removed.');
      });
      item('Clear selection',()=>window.plannerSelection.clear());
    } else if (target?.t==='m') {
      const m=st.mics.find(x=>x.id===target.k); if (!m) return;
      header('Microphone · '+m.model);
      item('Open mic info',()=>openMicInfo(m.model)); item('Change mic model…',()=>chooseMic(m));
      item('Mic settings',()=>editSelection(target,'mM'));
      item('Pin (smart route leaves it alone)',()=>setPin(m,!m.pin),!!m.pin);
      item('Remove mic from layout',()=>{ if(confirm('Remove '+m.model+' from this layout?')) { st.mics=st.mics.filter(x=>x!==m); sel=null; draw(true); status('Mic removed from layout.'); } });
    } else if (target?.t==='g') {
      const g=gOf(target.k); if (!g) return;
      header('Section · '+g.l);
      item('Rename section…',()=>{ const v=prompt('Section name',g.l); if(v!==null && v.trim()) { g.l=v.trim(); draw(true); } });
      submenu('Section shape', parent => Object.keys(SHAPES).map(key => item(SHAPES[key].label,()=>{ editSelection(target,'eS'); const shape=$('eS'); if(shape) {shape.value=key; shape.dispatchEvent(new Event('change',{bubbles:true})); window.refreshPlannerScene3d?.();} },g.shape===key,parent,true)));
      item('Change density…',()=>editSelection(target,'eA'));
      item('Keep rotation independent of director',()=>{ setGroupFreeRotation(g,!g.freeRotation); heatDirty=true; draw(true); window.refreshPlannerScene3d?.(); },!!g.freeRotation);
      item('Rotate section…',()=>editSelection(target,'eR'));
      item('Show this section’s spectrum',()=>{ const visible = g.spectrumHidden!==true && $('tSpec').checked; g.spectrumHidden=visible; if(!visible) setBox('tSpec',true); draw(true); window.refreshPlannerSpectra3d?.(); },g.spectrumHidden!==true && $('tSpec').checked);
      submenu('Spectrum style', parent => [['Use default',''],['Bars','bars'],['Line','line'],['Filled area','area']].forEach(([label,value])=>item(label,()=>{ if(value) g.spectrumStyle=value; else delete g.spectrumStyle; g.spectrumHidden=false; setBox('tSpec',true); draw(true); window.refreshPlannerSpectra3d?.(); },(g.spectrumStyle||'')===value,parent,true)));
      item('Pin (smart route leaves it alone)',()=>setPin(g,!g.pin),!!g.pin);
      item('Section settings',()=>editSelection(target,'eN'));
      item('Remove section…',()=>{ editSelection(target,'eN'); $('eDelG')?.click(); });
    } else if (target?.t==='b' || target?.t==='d') {
      const o=pinTarget(target); if (!o) return;
      header(target.t==='d' ? 'Recording desk' : 'Snake box · '+o.name);
      item('Pin (smart route leaves it alone)',()=>setPin(o,!o.pin),!!o.pin);
      item(target.t==='d' ? 'Desk details' : 'Snake box settings',()=>editSelection(target,'pinObj'));
      submenu('Smart route', parent => { item('Cleanest',()=>runSmart('clean'),undefined,parent); item('Shortest',()=>runSmart('short'),undefined,parent); item('Routing options…',()=>showWin('cables'),undefined,parent); });
    } else {
      header('Canvas');
      item('Reset view',()=>{ if ($('v3').hidden) zoomFit(); else $('s3reset').click(); });
      item('Reset layout…',()=>{ if(confirm('Reset this layout to the starting layout? A snapshot of the current layout will be saved first.')) $('bReset').click(); });
      submenu('Heatmap', parent => { [...$('heatQ').options].forEach(o=>item(o.text,()=>{ $('heatQ').value=o.value; $('heatQ').dispatchEvent(new Event('change',{bubbles:true})); },$('heatQ').value===o.value,parent,true)); item('Heatmap explanations…',()=>openHeatInfo(),undefined,parent); });
      const allPatterns=$('tPolar').checked && $('s3pick').checked;
      item('Show all mic pickup patterns',()=>{ const on=!allPatterns; setBox('tPolar',on); setBox('s3pick',on); },allPatterns);
      const allSpectra=$('tSpec').checked && st.groups.every(g=>g.spectrumHidden!==true);
      item('Show all group spectra',()=>{ const on=!allSpectra; if(on) st.groups.forEach(g=>{g.spectrumHidden=false;}); setBox('tSpec',on); draw(true); window.refreshPlannerSpectra3d?.(); },allSpectra);
      item('Measure distance',beginTape); if(document.getElementById('measureOverlay')) item('Clear measurement',()=>{clearTape(); status('Measurement cleared.');});
      item('Add sound meter',()=> $('bMeter').click()); item('Add riser',()=> $('bAddRiser').click()); item('Add mic',()=>{ showWin('mics'); $('bFree')?.click(); });
      if(target?.t==='e'||target?.t==='r') item('Remove selected '+(target.t==='e'?'meter':'riser')+'…',()=>{ if(!confirm('Remove this '+(target.t==='e'?'meter':'riser')+' from the layout?')) return; sel=target; showWin('inspector'); draw(true); $(target.t==='e'?'eDel':'rDel')?.click(); });
      submenu('Smart route', parent => { item('Cleanest',()=>runSmart('clean'),undefined,parent); item('Shortest',()=>runSmart('short'),undefined,parent); item('Routing options…',()=>showWin('cables'),undefined,parent); });
    }
    menu.hidden=false; menu.style.left='0px'; menu.style.top='0px';
    const r=menu.getBoundingClientRect(); menu.style.left=Math.max(4,Math.min(e.clientX,innerWidth-r.width-4))+'px'; menu.style.top=Math.max(4,Math.min(e.clientY,innerHeight-r.height-4))+'px';
    menu.querySelector('button')?.focus();
  }
  const surfaces=[$('f'),$('c3')];
  surfaces.forEach(surface => {
    surface.setAttribute('tabindex','0');
    surface.addEventListener('keydown', e => { if(e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); const r=surface.getBoundingClientRect(); show({clientX:r.left+r.width/2,clientY:r.top+r.height/2},sel && 'mgbd'.includes(sel.t) ? sel : null); } });
    surface.addEventListener('pointerdown', e => { if(e.button!==2) return; const g=e.target.closest?.('g[data-t]'); right={x:e.clientX,y:e.clientY,moved:false,target:g ? {t:g.dataset.t,k:g.dataset.k} : surface.id==='c3' ? window.planner3dPick?.(e.clientX,e.clientY) : null}; },true);
    surface.addEventListener('pointermove', e => { if(right && Math.hypot(e.clientX-right.x,e.clientY-right.y)>5) right.moved=true; },true);
    surface.addEventListener('contextmenu', e => { e.preventDefault(); if (right?.moved) { right=null; return; } const target=right?.target || null; right=null; show(e,target); });
  });
  document.addEventListener('pointerdown', e=>{ if(!menu.hidden && !menu.contains(e.target) && !sub.contains(e.target)) close(); },true);
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape') { if(!sub.hidden) { e.stopPropagation(); const owner=subOwner; closeSub(); owner?.focus(); } else if(!menu.hidden) { e.stopPropagation(); close(); } else if(tape) { e.stopPropagation(); clearTape(); status('Measurement cancelled.'); } return; }
    if(!sub.hidden && e.key==='ArrowLeft' && sub.contains(document.activeElement)) { e.preventDefault(); const owner=subOwner; closeSub(); owner?.focus(); return; }
    const parent=sub.contains(document.activeElement)?sub:menu.contains(document.activeElement)?menu:null;
    if(parent && (e.key==='ArrowDown'||e.key==='ArrowUp')) { e.preventDefault(); const buttons=[...parent.querySelectorAll('button:not(:disabled)')], i=buttons.indexOf(document.activeElement); buttons[(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus(); }
  },true);
  window.openPlannerContext = () => { if(TOOL!=='planner') switchTool('planner'); const s=$('v3').hidden ? $('f') : $('c3'), r=s.getBoundingClientRect(); show({clientX:r.left+r.width/2,clientY:r.top+r.height/2},null); };
  window.openPlannerSubmenu = name => { window.openPlannerContext(); [...menu.querySelectorAll('[data-submenu]')].find(b=>b.dataset.submenu===name)?.click(); };
  window.__plannerContextForTest = target => { const s=$('v3').hidden ? $('f') : $('c3'), r=s.getBoundingClientRect(); show({clientX:r.left+r.width/2,clientY:r.top+r.height/2},target); };
  window.startPlannerMeasure = beginTape;
})();
