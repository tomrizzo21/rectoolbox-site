/* Admin access is checked by the database, not by a client-side email or hidden button. */
const adminUI = (() => {
  const modal=$('adminModal'), body=$('adminBody'), msg=$('adminMessage');
  let generation=0, available=false, rows=[];
  const safe=x=>esc(String(x??''));
  const when=x=>x?new Date(x).toLocaleString():'Never';
  async function check(){
    const seq=++generation, user=account.user;
    micStudio.access(false);$('railAdmin').hidden=true;available=false;
    if(!user){modal.hidden=true;body.textContent='';return;}
    try { const yes=await catalogUI.isAdmin();if(seq!==generation||account.user?.id!==user.id)return;available=yes;micStudio.access(yes);$('railAdmin').hidden=!yes; if(!yes){modal.hidden=true;body.textContent='';} }
    catch(e){if(seq===generation) {modal.hidden=true;body.textContent='';}}
  }
  async function load(){
    if(!available||!account.user)return; const userId=account.user.id;msg.textContent='Loading…';body.textContent='';
    const client=await account.client();
    const tasks=await Promise.allSettled([
      catalogUI.queue(),
      client.from('feedback_reports').select('id,created_at,created_by,description,diagnostics,screenshot,status,admin_notes').order('created_at',{ascending:false}).limit(100),
      client.rpc('admin_users'),
      client.rpc('admin_feature_counts'),
      client.rpc('admin_feature_activity')
    ]);
    if(!available||account.user?.id!==userId)return;
    const result=(i)=>{const r=tasks[i];if(r.status==='rejected')return {error:r.reason};if(r.value?.error)return {error:r.value.error};return {data:r.value?.data??r.value};};
    const submissions=result(0), feedback=result(1), users=result(2), usage=result(3), activity=result(4);rows=feedback.data||[];
    const failed=x=>`<p class="m">Unavailable: ${safe(x.error?.message||x.error||'connection problem')}</p>`;
    const queue=submissions.error?failed(submissions):submissions.data.length?submissions.data.map(x=>`<details class="ifCard"><summary>${safe(x.brand)} ${safe(x.model)} · ${safe(x.kind)} · ${safe(when(x.created_at))}</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${safe(JSON.stringify(x.data,null,2))}</pre><div class="row"><button data-admin-approve="${safe(x.id)}">Approve</button><button data-admin-reject="${safe(x.id)}">Reject…</button></div></details>`).join(''):'<p class="m">Nothing awaiting review.</p>';
    const reports=feedback.error?failed(feedback):rows.length?rows.map(x=>`<details class="ifCard"><summary>${safe(x.status)} · ${safe(when(x.created_at))} · ${safe(x.description.slice(0,90))}</summary><p style="white-space:pre-wrap;overflow-wrap:anywhere">${safe(x.description)}</p><p class="m">Submitted by account ${safe(x.created_by)}</p>${x.screenshot&&/^data:image\/(jpeg|png);base64,/.test(x.screenshot)?`<img alt="Submitted screenshot" style="max-width:100%;height:auto" src="${safe(x.screenshot)}">`:''}${x.diagnostics?`<details><summary>Diagnostic details</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${safe(JSON.stringify(x.diagnostics,null,2))}</pre></details>`:''}<label>Status <select data-admin-feedback="${safe(x.id)}">${['new','triaged','resolved','closed'].map(s=>`<option value="${s}" ${x.status===s?'selected':''}>${s}</option>`).join('')}</select></label></details>`).join(''):'<p class="m">No feedback has been submitted.</p>';
    const list=users.error?failed(users):`<p>${users.data.length} registered user${users.data.length===1?'':'s'}</p><details><summary>View accounts</summary><p class="m">Last sign-in is an account event; it does not show what a person is doing now.</p><div style="overflow:auto"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Last sign-in</th></tr></thead><tbody>${users.data.map(u=>`<tr><td><details><summary>${safe(u.display_name||u.email||'Account')}</summary>${activity.error?'<span class="m">Usage is unavailable.</span>':((activity.data||[]).filter(a=>a.user_id===u.id).map(a=>`<div>${safe(TOOLS[a.tool]?.name||a.tool)} · ${safe(a.visits)} visits · IP ${safe(a.ip_address||'unavailable')} · last ${safe(when(a.last_seen))}</div>`).join('')||'<span class="m">No activity recorded.</span>')}</details></td><td>${safe(u.email)}</td><td>${safe(when(u.created_at))}</td><td>${safe(when(u.last_sign_in_at))}</td></tr>`).join('')}</tbody></table></div></details>`;
    const features=usage.error?failed(usage):usage.data.length?`<p class="m">Tool visits, not unique users; only data collected since this feature was enabled.</p><ul>${usage.data.map(x=>`<li>${safe(TOOLS[x.tool]?.name||x.tool)}: ${safe(x.visits)}</li>`).join('')}</ul>`:'<p class="m">No tool visits recorded yet. Historical usage is unavailable.</p>';
    const activityView=activity.error?failed(activity):activity.data.length?`<details><summary>Usage by account and IP</summary><p class="m">IP addresses depend on server headers and may be shared, missing, or affected by proxies; this is not live presence.</p><div style="overflow:auto"><table><thead><tr><th>Account</th><th>IP</th><th>Tool</th><th>Visits</th><th>Last visit</th></tr></thead><tbody>${activity.data.map(x=>`<tr><td>${safe(x.email||'Anonymous')}</td><td>${safe(x.ip_address||'Unavailable')}</td><td>${safe(TOOLS[x.tool]?.name||x.tool)}</td><td>${safe(x.visits)}</td><td>${safe(when(x.last_seen))}</td></tr>`).join('')}</tbody></table></div></details>`:'';
    body.innerHTML=`<section><h3>Accounts</h3>${list}</section><section><h3>Pending catalog submissions${submissions.error?'':` (${submissions.data.length})`}</h3>${queue}</section><section><h3>Feedback${feedback.error?'':` (${rows.length}${rows.length===100?'+':''})`}</h3>${reports}</section><section><h3>Feature usage</h3>${features}${activityView}</section>`;
    msg.textContent='';
  }
  async function open(){await check();if(!available)return;modal.hidden=false;$('adminClose').focus();try{await load();}catch(e){msg.textContent='Could not load dashboard: '+String(e.message||e);}}
  $('railAdmin').addEventListener('click',open);$('adminClose').addEventListener('click',()=>modal.hidden=true);$('adminRefresh').addEventListener('click',()=>load().catch(e=>msg.textContent=String(e.message||e)));
  modal.addEventListener('click',async e=>{if(e.target===modal){modal.hidden=true;return;}const b=e.target.closest('button');if(!b)return;try{if(b.dataset.adminApprove)await catalogUI.approve(b.dataset.adminApprove);else if(b.dataset.adminReject){const reason=prompt('Why is this being rejected? The author will see this.');if(!reason?.trim())return;await catalogUI.reject(b.dataset.adminReject,reason);}else return;await load();}catch(err){msg.textContent=String(err.message||err);}});
  modal.addEventListener('change',async e=>{const id=e.target.dataset.adminFeedback;if(!id)return;try{const {error}=await (await account.client()).from('feedback_reports').update({status:e.target.value}).eq('id',id);if(error)throw error;msg.textContent='Feedback status updated.';}catch(err){msg.textContent=String(err.message||err);await load();}});
  modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();modal.hidden=true;}});
  account.onChange(check);check();
  return {check,open};
})();
