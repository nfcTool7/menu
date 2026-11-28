const SOC=[["telegram","Telegram","TG","#229ED9"],["whatsapp","WhatsApp","WA","#1FA855"],["max","Max","M","#7B5CFF"],["vk","ВКонтакте","VK","#0077FF"],["instagram","Instagram","IG","#D6275F"],["youtube","YouTube","YT","#D12020"],["ok","Одноклассники","OK","#D9660A"],["tiktok","TikTok","TT","#111111"],["like","Лайк","L","#E0264C"]];
const THEMES=[["cafe","Кофейня / пекарня"],["resto","Ресторан"],["stomat","Стоматология"],["beauty","Салон красоты"],["groom","Груминг"],["sto","СТО / автосервис"],["skupka","Скупка"],["soft","Софт / моды"],["cream","Светлый универсальный"],["forest","Изумруд"],["wine","Бордо"],["noir","Чёрный с жёлтым"]];
const DEFAULT={theme:"cafe",name:"Новое заведение",tagline:"Спасибо, что выбрали нас",logo:"",cover:"",gift:"",phone:"",address:"",hours:"",menu:"",booking:"",tips:"",wifiName:"",wifiPass:"",site:"",links:{telegram:"",whatsapp:"",max:"",vk:"",instagram:"",youtube:"",ok:"",tiktok:"",like:""},yandex:"",gis:"",google:"",legal:""};
const DAYS=["пн","вт","ср","чт","пт","сб","вс"],DAYFULL=["Понедельник","Вторник","Среда","Четверг","Пятница","Суббота","Воскресенье"];
const $=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n==="class")e.className=v;else if(n.startsWith("on"))e.addEventListener(n.slice(2),v);else e.setAttribute(n,v)}e.append(...k.filter(x=>x!=null&&x!==false));return e};
const safe=u=>/^(https?:\/\/|tel:)\S+$/i.test((u||"").trim())?u.trim():"";
const ch=()=>$("span",{class:"ch","aria-hidden":"true"},"›");
const link=(h,...k)=>$("a",{class:"row",href:h,target:"_blank",rel:"noopener noreferrer"},...k);
const tile=(t,c)=>$("span",{class:"tile",style:"background:"+c},t);
const pad=n=>String(n).padStart(2,"0"),fmt=m=>Math.floor(m/60)%24+":"+pad(m%60);
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){try{const a=$("textarea");a.value=t;document.body.append(a);a.select();const ok=document.execCommand("copy");a.remove();return ok}catch(e2){return false}}}

