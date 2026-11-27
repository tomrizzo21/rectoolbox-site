/* Feedback is collected locally until the signed-in user explicitly sends it. */
(() => {
  const modal=$('feedbackModal'), canvas=$('feedbackCanvas'), ctx=canvas.getContext('2d'), history=[], errors=[];
  let base=null, start=null, drawing=false, sending=false, lastFocus=null;
  const clean=x=>String(x||'').replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,'[email]').replace(/(access_token|refresh_token|password|apikey|authorization|token)([=: ]+)[^\s&,]+/gi,'$1$2[redacted]').replace(/https?:\/\/[^\s?#]+[?#][^\s]*/gi,'[URL with parameters]').slice(0,600);
  const add=(list,item,max)=>{list.push(item);if(list.length>max)list.shift();};
  function label(el){return clean(el.getAttribute('aria-label')||el.getAttribute('title')||el.id||el.dataset.act||el.tagName).slice(0,100);}
  function pane(el){return clean(el.closest('[data-win]')?.dataset.win||document.querySelector('[data-win].active')?.dataset.win||document.title).slice(0,100);}
  document.addEventListener('click',e=>{const el=e.target.closest('button,a,[role="button"]');if(!el||el.closest('#feedbackModal'))return;add(history,{time:new Date().toISOString(),action:'click',control:label(el),pane:pane(el)},20);},true);
  document.addEventListener('change',e=>{const el=e.target;if(el.closest('#feedbackModal'))return;const type=(el.type||'').toLowerCase();const safe=el.tagName==='SELECT'||['checkbox','radio','range','number'].includes(type);if(!safe)return;add(history,{time:new Date().toISOString(),action:'change',control:label(el),pane:pane(el),value:type==='checkbox'||type==='radio'?el.checked:clean(el.value).slice(0,80)},20);},true);
  window.addEventListener('error',e=>add(errors,{time:new Date().toISOString(),message:clean(e.message),stack:clean(e.error?.stack)},20));
  window.addEventListener('unhandledrejection',e=>add(errors,{time:new Date().toISOString(),message:clean(e.reason?.message||e.reason),stack:clean(e.reason?.stack)},20));
  function diagnostics(){return {actions:history.slice(),errors:errors.slice(),focus:lastFocus?.control||'',pane:lastFocus?.pane||'',page:location.pathname,browser:clean(navigator.userAgent),viewport:{width:innerWidth,height:innerHeight},captured_at:new Date().toISOString()};}
  function preview(){$('feedbackPreview').textContent=JSON.stringify(diagnostics(),null,2);}
  function open(){const el=document.activeElement||document.body;lastFocus={control:label(el),pane:pane(el)};closeMenus();preview();modal.hidden=false;$('feedbackText').focus();}
  function close(){modal.hidden=true;}
  $('feedbackOpen').addEventListener('click',open);$('feedbackClose').addEventListener('click',close);
  modal.addEventListener('click',e=>{if(e.target===modal)close();});
  document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key==='?'){e.preventDefault();open();}else if(e.key==='Escape'&&!modal.hidden)close();});
  function restore(){if(base){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(base,0,0);}}
  $('feedbackCapture').addEventListener('click',async()=>{
    if(!navigator.mediaDevices?.getDisplayMedia){$('feedbackMessage').textContent='Screen capture is not available in this browser.';return;}
    let stream;
    try {
      stream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser'},audio:false,preferCurrentTab:true});
      const track=stream.getVideoTracks()[0];
      if(track.getSettings().displaySurface && track.getSettings().displaySurface!=='browser') throw Error('Please choose the Rec Toolbox browser tab.');
      modal.hidden=true;
      const video=document.createElement('video');video.srcObject=stream;video.muted=true;await video.play();
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const scale=Math.min(1,1200/video.videoWidth);canvas.width=Math.max(1,Math.round(video.videoWidth*scale));canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
      ctx.drawImage(video,0,0,canvas.width,canvas.height);base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;base.getContext('2d').drawImage(canvas,0,0);
      $('feedbackEditor').hidden=false;$('feedbackRemove').hidden=false;$('feedbackMessage').textContent='Screenshot attached. Add markup and review it before sending.';
    } catch(e){$('feedbackMessage').textContent=e.name==='NotAllowedError'?'Screenshot cancelled.':clean(e.message||'Could not capture the screenshot.');}
    finally{if(stream)stream.getTracks().forEach(t=>t.stop());modal.hidden=false;}
  });
  $('feedbackRemove').addEventListener('click',()=>{base=null;$('feedbackEditor').hidden=true;$('feedbackRemove').hidden=true;});
  $('feedbackClear').addEventListener('click',restore);
  function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
  function style(){ctx.strokeStyle='#ff3434';ctx.fillStyle='#ff3434';ctx.lineWidth=Math.max(3,canvas.width/300);ctx.lineCap='round';ctx.font=`bold ${Math.max(18,canvas.width/55)}px sans-serif`;}
  let prior=null;
  canvas.addEventListener('pointerdown',e=>{if(!base)return;start=point(e);drawing=true;canvas.setPointerCapture(e.pointerId);style();if($('feedbackTool').value==='text'){ctx.fillText($('feedbackMarkText').value.slice(0,100),start.x,start.y);drawing=false;return;}prior=document.createElement('canvas');prior.width=canvas.width;prior.height=canvas.height;prior.getContext('2d').drawImage(canvas,0,0);});
  canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=point(e),tool=$('feedbackTool').value;style();if(tool==='pen'){ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(p.x,p.y);ctx.stroke();start=p;return;}ctx.drawImage(prior,0,0);ctx.beginPath();if(tool==='rect')ctx.rect(start.x,start.y,p.x-start.x,p.y-start.y);else{ctx.moveTo(start.x,start.y);ctx.lineTo(p.x,p.y);const a=Math.atan2(p.y-start.y,p.x-start.x),n=Math.max(12,canvas.width/70);ctx.moveTo(p.x-n*Math.cos(a-.45),p.y-n*Math.sin(a-.45));ctx.lineTo(p.x,p.y);ctx.lineTo(p.x-n*Math.cos(a+.45),p.y-n*Math.sin(a+.45));}ctx.stroke();});
  canvas.addEventListener('pointerup',()=>drawing=false);canvas.addEventListener('pointercancel',()=>drawing=false);
  $('feedbackSend').addEventListener('click',async()=>{
    if(sending)return;const description=$('feedbackText').value.trim();if(!description){$('feedbackMessage').textContent='Please describe your feedback.';return;}if(!account.user){$('feedbackMessage').textContent='Please sign in before sending feedback.';return;}
    sending=true;$('feedbackSend').disabled=true;$('feedbackMessage').textContent='Sending…';
    try{const client=await account.client(), screenshot=base?canvas.toDataURL('image/jpeg',0.7):null;const {error}=await client.from('feedback_reports').insert({created_by:account.user.id,description,diagnostics:$('feedbackDiagnostics').checked?diagnostics():null,screenshot});if(error)throw error;$('feedbackText').value='';base=null;$('feedbackEditor').hidden=true;$('feedbackRemove').hidden=true;$('feedbackMessage').textContent='Thank you. Your feedback was sent.';}
    catch(e){$('feedbackMessage').textContent='Could not send feedback: '+clean(e.message||e)+' Your text and screenshot are still here.';}
    finally{sending=false;$('feedbackSend').disabled=false;}
  });
})();
