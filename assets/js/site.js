/* Dhanvista - shared behaviour: menu, video, requirement forms, assistant */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var WA="919555613854",PHONE="+91 9555613854";
var waLink=function(t){return "https://wa.me/"+WA+(t?"?text="+encodeURIComponent(t):"")};

/* year + mobile menu */
var yr=$("#yr");if(yr)yr.textContent=new Date().getFullYear();
var mb=$("#menuBtn"),dr=$("#drawer");
if(mb&&dr){
  mb.addEventListener("click",function(){var o=dr.classList.toggle("open");mb.setAttribute("aria-expanded",o);mb.textContent=o?"✕":"☰"});
}

/* video controls */
function bindVideo(id){
  var v=$("#"+id);if(!v)return;
  var pl=$("#"+id+"play"),mu=$("#"+id+"mute");
  if(matchMedia("(prefers-reduced-motion:reduce)").matches){v.removeAttribute("autoplay");v.pause()}
  if(pl){pl.addEventListener("click",function(){v.paused?v.play():v.pause()});
    v.addEventListener("play",function(){pl.textContent="Pause"});v.addEventListener("pause",function(){pl.textContent="Play"});
    pl.textContent=v.paused?"Play":"Pause"}
  if(mu){mu.addEventListener("click",function(){v.muted=!v.muted;mu.textContent=v.muted?"Sound on":"Sound off"})}
  v.addEventListener("error",function(){if(pl)pl.disabled=true;if(mu)mu.disabled=true});
}
bindVideo("v1");bindVideo("v2");

/* quick brief on the home page -> carries over to the full requirement form */
var qb=$("#quickBrief");
if(qb){
  qb.addEventListener("submit",function(e){
    e.preventDefault();
    var s=$("input[name=qs]:checked",qb),n=$("#qnote").value.trim();
    var q=[];if(s)q.push("service="+encodeURIComponent(s.value));if(n)q.push("note="+encodeURIComponent(n));
    location.href="contact.html"+(q.length?"?"+q.join("&"):"")+"#brief";
  });
}

/* requirement form */
var f=$("#reqForm");
if(f){
  var p=new URLSearchParams(location.search),sv=p.get("service"),nt=p.get("note");
  var map={website:"Website development",software:"Business software and automation",app:"Mobile app (Android / iOS)",unsure:"Not sure yet, I need advice"};
  if(sv&&map[sv])$("#rs").value=map[sv];
  if(nt)$("#rd").value=nt.slice(0,1500);
  var st=$("#status"),done=$("#done"),lastMsg="";
  var bad=function(el,on){el.setAttribute("aria-invalid",on?"true":"false")};
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var n=$("#rn"),ph=$("#rp"),d=$("#rd"),em=$("#re");
    var okName=n.value.trim().length>1,okPh=/^[+\d][\d\s-]{8,16}$/.test(ph.value.trim()),okD=d.value.trim().length>9,okEm=!em.value.trim()||/^\S+@\S+\.\S+$/.test(em.value.trim());
    bad(n,!okName);bad(ph,!okPh);bad(d,!okD);bad(em,!okEm);
    if(!(okName&&okPh&&okD&&okEm)){
      st.className="err";
      st.textContent=!okName?"Please enter your name.":!okPh?"Please enter a valid phone number, for example 9876543210.":!okD?"Please describe what you need in a few words (at least 10 characters).":"That email address does not look right. Check it or leave it empty.";
      st.scrollIntoView({block:"center",behavior:"smooth"});return;
    }
    var feats=$$("input[name=ft]:checked",f).map(function(i){return i.value});
    var lines=["Hello Abhishek! New requirement from the Dhanvista website:","",
      "*Name:* "+n.value.trim(),"*Phone:* "+ph.value.trim()];
    if(em.value.trim())lines.push("*Email:* "+em.value.trim());
    if($("#rb").value.trim())lines.push("*Business:* "+$("#rb").value.trim());
    lines.push("*Service:* "+$("#rs").value);
    if(feats.length)lines.push("*Needs:* "+feats.join(", "));
    lines.push("*Requirement:* "+d.value.trim());
    if($("#rr").value.trim())lines.push("*Reference:* "+$("#rr").value.trim());
    lines.push("","Please review and share the timeline and cost.");
    lastMsg=lines.join("\n");
    st.className="";st.textContent="";
    f.hidden=true;done.hidden=false;
    $("#again").href=waLink(lastMsg);
    done.scrollIntoView({block:"start",behavior:"smooth"});
    window.open(waLink(lastMsg),"_blank","noopener");
  });
}

