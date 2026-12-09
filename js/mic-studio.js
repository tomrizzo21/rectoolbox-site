const studioPhotos = new Set(["AKG C1000S.jpg", "AKG C214.jpg", "AKG C414 XLII.jpg", "AKG C414 XLS.jpg", "AKG C414B-ULS.jpg", "AKG C451 B.jpg", "AKG C519 M.jpg", "AKG D112 MkII.jpg", "AKG D5.jpg", "AKG P170.jpg", "Audio Technica AE6100.jpg", "Audio Technica AT2020.jpg", "Audio Technica AT2035.jpg", "Audio Technica AT4040.jpg", "Audio Technica AT4041.jpg", "Audio Technica AT4050.jpg", "Audio Technica AT4053b.jpg", "Audio Technica ATM25.jpg", "Audio Technica ATM350a.jpg", "Audio Technica ATM650.jpg", "Audix ADX51.jpg", "Audix D2.jpg", "Audix D4.jpg", "Audix D6.jpg", "Audix i5.jpg", "Audix M1250B.jpg", "Audix OM2.jpg", "Behringer B-1.jpg", "Behringer B-2 Pro.jpg", "Behringer C2.jpg", "Behringer CM1200.jpg", "Behringer KM1200.jpg", "Behringer TM1200.jpg", "Behringer XM8500.jpg", "Beyerdynamic M 160.jpg", "Beyerdynamic M 201 TG.jpg", "Beyerdynamic M 88 TG.jpg", "Beyerdynamic TG D58.jpg", "Beyerdynamic TG I51.jpg", "Electro-Voice ND46.jpg", "Electro-Voice RE20.jpg", "Electro-Voice RE320.jpg", "Heil PR 40.jpg", "Lewitt LCT 040 Match.jpg", "Lewitt LCT 440 Pure.jpg", "MXL 990.jpg", "MXL 991.jpg", "MXL V67G.jpg", "Neumann KM 184.jpg", "Neumann KMS 105.jpg", "Neumann TLM 102.jpg", "Neumann TLM 103.jpg", "Neumann U 47 fet.jpg", "Neumann U87 Ai.jpg", "Neumann U87.jpg", "Rode K2.jpg", "Rode M5.jpg", "Rode NT1-A.jpg", "Rode NT1.jpg", "Rode NT2-A.jpg", "Rode NT4.jpg", "Rode NT5.jpg", "Rode NT55.jpg", "Rode Procaster.jpg", "Royer R-10.jpg", "Royer R-121.jpg", "Samson C01.jpg", "Samson CO2.jpg", "Samson Q7.jpg", "sE Electronics sE2200.jpg", "sE Electronics V Beat.jpg", "sE Electronics V7.jpg", "Sennheiser e 908 B.jpg", "Sennheiser e609.jpg", "Sennheiser e614.jpg", "Sennheiser e835.jpg", "Sennheiser e902.jpg", "Sennheiser e904.jpg", "Sennheiser e906.jpg", "Sennheiser e935.jpg", "Sennheiser e945.jpg", "Sennheiser MD 421-II.jpg", "Sennheiser MD 441-U.jpg", "Sennheiser MKH 40.jpg", "Sennheiser MKH 416.jpg", "Shure Beta 181.jpg", "Shure Beta 52a.jpg", "Shure Beta 57A.jpg", "Shure Beta 58a.jpg", "Shure Beta 91A.jpg", "Shure Beta 98AMP.jpg", "Shure KSM137.jpg", "Shure KSM32.jpg", "Shure KSM44A.jpg", "Shure KSM9.jpg", "Shure PGA52.jpg", "Shure PGA56.jpg", "Shure PGA81.jpg", "Shure SM27.jpg", "Shure SM57.jpg", "Shure SM58.jpg", "Shure SM7B.jpg", "Shure SM81.jpg", "Sterling Audio ST44.jpg", "Telefunken M80.jpg", "Warm Audio WA-47jr.jpg", "Warm Audio WA-84.jpg", "Warm Audio WA-87 R2.jpg"]);
// Exact catalog IDs and evidence are kept together; never infer a relationship from a name.
const micRelationships = {
  families: [
    {id:'akg-c414-current', name:'AKG C414 family', members:['akg|c414 xls','akg|c414 xlii','akg|c214']},
    {id:'shure-unidyne-iii', name:'Shure Unidyne III lineage', members:['shure|sm57','shure|sm58','shure|sm7b']},
    {id:'rode-nt45', name:'RØDE NT45-compatible microphones', members:['rode|nt4','rode|nt5','rode|nt55']},
    {id:'ev-re-variable-d', name:'Electro-Voice RE Variable-D family', members:['electro-voice|re20','electro-voice|re320']},
    {id:'royer-r-series', name:'Royer R-series', members:['royer|r-10','royer|r-121']},
    {id:'sennheiser-e-guitar', name:'Sennheiser guitar microphone lineage', members:['sennheiser|e609','sennheiser|e906']},
    {id:'audix-d-series', name:'Audix D series', members:['audix|d2','audix|d4','audix|d6']},
    {id:'audio-technica-20', name:'Audio-Technica 20 series', members:['audio technica|at2020','audio technica|at2035']},
    {id:'sennheiser-e900-vocals', name:'Sennheiser e 900 vocal microphones', members:['sennheiser|e935','sennheiser|e945']}
  ],
  links: [
    {from:'akg|c414 xlii', to:'akg|c414 xls', type:'Family alternative to', inverse:'Family alternative to', status:'Manufacturer documented', detail:"Both are C414 models with nine selectable polar patterns. AKG describes the XLII as having a different acoustic resistor and a high-frequency presence rise; its product page describes the difference as the capsule. Avoid assuming identical capsules.", sources:["https://www.akg.com/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw51a5c449/pdfs/AKG_C414XLS_C414XLII_Manual.pdf#page=32", "https://global.akg.com/3059X00060.html"]},
    {from:'shure|sm57', to:'shure|sm58', type:'Shared cartridge design', inverse:'Shared cartridge design', status:'Manufacturer documented', detail:'Shure describes a common cartridge design and different grilles; the SM58 has a vocal pop filter.', source:'https://www.shure.com/en-EU/insights/faq-whats-the-difference-between-the-sm58-and-the-sm57'},
    {from:'shure|sm7b',to:'shure|sm57',type:'Shared design lineage',inverse:'Shared design lineage',status:'Manufacturer documented',detail:'Shure describes a related Unidyne III acoustic network, with differences in the SM7B diaphragm, housing and shock mount.',source:'https://www.shure.com/en-US/insights/the-shure-sm7b-aka-the-sm57-on-steroids-the-history-and-the-facts'},
    {from:'shure|sm7b',to:'shure|sm58',type:'Shared design lineage',inverse:'Shared design lineage',status:'Manufacturer documented',detail:'Shure describes a related Unidyne III acoustic network; the SM7B has a different cartridge and housing.',source:'https://www.shure.com/en-US/insights/the-shure-sm7b-aka-the-sm57-on-steroids-the-history-and-the-facts'},
    {"from": "akg|c214", "to": "akg|c414 xlii", "type": "C414-family alternative to", "inverse": "Has C214 family alternative", "status": "Manufacturer documented", "detail": "AKG describes the C214 as a C414-family alternative using one capsule of the C414 dual-capsule system and compares its performance to the C414 XLII. The C214 is cardioid only; the C414 XLII has nine selectable patterns. The capsule claim is to the C414 family, not proof of an identical complete XLII capsule or electronics.", "sources": ["https://uk.akg.com/condenser-microphones/C214.html", "https://global.akg.com/3059X00060.html"]},
    {"from": "shure|beta 57a", "to": "shure|sm57", "type": "Related instrument-mic alternative to", "inverse": "Related instrument-mic alternative to", "status": "Manufacturer documented", "detail": "Shure explicitly describes the Beta 57A as closely related to the SM57; both are dynamic instrument microphones. Beta 57A is supercardioid, with higher output and a different grille; SM57 is cardioid. This comparison does not establish shared cartridge identity.", "sources": ["https://www.shure.com/en-US/insights/whats-the-difference-between-shures-sm57-and-beta57"]},
    {"from": "shure|beta 58a", "to": "shure|sm58", "type": "Related vocal-mic alternative to", "inverse": "Related vocal-mic alternative to", "status": "Manufacturer documented", "detail": "Shure describes the Beta 58A as closely related to the SM58; both are handheld vocal microphones. The Beta 58A is supercardioid, has greater output and a hardened grille; the SM58 is cardioid. The comparison does not establish shared cartridge identity.", "sources": ["https://www.shure.com/en-US/insights/faq-whats-the-difference-between-the-sm58-and-the-beta58a"]},
    {from:'rode|nt4',to:'rode|nt5',type:'Compatible capsules',inverse:'Compatible capsules',status:'Manufacturer documented',detail:'RØDE lists the NT45-C cardioid and NT45-O omnidirectional capsules as compatible with both models. The NT4 is a stereo microphone; capsule compatibility does not establish identical electronics.',sources:['https://edge.rode.com/pdf/page/334/modules/4282/nt45-c_datasheet.pdf','https://rode.com/en-us/products/nt45-o']},
    {from:'rode|nt4',to:'rode|nt55',type:'Compatible capsules',inverse:'Compatible capsules',status:'Manufacturer documented',detail:'RØDE lists the NT45-C cardioid and NT45-O omnidirectional capsules as compatible with both models. The NT4 is a stereo microphone; the NT55 has pad and high-pass controls.',sources:['https://edge.rode.com/pdf/page/334/modules/4282/nt45-c_datasheet.pdf','https://rode.com/en-int/products/nt55']},
    {from:'electro-voice|re320',to:'electro-voice|re20',type:'RE Variable-D family alternative',inverse:'RE Variable-D family alternative',status:'Manufacturer documented',detail:'Electro-Voice identifies the same hum-bucking coil and Variable-D technology. The RE320 has a dual-voicing switch; this does not imply identical cartridges.',source:'https://www.electrovoice.com/product/re320'},
    {from:'rode|nt55',to:'rode|nt5',type:'Compatible capsules',inverse:'Compatible capsules',status:'Manufacturer documented',detail:'RØDE lists the NT45-C and NT45-O capsules as compatible with both models. The NT55 adds pad and filter controls.',source:'https://edge.rode.com/pdf/page/337/modules/1161/nt55-s_product_manual.pdf'},
    {from:'royer|r-10',to:'royer|r-121',type:'Shares ribbon element with',inverse:'Shares ribbon element with',status:'Manufacturer documented',detail:'Royer identifies the same 2.5-micron ribbon element in both. The R-10 has a three-layer windscreen and internally shock-mounted transducer; sharing an element does not make the microphones identical.',source:'https://www.royerlabs.com/r-10'},
    {from:'sennheiser|e906',to:'sennheiser|e609',type:'Developed from',inverse:'Preceded',status:'Manufacturer documented',detail:'Sennheiser describes the e 906 as an evolution of the e 609; the e 906 adds a three-position presence filter. This does not establish identical capsules.',source:'https://www.sennheiser.com/en-us/stories/the-pulse/the-pulse-stories/sennheiser-e-906-dynamic-microphone-more-than-just-guitars'},
    {from:'audio technica|at2020',to:'audio technica|at2035',type:'Same product series',inverse:'Same product series',status:'Manufacturer documented',detail:'Audio-Technica identifies both as 20 Series microphones. The AT2035 adds a pad and low-frequency roll-off; a shared series does not establish identical components.',source:'https://clynemedia.com/audiotechnica/NAMM_6_08/AT2035_AT2050/AT_AT2035_2050_SNAMM08.html'},
    {from:'audix|d2',to:'audix|d4',type:'Same product series',inverse:'Same product series',status:'Documented',detail:'Both are Audix D-series instrument microphones. The series label does not establish identical capsules or responses.',source:'https://micindex.sonusmag.nl/en/families/audix-d/'},
    {from:'audix|d2',to:'audix|d6',type:'Same product series',inverse:'Same product series',status:'Documented',detail:'Both are Audix D-series instrument microphones; the D6 is intended for kick drums. The series label does not establish identical capsules.',source:'https://micindex.sonusmag.nl/en/families/audix-d/'},
    {from:'audix|d4',to:'audix|d6',type:'Same product series',inverse:'Same product series',status:'Documented',detail:'Both are Audix D-series instrument microphones; the D6 is intended for kick drums. The series label does not establish identical capsules.',source:'https://micindex.sonusmag.nl/en/families/audix-d/'},
    {from:'sennheiser|e935',to:'sennheiser|e945',type:'Same product series',inverse:'Same product series',status:'Manufacturer documented',detail:'Both are evolution 900 vocal microphones. The e 935 is cardioid and the e 945 is supercardioid; the family relationship does not establish identical cartridges.',source:'https://www.sennheiser.com/en-us/product-families/sennheiser-e-900-series'}
  ]
};
// Stable machine-readable categories are separate from the directional labels shown on cards.
const micRelationshipKinds = {
  'Family alternative to':'same_family', 'Shared cartridge design':'shared_design',
  'Shared design lineage':'shared_design_lineage', 'C414-family alternative to':'same_family',
  'Related instrument-mic alternative to':'same_family', 'Related vocal-mic alternative to':'same_family',
  'Compatible capsules':'shared_component_compatibility', 'RE Variable-D family alternative':'same_family',
  'Shares ribbon element with':'shared_component', 'Developed from':'design_lineage',
  'Same product series':'same_family'
};
micRelationships.links.forEach(link => { link.kind = micRelationshipKinds[link.type]; });
const micRelationshipId = (brand, model) => [brand, model].map(x => String(x).trim().toLowerCase()).join('|');
// Extend the existing card entry point so all catalog and owned-mic cards share the links.
const openMicInfoWithoutRelationships = openMicInfo;
openMicInfo = function(k, row) {
  openMicInfoWithoutRelationships(k, row);
  const model = MODELS[k] || (row && modelFromDb(row));
  if (!model || $('micModal').hidden) return;
  const id = micRelationshipId(model.brand, model.model);
  const links = micRelationships.links.filter(link => link.from === id || link.to === id);
  if (!links.length) return;
  const section = document.createElement('section');
  section.className = 'mmSec';
  const heading = document.createElement('h4');
  heading.textContent = 'Related microphones';
  section.append(heading);
  links.forEach(link => {
    const forward = link.from === id;
    const targetId = forward ? link.to : link.from;
    const target = MICDB.find(r => micRelationshipId(r.b, r.m) === targetId);
    const line = document.createElement('p');
    line.append(document.createTextNode((forward ? link.type : link.inverse) + ' · '));
    if (target) {
      const button = document.createElement('button');
      button.className = 'chip';
      button.textContent = target.b + ' ' + target.m;
      button.onclick = () => openMicInfo(keyForDb(target), target);
      line.append(button);
    } else {
      line.append(document.createTextNode(targetId.replace('|', ' ') + ' (not in catalog)'));
    }
    const evidence = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = link.status + ' · details and source';
    const description = document.createElement('p');
    description.textContent = link.detail + ' ';
    (link.sources || [link.source]).forEach((url, index) => {
      const source = document.createElement('a');
      source.href = url; source.target = '_blank'; source.rel = 'noopener noreferrer';
      source.textContent = 'Source ' + (index + 1) + ' ↗';
      description.append(source, document.createTextNode(' '));
    });
    evidence.append(summary, description); line.append(evidence); section.append(line);
  });
  $('mmBox').append(section);
};

