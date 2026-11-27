/* Contextual shortcuts navigate to existing planner controls and never alter the scene. */
(() => {
  const empty=$('plannerEmptyActions');
  function refresh(){empty.hidden=!!(st.groups.length || st.mics.length);}
  function activate(action){
    if(action==='space'){showWin('space');$('bgType').focus();}
    else if(action==='template')$('templateGallerySpace').click();
    else if(action==='musicians'){showWin('layout');$('nsName').focus();}
    else if(action==='locker')showWin('mics');
    else if(action==='sound')showWin('sound');
    else if(action==='cabling')showWin('cables');
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-next]');
    if(!b || b.disabled || !(b.closest('#plannerEmptyActions') || b.closest('#selBody')))return;
    activate(b.dataset.next);
  });
  window.addEventListener('planner:scenechange',refresh);
  refresh();
})();