/* assistant: answers questions about this website (rule based, runs fully in the browser) */
var KB=[
 {id:"greet",k:/\b(hi|hii+|hello|hey|namaste|namaskar|good (morning|evening|afternoon))\b/,
  en:"Hi! I'm the Dhanvista assistant. I can answer questions about services, how a project works, cost and timeline, and how to reach Abhishek. What would you like to know?",
  hi:"Namaste! Main Dhanvista ka assistant hoon. Services, kaam kaise hota hai, cost aur time, ya Abhishek se contact ke baare mein poochiye."},
 {id:"price",k:/(\b(price|pricing|cost|costs|charge|charges|fee|fees|rate|rates|budget|quote|quotation|how much|kitna paisa|kitne paise|paisa|paise|kharcha|kharch|rupee|rupay|amount|kimat|daam|expensive|cheap|sasta)\b|₹)/,
  en:"There are no fixed prices on this site, because every project is different. First share your requirement. Abhishek reviews it, then tells you the cost and the timeline. Sharing the requirement and the first call are free.",
  hi:"Is site par fixed price nahi hai, kyunki har project alag hota hai. Pehle aap apni requirement bhejiye. Abhishek use dekhkar aapko cost aur time batayenge. Requirement bhejna aur pehli call free hai.",
  links:[["Share your requirement","contact.html#brief"]]},
 {id:"time",k:/\b(how long|timeline|time (will|does|to)|duration|deadline|delivery|days|weeks|months|kitna time|kitne din|samay|kab tak|kab milega|jaldi|urgent|turnaround)\b/,
  en:"The time depends on what you need, so it is shared after Abhishek has seen your requirement. Tell him if you have a launch date in mind and he will say if it is realistic.",
  hi:"Time is par depend karta hai ki aapko kya chahiye, isliye requirement dekhne ke baad batate hain. Agar aapki koi launch date hai to requirement mein likh dijiye.",
  links:[["Share your requirement","contact.html#brief"]]},
 {id:"process",k:/(process|how (does|do) (it|this|you) work|how it works|steps|procedure|kaise (hota|kaam|karte|shuru)|kaam kaise|start|begin|get started|next step|shuruat|workflow)/,
  en:"It works in four steps:\n1. You share your requirement on the website.\n2. Abhishek reviews it and calls you.\n3. You get a plan with the timeline and cost.\n4. He builds it, launches it and supports it afterwards.",
  hi:"Kaam 4 steps mein hota hai:\n1. Aap website par requirement bhejte hain.\n2. Abhishek use dekhkar aapko call karte hain.\n3. Aapko timeline aur cost ke saath plan milta hai.\n4. Wo build, launch aur uske baad support karte hain.",
  links:[["How it works","process.html"],["Share your requirement","contact.html#brief"]]},
 {id:"requirement",k:/(requirement|requirements|brief|enquiry|inquiry|submit|fill|form|apply|order|book|hire|project idea|zarurat|jarurat|chahiye|chahta|chahti|banwana|banvana|banana hai)/,
  en:"You can share your requirement in a short form: your name, phone number, what you need, and optional features. It opens WhatsApp with your message ready, so Abhishek gets it directly.",
  hi:"Aap ek chhote form mein requirement bhej sakte hain: naam, phone, kya chahiye, aur optional features. Form WhatsApp mein message ready karke kholta hai, jo seedha Abhishek ko jaata hai.",
  links:[["Share your requirement","contact.html#brief"]]},
 {id:"services",k:/(service|services|what (do|can) you (do|build|make|offer)|kya (karte|banate|banate ho|services)|kaun si|provide|build for)/,
  en:"Dhanvista builds three things:\n• Websites: business sites, landing pages and online stores\n• Business software: billing, ERP, CRM, admin panels and automation\n• Mobile apps: Android and iOS from one codebase",
  hi:"Dhanvista teen cheezein banata hai:\n• Website: business site, landing page, online store\n• Business software: billing, ERP, CRM, admin panel, automation\n• Mobile app: Android aur iOS, ek hi codebase se",
  links:[["See all services","services.html"]]},
 {id:"website",k:/(website|web site|web ?page|landing|online store|ecommerce|e-commerce|shop|store|portfolio|seo|responsive|site banana|website banwa)/,
  en:"Website projects cover business sites, landing pages and online stores. They are built to load fast, work on phone and PC, and have SEO-ready pages.",
  hi:"Website projects mein business site, landing page aur online store aate hain. Ye fast load hoti hain, phone aur PC dono par chalti hain, aur SEO-ready hoti hain.",
  links:[["Website details","services.html#website"]]},
 {id:"software",k:/(software|erp|crm|billing|invoice|accounting|automation|automate|admin panel|dashboard|workflow|database|api|scraping|inventory|stock|excel)/,
  en:"Custom software replaces manual work: billing tools, ERP, CRM, admin panels, accounting and invoice matching, workflow automation, and secure databases and APIs.",
  hi:"Custom software manual kaam ko automate karta hai: billing tool, ERP, CRM, admin panel, accounting aur invoice matching, workflow automation, aur secure database aur API.",
  links:[["Software details","services.html#software"]]},
 {id:"app",k:/(\bapp\b|\bapps\b|mobile|android|ios|iphone|play ?store|app ?store|flutter|react native|application)/,
  en:"Mobile apps are built for Android and iOS from one codebase using Flutter or React Native. They can include payments, push notifications, camera and GPS, and Abhishek can handle Play Store and App Store publishing.",
  hi:"Mobile app Android aur iOS dono ke liye ek hi codebase se banta hai (Flutter ya React Native). Isme payment, push notification, camera aur GPS ho sakte hain, aur Play Store / App Store publishing bhi hoti hai.",
  links:[["App details","services.html#app"]]},
 {id:"tech",k:/(tech|technology|technologies|stack|language|framework|next ?js|react|node|python|tailwind|wordpress|which tools|konsi technology)/,
  en:"Abhishek works with Next.js, React, Node.js, Python, Tailwind, Flutter and React Native. He picks what fits your project instead of forcing one tool.",
  hi:"Abhishek Next.js, React, Node.js, Python, Tailwind, Flutter aur React Native par kaam karte hain. Wo aapke project ke hisaab se tool chunte hain."},
 {id:"payment",k:/(payment|razorpay|stripe|gateway|upi|checkout|online pay|whatsapp (alert|automation|notification)|notification|alert|login|client portal)/,
  en:"Yes. Payment gateways (Razorpay or Stripe), client login and dashboards, and WhatsApp and email alerts can be added to a project. Mention them in your requirement.",
  hi:"Haan. Payment gateway (Razorpay ya Stripe), client login aur dashboard, aur WhatsApp / email alerts project mein jode ja sakte hain. Requirement mein bas likh dijiye.",
  links:[["Share your requirement","contact.html#brief"]]},
 {id:"support",k:/(support|maintenance|maintain|after launch|after (the )?project|bug|fix|update|updates|hosting|host|domain|server|cloud|warranty|baad mein|rakhrakhav)/,
  en:"After launch Abhishek helps with bug fixes, updates, domain setup and cloud hosting. Share what you need in your requirement and he will explain the options.",
  hi:"Launch ke baad bug fix, update, domain setup aur cloud hosting mein madad milti hai. Aapko jo chahiye wo requirement mein likhiye, Abhishek options samjha denge."},
 {id:"demo",k:/(demo|sample|example|portfolio|previous work|past work|work you|video|walkthrough|dikhao|dikha)/,
  en:"The demo page has a walkthrough video of a customer app and an admin dashboard working together.",
  hi:"Demo page par ek video hai jisme customer app aur admin dashboard saath mein kaam karte dikhte hain.",
  links:[["Watch the demo","work.html"]]},
 {id:"contact",k:/(contact|phone|call|number|mobile no|whatsapp|talk|speak|reach|email|mail|address|office|meet|baat|sampark)/,
  en:"You can call or WhatsApp Abhishek on "+PHONE+". Based in New Delhi, India.",
  hi:"Aap Abhishek ko "+PHONE+" par call ya WhatsApp kar sakte hain. Wo New Delhi mein hain.",
  links:[["Open WhatsApp",waLink("Hi Abhishek, I have a question about a project.")],["Call now","tel:+919555613854"]]},
 {id:"location",k:/(where|location|located|city|delhi|gurugram|gurgaon|noida|ncr|india|kahan|kahaan)/,
  en:"Dhanvista is based in New Delhi and serves Delhi, Gurugram, Noida and clients across India.",
  hi:"Dhanvista New Delhi mein hai aur Delhi, Gurugram, Noida aur poore India ke clients ke saath kaam karta hai."},
 {id:"about",k:/(who (are|is)|about|abhishek|founder|owner|developer|team|company|dhanvista|kaun)/,
  en:"Dhanvista is run by Abhishek Kumar, a developer in New Delhi. You talk directly to the person who writes the code, with no sales middlemen.",
  hi:"Dhanvista Abhishek Kumar chalate hain, jo New Delhi ke developer hain. Aap seedha usse baat karte hain jo code likhta hai, beech mein koi sales wala nahi.",
  links:[["About Abhishek","about.html"]]},
 {id:"human",k:/(human|real person|agent|someone|representative|owner|talk to (you|someone|abhishek))/,
  en:"Sure. Abhishek replies personally on WhatsApp.",hi:"Zaroor. Abhishek WhatsApp par khud reply karte hain.",
  links:[["Message Abhishek",waLink("Hi Abhishek, I'd like to talk about a project.")]]},
 {id:"thanks",k:/\b(thanks|thank you|thankyou|thx|shukriya|dhanyavaad|dhanyawad|ok thanks|great|awesome|nice)\b/,
  en:"You're welcome! If you're ready, you can share your requirement and Abhishek will take it from there.",
  hi:"Aapka swagat hai! Taiyar hon to requirement bhej dijiye, aage Abhishek sambhal lenge.",
  links:[["Share your requirement","contact.html#brief"]]},
 {id:"bye",k:/\b(bye|goodbye|see you|alvida|tata)\b/,en:"Goodbye! Come back any time.",hi:"Alvida! Kabhi bhi wapas aaiye."}
];
var FALLBACK={
 en:"I'm not sure about that one. I can help with services, how it works, cost and timeline, technologies, and contact details. For anything else, Abhishek answers personally on WhatsApp.",
 hi:"Is baare mein mujhe pakka nahi pata. Main services, process, cost aur time, technology aur contact ke baare mein bata sakta hoon. Baaki sab ke liye Abhishek WhatsApp par khud jawab dete hain.",
 links:[["Ask Abhishek",waLink("Hi Abhishek, I have a question.")],["Share your requirement","contact.html#brief"]]
};
var HINGLISH=/\b(kya|kitna|kitne|kaise|kaun|kab|kahan|hai|hain|ho|hoga|karo|karna|chahiye|batao|bataiye|mujhe|mera|meri|aap|tum|banao|banana|banwana|nahi|haan|paisa|kharcha|samay|din|baat|zarurat)\b/;
var QUICK=[["What services do you offer?"],["How much will it cost?"],["How long does it take?"],["How does it work?"],["Contact Abhishek"]];

