'use strict';
const fs=require('node:fs'),path=require('node:path');
const {dataset,datasetUrl,boards,verify}=require('./leaderboard-config');
const file=path.resolve(__dirname,'../leaderboard-data.json');
const allowedCategory=cfg=>cfg.id==='writing'?['creative_writing','creative-writing','Creative Writing']: [cfg.category];
function urlFor(cfg){
 const url=new URL('https://datasets-server.huggingface.co/filter');
 const categories=allowedCategory(cfg);
 const where=categories.map(c=>'"category"=\''+c+'\'').join(' OR ');
 for(const [k,v] of Object.entries({dataset,config:cfg.subset,split:'latest',where,orderby:'"rank"',offset:0,length:10}))url.searchParams.set(k,String(v));
 return url;
}
function normalise(payload,cfg,current){
 const raw=payload?.rows;
 if(!Array.isArray(raw)||raw.length!==10)throw Error('expected 10 rows');
 const records=raw.map(e=>e.row);
 if(records.some(r=>!r||!allowedCategory(cfg).includes(r.category)))throw Error('invalid categories');
 const date=String(records[0].leaderboard_publish_date);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<current.date||date>new Date().toISOString().slice(0,10)||records.some(r=>r.leaderboard_publish_date!==date))throw Error('stale or mixed publication dates');
 const rows=records.map(r=>{
  const score=r[cfg.scoreField||'rating'];const count=r[cfg.countField||'vote_count'];
  if(typeof r.model_name!=='string'||typeof r.organization!=='string'||typeof score!=='number'||typeof r.rank!=='number')throw Error('missing score fields');
  return [r.rank,r.model_name.trim(),r.organization.trim().toLowerCase(),score,typeof r.license==='string'?r.license:null,Number.isInteger(count)&&count>=0?count:null];
 }).sort((a,b)=>a[0]-b[0]||b[3]-a[3]);
 return {id:cfg.id,date,source:datasetUrl+'/viewer/'+cfg.subset+'/latest',rows};
}
async function run(){
 const previous=verify(JSON.parse(fs.readFileSync(file,'utf8')));
 const next={version:1,boards:[...previous.boards]};
 let successes=0;
 for(const cfg of boards){
  const i=next.boards.findIndex(b=>b.id===cfg.id),old=next.boards[i];
  try{
   const res=await fetch(urlFor(cfg),{signal:AbortSignal.timeout(25000),headers:{Accept:'application/json'}});
   if(!res.ok)throw Error('HTTP '+res.status);
   const board=normalise(await res.json(),cfg,old);
   const candidate={version:1,boards:next.boards.map((b,j)=>j===i?board:b)};
   verify(candidate);next.boards[i]=board;successes++;console.log(cfg.id+': '+board.date);
  }catch(e){console.error(cfg.id+': retaining '+old.date+' ('+e.message+')');}
 }
 if(!successes)throw Error('No board updated; existing snapshot retained');
 if(JSON.stringify(previous)!==JSON.stringify(next)){
  const temporary=file+'.tmp';fs.writeFileSync(temporary,JSON.stringify(next,null,2)+'\n');fs.renameSync(temporary,file);
 }else console.log('No changes');
}
if(require.main===module)run().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={urlFor,normalise};
