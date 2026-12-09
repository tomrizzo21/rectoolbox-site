/* Planner interaction modes and ephemeral multi-section selection. */
(() => {
  const modes={cursor:{label:'Cursor',icon:'<path d="M4 2l13 12-6 1 3 6-3 1-3-6-4 4z"/>'},hand:{label:'Hand / pan',icon:'<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7c0 5-3 8-8 8-3 0-5-2-7-5l-2-3c-1-2 1-3 2-2z"/>'},box:{label:'Box select',icon:'<rect x="3" y="4" width="18" height="16" stroke-dasharray="3 2"/>'},lasso:{label:'Freehand select',icon:'<path d="M5 17c-5-4-1-12 6-13 7-2 12 1 10 7-1 4-6 6-11 6-4 0-5 2-3 4 2 2 5 1 6 0" stroke-dasharray="3 2"/>'}};
  const button=$('selectionModeButton'), menu=$('selectionModeMenu'), selected=new Map();
  let mode=modes[setting('planner.selectionMode')] ? setting('planner.selectionMode') : 'cursor', gesture=null, overlay=null;
  const active=()=>[...selected].filter(([key,ref])=>gOf(key)===ref).map(([,ref])=>ref);
  function setMode(next, persist=true) {
    if(!modes[next]) return; mode=next; if(persist) settings.set('planner.selectionMode',next);
    const info=modes[next]; $('selectionModeIcon').innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${info.icon}</svg>`;
    button.title='Selection mode: '+info.label; button.setAttribute('aria-label',button.title); button.setAttribute('aria-expanded','false'); menu.hidden=true;
    menu.querySelectorAll('[data-selection-mode]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.selectionMode===mode)));
    if(typeof wireDraw==='object' && wireDraw.mode && mode!=='cursor') wireDraw.setMode(false);
  }
  button.onclick=()=>{menu.hidden=!menu.hidden;button.setAttribute('aria-expanded',String(!menu.hidden));if(!menu.hidden) menu.querySelector('[aria-checked="true"]')?.focus();};
  menu.onclick=e=>{const b=e.target.closest('[data-selection-mode]');if(b){setMode(b.dataset.selectionMode);button.focus();}};
  menu.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();menu.hidden=true;button.setAttribute('aria-expanded','false');button.focus();return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const items=[...menu.querySelectorAll('[data-selection-mode]')],i=items.indexOf(document.activeElement);items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus();}
  };
  document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('.selectionPicker')) {menu.hidden=true;button.setAttribute('aria-expanded','false');}},true);
  function clearOverlay() { overlay?.remove();overlay=null; }
  function drawOverlay(points, box) {
    if(!overlay) { overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');overlay.classList.add('plannerSelectionOverlay');document.body.appendChild(overlay); }
    overlay.innerHTML=''; const node=document.createElementNS('http://www.w3.org/2000/svg',box?'rect':'path'), first=points[0], last=points[points.length-1];
    if(box) { node.setAttribute('x',Math.min(first[0],last[0]));node.setAttribute('y',Math.min(first[1],last[1]));node.setAttribute('width',Math.abs(last[0]-first[0]));node.setAttribute('height',Math.abs(last[1]-first[1])); }
    else node.setAttribute('d',points.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' ')+' Z');
    node.setAttribute('fill','var(--mic)');node.setAttribute('fill-opacity','.12');node.setAttribute('stroke','var(--mic)');node.setAttribute('stroke-width','2');node.setAttribute('stroke-dasharray','6 4');overlay.appendChild(node);
  }
  function groupFraction(g, polygon, surface) {
    const model=shapeOf(g),shape=model.f,k=scaleK(g), count=48, xs=model.out.map(p=>p[0]),ys=model.out.map(p=>p[1]), minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys), screen=surface.id==='c3' ? p=>window.planner3dScreenPoint?.(p.v,p.u) : p=>{ const point=sv.createSVGPoint();point.x=X(p.v);point.y=Y(p.u);const out=point.matrixTransform($('world').getScreenCTM());return [out.x,out.y]; };
    let total=0,inside=0;
    for(let i=0;i<count;i++) for(let j=0;j<count;j++) { const x=minX+(i+.5)*(maxX-minX)/count,y=minY+(j+.5)*(maxY-minY)/count;if(!shape(x,y)) continue;total++;const p=screen(toField(g,x*k,y*k));if(p&&inPoly(polygon,p[0],p[1])) inside++; }
    return total ? inside/total : 0;
  }
  function redrawSelection() { draw(true);window.refreshPlannerScene3d?.(); }
  [sv,$('c3')].forEach(surface=>{
    surface.addEventListener('pointerdown',e=>{
      if(gesture){e.preventDefault();e.stopImmediatePropagation();return;}
      if(e.button!==0 || e.shiftKey || (mode!=='box' && mode!=='lasso' && !(mode==='hand'&&surface===sv))) return;
      if(typeof wireDraw==='object' && wireDraw.mode) return;
      e.preventDefault();e.stopImmediatePropagation();
      gesture={surface,mode,pointerId:e.pointerId,points:[[e.clientX,e.clientY]],startX:e.clientX,startY:e.clientY,viewX:VB.x,viewY:VB.y,scale:VB.w/sv.getBoundingClientRect().width};surface.setPointerCapture(e.pointerId);
    },true);
    surface.addEventListener('pointermove',e=>{if(!gesture||gesture.surface!==surface)return;e.stopImmediatePropagation();if(gesture.pointerId!==e.pointerId)return;
      if(gesture.mode==='hand'){VB.x=gesture.viewX-(e.clientX-gesture.startX)*gesture.scale;VB.y=gesture.viewY-(e.clientY-gesture.startY)*gesture.scale;applyVB();return;}
      const p=[e.clientX,e.clientY];if(gesture.mode==='box') gesture.points=[gesture.points[0],p];else if(Math.hypot(p[0]-gesture.points.at(-1)[0],p[1]-gesture.points.at(-1)[1])>=3)gesture.points.push(p);
      drawOverlay(gesture.points,gesture.mode==='box');
    },true);
    surface.addEventListener('pointerup',e=>{if(!gesture||gesture.surface!==surface)return;e.stopImmediatePropagation();if(gesture.pointerId!==e.pointerId)return;const current=gesture;gesture=null;clearOverlay();if(current.mode==='hand')return;
      if(current.mode==='box') setMode('cursor');
      const first=current.points[0],last=[e.clientX,e.clientY];if(Math.hypot(last[0]-first[0],last[1]-first[1])<5){status('Drag around sections to select them.');return;}
      let poly=current.points;if(current.mode==='box') poly=[[first[0],first[1]],[last[0],first[1]],[last[0],last[1]],[first[0],last[1]]];else poly=[...poly,last];
      selected.clear();st.groups.forEach(g=>{if(groupFraction(g,poly,surface)>.5) selected.set(g.k,g);});sel=null;redrawSelection();const n=active().length;status(n ? `${n} section${n===1?'':'s'} selected. Right-click a selected section for actions.` : 'No section was more than half inside the selection.');
    },true);
    surface.addEventListener('pointercancel',e=>{if(gesture?.surface===surface && gesture.pointerId===e.pointerId){gesture=null;clearOverlay();}},true);
    surface.addEventListener('lostpointercapture',e=>{if(gesture?.surface===surface && gesture.pointerId===e.pointerId){gesture=null;clearOverlay();}},true);
  });
  window.addEventListener('blur',()=>{gesture=null;clearOverlay();});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape'||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))return;if(gesture){const g=gesture;gesture=null;clearOverlay();if(g.surface.hasPointerCapture(g.pointerId))g.surface.releasePointerCapture(g.pointerId);status('Selection cancelled.');}else if(active().length){selected.clear();redrawSelection();status('Selection cleared.');}},false);
  // Move the selected sections as one rigid set, including any sections locked to them.
  function translateSelected(primary, v, u, bounds) {
    const groups=active();
    if(groups.length<2 || !groups.includes(primary)) return false;
    const locks=new Set(groups.map(g=>g.lock).filter(Boolean));
    const all=st.groups.filter(g=>groups.includes(g) || (g.lock && locks.has(g.lock)));
    let dv=v-primary.v, du=u-primary.u;
    dv=Math.max(Math.max(...all.map(g=>bounds.minV-g.v)),Math.min(Math.min(...all.map(g=>bounds.maxV-g.v)),dv));
    du=Math.max(Math.max(...all.map(g=>bounds.minU-g.u)),Math.min(Math.min(...all.map(g=>bounds.maxU-g.u)),du));
    all.forEach(g=>{g.v+=dv;g.u+=du;});
    return true;
  }
  window.plannerSelection={mode:()=>mode,has:key=>active().some(g=>g.k===key),groups:active,translateSelected,clear:(redraw=true)=>{selected.clear();if(redraw)redrawSelection();},fraction:groupFraction};
  setMode(mode,false);
})();