function norm(s){return s.toLowerCase().replace(/[^\w\s₹+@.-]/g," ").replace(/\s+/g," ").trim()}
function answer(text){
  var t=norm(text),hi=HINGLISH.test(t),best=null,bestScore=0;
  KB.forEach(function(it){
    var m=t.match(new RegExp(it.k.source,"g")),sc=m?m.length:0;
    if(it.id==="greet"&&t.split(" ").length>4)sc=0;
    if(sc>bestScore){bestScore=sc;best=it}
  });
  var r=best||FALLBACK;
  return {text:(hi&&r.hi)?r.hi:r.en,links:r.links||[]};
}

var btn=document.createElement("button");
btn.id="chatBtn";btn.type="button";btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls","chat");
btn.innerHTML='<span class="dot" aria-hidden="true"></span><span>Ask a question</span>';
var box=document.createElement("div");
box.id="chat";box.setAttribute("role","dialog");box.setAttribute("aria-label","Dhanvista assistant");
box.innerHTML='<div class="chat-head"><div><b>Dhanvista assistant</b><small>Automated answers about this website. For anything else, ask Abhishek on WhatsApp.</small></div><button type="button" id="chatX" aria-label="Close chat">✕</button></div>'+
 '<div id="msgs" role="log" aria-live="polite"></div><div class="quick" id="quick"></div>'+
 '<form class="chat-form" id="chatForm" autocomplete="off"><input type="text" id="chatIn" placeholder="Type your question" aria-label="Your question" maxlength="200"><button type="submit">Send</button></form>';
