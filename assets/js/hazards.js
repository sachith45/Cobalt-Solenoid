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
    if(level.cascade||level.reactor)indices.push((target+1)%els.length);
    if(level.reactor)indices.push((target+3)%els.length);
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