// Apply the optional roll-up after the catalog has built its normal, independently counted rows.
const renderDbGridWithoutFamilies = renderDbGrid;
const catalogFamilyControl = document.createElement('label');
catalogFamilyControl.style.marginLeft = '1em';
catalogFamilyControl.innerHTML = '<input type="checkbox"> Group documented families';
$('dbCount').after(catalogFamilyControl);
const catalogFamilyToggle = catalogFamilyControl.querySelector('input');
const catalogExpandedFamilies = new Set();
renderDbGrid = function() {
  renderDbGridWithoutFamilies();
  if (!catalogFamilyToggle.checked) return;
  const body = $('dbBody');
  for (const family of micRelationships.families) {
    const members = Array.from(body.querySelectorAll('tr')).filter(tr => {
      const info = tr.querySelector('[data-dbinfo]');
      const row = info && MICDB[Number(info.dataset.dbinfo)];
      return row && family.members.includes(micRelationshipId(row.b, row.m));
    });
    if (members.length < 2) continue;
    const open = catalogExpandedFamilies.has(family.id);
    let group = document.createElement('tr');
    group.className = 'mic-family-row';
    const cell = document.createElement('td');
    cell.colSpan = 4;
    const button = document.createElement('button'); button.type = 'button';
    button.textContent = (open ? '▾ ' : '▸ ') + family.name + ' · ' + members.length + ' microphones';
    button.setAttribute('aria-expanded', String(open));
    button.onclick = () => {
      if (catalogExpandedFamilies.has(family.id)) catalogExpandedFamilies.delete(family.id);
      else catalogExpandedFamilies.add(family.id);
      const expanded = catalogExpandedFamilies.has(family.id);
      members.forEach(row => row.hidden = !expanded);
      button.setAttribute('aria-expanded', String(expanded));
      button.textContent = (expanded ? '▾ ' : '▸ ') + family.name + ' · ' + members.length + ' microphones';
    };
    cell.append(button); group.append(cell);
    for (let i = 4; i < members[0].cells.length; i++) {
      const empty = document.createElement('td');
      empty.hidden = members[0].cells[i].hidden;
      group.append(empty);
    }
    members[0].before(group);
    members.forEach(row => { row.classList.add('mic-family-child'); group.after(row); group = row; row.hidden = !open; });
  }
};
catalogFamilyToggle.onchange = () => renderDbGrid();

