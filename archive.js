/* Optional article-title and description filter. All links remain available without JavaScript. */
(() => {
 const controls=document.getElementById('archive-filter'), input=document.getElementById('archive-query');
 if(!controls||!input)return;
 const groups=[...document.querySelectorAll('.archive-group')],items=[...document.querySelectorAll('.archive-group li')];
 const status=document.getElementById('archive-results'),empty=document.getElementById('archive-empty');
 function apply(){const words=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let count=0;
 items.forEach(item=>{const text=item.textContent.toLowerCase();const match=words.every(w=>text.includes(w));item.hidden=!match;if(match)count++});
 groups.forEach(group=>{group.hidden=!group.querySelector('li:not([hidden])')});
 status.textContent=count+' article'+(count===1?'':'s');empty.hidden=count!==0}
 controls.hidden=false;input.addEventListener('input',apply);apply();
})();