'use strict';
// Explicit server/CI invocation only. Never run on page requests or a routine build.
// The scheduled Dots connector can use the same merge schema without copying credentials.
const {ACCOUNTS,readCache,merge,writeCache}=require('./radar-cache');
const BASE='https://api.weirapp.io/v1';
async function sync({fetcher=fetch,key=process.env.WEIR_API_KEY,cache=readCache(),now=new Date()}={}) {
  if(!key) throw new Error('WEIR_API_KEY missing (server only)');
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Makassar',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  if(cache.attemptedAt && new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Makassar',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(cache.attemptedAt))===today) return {cache,skipped:true};
  const checkedAt=now.toISOString();
  const req=(endpoint,body)=>fetcher(BASE+endpoint,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
  const usage=await req('/usage');
  if(!usage.ok) throw new Error('Weir usage unavailable: '+usage.status);
  const u=(await usage.json()).data;
  // Paid balances/referral credits cannot be consumed. Fail closed.
  if(u?.tier!=='free' || u.spendingPaused || !Number.isFinite(u.freeGrant?.remaining) || u.freeGrant.remaining<20 || u.available<20 || u.balance>u.freeGrant.remaining) return {cache,skipped:true};
  cache.attemptedAt=checkedAt;
  let count=0;
  for(const [,handle] of ACCOUNTS) {
    try {
      const response=await req('/x/search',{fromUsers:[handle],onlyOriginal:true,sort:'latest',limit:1});
      if([402,429,503].includes(response.status)) break;
      if(!response.ok) continue;
      const result=await response.json();
      if(Array.isArray(result.data)&&result.data[0]&&merge(cache,handle,result.data[0],checkedAt)) count++;
    } catch { break; }
  }
  cache.status=count===10?'ok':count?'partial':'unavailable';
  return {cache,count};
}
if(require.main===module) sync().then(({cache,skipped,count})=>{if(!skipped)writeCache(cache);console.log(skipped?'Skipped: daily run already attempted or free credits unavailable.':'Updated '+count+' / 10 accounts.');}).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={sync};
