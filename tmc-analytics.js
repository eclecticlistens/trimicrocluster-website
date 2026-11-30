/* Optional first-party configuration; no tracking requests while the code is empty. */
(function(){
"use strict";
const config=document.createElement("script");config.src="analytics-config.js";config.async=true;
config.onload=function(){
const code=String(window.TMC_ANALYTICS_CODE||"").trim();if(!/^[a-z0-9][a-z0-9-]{1,60}$/.test(code))return;
if(navigator.doNotTrack==="1"||window.doNotTrack==="1"||navigator.globalPrivacyControl===true)return;
const pending=[];let ready=false;
window.tmcAnalyticsEvent=function(name,title){if(!/^volume-01-[a-z0-9-]+$/.test(name))return;const e={path:name,title:title,event:true,referrer:""};if(ready)window.goatcounter.count(e);else pending.push(e);};
window.goatcounter={no_onload:true,no_events:true,path:function(){let p=location.pathname;return p.replace(/\/index\.html$/,"/");},referrer:function(r){if(new URLSearchParams(location.search).get("source")==="research-pdf")return "Research PDF";try{return r?new URL(r).origin:"";}catch(e){return "";}}};
const s=document.createElement("script");s.async=true;s.setAttribute("data-goatcounter","https://"+code+".goatcounter.com/count");s.src="https://gc.zgo.at/count.js";s.onload=function(){
if(ready)return;
const gc=window.goatcounter;if(!gc||typeof gc.count!=="function"||typeof gc.url!=="function"){pending.length=0;return;}
// GoatCounter includes location.search separately from path; strip it before transport.
const buildURL=gc.url;gc.url=function(vars){const raw=buildURL.call(gc,vars);if(!raw)return raw;try{const url=new URL(raw);url.searchParams.delete("q");return url.toString();}catch(_){return undefined;}};
ready=true;
function pageview(){if("visibilityState" in document&&document.visibilityState!=="visible")return;document.removeEventListener("visibilitychange",pageview);gc.count();}
document.addEventListener("visibilitychange",pageview);pageview();
for(const e of pending)gc.count(e);pending.length=0;
};document.head.appendChild(s);
};document.head.appendChild(config);
}());
