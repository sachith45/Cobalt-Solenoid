(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const levels = [
    { tutorial:true, name:"L-01 // MAGNETIC AWAKENING", tempo:760, nodes:["S-01","S-02"], locks:[["S-01","S-02"],["S-02","S-01"]] },
    { empOnly:true, name:"L-02 // EMP INTERFERENCE", tempo:720, nodes:["S-01","S-02","S-03"], locks:[["S-01","S-02","S-03"],["S-03","S-01","S-02"],["S-02","S-03","S-01"]] },
    { tremorChallenge:true, noEmp:true, name:"L-03 // ORE TREMOR CHALLENGE", tempo:690, nodes:["S-01","S-02","S-03","S-04"], locks:[["S-01","S-03","S-02","S-04"],["S-04","S-02","S-01","S-03"],["S-02","S-04","S-03","S-01"],["S-03","S-01","S-04","S-02"]] },
    { overload:true, name:"L-04 // SOLENOID OVERLOAD", tempo:630, nodes:["S-01","S-02","S-03","S-04","S-05"], locks:[["S-01","S-04","S-02","S-05","S-03"],["S-05","S-02","S-04","S-01","S-03"],["S-03","S-01","S-05","S-02","S-04"],["S-04","S-03","S-01","S-05","S-02"],["S-02","S-05","S-03","S-04","S-01"]] },
    { cascade:true, name:"L-05 // CASCADE FAULT", tempo:560, nodes:["S-01","S-02","S-03","S-04","S-05","S-06"], locks:[["S-01","S-04","S-02","S-06","S-03","S-05"],["S-05","S-02","S-06","S-01","S-04","S-03"],["S-03","S-06","S-01","S-05","S-02","S-04"],["S-04","S-01","S-05","S-03","S-06","S-02"],["S-06","S-03","S-02","S-05","S-01","S-04"],["S-02","S-05","S-04","S-01","S-06","S-03"]] },
    { resonance:true, name:"L-06 // RESONANCE DEPTHS", tempo:520, nodes:["S-01","S-02","S-03","S-04","S-05","S-06","S-07"], locks:[["S-02","S-05","S-01","S-07","S-03","S-06","S-04"],["S-06","S-01","S-04","S-07","S-02","S-05","S-03"],["S-03","S-07","S-05","S-01","S-06","S-04","S-02"],["S-07","S-02","S-04","S-06","S-01","S-03","S-05"],["S-04","S-06","S-02","S-05","S-07","S-01","S-03"],["S-05","S-03","S-07","S-02","S-04","S-06","S-01"],["S-01","S-07","S-03","S-05","S-02","S-06","S-04"]] },
    { reactor:true, resonance:true, cascade:true, name:"L-07 // MASTER COBALT REACTOR", tempo:480, nodes:["S-01","S-02","S-03","S-04","S-05","S-06","S-07","S-08"], locks:[["S-01","S-08","S-03","S-06","S-02","S-07","S-04","S-05"],["S-05","S-02","S-07","S-01","S-08","S-04","S-06","S-03"],["S-03","S-06","S-08","S-02","S-05","S-01","S-07","S-04"],["S-08","S-04","S-01","S-07","S-03","S-06","S-02","S-05"],["S-02","S-07","S-05","S-03","S-08","S-01","S-04","S-06"],["S-06","S-01","S-04","S-08","S-02","S-07","S-05","S-03"],["S-04","S-08","S-06","S-01","S-03","S-05","S-02","S-07"],["S-07","S-03","S-02","S-06","S-04","S-08","S-01","S-05"]] }
  ];
  let levelIndex=0, selected=0, intensity=50, energy=100, integrity=3, running=false, paused=false, pulseCooldown=0, lastPulse=-1000;
  let lockIndex=0, stepIndex=0, completed=[], rhythmStart=0, lastFrame=0, empUntil=0, empWarning=false, tremorUntil=0, tremorWarning=false, tremorAt=0, tremorStart=0, tremorZone=-1, nextEmp=0, nextTremor=0, lastNode=-1;
  let levelStart=0, totalMiss=0;
  let score=0;
  let solenoidNodes=[];
  let gameState="menu";
  function setGameState(state){gameState=state;}
  const SAVE_KEY="cobaltSolenoidSave";
  let saveData={unlocked:1,bestScores:Array(7).fill(0),progress:0};
  function loadSave(){
    try{
      const raw=localStorage.getItem(SAVE_KEY); if(!raw)return;
      const parsed=JSON.parse(raw);
      if(!parsed||!Number.isInteger(parsed.unlocked)||parsed.unlocked<1||parsed.unlocked>7||!Array.isArray(parsed.bestScores)||parsed.bestScores.length!==7)return;
      saveData={unlocked:parsed.unlocked,bestScores:parsed.bestScores.map(v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0),progress:Number.isFinite(parsed.progress)?Math.max(0,parsed.progress):0};
    }catch{saveData={unlocked:1,bestScores:Array(7).fill(0),progress:0};}
  }
  function writeSave(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(saveData));}catch{}}
  loadSave();
  function updateScore(points){score+=points;$("scoreText").textContent=String(score).padStart(6,"0");}

  function currentTempo(){
    if(!levels[levelIndex].tremorChallenge) return levels[levelIndex].tempo;
    return levels[levelIndex].tempo*[1,.86,1.12,.94][(lockIndex+stepIndex)%4];
  }

  function nodePositions(count) {
    const presets=[.30,.22,.68,.30,.50,.56,.82,.52,.16,.56,.84,.76,.38,.82,.58,.18];
    const pts=[];
    for(let i=0;i<count;i++) pts.push({x:presets[(i*2)%16]/100 || .5,y:presets[(i*2+1)%16]/100 || .5});
    // deterministic spread, fallback
    const ring=Math.min(count,8);
    for(let i=0;i<count;i++) {
      const a=(i/ring)*Math.PI*2-Math.PI/2;
      pts[i]={x:.5+Math.cos(a)*(.34+(i%2)*.04),y:.5+Math.sin(a)*(.34+(i%2)*.04)};
    }
    return pts;
  }
  function log(msg) {
    const el=$("systemLog"); const d=document.createElement("div"); d.textContent=`> ${msg}`; el.prepend(d); while(el.children.length>14) el.lastChild.remove();
  }
  class Solenoid {
    constructor(id,index,position,charge,parent){
      this.id=id;this.index=index;this.position=position;this.charge=charge;
      this.element=document.createElement("button");
      this.element.className="solenoid";this.element.dataset.index=index;this.element.setAttribute("aria-label",`Select ${id}`);
      this.element.style.left=(position.x*100)+"%";this.element.style.top=(position.y*100)+"%";
      const reversed=levels[levelIndex].resonance&&[1,3,5,7].includes(index);
      this.element.innerHTML=`<div class="ring"><i class="coil coil-a"></i><i class="coil coil-b"></i></div><span class="active-node-label">ACTIVE</span><span class="node-id">${id}${reversed?" ↺":""}</span><div class="charge"><i style="width:${charge}%"></i></div><span class="node-name">${reversed?"REVERSE // LOW INTENSITY":"SOLENOID "+String(index+1).padStart(2,"0")}</span>`;
      this.element.addEventListener("click",()=>selectNode(index));
      parent.appendChild(this.element);this.setSelected(index===selected);
    }
    setSelected(selected){
      this.element.classList.toggle("selected",selected);
      this.element.setAttribute("aria-pressed",selected?"true":"false");
    }
  }
  function renderNodes() {
    const holder=$("nodes"); holder.innerHTML="";
    solenoidNodes=[];
    const pts=nodePositions(levels[levelIndex].nodes.length);
    levels[levelIndex].nodes.forEach((id,i)=>{
      solenoidNodes.push(new Solenoid(id,i,pts[i],78-(i%3)*11,holder));
    });
  }
  function drawCables(now=performance.now()) {
    const c=$("mineCanvas"), b=c.parentElement, dpr=devicePixelRatio||1;
    const targetW=Math.max(1,Math.round(b.clientWidth*dpr)),targetH=Math.max(1,Math.round(b.clientHeight*dpr));
    if(c.width!==targetW||c.height!==targetH){c.width=targetW;c.height=targetH;}
    const ctx=c.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);
    const w=b.clientWidth,h=b.clientHeight,hue=["#65e8ff","#79a7ff","#ffc857","#c875ff","#ff5a67","#58ffc2","#ffffff"][levelIndex];
    ctx.clearRect(0,0,w,h);

    const rock=ctx.createRadialGradient(w*.5,h*.55,10,w*.5,h*.55,Math.max(w,h)*.72);
    rock.addColorStop(0,"rgba(24,48,56,.72)");rock.addColorStop(.55,"rgba(8,22,28,.96)");rock.addColorStop(1,"#050a0f");
    ctx.fillStyle=rock;ctx.fillRect(0,0,w,h);

    ctx.save();ctx.globalAlpha=.38;ctx.strokeStyle=hue;ctx.lineWidth=1;
    for(let i=0;i<7;i++){const x=(i*149+37)%w,y=(i*97+23)%h;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+18,y+35);ctx.lineTo(x-8,y+62);ctx.stroke();}
    ctx.restore();

    const time=now/1000;
    for(let i=0;i<8+levelIndex;i++){
      const x=(i*137+43)%w,y=(i*83+29)%h,pulse=.65+.35*Math.sin(time*1.8+i*.9),s=10+(i%3)*5;
      ctx.save();ctx.translate(x,y);ctx.shadowColor=hue;ctx.shadowBlur=14*pulse;ctx.fillStyle=hue;
      ctx.globalAlpha=.38+.35*pulse;ctx.beginPath();
      ctx.moveTo(0,-s*1.3);ctx.lineTo(s*.55,-s*.05);ctx.lineTo(s*.18,s*1.15);ctx.lineTo(-s*.48,s*.7);ctx.closePath();ctx.fill();ctx.restore();
    }

    ctx.strokeStyle=hue+"55";ctx.lineWidth=3;
    for(let i=0;i<2+levelIndex%3;i++){const x=30+i*55;ctx.strokeRect(x,50,18,12);ctx.beginPath();ctx.moveTo(x+9,62);ctx.lineTo(x+9,h-30);ctx.stroke();}
    const pts=nodePositions(levels[levelIndex].nodes.length).map(p=>({x:p.x*w,y:p.y*h}));
    ctx.strokeStyle="rgba(77,125,137,.28)";ctx.lineWidth=2;
    for(let i=0;i<pts.length;i++){ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[(i+1)%pts.length].x,pts[(i+1)%pts.length].y);ctx.stroke();}
  }
  function selectNode(i) {
    if(!running||paused)return;
    const el=[...document.querySelectorAll(".solenoid")][i];
    if(el&&el.classList.contains("disabled")){log(`NODE ${levels[levelIndex].nodes[i]} EMP LOCKOUT`);return;}
    selected=i; lastNode=i;
    solenoidNodes.forEach((node,j)=>node.setSelected(j===i));
    $("selectedNode").textContent=levels[levelIndex].nodes[i]; pulseCooldown=Math.min(pulseCooldown,.18);
  }
  function setIntensity(v){ intensity=Math.max(20,Math.min(100,v)); $("intensity").value=intensity;$("intensityValue").textContent=intensity+"%"; }
  function renderLock() {
    const seq=levels[levelIndex].locks[lockIndex]; $("lockCount").textContent=`${lockIndex+1} / ${levels[levelIndex].locks.length}`;
    $("activeLock").querySelector(".lock-id").textContent=`L-${String.fromCharCode(65+lockIndex)}${lockIndex+1}`;
    $("sequence").innerHTML=seq.map((n,i)=>`<div class="seq-node ${i<stepIndex?"done":i===stepIndex?"current":""}">${n}</div>`).join("");
    $("lockProgress").style.setProperty("--progress",(stepIndex/seq.length*100)+"%");
    $("pinMechanism").innerHTML=seq.map((_,i)=>`<i class="${i<stepIndex?"engaged":""}"></i>`).join("");
    $("lockStatusRail").innerHTML=levels[levelIndex].locks.map((_,i)=>`<i class="${i<lockIndex?"complete":i===lockIndex?"active":""}" title="Lock ${i+1} ${i<lockIndex?"complete":"incomplete"}"></i>`).join("");
  }
  function renderIntegrity(){
    $("integrityPips").innerHTML=Array.from({length:3},(_,i)=>`<i class="pip ${i<integrity?"active":""}"></i>`).join("");
  }
  function updateEnergy() {
    $("energyFill").style.width=energy+"%";$("energyText").textContent=Math.ceil(energy)+"%";
    $("energyWarning").textContent=energy<25?"LOW ENERGY — RECOVERY LIMITED":energy<50?"ENERGY RESERVE LOW":"ENERGY NOMINAL";
    $("energyWarning").classList.toggle("low",energy<50);
    document.querySelector(".energy-panel")?.classList.toggle("critical",energy<25);
  }
  function pulseCost(){
    return levels[levelIndex].resonance?.8+intensity*.006:10+intensity*.09;
  }
  function insufficientEnergyFeedback(cost){
    timing(`INSUFFICIENT ENERGY — NEED ${cost.toFixed(1)}%`,"miss");
    document.querySelector(".energy-panel")?.classList.remove("energy-flash");
    void document.querySelector(".energy-panel")?.offsetWidth;
    document.querySelector(".energy-panel")?.classList.add("energy-flash");
  }
  function createPulseEffect(){
    const board=$("mineBoard"), node=solenoidNodes[selected]?.element;
    if(!board||!node)return;
    const rect=board.getBoundingClientRect(),nodeRect=node.getBoundingClientRect();
    const startX=rect.width*.5,startY=rect.height*.92;
    const endX=nodeRect.left-rect.left+nodeRect.width*.5,endY=nodeRect.top-rect.top+nodeRect.height*.5;
    const dx=endX-startX,dy=endY-startY,distance=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
    const beam=document.createElement("div");beam.className="pulse-beam";
    beam.style.left=startX+"px";beam.style.top=startY+"px";beam.style.width=distance+"px";beam.style.setProperty("--angle",angle+"deg");
    board.appendChild(beam);
    const impact=document.createElement("div");impact.className="pulse-impact";impact.style.left=endX+"px";impact.style.top=endY+"px";board.appendChild(impact);
    setTimeout(()=>{beam.remove();impact.remove();},700);
  }
  function firePulse() {
    if(!running||paused)return;
    const now=performance.now()/1000;
    if(pulseCooldown>0){timing("COOLDOWN","miss");return;}
    const cost=pulseCost();
    if(energy<cost){insufficientEnergyFeedback(cost);return;}
    const el=[...document.querySelectorAll(".solenoid")][selected];
    if(el&&el.classList.contains("disabled")){timing("NODE EMP-LOCKED","miss");return;}
    if(el&&el.classList.contains("tremor")){timing("ZONE DISRUPTED","miss");return;}
    const reversed=levels[levelIndex].resonance&&[1,3,5,7].includes(selected);
    if(reversed&&intensity>35){timing("REVERSE NODE — LOW INTENSITY","miss");integrity=Math.max(0,integrity-1);renderIntegrity();if(integrity===0)endLevel(false,"Lock integrity reached zero. The resonance array has been isolated.");return;}
    const tempo=currentTempo()/1000, phase=((now-rhythmStart)/tempo)%1;
    const dist=Math.min(phase,1-phase);
    energy=Math.max(0,energy-cost); updateEnergy();
    pulseCooldown=.42; lastPulse=now;
    createPulseEffect();
    document.querySelectorAll(".plunger").forEach((plunger,i)=>{plunger.classList.remove("firing");void plunger.offsetWidth;plunger.classList.add("firing");setTimeout(()=>plunger.classList.remove("firing"),420+i*20);});
    const lock=levels[levelIndex].locks[lockIndex], expected=lock[stepIndex];
    let quality="miss";
    const perfectWindow=levels[levelIndex].reactor?.04:levels[levelIndex].cascade?.055:.075;
    const goodWindow=levels[levelIndex].reactor?.105:levels[levelIndex].cascade?.135:.17;
    if(dist<perfectWindow)quality="perfect"; else if(dist<goodWindow)quality="good";
    if(quality==="miss" || levels[levelIndex].nodes[selected]!==expected){
      timing(quality==="miss"?"MISS":"WRONG NODE","miss");pinFailure(); integrity=Math.max(0,integrity-1); renderIntegrity();
      if(integrity===0)endLevel(false,"Lock integrity reached zero. The array has been isolated.");
      return;
    }
    timing(quality==="perfect"?"PERFECT":"GOOD",quality==="perfect"?"perfect":"good");
    pinSuccess();
    updateScore(quality==="perfect"?1000:600);
    stepIndex++;
    if(stepIndex>=lock.length){
      completed.push(lockIndex);stepIndex=0;lockIndex++;
      $("activeLock").classList.remove("lock-success");void $("activeLock").offsetWidth;$("activeLock").classList.add("lock-success");
      log(`PIN-LOCK ${String.fromCharCode(64+lockIndex)} SEALED`);
      if(lockIndex>=levels[levelIndex].locks.length){
        $("lockStatusRail").innerHTML=levels[levelIndex].locks.map(()=>`<i class="complete"></i>`).join("");
        $("lockCount").textContent=`${levels[levelIndex].locks.length} / ${levels[levelIndex].locks.length}`;
        endLevel(true,`All pin-lock mechanisms activated in ${Math.round((performance.now()-levelStart)/1000)} seconds.`);return;
      }
    } else log(`NODE ${levels[levelIndex].nodes[selected]} ACCEPTED`);
    renderLock();
  }
  function timing(text,type){ $("timingResult").textContent=text;$("timingResult").style.color=type==="miss"? "var(--red)":type==="good"?"var(--amber)":"var(--cyan)";
    clearTimeout(timing._t); timing._t=setTimeout(()=>{$("timingResult").textContent="AWAITING PULSE";$("timingResult").style.color="var(--cyan)";},700);
  }
  function pinFailure(){
    const pins=$("pinMechanism").querySelectorAll("i");
    pins[Math.min(stepIndex,pins.length-1)]?.classList.add("failed");
    const nodes=$("sequence").querySelectorAll(".seq-node");
    nodes[Math.min(stepIndex,nodes.length-1)]?.classList.add("failed");
  }
  function pinSuccess(){
    const pins=$("pinMechanism").querySelectorAll("i");
    pins[Math.min(stepIndex,pins.length-1)]?.classList.add("engaged");
  }
  function scheduleEvents(now){
    if(levels[levelIndex].tutorial) return;
    if(!levels[levelIndex].noEmp){
      if(!nextEmp) nextEmp=now+(levels[levelIndex].reactor?4200:levels[levelIndex].resonance?5500:levels[levelIndex].cascade?6500:9000)+Math.random()*2000;
      if(!empWarning&&now>nextEmp-(levels[levelIndex].cascade?2200:3000)&&now<nextEmp){empWarning=true;$("empOverlay").classList.add("active");$("empTarget").textContent="TARGET: "+levels[levelIndex].nodes[lastNode>=0?lastNode:selected];log("EMP CASCADE WARNING");}
      if(now>=nextEmp){ triggerEmp(now);nextEmp=now+(levels[levelIndex].reactor?5200:levels[levelIndex].resonance?6500:levels[levelIndex].cascade?7500:12000)+Math.random()*2500;empWarning=false; }
    }
    if(!nextTremor&&!levels[levelIndex].empOnly) nextTremor=now+(levels[levelIndex].tremorChallenge||levels[levelIndex].overload||levels[levelIndex].cascade||levels[levelIndex].resonance?6500:15000)+Math.random()*5000;
    if(!levels[levelIndex].empOnly){
      if(!tremorWarning&&now>nextTremor-3500&&now<nextTremor){tremorWarning=true;tremorAt=nextTremor;$("tremorOverlay").classList.add("active");log("ORE TREMOR INBOUND");}
      if(now>=nextTremor){triggerTremor(now);nextTremor=now+(levels[levelIndex].tremorChallenge||levels[levelIndex].overload||levels[levelIndex].cascade||levels[levelIndex].resonance?9000:17000)+Math.random()*5000;tremorWarning=false;}
    }
  }
  function triggerEmp(now){
    empUntil=now+(levels[levelIndex].reactor?7200:levels[levelIndex].cascade?6200:5200);
    const i=lastNode>=0?lastNode:selected;lastNode=i;
    const els=document.querySelectorAll(".solenoid");
    [i,levels[levelIndex].cascade?(i+1)%els.length:-1,levels[levelIndex].reactor?(i+3)%els.length:-1].forEach(index=>{
      if(index>=0&&els[index])els[index].classList.add("disabled");
    });
    $("empOverlay").classList.add("active");
    $("empTarget").textContent=levels[levelIndex].reactor?"REACTOR CASCADE: 3 NODE LOCKOUT":levels[levelIndex].cascade?"NODES "+levels[levelIndex].nodes[i]+" + "+levels[levelIndex].nodes[(i+1)%els.length]+" LOCKED":"NODE "+levels[levelIndex].nodes[i]+" LOCKED";
    $("empTimer").textContent=`AUTO-RESTORE ${(levels[levelIndex].reactor?7.2:levels[levelIndex].cascade?6.2:5.2).toFixed(1)}s`;
    log(`EMP ${levels[levelIndex].cascade?"CASCADE ":""}LOCKOUT: ${levels[levelIndex].nodes[i]}`+(levels[levelIndex].cascade?" + "+levels[levelIndex].nodes[(i+1)%els.length]: ""));
  }
  function triggerTremor(now){
    tremorUntil=now+(levels[levelIndex].tremorChallenge?6000:4800);tremorStart=now;tremorAt=now;
    if(levels[levelIndex].tremorChallenge||levels[levelIndex].overload||levels[levelIndex].cascade||levels[levelIndex].resonance){setTremorZone(now);log("TREMOR: AFFECTED ZONE NOW MOVING");}
    else {document.querySelectorAll(".solenoid").forEach((el,i)=>{const p=nodePositions(levels[levelIndex].nodes.length)[i];if(p.x>.62)el.classList.add("tremor");});log("TREMOR: RIGHT SHAFT DISRUPTED");}
  }
  function setTremorZone(now){
    const els=document.querySelectorAll(".solenoid");
    els.forEach(el=>el.classList.remove("tremor"));
    const zone=Math.floor((now-tremorStart)/1100)%els.length;
    tremorZone=zone;
    els[zone]?.classList.add("tremor");
    els[(zone+2)%els.length]?.classList.add("tremor");
    $("tremorCopy").textContent=`AFFECTED: ${levels[levelIndex].nodes[zone]} / ${levels[levelIndex].nodes[(zone+2)%els.length]} — OTHER ZONES SAFE`;
  }
  function update(now){
    if(lastFrame===0)lastFrame=now;
    const delta=Math.min(.05,Math.max(0,(now-lastFrame)/1000));
    lastFrame=now;
    drawCables(now);
    if(!running||paused){requestAnimationFrame(update);return;}
    const t=(now-levelStart)/1000;
    const countdown=levels[levelIndex].overload?75:levels[levelIndex].resonance&&!levels[levelIndex].reactor?60:levels[levelIndex].reactor?50:null;
    $("countdownStatus").textContent=countdown?`TIMER: ${Math.max(0,Math.ceil(countdown-t))}s`:"TIMER: --";
    $("empStatus").textContent=empUntil||empWarning?"EMP: ACTIVE/IMMINENT":"EMP: NOMINAL";
    $("tremorStatus").textContent=tremorUntil||tremorWarning?"TREMOR: ACTIVE":"TREMOR: NOMINAL";
    if(levels[levelIndex].reactor){
      const remaining=Math.max(0,50-t);
      $("objective").textContent=`Reactor countdown: ${Math.ceil(remaining)}s — maximum hazard intensity`;
      if(remaining<=0){endLevel(false,"The master reactor sequence expired.");return;}
    }
    if(levels[levelIndex].resonance&&!levels[levelIndex].reactor){
      const remaining=Math.max(0,60-t);
      $("objective").textContent=`Resonance countdown: ${Math.ceil(remaining)}s — reversed nodes require low intensity`;
      if(remaining<=0){endLevel(false,"The resonance countdown expired. The deep array failed to stabilize.");return;}
    }
    if(levels[levelIndex].overload){
      const remaining=Math.max(0,75-t);
      $("objective").textContent=`Overload countdown: ${Math.ceil(remaining)}s — EMP + tremors active`;
      if(remaining<=0){endLevel(false,"The overload countdown expired. The solenoid array has been isolated.");return;}
    }
    pulseCooldown=Math.max(0,pulseCooldown-delta);
    $("cooldownFill").style.width=(pulseCooldown<=0?100:(1-pulseCooldown/.42)*100)+"%";
    if(pulseCooldown<=0) $("cooldownLabel").textContent="READY"; else $("cooldownLabel").textContent="COOLDOWN";
    if((levels[levelIndex].cascade||levels[levelIndex].resonance)&&tremorUntil&&now<tremorUntil) energy=Math.max(0,energy-(levels[levelIndex].reactor?.12:levels[levelIndex].resonance?.075:.055)*60*delta);
    const recovery=levels[levelIndex].reactor?0.08:levels[levelIndex].resonance?0.12:levels[levelIndex].cascade?0.25:levels[levelIndex].overload?0.35:0.85;
    energy=Math.min(100,energy+recovery*delta);updateEnergy();
    scheduleEvents(now);
    if(empUntil){$("empTimer").textContent=`AUTO-RESTORE ${Math.max(0,(empUntil-now)/1000).toFixed(1)}s`; if(now>=empUntil){document.querySelectorAll(".solenoid.disabled").forEach(el=>el.classList.remove("disabled"));empUntil=0;$("empOverlay").classList.remove("active");log("EMP LOCKOUT CLEARED");}}
    if(tremorWarning){$("tremorTimer").textContent=Math.max(0,(tremorAt-now)/1000).toFixed(1)+"s";}
    if(tremorUntil){
      if((levels[levelIndex].tremorChallenge||levels[levelIndex].overload||levels[levelIndex].cascade||levels[levelIndex].resonance)&&Math.floor((now-tremorStart)/1100)!=(tremorZone<0?-1:tremorZone))setTremorZone(now);
      $("tremorTimer").textContent="ZONE ACTIVE "+Math.max(0,(tremorUntil-now)/1000).toFixed(1)+"s";
      if(now>=tremorUntil){document.querySelectorAll(".solenoid.tremor").forEach(el=>el.classList.remove("tremor"));tremorUntil=0;$("tremorOverlay").classList.remove("active");log("TREMOR SUBSIDED");}
    }
    const tempo=currentTempo()/1000, phase=((now/1000-rhythmStart)/tempo)%1;
    $("beatMarker").style.left=(50+Math.sin(phase*Math.PI*2)*48)+"%";
    requestAnimationFrame(update);
  }
  function startLevel(){
    setGameState("playing");
    score=0;$("scoreText").textContent="000000";
    lockIndex=0;stepIndex=0;completed=[];selected=0;energy=levels[levelIndex].reactor?48:levels[levelIndex].overload?72:levels[levelIndex].resonance?64:100;integrity=3;pulseCooldown=0;paused=false;running=true;
    nextEmp=0;nextTremor=0;empWarning=false;tremorWarning=false;empUntil=0;tremorUntil=0;lastNode=-1;
    document.querySelectorAll(".reactor-victory").forEach(el=>el.remove());
    levelStart=performance.now();rhythmStart=levelStart/1000;
    $("endOverlay").classList.add("hidden");$("mainOverlay").classList.add("hidden");$("levelSelectOverlay").classList.add("hidden");$("pauseOverlay").classList.add("hidden");
    $("mineBoard").className="mine-board env-"+levelIndex;
    renderNodes();drawCables();renderLock();renderIntegrity();updateEnergy();
    $("levelName").textContent=levels[levelIndex].name;
    $("objective").textContent=levels[levelIndex].tutorial?"Tutorial: select the highlighted node, then fire on the rhythm cue":levels[levelIndex].empOnly?"EMP hazards active — avoid the locked most-recently-used node":levels[levelIndex].reactor?"Reactor countdown: 50s — maximum hazards, scarce energy":levels[levelIndex].overload?"Overload countdown: 75s — EMP + tremors active":levels[levelIndex].cascade?"CASCADE FAULT: fast EMP chains, draining tremors, tight timing":levels[levelIndex].resonance?"Resonance countdown: 60s — reversed nodes require low intensity":"Tremors shift affected zones — use safe nodes and adapt to changing pulse intervals";
    log(`SECTOR ${levels[levelIndex].name} INITIALIZED`);
    if(levels[levelIndex].tutorial) log("TUTORIAL: select node shown in sequence");
  }
  function endLevel(win,msg){
    if(!running)return;running=false;
    if(win){
      saveData.unlocked=Math.max(saveData.unlocked,Math.min(levels.length,levelIndex+2));
      saveData.progress=Math.max(saveData.progress,levelIndex+1);
      saveData.bestScores[levelIndex]=Math.max(saveData.bestScores[levelIndex],score);
      writeSave();
    }
    if(win&&levels[levelIndex].reactor){
      const victory=document.createElement("div");victory.className="reactor-victory";victory.innerHTML="<strong>COBALT CORE STABLE</strong><span>MASTER REACTOR ONLINE</span>";document.querySelector(".mine-board").appendChild(victory);
    }
    setGameState(win?(levelIndex===levels.length-1?"victory":"levelComplete"):"gameOver");
    $("endEyebrow").textContent=win?(levelIndex===levels.length-1?"FINAL VICTORY":"SECTOR COMPLETE"):"GAME OVER";
    $("endTitle").textContent=win?(levelIndex===levels.length-1?"REACTOR MASTERED":`LEVEL ${levelIndex+1} COMPLETE`):"LOCKOUT";
    $("endCopy").textContent=msg+(win?` Score: ${score}`:"");
    $("nextBtn").textContent=win?(levelIndex<levels.length-1?"NEXT LEVEL":"VICTORY"):"RESTART";
    $("nextBtn").onclick=()=>{if(win&&levelIndex<levels.length-1){levelIndex++;startLevel();}else if(win&&levelIndex===levels.length-1){$("endOverlay").classList.add("hidden");showMain();}else startLevel();};
    $("retryBtn").onclick=startLevel;$("endOverlay").classList.remove("hidden");
  }
  $("restartBtn").onclick=startLevel;
  $("pulseBtn").onclick=firePulse;$("intensity").oninput=e=>setIntensity(+e.target.value);
  function showMain(){setGameState("menu");running=false;paused=false;$("mainOverlay").classList.remove("hidden");$("levelSelectOverlay").classList.add("hidden");$("endOverlay").classList.add("hidden");$("pauseOverlay").classList.add("hidden");}
  function showLevelSelect(){
    setGameState("levelSelect");
    const grid=$("levelGrid");grid.innerHTML="";
    levels.forEach((l,i)=>{
      const locked=i+1>saveData.unlocked,b=document.createElement("button");b.className="level-card"+(locked?" locked":"");b.disabled=locked;
      b.innerHTML=`<span>LEVEL ${i+1}</span><strong>${l.name}</strong><span>BEST ${saveData.bestScores[i]||0}</span>`;
      b.onclick=()=>{levelIndex=i;startLevel();};grid.appendChild(b);
    });
    $("mainOverlay").classList.add("hidden");$("levelSelectOverlay").classList.remove("hidden");
  }
  $("playBtn").onclick=()=>{levelIndex=0;startLevel();};
  $("continueBtn").onclick=()=>{levelIndex=Math.min(saveData.unlocked-1,levels.length-1);startLevel();};
  $("levelSelectBtn").onclick=showLevelSelect;$("levelMenuBtn").onclick=showMain;$("endMenuBtn").onclick=showMain;$("pauseMenuBtn").onclick=showMain;
  $("pauseRestartBtn").onclick=startLevel;$("resumeBtn").onclick=()=>{$("pauseOverlay").classList.add("hidden");paused=false;setGameState("playing");$("pauseBtn").textContent="Ⅱ PAUSE";};
  $("pauseBtn").onclick=()=>{if(!running)return;if(!paused){paused=true;setGameState("paused");$("pauseOverlay").classList.remove("hidden");}else{$("pauseOverlay").classList.add("hidden");paused=false;setGameState("playing");}};
  window.addEventListener("keydown",e=>{
    if(e.code==="Space"){e.preventDefault();firePulse();}
    if(e.key>=1&&e.key<=8)selectNode(+e.key-1);
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();selectNode((selected+(e.key==="ArrowRight"?1:-1)+levels[levelIndex].nodes.length)%levels[levelIndex].nodes.length);}
    if(e.key.toLowerCase()==="q")setIntensity(intensity-5);if(e.key.toLowerCase()==="e")setIntensity(intensity+5);
    if(e.key.toLowerCase()==="p")$("pauseBtn").click();if(e.key.toLowerCase()==="r")startLevel();
  });
  window.addEventListener("wheel",e=>{e.preventDefault();setIntensity(intensity+(e.deltaY<0?5:-5));},{passive:false});
  window.addEventListener("resize",()=>drawCables());
  requestAnimationFrame(update);
})();
