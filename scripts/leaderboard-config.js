'use strict';
const dataset = 'lmarena-ai/leaderboard-dataset';
const datasetUrl = 'https://huggingface.co/datasets/' + dataset;
const boards = [
 {id:'text',label:'Chat & Text',subtitle:'Tanya jawab dan penulisan sehari-hari',description:'Preferensi pengguna terhadap respons teks pada berbagai tugas umum.',subset:'text_style_control',category:'overall',source:'https://arena.ai/leaderboard/chat/text'},
 {id:'coding',label:'Coding',subtitle:'Bantuan menulis kode',description:'Preferensi pengguna pada pertanyaan pemrograman dalam Text Arena, bukan persentase tes kode yang lulus.',subset:'text_style_control',category:'coding',source:'https://arena.ai/leaderboard/chat/text/coding'},
 {id:'math',label:'Matematika',subtitle:'Mengerjakan soal matematika',description:'Preferensi pengguna untuk jawaban pada soal matematika, bukan akurasi ujian terstandar.',subset:'text_style_control',category:'math',source:'https://arena.ai/leaderboard/chat/text/math'},
 {id:'writing',label:'Creative Writing',subtitle:'Menulis cerita dan konten kreatif',description:'Preferensi pengguna atas respons untuk tugas menulis kreatif.',subset:'text_style_control',category:'creative_writing',source:'https://arena.ai/leaderboard/chat/text/creative-writing'},
 {id:'vision',label:'Vision',subtitle:'Memahami gambar',description:'Preferensi pengguna terhadap model yang menjawab pertanyaan berbasis gambar.',subset:'vision_style_control',category:'overall',source:'https://arena.ai/leaderboard/chat/vision'},
 {id:'image',label:'Image Generation',subtitle:'Membuat gambar dari teks',description:'Preferensi pengguna terhadap gambar yang dibuat dari prompt teks.',subset:'text_to_image',category:'overall',source:'https://arena.ai/leaderboard/image/text-to-image'},
 {id:'video',label:'Video Generation',subtitle:'Membuat video dari teks',description:'Preferensi pengguna terhadap video yang dibuat dari prompt teks.',subset:'text_to_video',category:'overall',source:'https://arena.ai/leaderboard/video/text-to-video'},
 {id:'agent',label:'AI Agent',subtitle:'Menjalankan tugas bertahap',description:'Capability Index dari Agent Arena, yang mengukur kemampuan agen dari sesi penggunaan. Skala dan metodologinya berbeda dari Arena Score.',subset:'agent_capability',category:'overall',source:'https://arena.ai/leaderboard/agent',metric:'Capability Index',scoreField:'index_score',countField:'session_count'}
];
const labs={
 openai:{name:'OpenAI',logo:'chatgpt'},anthropic:{name:'Anthropic',logo:'claude'},google:{name:'Google',logo:'google-gemini'},meta:{name:'Meta',logo:'meta-ai'},microsoft:{name:'Microsoft',logo:'microsoft-copilot'},xai:{name:'xAI',logo:'grok'},alibaba:{name:'Alibaba'},bytedance:{name:'ByteDance'},kuaishou:{name:'Kuaishou',logo:'kling-ai'},deepseek:{name:'DeepSeek',logo:'deepseek'},mistral:{name:'Mistral AI',logo:'le-chat'},moonshot:{name:'Moonshot AI'},minimax:{name:'MiniMax'},xiaomi:{name:'Xiaomi'},zai:{name:'Z.ai'},tencent:{name:'Tencent'},amazon:{name:'Amazon'},blackforestlabs:{name:'Black Forest Labs',logo:'flux'},recraft:{name:'Recraft',logo:'recraft'},krea:{name:'Krea',logo:'krea'},runway:{name:'Runway',logo:'runway'},luma:{name:'Luma AI',logo:'luma-dream-machine'},pika:{name:'Pika',logo:'pika'}
};
const boardRoute = id => '/leaderboard'+(id==='text'?'':'/'+id);
function verify(data){
 if(data?.version!==1||!Array.isArray(data.boards)||data.boards.length!==boards.length)throw Error('Invalid leaderboard schema');
 const seen=new Set();
 for(const b of data.boards){
  if(!boards.some(x=>x.id===b.id)||seen.has(b.id)||!/^\d{4}-\d{2}-\d{2}$/.test(b.date)||!Number.isFinite(Date.parse(b.date)))throw Error('Invalid board: '+b.id);
  seen.add(b.id);
  let u=new URL(b.source);if(u.protocol!=='https:'||!['arena.ai','huggingface.co'].includes(u.hostname)||u.username||u.password)throw Error('Invalid source');
  if(!Array.isArray(b.rows)||b.rows.length<3||b.rows.length>10)throw Error('Invalid row count for '+b.id);
  let rank=0;let previous=Infinity;const names=new Set();
  for(const r of b.rows){
   const [n,name,lab,score,license,count]=r;
   if(!Number.isInteger(n)||n<1||n>10||n<rank||(!rank&&n!==1)||typeof name!=='string'||!name.trim()||name.length>180||names.has(name)||typeof lab!=='string'||!lab.trim()||lab.length>120||!Number.isFinite(score)||score<=0||score>5000||score>previous||license!=null&&typeof license!=='string'||count!=null&&(!Number.isInteger(count)||count<0))throw Error('Invalid row: '+b.id+' '+name);
   names.add(name);rank=n;previous=score;
  }
 }
 return data;
}
module.exports={dataset,datasetUrl,boards,labs,boardRoute,verify};
