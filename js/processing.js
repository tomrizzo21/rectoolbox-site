/* Processing guide: illustrative settings, never an audio processor. */
(() => {
  const controls = [
    {id:'threshold', name:'Threshold', min:-60, max:0, step:1, unit:' dB', value:-18, help:'The level where compression starts. Lower it to catch more of the performance; raise it to affect only louder moments. Adjust it to the actual input level.'},
    {id:'ratio', name:'Ratio', min:1, max:12, step:0.5, unit:':1', value:2, help:'How strongly the compressor turns down sound above the threshold. At 2:1, an input 2 dB over the threshold becomes about 1 dB over it, once the compressor has settled.'},
    {id:'attack', name:'Attack', min:1, max:100, step:1, unit:' ms', value:20, help:'How quickly the compressor reacts to a loud sound. Faster attack catches more of the initial hit; slower attack can let more of that initial punch through.'},
    {id:'release', name:'Release', min:10, max:1000, step:10, unit:' ms', value:150, help:'How quickly the compressor eases off after the signal falls. Too fast can sound uneven or distorted; too slow can keep the following sounds turned down.'},
    {id:'knee', name:'Knee', min:0, max:24, step:1, unit:' dB', value:6, help:'How gradually compression begins around the threshold. A soft knee eases into compression; a hard knee starts more abruptly.'},
    {id:'makeup', name:'Makeup gain', min:0, max:24, step:0.5, unit:' dB', value:0, help:'Raises the output after compression. Match the bypassed and processed loudness before deciding which sounds better.'},
    {id:'mix', name:'Mix', min:0, max:100, step:1, unit:'%', value:100, help:'Blends the compressed signal with the original. Less than 100% is parallel compression; not every hardware compressor has this control.'},
  ];
  const presets={
    neutral:{values:[-18,2,20,150,6,0,100], text:'A neutral starting point. Set the threshold to the incoming level; the numbers here are for illustration.'},
    vocal:{values:[-18,3,10,100,6,0,100], text:'Vocal: a moderate ratio and fairly quick response can smooth level changes. Set threshold for a few dB of gain reduction on louder phrases, then listen.'},
    drums:{values:[-18,4,30,100,3,0,100], text:'Drums: a slower attack can let the initial hit through. Set threshold to control peaks; adjust release to the rhythm.'},
    mix:{values:[-12,2,30,150,6,0,100], text:'Mix bus: begin gently, often with only 1–2 dB of gain reduction on louder sections. Set the threshold for the actual mix; avoid automatic makeup when comparing.'},
  };
  const c=(id,name,min,max,step,unit,value,help)=>({id,name,min,max,step,unit,value,help});
  const types={
    compressor:{name:'Compressor',intro:'A compressor turns down louder parts of a signal to control peaks or change its punch.',source:'https://downloads.izotope.com/docs/ozone8/dynamics/index.html',common:'Even out vocals, control drum peaks, or gently hold a mix together.',creative:'Try blending heavy compression with the original, or use a kick drum to trigger compression on a bass track through a sidechain.',controls,presets},
    eq:{name:'Equalizer',intro:'An equalizer changes the balance of low, middle, and high frequencies. This illustration represents one adjustable bell-shaped band.',source:'https://downloads.izotope.com/docs/neutron-elements100/en/04-equalizer/index.html',common:'Reduce muddy or resonant frequencies, or gently emphasize a useful part of an instrument.',creative:'Use a narrow boost to locate a resonance before cutting it, or use additional filters to create a telephone-like sound.',controls:[c('frequency','Frequency',20,20000,10,' Hz',1000,'The center frequency of this band. Lower numbers are bass; higher numbers are treble.'),c('gain','Gain',-18,18,0.5,' dB',0,'How much this band is boosted or cut. Zero leaves it unchanged.'),c('q','Q / bandwidth',0.2,10,0.1,'',1,'Higher Q affects a narrower frequency range; lower Q affects a wider range.')],presets:{neutral:{name:'Flat',values:[1000,0,1],text:'A flat band changes no frequencies. Choose a frequency and adjust gain after listening.'},mud:{name:'Low-mid cut',values:[300,-3,1],text:'A broad cut can reduce muddiness; find the problem frequency by listening.'},presence:{name:'Vocal presence',values:[3000,2,1],text:'A small broad boost may add clarity; reduce it if the sound becomes harsh.'}}},
    gate:{name:'Gate',intro:'A gate reduces sound below a chosen level, helping quiet unwanted noise between desired sounds.',source:'https://izotope.com/community/blog/noise-gates',common:'Reduce room noise between vocal phrases or drum hits without cutting off the desired sound.',creative:'Use a sidechain-triggered gate to rhythmically open a sustained sound in time with another track.',controls:[c('threshold','Threshold',-80,0,1,' dB',-35,'The level that opens the gate. Set it above noise and below the quietest desired sound.'),c('range','Range',0,80,1,' dB',20,'How much quieter the signal becomes when the gate is closed. Smaller reductions can sound more natural.'),c('attack','Attack',1,100,1,' ms',5,'How quickly the gate opens. A slow opening can cut off the beginning of a note.'),c('hold','Hold',0,500,5,' ms',50,'How long the gate stays open before release begins.'),c('release','Release',10,2000,10,' ms',200,'How gradually the gate closes. Too fast can truncate a note or cymbal decay.')],presets:{neutral:{name:'Gentle gate',values:[-35,15,5,50,200],text:'Use modest reduction and tune threshold to the recording; listen for missing quiet notes.'},drums:{name:'Drum cleanup',values:[-30,25,2,80,250],text:'Start with a fast opening and a release long enough to preserve the drum decay.'},vocal:{name:'Vocal phrases',values:[-40,12,5,100,300],text:'Use gentle reduction and preserve breaths and quiet words.'}}},
    limiter:{name:'Limiter',intro:'A limiter is strong dynamics control used to restrain peaks. This example does not guarantee a true-peak ceiling.',source:'https://downloads.izotope.com/docs/ozone8/maximizer/index.html',common:'Catch occasional peaks or increase mix level while monitoring distortion and dynamics.',creative:'Push a limiter deliberately for an aggressive sound, then compare at matched loudness.',controls:[c('threshold','Threshold',-40,0,1,' dB',-6,'The level where limiting begins in this example. Some limiters also add gain as threshold is lowered.'),c('ceiling','Ceiling',-12,0,0.1,' dB',-1,'The intended maximum output level. A sample-peak ceiling is not necessarily a true-peak ceiling.'),c('release','Release',10,1000,10,' ms',150,'How quickly the limiter recovers. Some algorithms choose this automatically.'),c('gain','Input gain',0,24,0.5,' dB',0,'Raises the signal into the limiter, usually increasing gain reduction.')],presets:{neutral:{name:'Peak control',values:[-6,-1,150,0],text:'Start conservatively and adjust for occasional peaks.'},mix:{name:'Mix finish',values:[-4,-1,150,0],text:'An example ceiling only. Use a true-peak meter where needed and listen for lost dynamics.'}}},
    saturation:{name:'Saturation / exciter',intro:'Saturation adds harmonics and can gently color or deliberately distort sound.',source:'https://downloads.izotope.com/docs/ozone8/exciter/index.html',common:'Add subtle harmonics to help a vocal, bass or mix feel more present.',creative:'Blend strong saturation in parallel, or color a separate frequency band.',controls:[c('drive','Drive / amount',0,100,1,'%',10,'How strongly the signal enters saturation. More drive usually adds harmonics and may add distortion.'),c('tone','Tone',-12,12,0.5,' dB',0,'A simplified brightness adjustment. Actual devices may use filters or frequency bands.'),c('output','Output',-24,12,0.5,' dB',0,'Adjust output so a louder setting is not mistaken for a better sound.'),c('mix','Mix',0,100,1,'%',100,'Blends the processed sound with the original. Not every hardware device offers this.')],presets:{neutral:{name:'Subtle color',values:[10,0,0,100],text:'Start with modest drive and compare at matched loudness.'},parallel:{name:'Parallel color',values:[45,0,-3,30],text:'Blend stronger drive with the dry signal; adjust output and mix by ear.'}}},
    transient:{name:'Transient shaper',intro:'A transient shaper changes the beginning and tail of a sound independently.',source:'https://downloads.izotope.com/guides/iZotope-Mixing-Guide-Principles-Tips-Techniques.pdf',common:'Bring out a drum hit or shorten its ring without a traditional compressor.',creative:'Soften an attack or exaggerate sustain for an unusual texture.',controls:[c('attack','Attack amount',-12,12,0.5,' dB',0,'Raises or lowers the beginning of a detected hit. This is an amount, not a compressor attack time.'),c('sustain','Sustain amount',-12,12,0.5,' dB',0,'Raises or lowers the tail after the initial hit.'),c('output','Output',-24,12,0.5,' dB',0,'Adjust output for a fair comparison with the original.'),c('mix','Mix',0,100,1,'%',100,'Blends the processed signal with the original.')],presets:{neutral:{name:'Unchanged',values:[0,0,0,100],text:'Both attack and sustain start unchanged.'},punch:{name:'Drum punch',values:[3,-2,0,100],text:'More attack and less sustain can tighten a drum; adjust by ear.'},soft:{name:'Softer attack',values:[-3,1,0,100],text:'Reduce the initial hit and add a little tail for a softer texture.'}}},
  };
  // Starting points are examples, not universal device settings. Levels and algorithms differ.
  const guidance={
    compressor:{
      threshold:['dB relative to the device’s level reference','Set for the incoming signal and desired gain reduction; the examples use −18 or −12 dB.'],
      ratio:['ratio (input change : output change)','Try 2:1–4:1 as a starting range; higher ratios control peaks more strongly.'],
      attack:['milliseconds (ms)','The examples use 10–30 ms; adjust for the instrument and desired initial punch.'],
      release:['milliseconds (ms)','The examples use 100–150 ms; adjust to the rhythm and how the signal decays.'],
      knee:['decibels (dB)','The examples use 3–6 dB; 0 is a hard knee in this illustration.'],
      makeup:['decibels (dB)','Start at 0 dB, then match processed and bypassed levels.'],
      mix:['percent processed (%)','100% is fully processed; lower settings blend in the original signal.']
    },
    eq:{
      frequency:['hertz (Hz)','20–20,000 Hz covers the illustrated audible range; choose the frequency by listening.'],
      gain:['decibels (dB)','Try small changes such as −3 to +2 dB; the appropriate amount depends on the source.'],
      q:['unitless Q','Q of 1 is a broad starting point here; higher values narrow the affected band.']
    },
    gate:{
      threshold:['dB relative to the device’s level reference','Set between the unwanted noise and the quietest desired sound; examples use −40 to −30 dB.'],
      range:['decibels (dB)','The examples use 12–25 dB of reduction; less can sound more natural.'],
      attack:['milliseconds (ms)','The examples use 2–5 ms; avoid cutting off the start of a note.'],
      hold:['milliseconds (ms)','The examples use 50–100 ms; adjust to the source.'],
      release:['milliseconds (ms)','The examples use 200–300 ms; listen for cut-off note tails.']
    },
    limiter:{
      threshold:['dB relative to the device’s level reference','Depends on input level and limiter design; the examples use −6 to −4 dB.'],
      ceiling:['decibels (dB)','−1 dB is an example here; delivery requirements and true-peak behavior vary.'],
      release:['milliseconds (ms)','150 ms is the illustration’s starting point; some limiters use automatic release.'],
      gain:['decibels (dB)','Start at 0 dB and raise only as needed while monitoring distortion.']
    },
    saturation:{
      drive:['percent of this illustration’s scale (%)','10% is a subtle starting example and 45% is a stronger parallel example; scales differ between devices.'],
      tone:['decibels (dB)','Start at 0 dB and adjust by ear; real tone controls may use different units.'],
      output:['decibels (dB)','Start at 0 dB and adjust to match the bypassed level.'],
      mix:['percent processed (%)','100% is fully processed; the parallel example uses 30%.']
    },
    transient:{
      attack:['decibels (dB)','Start at 0 dB; the examples use −3 to +3 dB. This is amount, not time.'],
      sustain:['decibels (dB)','Start at 0 dB; the examples use −2 to +1 dB.'],
      output:['decibels (dB)','Start at 0 dB and adjust to match the bypassed level.'],
      mix:['percent processed (%)','100% is fully processed; lower settings blend in the original.']
    }
  };
  // Explicit categories and complementary examples; these illustrations do not process audio.
  types.eq.name='Single-band EQ';
  const bands=[['low','Low',150],['mid','Mid',1000],['high','High',6000]];
  types.eqmulti={name:'Multiband EQ (3 bands)',intro:'Three bell-shaped EQ bands combine to shape low, mid and high frequencies.',source:'https://downloads.izotope.com/docs/neutron-elements100/en/04-equalizer/index.html',common:'Make separate tonal adjustments across different parts of an instrument or mix.',creative:'Experiment with a broad boost and a narrower cut in different frequency regions.',controls:bands.flatMap(([id,label,f])=>[
    c(id+'Frequency',label+' frequency',20,20000,10,' Hz',f,`Center frequency of the ${label.toLowerCase()} band.`),
    c(id+'Gain',label+' gain',-18,18,.5,' dB',0,`Boost or cut for the ${label.toLowerCase()} band.`),
    c(id+'Q',label+' Q',.2,10,.1,'',1,`Bandwidth of the ${label.toLowerCase()} band; higher Q is narrower.`)
  ]),presets:{neutral:{name:'Flat',values:[150,0,1,1000,0,1,6000,0,1],text:'All three bands start flat. Choose frequencies by listening.'},example:{name:'Three-band example',values:[150,2,1,400,-3,1,6000,2,1],text:'An illustrative combination of broad boosts and a low-mid cut. Adapt to the actual source.'}}};
  guidance.eqmulti=Object.fromEntries(bands.flatMap(([id])=>[[id+'Frequency',guidance.eq.frequency],[id+'Gain',guidance.eq.gain],[id+'Q',guidance.eq.q]]));
  types.sidechain={name:'Compressor with detector filter',intro:'A compressor can filter what its detector listens to while compressing the full signal. This example illustrates a detector high-pass filter, not an audible EQ or audio processor.',source:'https://downloads.izotope.com/docs/ozone8/dynamics/index.html',common:'Reduce how strongly low-frequency energy triggers bus compression.',creative:'Change the detector filter to make the compressor respond differently to bass-heavy material.',controls:[...controls.slice(0,4),c('detectorFrequency','Detector high-pass',20,1000,10,' Hz',100,'Frequencies below this cutoff are reduced in the detector; the filter does not directly EQ the output.'),controls[6]],presets:{neutral:{name:'Gentle detector filter',values:[-18,2,20,150,100,100],text:'Illustrative settings. Adjust the detector cutoff, threshold and timing to the signal.'}}};
  guidance.sidechain={threshold:guidance.compressor.threshold,ratio:guidance.compressor.ratio,attack:guidance.compressor.attack,release:guidance.compressor.release,detectorFrequency:['hertz (Hz)','The illustration starts at 100 Hz; choose a cutoff to change what triggers compression.'],mix:guidance.compressor.mix};
  types.dynamicEq={name:'Dynamic EQ',intro:'A dynamic EQ changes a selected frequency band when its detector crosses a threshold. The graph shows the illustrated maximum cut, not a live measurement.',source:'https://downloads.izotope.com/docs/ozone8/dynamic-eq/index.html',common:'Tame a resonance that appears only on louder notes.',creative:'Apply frequency-specific control only when another source triggers it, when a device offers sidechain input.',controls:[c('frequency','Frequency',20,20000,10,' Hz',3000,'Center frequency of the affected band.'),c('gain','Maximum cut',-18,0,.5,' dB',-3,'Illustrative maximum reduction of the selected band; actual reduction depends on the signal and settings.'),c('q','Q / bandwidth',.2,10,.1,'',1,'Higher Q makes the selected band narrower.'),controls[0],controls[2],controls[3]],presets:{neutral:{name:'Gentle dynamic cut',values:[3000,-3,1,-18,20,150],text:'An illustrative maximum cut; adjust threshold to the incoming signal.'}}};
  guidance.dynamicEq={frequency:guidance.eq.frequency,gain:['decibels (dB)','Start with a modest maximum cut such as −3 dB; adjust by listening.'],q:guidance.eq.q,threshold:guidance.compressor.threshold,attack:guidance.compressor.attack,release:guidance.compressor.release};
  types.deesser={name:'De-esser',intro:'A de-esser detects excessive sibilance and reduces it dynamically. Devices may reduce a frequency band or the full signal.',source:'https://downloads.izotope.com/docs/rx6/24-de-ess/index.html',common:'Reduce overly sharp S and SH sounds in vocals.',creative:'Control other sharp high-frequency sounds carefully without dulling the entire track.',controls:[c('frequency','Detection frequency',1000,12000,100,' Hz',6000,'Choose the high-frequency region used to detect sibilance; implementations vary.'),controls[0],controls[1],c('range','Maximum reduction',0,18,.5,' dB',4,'Limits how much the de-esser can reduce the signal when triggered.'),controls[3]],presets:{neutral:{name:'Gentle vocal',values:[6000,-18,2,4,150],text:'An example only. Find the sibilance and set the threshold for the actual vocal.'}}};
  guidance.deesser={frequency:['hertz (Hz)','The example starts at 6 kHz; sibilance varies by voice and microphone.'],threshold:guidance.compressor.threshold,ratio:guidance.compressor.ratio,range:['decibels (dB)','The example limits reduction to 4 dB; listen for a lisp or dullness.'],release:guidance.compressor.release};
  types.preamp={name:'Mic preamp',intro:'A microphone preamp raises the small signal from a mic to a usable level for recording or mixing.',source:'https://support.focusrite.com/hc/en-gb/articles/8986949204498-I-m-getting-little-or-no-signal-from-my-microphone-or-mic-level-equipment',common:'Set input gain while the performer is playing at their loudest; leave room for unexpected peaks. Some microphones require 48 V phantom power: check the microphone and preamp manuals before enabling it.',creative:'Some preamps allow input gain and output level to be adjusted separately; try different settings and match output levels when comparing their character.',controls:[c('gain','Input gain',0,70,1,' dB',30,'Amplifies the microphone signal before it reaches later equipment. Set it for the actual mic and source, avoiding overload.'),c('output','Output trim',-20,10,1,' dB',0,'Adjusts the outgoing level on preamps that provide a separate output control. It cannot undo clipping earlier in the chain.'),c('highpass','High-pass frequency',20,200,5,' Hz',80,'The cutoff of an optional high-pass filter, when that filter is enabled. It reduces low-frequency rumble; not every preamp has one.')],presets:{neutral:{name:'Starting point',values:[30,0,80],text:'Illustrative values only: set gain for the actual microphone and loudest performance. Use a high-pass filter only if needed and available.'}}};
  guidance.preamp={gain:['decibels (dB)','Preamp ranges vary; 30 dB is only an example. Use the input meter and leave headroom for peaks.'],output:['decibels (dB)','Start at 0 dB where a separate output trim is available; match levels when comparing.'],highpass:['hertz (Hz)','80 Hz is an example if a high-pass filter is enabled. Adjust or bypass it for the source.']};
  const categories=[['Dynamics',['compressor','gate','transient']],['EQ / frequency',['eq','eqmulti']],['Mastering and color',['limiter','saturation']],['Combined processors',['sidechain','dynamicEq','deesser']],['Preamps',['preamp']]];
  const host=$('procControls'), help=$('procHelp'), type=$('procType'), preset=$('procPreset');
  type.innerHTML=categories.map(([label,ids])=>`<optgroup label="${label}">${ids.map(id=>`<option value="${id}">${types[id].name}</option>`).join('')}</optgroup>`).join('');
  let current=types.compressor;
  let hovered=null, focused=null;
  function highlight(){
    const id=hovered || focused;
    help.querySelectorAll('[data-proc-help]').forEach(row=>row.classList.toggle('is-active',row.dataset.procHelp===id));
    host.querySelectorAll('[data-proc]').forEach(row=>row.classList.toggle('is-active',row.dataset.proc===id));
  }
  /* Continuous bell-response approximation using the analog peaking-EQ formula; no audio is processed. */
  function bellDb(f, center, gain, q){
    const A=Math.pow(10,gain/40), x=f/center, real=1-x*x, top=x*A/q, bottom=x/(A*q);
    return 10*Math.log10((real*real+top*top)/(real*real+bottom*bottom));
  }
  function renderGraph(){
    const host=$('procEqGraph'), kind=type.value;
    if(!['eq','eqmulti','dynamicEq'].includes(kind)){host.hidden=true;host.innerHTML='';return;}
    host.hidden=false;
    const val=id=>Number($('proc_'+id).value);
    const plots=kind==='eqmulti'?bands.map(([id,label])=>({label,frequency:val(id+'Frequency'),gain:val(id+'Gain'),q:val(id+'Q')})):[{label:kind==='dynamicEq'?'Maximum cut':'Band',frequency:val('frequency'),gain:val('gain'),q:val('q')}];
    const W=600,H=230,L=42,R=12,T=12,B=29, plotW=W-L-R, plotH=H-T-B;
    const x=f=>L+Math.log(f/20)/Math.log(1000)*plotW;
    const y=db=>T+(18-Math.max(-18,Math.min(18,db)))/36*plotH;
    const colors=['var(--mic)','var(--ok)','var(--red)'];
    let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Illustrative EQ response. ${plots.map(p=>`${p.label}: ${p.frequency} hertz, ${p.gain} decibels, Q ${p.q}`).join('; ')}"><rect x="${L}" y="${T}" width="${plotW}" height="${plotH}" fill="var(--card)"/>`;
    for(const db of [-18,-12,-6,0,6,12,18])svg+=`<line x1="${L}" x2="${W-R}" y1="${y(db)}" y2="${y(db)}" stroke="var(--rule)"/><text x="${L-5}" y="${y(db)+4}" text-anchor="end" fill="var(--mute)" font-size="10">${db>0?'+':''}${db}</text>`;
    const major=[20,100,1000,10000,20000], minor=kind==='eq'?[30,40,50,60,70,80,200,300,400,500,600,700,800,2000,3000,4000,5000,6000,7000,8000,12000,15000]:[];
    for(const f of minor)svg+=`<line class="procEqGridMinor" x1="${x(f)}" x2="${x(f)}" y1="${T}" y2="${H-B}" stroke="var(--rule)" opacity=".45"/>`;
    for(const f of major)svg+=`<line x1="${x(f)}" x2="${x(f)}" y1="${T}" y2="${H-B}" stroke="var(--rule)"/><text x="${x(f)}" y="${H-10}" text-anchor="middle" fill="var(--mute)" font-size="10">${f>=1000?(f/1000)+'k':f}</text>`;
    // The tinted band is a qualitative width cue, so Q remains visible even when gain is zero.
    plots.forEach((p,i)=>{const half=1/(2*Math.max(.2,p.q)), lo=Math.max(20,p.frequency*Math.pow(2,-half)),hi=Math.min(20000,p.frequency*Math.pow(2,half));svg+=`<rect x="${x(lo)}" y="${T}" width="${Math.max(0,x(hi)-x(lo))}" height="${plotH}" fill="${colors[i]}" opacity=".09"/><line x1="${x(p.frequency)}" x2="${x(p.frequency)}" y1="${T}" y2="${H-B}" stroke="${colors[i]}" stroke-dasharray="3 4" opacity=".6"/>`;});
    const path=fn=>Array.from({length:181},(_,i)=>{const f=20*Math.pow(1000,i/180);return `${i?'L':'M'}${x(f).toFixed(1)},${y(fn(f)).toFixed(1)}`;}).join(' ');
    if(plots.length>1)plots.forEach((p,i)=>{svg+=`<path d="${path(f=>bellDb(f,p.frequency,p.gain,p.q))}" fill="none" stroke="${colors[i]}" stroke-width="1.5" opacity=".75"/>`;});
    svg+=`<path class="procEqTotal" d="${path(f=>plots.reduce((sum,p)=>sum+bellDb(f,p.frequency,p.gain,p.q),0))}" fill="none" stroke="${plots.length>1?'var(--ink)':'var(--mic)'}" stroke-width="2.5"/></svg>`;
    host.innerHTML=`<strong>Frequency response</strong>${svg}<div class="m">Hz left to right · dB vertically. Shading is an approximate bandwidth guide; the line is the illustrative ${kind==='dynamicEq'?'maximum cut':'response'}. ${plots.length>1?'Colored lines are individual bands; the contrasting line is their sum. ':''}The plot clips at ±18 dB and is not a measurement.</div>`;
  }
  function isFader(control){return /threshold|gain|output|ceiling|range/i.test(control.id) || /gain|maximum cut|maximum reduction/i.test(control.name);}
  function syncControl(control){
    const el=$('proc_'+control.id), label=el.closest('label');
    $('proc_'+control.id+'_value').textContent=el.value+control.unit;
    el.setAttribute('aria-valuetext',el.value+control.unit);
    if(!isFader(control)){
      const position=Math.max(0,Math.min(1,(Number(el.value)-control.min)/(control.max-control.min)));
      label.style.setProperty('--knob-angle',(-150+300*position)+'deg');
      label.style.setProperty('--knob-fill',100*position);
    }
  }
  function applyPreset(){const p=current.presets[preset.value];if(!p)return;current.controls.forEach((control,i)=>{const el=$('proc_'+control.id);el.value=p.values[i];syncControl(control);});$('procPresetHelp').textContent=p.text;renderGraph();}
  function render(){
    current=types[type.value] || types.compressor;
    $('procIntro').textContent=current.intro; $('procDeviceTitle').textContent=current.name.toUpperCase(); $('procCommon').textContent=current.common; $('procCreative').textContent=current.creative; $('procSource').href=current.source;
    preset.innerHTML='<option value="" disabled hidden>Custom</option>'+Object.entries(current.presets).map(([id,p])=>`<option value="${id}">${p.name||id.charAt(0).toUpperCase()+id.slice(1)}</option>`).join('');preset.value='neutral';
    host.innerHTML=current.controls.map(control=>{
      const fader=isFader(control), input=`<input id="proc_${control.id}" class="${fader?'procFaderRange':'procKnobRange'}" type="range" min="${control.min}" max="${control.max}" step="${control.step}" value="${control.value}" aria-label="${current.name} ${control.name}">`;
      const dial=`<span class="procKnob" aria-hidden="true"><svg viewBox="0 0 100 100"><path class="procKnobScale" d="M30 84.64 A40 40 0 1 1 70 84.64" pathLength="100"/><path class="procKnobFill" d="M30 84.64 A40 40 0 1 1 70 84.64" pathLength="100"/></svg><span class="procKnobFace"></span><span class="procKnobNeedle"></span></span><output id="proc_${control.id}_value">${control.value}${control.unit}</output>${input}`;
      const slider=`<span class="procFader">${input}</span><output id="proc_${control.id}_value">${control.value}${control.unit}</output>`;
      return `<label class="procControl ${fader?'is-fader':'is-knob'}" for="proc_${control.id}" data-proc="${control.id}" title="${control.help}"><span class="procControlName">${control.name}</span>${fader?slider:dial}</label>`;
    }).join('');
    hovered=null;focused=null;
    help.innerHTML='<h3>Controls</h3><p class="m">Ranges shown are for this illustration. Starting points vary with the signal and device.</p>'+current.controls.map(control=>{
      const [unit,starting]=guidance[type.value][control.id];
      const display=n=>n+control.unit;
      return `<div class="procExplanation" data-proc-help="${control.id}"><b>${control.name}</b><p>${control.help}</p><p class="m procMeta"><b>Unit:</b> ${unit} · <b>Illustrated range:</b> ${display(control.min)}–${display(control.max)}</p><p class="m procStarting"><b>Starting point:</b> ${starting}</p></div>`;
    }).join('');
    current.controls.forEach(control=>{
      const el=$('proc_'+control.id), label=el.closest('label');
      label.addEventListener('mouseenter',()=>{hovered=control.id;highlight();});
      label.addEventListener('mouseleave',()=>{if(hovered===control.id)hovered=null;highlight();});
      el.addEventListener('focus',()=>{focused=control.id;highlight();});
      el.addEventListener('blur',()=>{if(focused===control.id)focused=null;highlight();});
      el.addEventListener('input',()=>{syncControl(control);preset.value='';renderGraph();});
      if(!isFader(control)){
        const knob=label.querySelector('.procKnob');
        const move=e=>{
          const r=knob.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2);
          if(Math.hypot(dx,dy)<4)return;
          const angle=Math.max(-150,Math.min(150,Math.atan2(dx,-dy)*180/Math.PI));
          const raw=control.min+(angle+150)/300*(control.max-control.min);
          const next=control.min+Math.round((raw-control.min)/control.step)*control.step;
          el.value=Math.max(control.min,Math.min(control.max,next));el.dispatchEvent(new Event('input',{bubbles:true}));
        };
        knob.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();el.focus();knob.setPointerCapture(e.pointerId);move(e);});
        knob.addEventListener('pointermove',e=>{if(knob.hasPointerCapture(e.pointerId))move(e);});
      }
    });
    applyPreset();
  }
  type.addEventListener('change',render);preset.addEventListener('change',applyPreset);render();
})();
