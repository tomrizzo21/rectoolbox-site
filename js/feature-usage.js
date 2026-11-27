/* Tool visits are recorded automatically online; the server records account and IP when available. */
(() => {
  async function record(tool){
    if(!/^https?:$/.test(location.protocol)||!Object.hasOwn(TOOLS,tool))return;
    try{const client=await account.client();await client.rpc('record_feature_use',{feature_name:tool});}catch(e){/* analytics never interrupts work */}
  }
  window.addEventListener('rt:toolchange',e=>record(e.detail));
  record(TOOL);
})();