const micStudio = (() => {
  const dialog = $('micStudio');
  const rail = document.createElement('button');
  rail.textContent = 'Microphone database management';
  rail.title = 'Admin · Microphone database management';
  $('railAdmin').after(rail);
  const familyControl = document.createElement('label');
  familyControl.innerHTML = '<input type="checkbox"> Group documented families';
  $('studioSearch').parentElement.append(familyControl);
  const familyToggle = familyControl.querySelector('input');
  const expandedFamilies = new Set();
  const fields = ['Front photo','Other images','Description','Specs','Price','Polar','Frequency','Tags','3D model'];
  const icons = ['📷','▧','▤','⚙','$','◎','∿','◇','⬡'];
  let allowed = false, generation = 0, candidates = [], canonical = null, timer, previous = [], displayed = [];
  const key = (brand, model) => [brand,model].map(x=>String(x).trim().toLowerCase()).join('|');
  function summarize(candidate, db = {}) {
    const {brand,model,progress = {},research = {}} = candidate;
    const full = brand+' '+model;
    const got = k => progress[k]?.status === 'retrieved' && !!progress[k].reference;
    const checked = k => got(k) || !!(progress[k]?.reference && progress[k]?.note && progress[k]?.status==='partial');
    const catalogPhoto = !!db.b && studioPhotos.has(full+'.jpg');
    const ref = progress.photo_front?.reference || '';
    const localPhoto = ref.replaceAll('\\','/').match(/^mic-refs\/[\w .()/-]+\.(?:jpe?g|png|webp)$/i);
    const photo = catalogPhoto ? 'mic-photos/'+encodeURIComponent(full+'.jpg') : got('photo_front') && localPhoto && localHost() ? '../'+encodeURI(ref) : '';
    const prices = research.price_observations || [];
    const price = prices.find(p=>p.equivalent_amount!=null) || prices.find(p=>p.currency==='USD' && p.amount!=null);
    const usd = price?.equivalent_amount ?? db.retailPrice?.usd ?? price?.amount;
    const existing = db.descriptionData || null;
    const summary = existing?.description && existing.sources?.length ? 'ready' : micSummaryState(research);
    const states = [catalogPhoto || got('photo_front'),got('photo_angle') || got('photo_back'),summary==='ready',got('properties') || !!(db.t && db.p && db.s && db.src?.length),got('price') || !!db.retailPrice?.url,got('polar_chart'),got('frequency_chart') || !!(db.fr?.length && db.frSrc?.length),got('tags'),!!micModelFor(full)];
    const complete = !!(candidate.source || db.src?.length) && (states[2] || summary==='no available description') && [0,3,7].every(i=>states[i]) && ['price','polar_chart','frequency_chart'].every((k,i)=>states[i+4] || checked(k));
    return {brand,model,photo,summary,candidate,db,existing,type:db.t || research.type || '',usd,calculated:price?.equivalent_amount!=null,priceTitle:price?.equivalent_amount!=null?'Calculated equivalent · '+price.equivalent_as_of:db.retailPrice?'US retail · '+db.retailPrice.date:price?.kind,states,status:complete?0:states.slice(0,8).filter(Boolean).length>2?1:2};
  }
  const labels=['Complete','Partial','Not started'];
  function render() {
    const table = $('studioTable');
    const scrollLeft = table.scrollLeft, scrollTop = table.scrollTop;
    const active = table.contains(document.activeElement) ? document.activeElement : null;
    const focusFamily = active?.dataset.family;
    const focusRow = active?.closest('tr');
    const focusLabel = active?.getAttribute('aria-label');
    // A name match is not evidence that a staged research item is the same
    // revision as a published microphone. Keep every record visible until a
    // durable, explicitly reviewed identity links them.
    const records=canonical ? canonical.map(entity => {
      const db = entity.status === 'published' ? {...entity.catalog, descriptionData:entity.description} : undefined;
      const candidate = entity.candidate || {brand:db.b,model:db.m};
      return {db,candidate,publication:entity.status === 'published' ? 'Published' : 'Staged'};
    }) : MICDB.map(db=>({db,candidate:{brand:db.b,model:db.m},publication:'Published'}));
    if (!canonical) records.push(...candidates.map(candidate=>({candidate,publication:'Staged'})));
    const rows=records.map(r=>({...summarize(r.candidate,r.db),publication:r.publication}));
    const totals=labels.map((_,i)=>rows.filter(r=>r.status===i).length);
    $('studioTotal').textContent=rows.length.toLocaleString()+' microphones';
    $('studioLegend').textContent=labels.map((name,i)=>name+' '+totals[i]).join('　 ·　 ');
    $('studioMeter').replaceChildren(...totals.map((n,i)=>{const bar=document.createElement('i');bar.style.flexGrow=n;bar.className='meter'+i;return bar;}));
    const counts=fields.map((_,i)=>rows.filter(r=>r.states[i]).length);
    $('studioCards').innerHTML=fields.map((field,i)=>{const pct=(100*counts[i]/(rows.length||1)).toFixed(1);return '<div tabindex="0" class="'+(previous.length && counts[i]>previous[i]?'studioPulse':'')+'" title="'+pct+'%"><b>'+icons[i]+'</b>'+field+'<strong>'+counts[i]+'</strong><progress max="100" value="'+pct+'"></progress></div>';}).join('');
    previous=counts;
    const q=$('studioSearch').value.toLowerCase();
    const shown=rows.filter(r=>(r.brand+' '+r.model+' '+r.type).toLowerCase().includes(q) && !($('studioHide').checked && !r.status));
    displayed = shown;
    const rowHTML = (r, child=false) => '<tr'+(child?' class="mic-family-child"':'')+'><td><div class="studioMic">'+(r.photo?'<img loading="lazy" alt="" src="'+esc(r.photo)+'">':'<span>♩</span>')+'<div><strong>'+esc(r.brand)+'</strong><br>'+esc(r.model)+'<br><small>'+r.publication+'</small></div></div></td><td>'+esc(String(r.type))+(r.usd==null?'':'<small class="'+(r.calculated?'estimate':'')+'" title="'+esc(String(r.priceTitle||''))+'">$'+Number(r.usd).toLocaleString()+'</small>')+'</td>'+r.states.map((s,i)=>'<td title="'+esc(i===2?r.summary:fields[i])+'"><button type="button" data-evidence-row="'+shown.indexOf(r)+'" data-evidence-field="'+i+'" aria-label="'+esc(fields[i]+' for '+r.brand+' '+r.model)+'" class="'+(s?'has':'missing')+'">'+(s?'✓':'–')+'</button></td>').join('')+'<td>'+labels[r.status]+'</td></tr>';
    const grouped = new Set();
    let body = '';
    if (familyToggle.checked) {
      for (const family of micRelationships.families) {
        const members = shown.filter(r => family.members.includes(key(r.brand,r.model)));
        if (members.length < 2) continue;
        members.forEach(r => grouped.add(r));
        const open = expandedFamilies.has(family.id);
        body += '<tr class="mic-family-row"><td><button type="button" data-family="'+esc(family.id)+'" aria-expanded="'+open+'">'+(open?'▾ ':'▸ ')+esc(family.name)+' · '+members.length+' microphones</button></td>'+ '<td></td>'.repeat(fields.length+2)+'</tr>';
        if (open) body += members.map(r => rowHTML(r,true)).join('');
      }
    }
    body += shown.filter(r => !grouped.has(r)).map(r => rowHTML(r)).join('');
    table.innerHTML='<table><thead><tr><th>Microphone</th><th>Type / price</th>'+fields.map(f=>'<th>'+f+'</th>').join('')+'<th>Status</th></tr></thead><tbody>'+body+'</tbody></table>';
    table.scrollLeft = scrollLeft; table.scrollTop = scrollTop;
    if (focusFamily) Array.from(table.querySelectorAll('[data-family]')).find(button => button.dataset.family === focusFamily)?.focus({preventScroll:true});
    else if (focusRow && focusLabel) Array.from(table.querySelectorAll('[data-evidence-row]')).find(button => button.getAttribute('aria-label') === focusLabel)?.focus({preventScroll:true});
  }
  function localHost(){return ['localhost','127.0.0.1','[::1]'].includes(location.hostname);}
  async function open(){
    const seq=generation;
    if(!allowed || !await catalogUI.isAdmin() || seq!==generation)return;
    dialog.showModal();render();
    $('studioSource').textContent='Published catalog · Open the canonical database to see staged research and internal notes.';
    if(!localHost())return;
    let last='';
    async function refresh(){
      try{
        const response=await fetch('../data/microphones.json',{cache:'no-store'});
        if(!response.ok)return;
        const data=await response.text();
        if(seq!==generation || !dialog.open || data===last)return;
        const parsed=JSON.parse(data);
        if(parsed.schema_version!==1 || !Array.isArray(parsed.entities))return;
        last=data;canonical=parsed.entities;render();
        $('studioSource').textContent='Canonical database · Live';
      }catch{}finally{if(seq===generation && dialog.open)timer=setTimeout(refresh,5000);}
    }
    refresh();
  }
  rail.onclick=$('micManageDb').onclick=open;
  if (localHost()) {
    const watch = document.createElement('button');
    watch.textContent = 'Watch canonical database';
    $('studioFile').parentElement.after(watch);
    let feed;
    let lastSnapshot;
    window.addEventListener('message', event => {
      if (!allowed || !dialog.open || !feed || event.origin !== 'http://localhost:8765' || event.source !== feed.contentWindow ||
          event.data?.kind !== 'rtb-local-backlog' || !Array.isArray(event.data.entities)) return;
      const snapshot = JSON.stringify(event.data.entities);
      if (lastSnapshot !== snapshot) {
        canonical = event.data.entities; candidates = [];
        render();
        lastSnapshot = snapshot;
      }
      $('studioSource').textContent = 'Canonical database · Live (5 seconds)';
    });
    function disconnect(){feed?.remove();feed=null;lastSnapshot=null;}
    dialog.addEventListener('close',disconnect);
    $('studioFile').addEventListener('change',disconnect);
    watch.onclick = async () => {
      if (location.origin === 'http://localhost:8000') {
        generation++;clearTimeout(timer);
        disconnect();
        feed=document.createElement('iframe');
        feed.hidden=true;
        feed.title='Local microphone backlog feed';
        feed.src='http://localhost:8765/docs/mic-live-feed.html';
        dialog.append(feed);
        $('studioSource').textContent='Connecting to local backlog…';
        return;
      }
      if (!window.showOpenFilePicker) {
        $('studioSource').textContent='Open http://localhost:8000/index.html to watch the live backlog.';
        return;
      }
      const initial = generation;
      try {
        const [handle] = await window.showOpenFilePicker({types:[{description:'Candidate backlog',accept:{'application/json':['.json']}}]});
        if (generation !== initial || !dialog.open) return;
        const seq = ++generation;
        clearTimeout(timer);
        disconnect();
        let stamp;
        async function poll() {
          try {
            const file = await handle.getFile();
            const version = file.lastModified + '/' + file.size;
            if (version !== stamp) {
              const data = JSON.parse(await file.text());
              if (seq !== generation || !dialog.open) return;
              if (!Array.isArray(data.candidates)) throw Error('Expected a candidate backlog.');
              canonical = null; candidates = data.candidates;
              render();
              stamp = version;
            }
            if (seq === generation) $('studioSource').textContent = handle.name + ' · Live (5 seconds)';
          } catch (err) {
            if (seq === generation) $('studioSource').textContent = 'Backlog read failed: ' + err.message;
          } finally {
            if (seq === generation && dialog.open) timer = setTimeout(poll, 5000);
          }
        }
        poll();
      } catch (err) {
        if (err.name !== 'AbortError') $('studioSource').textContent = err.message;
      }
    };
  }
  $('studioTable').addEventListener('click', e => {
    const evidenceButton = e.target.closest('[data-evidence-row]');
    if (evidenceButton) {
      const row = displayed[Number(evidenceButton.dataset.evidenceRow)];
      const field = Number(evidenceButton.dataset.evidenceField);
      if (!row) return;
      const modal = document.createElement('dialog');
      modal.className = 'studio-evidence';
      modal.setAttribute('aria-labelledby', 'studioEvidenceTitle');
      const header = document.createElement('header');
      const title = document.createElement('h3');
      title.id = 'studioEvidenceTitle';
      title.textContent = row.brand + ' ' + row.model + ' · ' + fields[field];
      const close = document.createElement('button');
      close.type = 'button'; close.textContent = 'Close'; close.onclick = () => modal.close();
      header.append(title, close); modal.append(header);
      const content = document.createElement('div'); content.className = 'studio-evidence-content'; modal.append(content);
      const section = name => {
        const box = document.createElement('div'); box.className = 'studio-evidence-section';
        const heading = document.createElement('h4'); heading.textContent = name; box.append(heading); content.append(box); return box;
      };
      const addText = (box, value) => { if (value) { const p = document.createElement('p'); p.textContent = String(value); box.append(p); } };
      const urlFor = value => {
        if (typeof value !== 'string') return '';
        const path = value.replaceAll('\\','/');
        if (/^mic-refs\//i.test(path) && localHost() && !path.split('/').includes('..'))
          return 'http://localhost:8765/' + path.split('/').map(encodeURIComponent).join('/');
        return /^https?:\/\//i.test(value) ? value : '';
      };
      const addLink = (box, value, label) => {
        const url = urlFor(value); if (!url) return;
        const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = label || value; box.append(a); return a;
      };
      const addImage = (box, value, label) => {
        const url = urlFor(value) || (value === row.photo ? value : '');
        if (!url) return;
        const img = document.createElement('img'); img.src = url; img.alt = label; img.loading = 'lazy';
        img.addEventListener('error', () => { img.remove(); }); box.append(img);
      };
      const research = row.candidate.research || {};
      const progress = row.candidate.progress || {};
      const keys = ['photo_front','photo_angle','description','properties','price','polar_chart','frequency_chart','tags'];
      const entries = field === 1 ? [progress.photo_angle, progress.photo_back] : [progress[keys[field]]];
      const state = section('Research status');
      addText(state, field === 2 ? row.summary : row.states[field] ? 'Available' : 'Not yet available');
      entries.filter(Boolean).forEach(item => { addText(state, item.status); addText(state, item.note); addLink(state, item.reference, 'Open reference'); });
      if (field === 2) {
        const description = research.description_summary?.text ? research.description_summary : row.existing || research.description_draft;
        const box = section(description === research.description_draft ? 'Draft description' : 'Description');
        addText(box, description?.text || description?.description || 'No description available yet.');
        (description?.sources || []).forEach(source => addLink(box, source));
        const apps = research.standard_applications || row.existing?.applications || [];
        if (apps.length) { const applications = section('Applications'); apps.forEach(item => {
          addText(applications, typeof item === 'string' ? item : item.application + (item.basis ? ' · ' + item.basis : ''));
          if (item.source) addLink(applications, item.source, 'Application source');
        }); }
      } else if (field < 2) {
        if (field === 0 && row.photo) { const box = section('Front photo'); addImage(box, row.photo, row.brand + ' ' + row.model); }
        const leads = research.photo_leads || [];
        if (leads.length) { const gallery = section('Photo leads'); gallery.classList.add('studio-evidence-gallery');
          leads.forEach(item => { const card = document.createElement('div'); card.className = 'studio-evidence-card';
            addImage(card, item.local_file || item.source, item.view || 'Microphone photo lead');
            addText(card, item.view); addText(card, item.rights); addLink(card, item.local_file, 'Open local image'); addLink(card, item.source, 'Open source'); gallery.append(card);
          }); }
      } else if (field === 3) {
        const box = section('Specifications and documents');
        if (row.db.unv) addText(box, 'Specification / verification note: ' + row.db.unv);
        (row.candidate.properties || []).forEach(item => { addText(box, item.name + ': ' + item.value); addLink(box, item.source, 'Source'); });
        (row.db.src || []).forEach(source => addLink(box, source));
      } else if (field === 4) {
        const box = section('Price observations');
        (research.price_observations || []).forEach(item => { addText(box, [item.kind, item.amount == null ? '' : item.amount + ' ' + (item.currency || ''), item.year, item.note].filter(Boolean).join(' · ')); addLink(box, item.source, 'Price source'); });
        if (row.db.retailPrice) { addText(box, 'US retail: $' + row.db.retailPrice.usd); addLink(box, row.db.retailPrice.url, 'Retail source'); }
      } else if (field === 5 || field === 6) {
        const box = section(field === 5 ? 'Polar chart' : 'Frequency response');
        addText(box, research.chart_status?.[field === 5 ? 'polar' : 'frequency']);
        const reference = progress[keys[field]]?.reference;
        if (/\.(png|jpe?g|webp|gif)(?:[?#]|$)/i.test(reference || '')) addImage(box, reference, fields[field] + ' chart');
        addLink(box, reference, 'Open chart or document');
        if (field === 6 && row.db.fr?.length) { const chart = document.createElement('div'); chart.className = 'studio-evidence-chart'; chart.innerHTML = frSVG(row.db.fr); box.append(chart); addText(box, 'Approximate response traced from a published chart.'); }
        if (field === 6) (row.db.frSrc || []).forEach(source => addLink(box, source, 'Published chart source'));
      } else if (field === 7) {
        const box = section('Tags'); addText(box, (research.tags || []).join(', ') || 'No tags available yet.');
        (research.tags_sources || []).forEach(source => addLink(box, source));
      } else { addText(section('3D model'), row.states[field] ? 'A 3D model is available.' : 'No 3D model available yet.'); }
      dialog.append(modal); modal.addEventListener('close', () => modal.remove()); modal.showModal(); close.focus();
      return;
    }
    const button = e.target.closest('[data-family]');
    if (!button) return;
    const id = button.dataset.family;
    if (expandedFamilies.has(id)) expandedFamilies.delete(id); else expandedFamilies.add(id);
    render();
    $('studioTable').querySelector('[data-family="'+id+'"]')?.focus();
  });
  familyToggle.onchange = render;
  $('studioSearch').oninput=$('studioHide').onchange=render;
  $('studioFile').onchange=async e=>{
    const seq=generation,file=e.target.files[0];if(!file)return;
    try{const d=JSON.parse(await file.text());if(seq!==generation || !dialog.open)return;
      if(d.schema_version===1 && Array.isArray(d.entities) && d.entities.every(m=>typeof m?.id==='string' && (m.status==='published' ? m.catalog?.b && m.catalog?.m : m.status==='staged' && m.candidate?.brand && m.candidate?.model))) {
        canonical=d.entities; candidates=[];
      } else if(Array.isArray(d.candidates)&&d.candidates.every(m=>typeof m?.brand==='string'&&typeof m?.model==='string')) {
        canonical=null; candidates=d.candidates;
      } else throw Error();
      generation++;clearTimeout(timer);render();$('studioSource').textContent=file.name;
    }catch{$('studioSource').textContent='Choose a canonical database or candidate backlog JSON file.';}
  };
  $('studioFlash').onclick=()=>{for(const card of $('studioCards').children){card.classList.remove('studioPulse');void card.offsetWidth;card.classList.add('studioPulse');}};
  $('studioClose').onclick=()=>dialog.close();
  dialog.onclose=()=>{generation++;clearTimeout(timer);dialog.querySelectorAll('.studio-evidence[open]').forEach(modal=>modal.close());candidates=[];canonical=null;previous=[];$('studioFile').value='';$('studioTable').replaceChildren();$('studioCards').replaceChildren();};
  return {access(yes){allowed=yes;generation++;rail.hidden=$('micManageDb').hidden=!yes;if(!yes && dialog.open)dialog.close();}};
})();
