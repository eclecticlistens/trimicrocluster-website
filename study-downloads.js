/* Assets are shown only after verification. Loop the unchanged take, joining at a new position on each visit. */
(function(){
"use strict";
const status=document.getElementById("study-asset-status"), links=document.getElementById("study-downloads"), audio=document.getElementById("study-audio"), frame=document.getElementById("study-pdf-frame"), placeholder=document.getElementById("study-pdf-placeholder"), help=document.getElementById("study-pdf-help"), open=document.getElementById("study-pdf-open"), format=document.getElementById("study-audio-format");
const actions=document.getElementById("study-play-actions"), play=document.getElementById("study-play"), restart=document.getElementById("study-restart");
if(!status||!links||!audio||!frame||!actions||!play||!restart)return;
const repo="eclecticlistens/trimicrocluster-website", tag="studies-in-algorithmic-composition-vol-01", stem="TMC_Studies_in_Algorithmic_Composition_Vol_01", local="assets/publications/", releasePrefix="https://github.com/"+repo+"/releases/download/"+tag+"/";
const names={pdf:stem+"_Web_Listening_Edition.pdf",legacyPdf:stem+"_Listening_Edition.pdf",wav:stem+"_Take_01.wav",mp3:stem+"_Take_01.mp3"};
function track(name,title){if(typeof window.tmcAnalyticsEvent==="function")window.tmcAnalyticsEvent(name,title);}
async function localFile(name,types){try{const r=await fetch(local+name,{method:"HEAD",cache:"no-cache"});return r.ok&&types.some(t=>(r.headers.get("content-type")||"").toLowerCase().includes(t))?local+name:null;}catch(e){return null;}}
async function releaseAssets(){try{const r=await fetch("https://api.github.com/repos/"+repo+"/releases/tags/"+tag,{credentials:"omit",headers:{"Accept":"application/vnd.github+json"}});if(!r.ok)return [];const d=await r.json();return !d.draft&&d.tag_name===tag&&Array.isArray(d.assets)?d.assets:[];}catch(e){return [];}}
function asset(assets,name){return assets.find(a=>a.name===name&&a.state==="uploaded"&&a.size>0&&a.browser_download_url===releasePrefix+encodeURIComponent(name))?.browser_download_url||null;}
function link(label,url,event,newTab){const a=document.createElement("a");a.href=url;a.textContent=label;if(newTab){a.target="_blank";a.rel="noopener";}else a.download="";if(event)a.addEventListener("click",()=>track(event,label));links.appendChild(a);links.hidden=false;}
let started=false, heard=0, lastTime=null, lastWall=null;const reached=new Set();
audio.addEventListener("playing",()=>{if(!started){started=true;track("volume-01-play-start","Volume 01: playback began");}lastTime=audio.currentTime;lastWall=performance.now();});
audio.addEventListener("seeking",()=>{lastTime=null;lastWall=null;});
audio.addEventListener("pause",()=>{lastTime=null;lastWall=null;});
audio.addEventListener("timeupdate",()=>{const now=performance.now(),t=audio.currentTime;if(!audio.paused&&!audio.seeking&&lastTime!==null&&lastWall!==null){const advance=t-lastTime,wall=(now-lastWall)/1000;if(advance>0&&advance<=Math.max(1.5,wall*Math.max(1,audio.playbackRate)+.8))heard+=Math.min(advance,wall*Math.max(1,audio.playbackRate)+.3);for(const n of [60,300,900,1800])if(heard>=n&&!reached.has(n)){reached.add(n);track("volume-01-play-"+n+"s","Volume 01: "+n/60+" minutes of playback");}}lastTime=t;lastWall=now;});
/* Native looping does not reliably dispatch ended; measure cumulative playback instead. */
(async()=>{
const [pdf,oldPdf,localMp3,localWav,assets]=await Promise.all([localFile(names.pdf,["application/pdf"]),localFile(names.legacyPdf,["application/pdf"]),localFile(names.mp3,["audio/"]),localFile(names.wav,["audio/"]),releaseAssets()]);
const inline=pdf||oldPdf, pdfUrl=inline||asset(assets,names.pdf)||asset(assets,names.legacyPdf), wav=localWav||asset(assets,names.wav), mp3=localMp3||asset(assets,names.mp3), stream=localWav||localMp3||wav||mp3;
if(pdfUrl){open.href=pdfUrl;open.hidden=false;open.addEventListener("click",()=>track("volume-01-pdf-open","Volume 01: open PDF"));link("Download research PDF",pdfUrl,"volume-01-pdf-download",false);}
if(inline){frame.src=inline+"#view=FitH";frame.hidden=false;placeholder.hidden=true;help.hidden=false;}
else if(pdfUrl){placeholder.querySelector(".study-note").textContent="The PDF is available as a download. The embedded reader will be enabled once the document is hosted on this website.";}
if(wav)link("Download original WAV",wav,"volume-01-wav-download",false);
if(stream){
const fraction=Math.random();let positioned=false, fromStart=false, manual=false, attempted=false;
audio.loop=true;audio.preload="metadata";
audio.hidden=false;actions.hidden=false;format.hidden=false;
format.textContent=(stream===wav?"Original WAV":"Listening copy")+ " · Continuous loop";
function position(){
 if(positioned||!Number.isFinite(audio.duration)||audio.duration<=0)return;
 positioned=true;
 try{audio.currentTime=fromStart?0:Math.floor(fraction*Math.max(0,audio.duration-1));}catch(e){format.textContent+=" · Starting position unavailable";}
}
function attempt(){
 try{const p=audio.play();if(p&&typeof p.catch==="function")p.catch(()=>{if(audio.paused){play.textContent="Listen";play.setAttribute("aria-label","Start the recording");}});}catch(e){play.textContent="Listen";}
}
audio.addEventListener("loadedmetadata",()=>{position();if(!manual&&!attempted){attempted=true;attempt();}},{once:true});
audio.addEventListener("playing",()=>{play.textContent="Pause";play.setAttribute("aria-label","Pause the recording");});
audio.addEventListener("pause",()=>{play.textContent="Listen";play.setAttribute("aria-label","Start the recording");});
play.addEventListener("click",()=>{manual=true;if(!audio.paused){audio.pause();return;}position();attempt();});
restart.addEventListener("click",()=>{manual=true;fromStart=true;try{audio.currentTime=0;}catch(e){}position();attempt();});
audio.addEventListener("error",()=>{audio.hidden=true;actions.hidden=true;format.hidden=true;status.textContent="This browser could not stream the recording. Please use the audio download link.";});
audio.src=stream;
if(!wav&&mp3)link("Download listening copy",mp3,"volume-01-audio-download",false);
}
status.textContent=inline&&stream?"Listen to the performance while reading the complete illustrated publication.":pdfUrl&&!stream?"The research publication is available. The recording is awaiting hosting.":stream&&!pdfUrl?"The recording is available. The research publication is awaiting hosting.":pdfUrl&&stream?"The recording and PDF are available; inline PDF hosting is pending.":"The original WAV and illustrated PDF are awaiting hosting.";
/* No unrelated navigation in the listening area; only verified media links. */
})();
}());