function parseHours(s){
  const w=Array(7).fill(null),seen=Array(7).fill(false);
  (s||"").toLowerCase().split(/[;\n]+/).forEach(seg=>{
    seg=seg.trim();const m=seg.match(/^([а-я,\-–—\s]+?)\s+(.+)$/);if(!m)return;
    const days=new Set();
    m[1].split(",").forEach(p=>{const r=p.split(/[-–—]/).map(x=>DAYS.indexOf(x.trim().slice(0,2)));
      if(r.length===1&&r[0]>=0)days.add(r[0]);
      else if(r.length===2&&r[0]>=0&&r[1]>=0){for(let d=r[0];;d=(d+1)%7){days.add(d);if(d===r[1])break}}});
    const tm=m[2].match(/(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})/);
    const val=tm?[+tm[1]*60+ +tm[2],+tm[3]*60+ +tm[4]]:(/круглос|24/.test(m[2])?[0,1440]:null);
    days.forEach(d=>{w[d]=val;seen[d]=true});
  });
  return{w,any:seen.some(Boolean)};
}
function hoursStatus(h,now=new Date()){
  if(!h.any)return null;
  const d=(now.getDay()+6)%7,mins=now.getHours()*60+now.getMinutes(),t=h.w[d];
  if(t&&(t[1]>t[0]?mins>=t[0]&&mins<t[1]:mins>=t[0]||mins<t[1]))return{open:true,text:t[0]===0&&t[1]===1440?"Открыто круглосуточно":"Открыто до "+fmt(t[1])};
  if(t&&mins<t[0])return{open:false,text:"Закрыто, откроемся сегодня в "+fmt(t[0])};
  for(let k=1;k<=7;k++){const dd=(d+k)%7;if(h.w[dd])return{open:false,text:"Закрыто, откроемся "+(k===1?"завтра":"в "+DAYS[dd])+" в "+fmt(h.w[dd][0])}}
  return{open:false,text:"Закрыто"};
}
function parseMenu(t){
  const cats=[];let cur=null;
  (t||"").split("\n").forEach(l=>{l=l.trim();if(!l)return;
    if(l[0]==="#"){cur={n:l.replace(/^#+\s*/,""),i:[]};cats.push(cur);return}
    if(!cur){cur={n:"Меню",i:[]};cats.push(cur)}
    const p=l.split("|").map(x=>x.trim());cur.i.push({n:p[0],p:p[1]||"",d:p[2]||"",b:p[3]||""})});
  return cats;
}
function vcard(C){
  const e=s=>(s||"").replace(/([,;\\])/g,"\\$1").replace(/\n/g," ");
  return["BEGIN:VCARD","VERSION:3.0","FN:"+e(C.name),"ORG:"+e(C.name),C.phone?"TEL;TYPE=WORK:"+C.phone.replace(/[^\d+]/g,""):"",safe(C.site)?"URL:"+C.site:"",C.address?"ADR;TYPE=WORK:;;"+e(C.address)+";;;;":"","END:VCARD"].filter(Boolean).join("\n");
}
function saveContact(C){
  const a=$("a",{href:URL.createObjectURL(new Blob([vcard(C)],{type:"text/vcard"})),download:(C.name||"contact")+".vcf"});
  document.body.append(a);a.click();a.remove();
}

function buildRating(C){
  const after=$("div",{class:"after"});
  const btns=[1,2,3,4,5].map(n=>$("button",{class:"star",type:"button","aria-label":"Оценка "+n+" из 5",onclick:()=>pick(n)},"★"));
  function pick(n){
    btns.forEach((b,i)=>b.classList.toggle("on",i<n));
    const ys=safe(C.yandex),gs=safe(C.gis),go=safe(C.google),items=[$("p",{},n>=4?"Спасибо! Нам очень приятно.":"Спасибо за оценку! Расскажите, как нам стать лучше.")];
    if(ys||gs||go)items.push($("p",{},"Оставьте отзыв там, где вам удобнее:"));
    if(ys)items.push(link(ys,"Яндекс Карты",ch()));
    if(gs)items.push(link(gs,"2ГИС",ch()));
    if(go)items.push(link(go,"Google",ch()));
    after.replaceChildren(...items);
  }
  return $("section",{class:"card rate"},$("h2",{},"Оцените визит"),$("p",{},"Нажмите на звезду — это займёт секунду"),$("div",{class:"stars",role:"group","aria-label":"Оценка"},...btns),after);
}

function buildMenu(C){
  const L=C.links||{},m=$("main",{class:"wrap"}),hrs=parseHours(C.hours),st=hoursStatus(hrs);
  const cover=safe(C.cover),tel=C.phone?"tel:"+C.phone.replace(/[^\d+]/g,""):"";
  const hero=$("div",{class:"hero"+(cover?" img":"")},$("div",{class:"logo","aria-hidden":"true"},(C.logo||C.name||"?").trim().slice(0,2)),$("h1",{},C.name||""),C.tagline?$("p",{class:"tag"},C.tagline):null,
    st?$("div",{class:"pill"},$("span",{class:"dot"+(st.open?"":" off")}),st.text):null);
  if(cover)hero.style.backgroundImage='url("'+cover.replace(/["()\\]/g,"")+'")';
  m.append(hero);
  const q=encodeURIComponent(C.address||""),acts=[];
  if(tel)acts.push($("a",{class:"a main",href:tel},$("i",{"aria-hidden":"true"},"📞"),"Позвонить"));
  if(C.address)acts.push($("a",{class:"a",href:"https://yandex.ru/maps/?text="+q,target:"_blank",rel:"noopener noreferrer"},$("i",{"aria-hidden":"true"},"📍"),"Маршрут"));
  const msg=[L.whatsapp,L.telegram,L.max,L.vk].map(safe).find(Boolean);
  if(msg)acts.push($("a",{class:"a",href:msg,target:"_blank",rel:"noopener noreferrer"},$("i",{"aria-hidden":"true"},"💬"),"Написать"));
  if(safe(C.booking))acts.push($("a",{class:"a"+(tel?"":" main"),href:safe(C.booking),target:"_blank",rel:"noopener noreferrer"},$("i",{"aria-hidden":"true"},"📅"),"Записаться"));
  if(safe(C.tips))acts.push($("a",{class:"a",href:safe(C.tips),target:"_blank",rel:"noopener noreferrer"},$("i",{"aria-hidden":"true"},"💛"),"Чаевые"));
  if(acts.length)m.append($("div",{class:"acts"},...acts));
  if(C.gift)m.append($("div",{class:"gift"},$("b",{"aria-hidden":"true"},"🎁"),$("span",{},$("small",{},"Бонус по карте"),C.gift)));
  if(C.address){
    const rl=(t,h)=>$("a",{class:"a",href:h,target:"_blank",rel:"noopener noreferrer"},t);
    m.append($("section",{class:"card sec"},$("h2",{},"Адрес"),$("p",{},C.address),$("div",{class:"rts"},rl("Яндекс","https://yandex.ru/maps/?text="+q),rl("2ГИС","https://2gis.ru/search/"+q),rl("Google","https://www.google.com/maps/search/?api=1&query="+q))));
  }
  if(hrs.any){
    const today=(new Date().getDay()+6)%7;
    m.append($("section",{class:"card sec"},$("h2",{},"График работы"),$("div",{class:"hrs"},...DAYFULL.map((n,i)=>$("div",{class:i===today?"today":""},$("span",{},n),$("span",{},hrs.w[i]?fmt(hrs.w[i][0])+" – "+fmt(hrs.w[i][1]):"выходной"))))));
  }
  const cats=parseMenu(C.menu);
  if(cats.length){
    const box=$("section",{class:"menu"}),tabs=$("div",{class:"tabs",role:"tablist"}),heads=[];
    cats.forEach((c,idx)=>{
      const h=$("h3",{class:"cat"},c.n);heads.push(h);
      const tab=$("button",{class:"tab"+(idx?"":" on"),type:"button",onclick:()=>{[...tabs.children].forEach(x=>x.classList.remove("on"));tab.classList.add("on");h.scrollIntoView({behavior:"smooth",block:"start"})}},c.n);
      tabs.append(tab);
    });
    if(cats.length>1)box.append(tabs);
    cats.forEach((c,idx)=>box.append(heads[idx],$("div",{class:"card sec",style:"padding-top:6px;padding-bottom:6px"},...c.i.map(it=>$("div",{class:"it"},$("div",{},$("b",{},it.n),it.b?$("span",{class:"bd"},it.b):null,it.d?$("small",{},it.d):null),$("span",{class:"pr"},it.p))))));
    m.append(box);
  }
  const list=[];
  if(C.wifiName){
    const sub=$("small",{},C.wifiPass?"Нажмите, чтобы скопировать пароль":"Открытая сеть");
    list.push($("button",{class:"row",type:"button",onclick:async()=>{if(!C.wifiPass)return;sub.textContent=(await copy(C.wifiPass))?"Пароль скопирован ✓":"Пароль: "+C.wifiPass}},tile("Wi-Fi","#4B5563"),$("span",{class:"t"},"Подключиться к Wi-Fi: "+C.wifiName,sub)));
  }
  if(safe(C.site))list.push(link(safe(C.site),tile("WWW","#4B5563"),$("span",{class:"t"},"Наш сайт"),ch()));
  SOC.forEach(([k,label,g,col])=>{const u=safe(L[k]);if(u)list.push(link(u,tile(g,col),$("span",{class:"t"},label),ch()))});
  list.forEach(x=>m.append(x));
  m.append(buildRating(C));
  m.append($("button",{class:"a main",type:"button",onclick:()=>saveContact(C)},$("i",{"aria-hidden":"true"},"👤"),"Сохранить контакт"));
  if(C.legal)m.append($("p",{class:"foot"},C.legal));
  return m;
}
