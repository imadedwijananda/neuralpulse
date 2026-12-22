'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ACCOUNTS = [
  ['OpenAI','OpenAI'], ['Anthropic','AnthropicAI'], ['Google DeepMind','GoogleDeepMind'],
  ['Meta AI','AIatMeta'], ['xAI','xai'], ['Mistral AI','MistralAI'],
  ['DeepSeek','deepseek_ai'], ['Hugging Face','huggingface'],
  ['Microsoft AI','MicrosoftAI'], ['NVIDIA AI','NVIDIAAI']
];
const cachePath = path.resolve(__dirname,'../radar-cache.json');
const mediaUrl = (value) => {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password &&
      ['pbs.twimg.com','video.twimg.com'].includes(u.hostname) ? u.href : null;
  } catch { return null; }
};
const date = value => Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : null;
function normalise(raw, handle) {
  const author = raw?.author;
  if (String(author?.username || '').toLowerCase() !== handle.toLowerCase()) return null;
  const id = String(raw.id || '');
  const publishedAt = date(raw.createdAt);
  if (!/^\d{5,25}$/.test(id) || !publishedAt || typeof raw.text !== 'string' || !raw.text.trim()) return null;
  const media = (Array.isArray(raw.media) ? raw.media : []).slice(0,4).flatMap(m => {
    const type = String(m.type || '');
    const image = mediaUrl(m.previewImageUrl || m.previewUrl || m.thumbnailUrl || (type==='photo' ? m.mediaUrl || m.url : null));
    const variants = Array.isArray(m.variants) ? m.variants : Array.isArray(m.videoVariants) ? m.videoVariants : [];
    const video = mediaUrl(m.videoUrl || variants.find(v=>v.contentType==='video/mp4' || String(v.url).includes('.mp4'))?.url || ((type==='video'||type==='animated_gif') ? m.url : null));
    return image || video ? [{type, image, video}] : [];
  });
  return {id, text:raw.text, publishedAt, url:'https://x.com/'+handle+'/status/'+id,
    avatar: mediaUrl(author.profileImageUrl || author.avatarUrl || author.profileImage || author.profile_image_url),
    media};
}
function readCache() {
  const c = JSON.parse(fs.readFileSync(cachePath,'utf8'));
  if(c.version !== 1 || !c.posts || typeof c.posts !== 'object') throw new Error('Invalid radar cache');
  return c;
}
function merge(cache, handle, raw, checkedAt) {
  const next=normalise(raw,handle);
  if(!next) return false;
  const key=handle.toLowerCase();
  const prev=cache.posts[key];
  if(prev && Date.parse(prev.publishedAt)>Date.parse(next.publishedAt)) return false;
  cache.posts[key]={...next,checkedAt};
  return true;
}
function writeCache(cache) {
  const tmp=cachePath+'.tmp'; fs.writeFileSync(tmp,JSON.stringify(cache,null,2)+'\n'); fs.renameSync(tmp,cachePath);
}
module.exports={ACCOUNTS,mediaUrl,normalise,readCache,merge,writeCache};
