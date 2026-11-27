/* A review step around existing presets. No template changes the scene until Apply is pressed. */
(() => {
  const modal=$('templateGalleryModal'), cards=$('templateGalleryCards'), review=$('templateGalleryReview'), message=$('templateGalleryMessage');
  const templates=[
    {id:'jazz',name:'Jazz ensemble',space:'Stage',detail:'Vocalist, rhythm section, saxes, brass, drum kit, riser and suggested mics.',graphic:'ensemble'},
    {id:'rock',name:'Rock band',space:'Stage',detail:'Vocalist, bass and guitar amps, drum kit, riser and suggested mics.',graphic:'band'},
    {id:'kit-jazz',name:'Jazz drum kit',space:'Stage',detail:'Kick, snare, toms, hi-hat, cymbals and suggested mics.',graphic:'drums'},
    {id:'kit-rock',name:'Rock drum kit',space:'Stage',detail:'Rock drum kit with suggested close mics and overheads.',graphic:'drums'},
    {id:'hancock-lineup',name:'Field photo lineup',space:'Football field',detail:'Repositions the existing matching field sections and their attached mics; player counts and mic choices stay the same.',graphic:'field'}
  ];
  const points={ensemble:[[20,22],[40,22],[60,22],[80,22],[27,43],[47,43],[67,43],[85,43],[52,62]],band:[[22,40],[39,25],[52,25],[66,25],[78,40],[50,57]],drums:[[35,27],[50,23],[65,27],[40,43],[60,43],[50,58]],field:[[15,30],[28,25],[41,23],[54,23],[67,25],[80,30],[23,44],[40,39],[57,39],[74,44],[50,55]]};
  let selected=null, opener=null;
  function picture(kind){return `<svg viewBox="0 0 100 70" role="img" aria-label="Illustrative ${kind==='field'?'field':'stage'} layout, not to scale"><rect x="4" y="5" width="92" height="60" rx="3" fill="none" stroke="currentColor" opacity=".5"/>${points[kind].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`).join('')}</svg>`;}
  cards.innerHTML=templates.map(t=>`<button class="templateGalleryCard" data-template-choice="${t.id}" aria-pressed="false">${picture(t.graphic)}<strong>${esc(t.name)}</strong><span class="m">${esc(t.space)}</span></button>`).join('');
  function open(e){opener=e?.currentTarget||$('templateGallerySpace');closeMenus();selected=null;review.hidden=true;review.innerHTML='';message.textContent='';cards.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));modal.hidden=false;$('templateGalleryClose').focus();}
  function close(){modal.hidden=true;opener?.focus();}
  $('templateGalleryFile').addEventListener('click',open);$('templateGallerySpace').addEventListener('click',open);$('templateGalleryClose').addEventListener('click',close);
  modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close();}});
  modal.addEventListener('click',e=>{if(e.target===modal)close();});
  cards.addEventListener('click',e=>{
    const b=e.target.closest('[data-template-choice]');if(!b)return;selected=templates.find(t=>t.id===b.dataset.templateChoice);if(!selected)return;
    cards.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    const field=selected.id==='hancock-lineup';
    review.innerHTML=`<h3>${esc(selected.name)}</h3><p>${esc(selected.detail)}</p><p><strong>Space:</strong> ${esc(selected.space)}. ${field?'Moves the existing field sections and attached mics. It requires the original matching field sections; other field layouts cannot be automatically placed.':'Replaces the stage scene’s sections, microphones, risers, meters, snake boxes and desk; existing stage dimensions are kept.'}</p><p class="m">A snapshot of the full current layout is saved in this browser before applying. Other background scenes remain available. You can restore the snapshot from Saved layouts.</p><div class="row"><button id="templateGalleryApply">Apply ${esc(selected.name)}</button><button id="templateGalleryCancel">Cancel</button></div>`;
    review.hidden=false;message.textContent='';$('templateGalleryApply').addEventListener('click',apply);$('templateGalleryCancel').addEventListener('click',close);
  });
  // Existing File menu preset shortcuts go through the same review and snapshot flow.
  document.querySelectorAll('[data-preset], [data-fieldpreset]').forEach(button => {
    button.onclick=()=>{
      const id=button.dataset.preset || button.dataset.fieldpreset;
      open({currentTarget:button});
      const card=cards.querySelector(`[data-template-choice="${id}"]`);
      if(card) card.click();
    };
  });
  function apply(){
    if(!selected)return;const previous=JSON.stringify(st), chosen=selected;
    try{
      let snapshotId;
      if(chosen.id==='hancock-lineup'){applyFieldPreset(chosen.id);snapshotId=layoutSnapshots().at(-1)?.id;}
      else{const snapshot=saveLayoutSnapshot('Before '+chosen.name+' template');snapshotId=snapshot.id;applyPreset(chosen.id);refreshLayoutSnapshots(snapshotId);}
      if(TOOL!=='planner')switchTool('planner');
      review.innerHTML=`<h3>${esc(chosen.name)} applied</h3><p>The previous layout was saved in this browser. Open Saved layouts to review or restore it.</p><div class="row"><button id="templateSavedLayouts">View saved layouts…</button><button id="templateDone">Done</button></div>`;
      $('templateSavedLayouts').addEventListener('click',()=>{close();window.openPlannerSavedLayouts(snapshotId);});
      $('templateDone').addEventListener('click',close);
      selected=null;status(`${chosen.name} applied. The previous layout is in Saved layouts.`);
    }catch(e){try{applyLayout(previous);save();}catch{}message.textContent='Could not apply the template: '+(e.message||e);}
  }
})();