document.body.appendChild(box);document.body.appendChild(btn);
var msgs=$("#msgs"),quick=$("#quick"),input=$("#chatIn"),started=false;

function addMsg(who,text,links){
  var d=document.createElement("div");d.className="m "+who;d.textContent=text;
  (links||[]).forEach(function(l){var a=document.createElement("a");a.className="lk";a.textContent=l[0];a.href=l[1];
    if(/^https?:/.test(l[1])){a.target="_blank";a.rel="noopener"}d.appendChild(document.createElement("br"));d.appendChild(a)});
  /* put link buttons on one line */
  $$("br",d).forEach(function(b){b.remove()});
  msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d;
}
function ask(text){
  text=text.trim();if(!text)return;
  addMsg("me",text);
  var tp=document.createElement("div");tp.className="m bot";tp.innerHTML='<span class="typing"><i></i><i></i><i></i></span>';
  msgs.appendChild(tp);msgs.scrollTop=msgs.scrollHeight;
  setTimeout(function(){tp.remove();var r=answer(text);addMsg("bot",r.text,r.links)},450);
}
QUICK.forEach(function(q){
  var b=document.createElement("button");b.type="button";b.textContent=q[0];
  b.addEventListener("click",function(){ask(q[0])});quick.appendChild(b);
});
function openChat(){
  box.classList.add("open");btn.setAttribute("aria-expanded","true");
  if(!started){started=true;addMsg("bot","Hi! I'm the Dhanvista assistant. Ask me about services, how a project works, cost and timeline, or how to contact Abhishek.\n\nTip: you can also type in Hinglish.")}
  setTimeout(function(){input.focus()},50);
}
function closeChat(){box.classList.remove("open");btn.setAttribute("aria-expanded","false");btn.focus()}
btn.addEventListener("click",function(){box.classList.contains("open")?closeChat():openChat()});
$("#chatX").addEventListener("click",closeChat);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&box.classList.contains("open"))closeChat()});
$("#chatForm").addEventListener("submit",function(e){e.preventDefault();var v=input.value;input.value="";ask(v)});
})();
