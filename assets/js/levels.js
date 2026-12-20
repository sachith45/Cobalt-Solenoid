window.LEVELS = [
  {
    id:1,name:"L-01 // MAGNETIC AWAKENING",tempo:760,tutorial:true,
    environment:{primary:"#65e8ff",accent:"#2d66f5",name:"Tutorial Blue Shaft"},
    nodes:["S-01","S-02"],locks:[["S-01","S-02"],["S-02","S-01"]],
    challenge:{emp:false,tremors:false,tutorialHints:true}
  },
  {
    id:2,name:"L-02 // EMP INTERFERENCE",tempo:720,empOnly:true,
    environment:{primary:"#79a7ff",accent:"#4d73b8",name:"EMP Indigo Vault"},
    nodes:["S-01","S-02","S-03"],locks:[["S-01","S-02","S-03"],["S-03","S-01","S-02"],["S-02","S-03","S-01"]],
    challenge:{emp:true,tremors:false,tutorialHints:false,empInterval:[9000,11000],empWarning:3000,empLockDuration:5200}
  },
  { id:3,tremorChallenge:true,noEmp:true,name:"L-03 // ORE TREMOR CHALLENGE",tempo:690,timeLimit:90,startingEnergy:88,environment:{primary:"#ffc857",accent:"#9b742d",name:"Amber Tremor Gallery"},nodes:["S-01","S-02","S-03","S-04"],locks:[["S-01","S-03","S-02","S-04"],["S-04","S-02","S-01","S-03"],["S-02","S-04","S-03","S-01"],["S-03","S-01","S-04","S-02"]],challenge:{emp:false,tremors:true,tutorialHints:false,pulseIntervals:[1,.86,1.12,.94]} },
  { id:4,overload:true,name:"L-04 // SOLENOID OVERLOAD",tempo:630,timeLimit:75,startingEnergy:72,environment:{primary:"#c875ff",accent:"#6d3e94",name:"Violet Overload Chamber"},nodes:["S-01","S-02","S-03","S-04","S-05"],locks:[["S-01","S-04","S-02","S-05","S-03"],["S-05","S-02","S-04","S-01","S-03"],["S-03","S-01","S-05","S-02","S-04"],["S-04","S-03","S-01","S-05","S-02"],["S-02","S-05","S-03","S-04","S-01"]],challenge:{emp:true,tremors:true,tutorialHints:false,empInterval:[9000,11000],empWarning:3000,empLockDuration:5200} },
  { id:5,cascade:true,name:"L-05 // CASCADE FAULT",tempo:560,environment:{primary:"#ff5a67",accent:"#982e38",name:"Crimson Fault Rift"},nodes:["S-01","S-02","S-03","S-04","S-05","S-06"],locks:[["S-01","S-04","S-02","S-06","S-03","S-05"],["S-05","S-02","S-06","S-01","S-04","S-03"],["S-03","S-06","S-01","S-05","S-02","S-04"],["S-04","S-01","S-05","S-03","S-06","S-02"],["S-06","S-03","S-02","S-05","S-01","S-04"],["S-02","S-05","S-04","S-01","S-06","S-03"]],challenge:{emp:true,tremors:true,tutorialHints:false} },
  { id:6,resonance:true,name:"L-06 // RESONANCE DEPTHS",tempo:520,environment:{primary:"#58ffc2",accent:"#238d78",name:"Viridian Resonance Deep"},nodes:["S-01","S-02","S-03","S-04","S-05","S-06","S-07"],locks:[["S-02","S-05","S-01","S-07","S-03","S-06","S-04"],["S-06","S-01","S-04","S-07","S-02","S-05","S-03"],["S-03","S-07","S-05","S-01","S-06","S-04","S-02"],["S-07","S-02","S-04","S-06","S-01","S-03","S-05"],["S-04","S-06","S-02","S-05","S-07","S-01","S-03"],["S-05","S-03","S-07","S-02","S-04","S-06","S-01"],["S-01","S-07","S-03","S-05","S-02","S-06","S-04"]],challenge:{emp:true,tremors:true,tutorialHints:false} },
  { id:7,reactor:true,resonance:true,cascade:true,name:"L-07 // MASTER COBALT REACTOR",tempo:480,environment:{primary:"#ffffff",accent:"#65e8ff",name:"Reactor Core"},nodes:["S-01","S-02","S-03","S-04","S-05","S-06","S-07","S-08"],locks:[["S-01","S-08","S-03","S-06","S-02","S-07","S-04","S-05"],["S-05","S-02","S-07","S-01","S-08","S-04","S-06","S-03"],["S-03","S-06","S-08","S-02","S-05","S-01","S-07","S-04"],["S-08","S-04","S-01","S-07","S-03","S-06","S-02","S-05"],["S-02","S-07","S-05","S-03","S-08","S-01","S-04","S-06"],["S-06","S-01","S-04","S-08","S-02","S-07","S-05","S-03"],["S-04","S-08","S-06","S-01","S-03","S-05","S-02","S-07"],["S-07","S-03","S-02","S-06","S-04","S-08","S-01","S-05"]],challenge:{emp:true,tremors:true,tutorialHints:false} }
];
