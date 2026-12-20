window.EmpHazardSystem = class {
  constructor(){
    this.reset();
  }
  reset(){
    this.nextAt=0;this.warning=false;this.lockUntil=0;this.effectUntil=0;
  }
  update(now,level,lastUsed,selected,log){
    if(!level.challenge?.emp && !level.empOnly) return;
    if(!this.nextAt)this.nextAt=now+(level.reactor?4200:level.resonance?5500:level.cascade?6500:9000)+Math.random()*2000;
    const warningLead=level.reactor?2200:3000;
    if(!this.warning&&now>=this.nextAt-warningLead&&now<this.nextAt){
      this.warning=true;
      const target=(lastUsed>=0?lastUsed:selected);
      const overlay=document.getElementById("empOverlay");
      overlay?.classList.add("active");
      document.getElementById("empTarget").textContent="TARGET: "+level.nodes[target];
      log("EMP INTERFERENCE WARNING");
    }
    if(this.warning){
      document.getElementById("empTimer").textContent=`EMP IN ${(Math.max(0,this.nextAt-now)/1000).toFixed(1)}s`;
    }
    if(now>=this.nextAt){
      this.trigger(now,level,lastUsed>=0?lastUsed:selected,log);
      this.nextAt=now+(level.reactor?5200:level.resonance?6500:level.cascade?7500:12000)+Math.random()*2500;
      this.warning=false;
    }
    if(this.lockUntil){
      document.getElementById("empTimer").textContent=`AUTO-RESTORE ${Math.max(0,(this.lockUntil-now)/1000).toFixed(1)}s`;
      if(now>=this.lockUntil){
        document.querySelectorAll(".solenoid.disabled").forEach(el=>el.classList.remove("disabled"));
        this.lockUntil=0;
        document.getElementById("empOverlay")?.classList.remove("active");
        log("EMP LOCKOUT CLEARED");
      }
    }
  }
  trigger(now,level,target,log){
    const duration=level.reactor?7200:level.cascade?6200:5200;
    this.lockUntil=now+duration;this.effectUntil=now+650;
    const els=[...document.querySelectorAll(".solenoid")];
    const indices=[target];
    const chainCount=level.challenge?.empChain||((level.cascade||level.reactor)?2:1);
    for(let chain=1;chain<chainCount;chain++)indices.push((target+chain)%els.length);
    if(level.reactor&&chainCount<3)indices.push((target+3)%els.length);
    indices.forEach(i=>els[i]?.classList.add("disabled"));
    const names=indices.map(i=>level.nodes[i]).join(" + ");
    document.getElementById("empOverlay")?.classList.add("active");
    document.getElementById("empTarget").textContent=indices.length>1?"NODES "+names+" LOCKED":"NODE "+names+" LOCKED";
    document.getElementById("empTimer").textContent=`AUTO-RESTORE ${(duration/1000).toFixed(1)}s`;
    document.getElementById("mineBoard")?.classList.add("emp-flash");
    setTimeout(()=>document.getElementById("mineBoard")?.classList.remove("emp-flash"),650);
    log(`EMP LOCKOUT: ${names}`);
  }
};

window.TremorHazardSystem = class {
  constructor(){this.reset();}
  reset(){this.nextAt=0;this.warning=false;this.activeUntil=0;this.startAt=0;this.zone=-1;}
  enabled(level){return !!(level.challenge?.tremors || level.tremorChallenge || level.overload || level.cascade || level.resonance);}
  update(now,level,log){
    if(!this.enabled(level)||level.empOnly)return;
    if(!this.nextAt)this.nextAt=now+(level.timeLimit?12000:12000);
    if(!this.warning&&now>=this.nextAt-3000&&now<this.nextAt){
      this.warning=true;
      const overlay=document.getElementById("tremorOverlay");
      overlay?.classList.add("active");
      document.getElementById("tremorCopy").textContent="EVACUATE MARKED ZONES";
      log("ORE TREMOR INBOUND");
    }
    if(this.warning&&!this.activeUntil){
      document.getElementById("tremorTimer").textContent=`IMPACT IN ${Math.max(0,(this.nextAt-now)/1000).toFixed(1)}s`;
      document.getElementById("tremorStatus").textContent="TREMOR: WARNING";
    }
    if(now>=this.nextAt&&!this.activeUntil){
      this.start(now,level,log);
      this.nextAt=now+14000;
      this.warning=false;
    }
    if(this.activeUntil){
      const zoneIndex=Math.floor((now-this.startAt)/1100)%Math.max(1,document.querySelectorAll(".solenoid").length);
      if(zoneIndex!==this.zone)this.setZones(now,level);
      document.getElementById("tremorTimer").textContent=`ZONE ACTIVE ${Math.max(0,(this.activeUntil-now)/1000).toFixed(1)}s`;
      document.getElementById("tremorStatus").textContent="TREMOR: ACTIVE";
      if(now>=this.activeUntil)this.end(level,log);
    }
  }
  start(now,level,log){
    this.startAt=now;this.activeUntil=now+5000;
    this.setZones(now,level);
    document.getElementById("mineBoard")?.classList.add("tremor-shake");
    setTimeout(()=>document.getElementById("mineBoard")?.classList.remove("tremor-shake"),5000);
    log("TREMOR: MOVING DISTURBANCE ACTIVE");
  }
  setZones(now,level){
    const els=[...document.querySelectorAll(".solenoid")];
    els.forEach(el=>el.classList.remove("tremor"));
    if(!els.length)return;
    this.zone=Math.floor((now-this.startAt)/1100)%els.length;
    const affected=[this.zone,(this.zone+2)%els.length];
    affected.forEach(i=>els[i]?.classList.add("tremor"));
    document.getElementById("tremorCopy").textContent=`AFFECTED: ${affected.map(i=>level.nodes[i]).join(" / ")} — OTHER ZONES SAFE`;
  }
  end(level,log){
    document.querySelectorAll(".solenoid.tremor").forEach(el=>el.classList.remove("tremor"));
    document.getElementById("tremorOverlay")?.classList.remove("active");
    document.getElementById("mineBoard")?.classList.remove("tremor-shake");
    document.getElementById("tremorStatus").textContent="TREMOR: NOMINAL";
    this.activeUntil=0;this.zone=-1;
    log("TREMOR SUBSIDED");
  }
};
