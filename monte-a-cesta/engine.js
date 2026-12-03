(function(root) {
  class BasketGame {
    constructor(phases, random=Math.random) { this.phases=phases; this.random=random; this.reset(); }
    reset() { this.phaseIndex=0; this.banked=0; this.status='idle'; this.found=new Set(); this.rejected=new Set(); this.lives=3; this.order=[]; }
    get phase() { return this.phases[this.phaseIndex]; }
    get score() { return this.banked+this.found.size*10; }
    start() {
      this.found=new Set(); this.rejected=new Set(); this.lives=3; this.status='playing';
      this.order=[...this.phase.correct,...this.phase.distractors];
      for(let i=this.order.length-1;i>0;i--) { const j=Math.floor(this.random()*(i+1)); [this.order[i],this.order[j]]=[this.order[j],this.order[i]]; }
    }
    put(id) {
      if(this.status!=='playing'||!this.order.includes(id)||this.found.has(id)||this.rejected.has(id)) return {type:'ignored'};
      if(this.phase.correct.includes(id)) { this.found.add(id); if(this.found.size===5) this.status='won'; return {type:'correct',won:this.status==='won'}; }
      this.rejected.add(id); this.lives--; if(this.lives===0) this.status='lost'; return {type:'wrong',lost:this.status==='lost'};
    }
    retry() { if(this.status==='lost') this.start(); }
    next() {
      if(this.status!=='won') return false;
      if(this.phaseIndex===this.phases.length-1) { this.status='finished'; return true; }
      this.banked+=this.found.size*10; this.phaseIndex++; this.start(); return true;
    }
  }
  if(typeof module!=='undefined'&&module.exports) module.exports=BasketGame;
  else root.BasketGame=BasketGame;
})(typeof window!=='undefined'?window:globalThis);
