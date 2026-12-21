export const tuning={roughness:.12,transmission:.89,elasticity:1,stiffness:155,damping:12,ior:1.39,light:1,droplets:5,speed:1,gravity:1,tint:''}
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export class Spring {
  constructor(value=0){this.x=value; this.v=0; this.target=value}
  tick(dt,k=tuning.stiffness,c=tuning.damping){
    const n=Math.ceil(dt*120)
    for(let i=0;i<n;i++){
      this.v+=((this.target-this.x)*k-this.v*c)*dt/n
      this.x+=this.v*dt/n
    }
    return this.x
  }
}
export function shortest(edges,start,end){
  const costs=Array(6).fill(Infinity),parent=[],seen=[],steps=[]
  costs[start]=0
  while(seen.length<6){
    let u=-1
    for(let i=0;i<6;i++) if(!seen.includes(i)&&(u<0||costs[i]<costs[u]))u=i
    if(!isFinite(costs[u])) break
    seen.push(u)
    for(const [a,b,w] of edges){
      const v=a===u?b:b===u?a:-1
      if(v>=0&&costs[v]>costs[u]+w){costs[v]=costs[u]+w;parent[v]=u}
    }
    steps.push({seen:seen.slice(),costs:costs.slice()})
    if(u===end)break
  }
  const route=[]
  if(isFinite(costs[end]))for(let i=end;i!==undefined;i=parent[i])route.unshift(i)
  return {steps,route,cost:costs[end]}
}
