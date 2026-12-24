/* UI wiring. Load after rules.js and parser.js. */
var LANG={mr:"mr-IN",hi:"hi-IN",hinglish:"hi-IN",en:"en-IN"};
var curLang="mr";
function cleanNumber(v){var n=String(v||"").replace(/[^0-9]/g,"");return n===""?null:parseFloat(n);}
function facts(){
 var t=cleanNumber(document.getElementById("fTurnover").value);
 var e=cleanNumber(document.getElementById("fEmployees").value);
 return{type:document.getElementById("fType").value,premises:document.getElementById("fPremises").value,
 employees:e===null?NaN:parseInt(e,10),
 turnover:t,
 interstate:document.getElementById("fInterstate").value==="yes",
 ecom:document.getElementById("fEcom").value==="yes",
 existing:document.getElementById("fExisting").value,
 city:document.getElementById("fCity").value};
}
var TYPE_LABEL={home_tiffin:"Home tiffin",restaurant:"Restaurant",bakery:"Bakery",packaged_food:"Packaged food",other_food:"Other food"};
var PREM_LABEL={home:"from home",rented_shop:"rented shop",own_shop:"own shop",stall:"stall/cart"};
function renderChips(){
 var f=facts(),chips=[];
 chips.push(TYPE_LABEL[f.type]);chips.push(PREM_LABEL[f.premises]);chips.push(f.city||"city?");
 chips.push(isNaN(f.employees)?"workers: ?":f.employees+" worker(s)");
 chips.push(f.turnover===null?"turnover: ?":inr(f.turnover)+" / year");
 chips.push(f.interstate?"inter-state: yes":"inter-state: no");
 chips.push(f.ecom?"online/apps: yes":"online/apps: no");
 document.getElementById("factChips").innerHTML=chips.map(function(c){return '<span class="chip'+(c.indexOf("?")>-1?" missing":"")+'">'+c+"</span>";}).join("");
 var missing=[];
 if(f.turnover===null)missing.push("expected annual turnover (FSSAI tier + GST depend on it)");
 if(isNaN(f.employees))missing.push("worker count (Shops Act path depends on it)");
 if(!f.city)missing.push("city/state");
 document.getElementById("missingOut").innerHTML=missing.length?'<div class="alert bad">Ajun mahiti havi / अभी जानकारी चाहिए: <strong>'+missing.join("; ")+'</strong>. Without it we ask — we never default a threshold.</div>':"";
 document.getElementById("readback").innerHTML="Mi barobar samajlo ka? <strong>"+TYPE_LABEL[f.type]+" "+PREM_LABEL[f.premises]+" in "+(f.city||"?")+", "+(isNaN(f.employees)?"?":f.employees)+" worker(s), turnover "+(f.turnover===null?"?":inr(f.turnover))+"/year, inter-state "+(f.interstate?"yes":"no")+", online "+(f.ecom?"yes":"no")+".</strong> Correct anything below.";
 return f;
}
function stepCard(n,title,why,fee,portalName,portalUrl,src,next,docs){
 return '<div class="card"><div class="step"><div class="num">'+n+'</div><div style="flex:1"><h3>'+title+'</h3><p>'+why+'</p>'+
 '<div class="meta"><span class="tag fee">Fee: '+fee+'</span><a class="tag" href="'+portalUrl+'" target="_blank" rel="noopener">Official portal: '+portalName+' ↗</a></div>'+
 '<p><strong>Next action:</strong> '+next+'</p><div class="docs">'+docs.map(function(d){return '<button aria-pressed="false" class="docBtn">'+d+'</button>';}).join("")+'</div>'+
 '<p class="cite">Source: '+src.name+' — <a href="'+src.url+'" target="_blank" rel="noopener">open source</a>'+(src.url2?' · <a href="'+src.url2+'" target="_blank" rel="noopener">'+(src.url2label||"press release")+'</a>':"")+'<br>'+CHECKED+'</p></div></div></div>';
}
var CONFIRMED=false;
function lockChecklist(msg){
 document.getElementById("checklistOut").innerHTML='<div class="alert warn"><strong>🔒 Checklist locked until you confirm.</strong> '+(msg||"Check the facts in step 2 and press “Ho, barobar aahe” — confirmation catches speech-recognition errors before any rule fires.")+'</div>';
 var f=facts();
 document.getElementById("evidencePack").innerHTML='<span class="draftstamp">DRAFT — not submitted</span><p>Evidence pack unlocks after you confirm your facts in step 2.</p>';
 document.getElementById("evidencePack").dataset.text="VyapaarSaathi Evidence Pack\nDRAFT — not submitted\n\nFacts not yet confirmed — no checklist generated.";
}
function buildChecklist(){
 var f=renderChips();
 if(!CONFIRMED){lockChecklist();return;}
 if(f.turnover===null||isNaN(f.employees)){
  document.getElementById("checklistOut").innerHTML='<div class="alert bad"><strong>Thamba — ek mahiti baki aahe.</strong> Turnover and worker count decide your FSSAI tier and Shops path. Fill them in step 2; until then VyapaarSaathi escalates instead of guessing.</div>';
  renderEvidence(f,null);return;
 }
 var fs=fssaiTier(f.turnover),sh=shopsPath(f.employees),gst=gstPath(f);
 var html="";
 html+=stepCard(1,"Udyam (MSME) registration"+(f.existing!=="none"?" — already done ✓":""),
  "Your official MSME identity — unlocks schemes, bank credit conversations and marketplace onboarding. Do this first; later forms ask for it.",
  "Free (₹0)","udyamregistration.gov.in",SRC.udyam.url,SRC.udyam,
  "Register yourself on the official portal with Aadhaar OTP + PAN. Pay nobody — the portal warns no agency is authorised to charge.",
  ["Aadhaar (OTP)","PAN","Business name & address","Bank details"]);
 html+=stepCard(2,fs.label+(f.existing==="udyam_fssai"?" — already done ✓":""),fs.why,fs.fee,"foscos.fssai.gov.in","https://foscos.fssai.gov.in",SRC.fssai,
  "Apply on FoSCoS (Form A for Registration, Form B for licence), choose your kind of business, and display the certificate/number at your premises and on packs/listings.",
  ["Photo ID","Premises address proof","Food categories list","Water test (if asked)"]);
 html+=stepCard(3,sh.label,sh.why,sh.fee,"maitri.mahaonline.gov.in (verify)","https://maitri.mahaonline.gov.in/",SRC.shops,
  "File the intimation/registration through MAITRI / Labour Department services within the prescribed window from commencing business; keep the acknowledgement.",
  ["Employer photo & ID","Establishment address proof","Worker count","Self-declaration"]);
 html+=stepCard(4,gst.label,gst.why,gst.fee,"gst.gov.in",SRC.gst.url,SRC.gst,
  gst.key==="notyet"?"No action now. Revisit when turnover nears ₹20 lakh or you add online/inter-state sales.":"Verify your category on the GST portal help pages or with a CA, then register on gst.gov.in if it applies.",
  ["PAN","Address proof","Bank details","Business constitution"]);
 document.getElementById("checklistOut").innerHTML=html;
 bindDocs(document.getElementById("checklistOut"));
 renderEvidence(f,{fs:fs,sh:sh,gst:gst});
}
function bindDocs(root){root.querySelectorAll(".docBtn").forEach(function(b){b.onclick=function(){b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true");};});}
function evidenceText(f,r){
 var lines=["VyapaarSaathi Evidence Pack","DRAFT — not submitted","","Facts (confirmed by user):",
 "- Business: "+TYPE_LABEL[f.type]+" "+PREM_LABEL[f.premises]+" in "+f.city,
 "- Workers: "+f.employees,"- Expected annual turnover: "+(f.turnover===null?"not given":inr(f.turnover)),
 "- Inter-state sales: "+(f.interstate?"yes":"no"),"- E-commerce/app sales: "+(f.ecom?"yes":"no"),""];
 if(r){lines.push("Sequenced path (deterministic rules):",
 "1. Udyam (MSME) — Free — https://udyamregistration.gov.in/",
 "2. "+r.fs.label+" — Fee: "+r.fs.fee+" — https://foscos.fssai.gov.in",
 "   Why: "+r.fs.why,
 "3. "+r.sh.label+" — Fee: "+r.sh.fee+" — https://maitri.mahaonline.gov.in/ (verify)",
 "   Why: "+r.sh.why,
 "4. "+r.gst.label+" — Fee: "+r.gst.fee+" — https://www.gst.gov.in/help/registration","",
 "Sources: FSSAI FAQs 27 Mar 2026 "+SRC.fssai.url+" ; FSSAI press release "+SRC.fssai.url2+" ; Udyam portal; Maharashtra Shops Act as amended by Ordinance VIII of 2025 / L.A. Bill No. LXXXIX of 2025 (20-worker threshold from 1 Oct 2025; older guides show 10) "+SRC.shops.url+" via MAITRI (verify portal/fee); GST portal help. "+CHECKED);}
 else lines.push("Checklist not generated — missing facts. Escalate, do not guess.");
 lines.push("","DRAFT — not submitted. Navigation help only, not legal/tax advice. No ID numbers collected.");
 return lines.join("\n");
}
function renderEvidence(f,r){
 document.getElementById("evidencePack").innerHTML='<span class="draftstamp">DRAFT — not submitted</span><pre style="white-space:pre-wrap;font-family:inherit;margin:14px 0 0">'+evidenceText(f,r).replace(/</g,"&lt;")+"</pre>";
 document.getElementById("evidencePack").dataset.text=evidenceText(f,r);
}
function applyParsed(p){
 if(p.type)document.getElementById("fType").value=p.type;
 if(p.premises)document.getElementById("fPremises").value=p.premises;
 if(p.employees!==undefined)document.getElementById("fEmployees").value=p.employees;
 if(p.turnover!==undefined)document.getElementById("fTurnover").value=p.turnover;
 if(p.ecom)document.getElementById("fEcom").value="yes";
 if(p.interstate)document.getElementById("fInterstate").value="yes";
 if(p.city)document.getElementById("fCity").value=p.city;
 renderChips();
}
document.getElementById("parseBtn").onclick=function(){
 var text=document.getElementById("utterance").value.trim();
 if(!text){document.getElementById("parseOut").innerHTML='<div class="alert warn">Aadhi bola kinva type kara — speak or type first, or load the sample persona.</div>';return;}
 var p=parseUtterance(text);
 if(p.refusal){document.getElementById("parseOut").innerHTML='<div class="alert bad"><strong>Safe refusal:</strong> '+p.refusal+"</div>";return;}
 CONFIRMED=false;applyParsed(p);syncSimFromFacts();lockChecklist();
 document.getElementById("parseOut").innerHTML='<div class="alert good">Facts kadhle — extracted below in step 2. <strong>Confirm or correct them</strong> before any checklist is made. <a href="#confirm">Go to confirm ↓</a></div>';
};
document.querySelectorAll(".ex").forEach(function(b){b.onclick=function(){document.getElementById("utterance").value=b.textContent;document.getElementById("parseBtn").click();};});
document.getElementById("sampleBtn").onclick=function(){
 document.getElementById("utterance").value="Mala gharun tiffin business suru karaycha aahe, kay kay lagel?";
 document.getElementById("fType").value="home_tiffin";document.getElementById("fPremises").value="home";
 document.getElementById("fEmployees").value=0;document.getElementById("fTurnover").value=600000;
 document.getElementById("fInterstate").value="no";document.getElementById("fEcom").value="no";
 document.getElementById("fExisting").value="none";document.getElementById("fCity").value="Pune, Maharashtra";
 CONFIRMED=false;renderChips();syncSimFromFacts();lockChecklist("Sample persona is an unconfirmed example — confirm it in step 2 to unlock the checklist.");
 document.getElementById("parseOut").innerHTML='<div class="alert good">Sample persona loaded (unconfirmed example): Pune home tiffin, 0 workers, ₹6,00,000 turnover. Confirm in step 2, checklist in step 3.</div>';
};
document.querySelectorAll(".langs button").forEach(function(b){b.onclick=function(){
 curLang=b.dataset.lang;
 document.querySelectorAll(".langs button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
};});
/* voice */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
document.getElementById("micBtn").onclick=function(){
 var btn=this,st=document.getElementById("micStatus");
 if(!SR){st.textContent="Voice is not available in this browser — type below, same journey.";document.getElementById("utterance").focus();return;}
 var rec=new SR();rec.lang=LANG[curLang];rec.interimResults=true;
 btn.classList.add("listening");st.textContent="Aiktoy… bola / सुन रहा हूँ… / Listening…";
 rec.onresult=function(e){var t="";for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;document.getElementById("utterance").value=t;};
 rec.onend=function(){btn.classList.remove("listening");st.textContent="Aikla! Check the text, then extract facts.";};
 rec.onerror=function(){btn.classList.remove("listening");st.textContent="Mic could not hear that — type below instead.";};
 try{rec.start();}catch(e){btn.classList.remove("listening");}
};
document.getElementById("speakBtn").onclick=function(){
 var f=facts();
 var msg="Mi barobar samajlo ka? "+TYPE_LABEL[f.type]+" "+PREM_LABEL[f.premises]+", "+f.city+", "+f.employees+" workers, turnover "+(f.turnover===null?"not given":f.turnover+" rupees")+" per year.";
 if(window.speechSynthesis){var u=new SpeechSynthesisUtterance(msg);u.lang=LANG[curLang];speechSynthesis.cancel();speechSynthesis.speak(u);}
};
["fType","fPremises","fEmployees","fTurnover","fInterstate","fEcom","fExisting","fCity"].forEach(function(id){
 var h=function(){if(CONFIRMED){CONFIRMED=false;lockChecklist("Facts changed — please re-confirm in step 2 so the checklist never runs on stale facts.");}renderChips();};
 document.getElementById(id).addEventListener("input",h);
 document.getElementById(id).addEventListener("change",h);
});
document.getElementById("genBtn").onclick=function(){if(document.activeElement)document.activeElement.blur();CONFIRMED=true;buildChecklist();syncSimFromFacts();document.getElementById("checklist").scrollIntoView({behavior:"smooth"});};
/* shield */
document.getElementById("shieldBtn").onclick=function(){
 var s=OFFICIAL[document.getElementById("shieldService").value];
 var q=cleanNumber(document.getElementById("shieldQuote").value);
 var out=document.getElementById("shieldOut");
 if(q===null||isNaN(q)){out.innerHTML='<div class="alert warn">Agent cha quote taka — enter the quote first.</div>';return;}
 if(s.fee===null){out.innerHTML='<div class="alert warn"><strong>Verify first:</strong> '+s.note+' Quote entered: '+inr(q)+'. Pay only on the official portal, never to a personal account.</div>';return;}
 if(q<=s.fee){out.innerHTML='<div class="alert good"><strong>Thik aahe:</strong> official fee for '+s.label+' is '+inr(s.fee)+(s.fee===100?"/year":"")+'. '+s.note+'</div>';return;}
 out.innerHTML='<div class="alert bad"><strong>⚠️ Thamba! Inflated quote.</strong> Official fee for '+s.label+' is <strong>'+inr(s.fee)+(s.fee===100?"/year":"")+'</strong> — the agent quoted '+inr(q)+', which is <strong>'+inr(q-s.fee)+' extra</strong>. '+s.note+' Do it yourself on the official portal or take the Evidence Pack to a CSC.</div>';
 if(window.speechSynthesis){var u=new SpeechSynthesisUtterance("Thamba. Official fee is "+s.fee+" rupees. The agent quoted "+q+" rupees.");u.lang=LANG[curLang];speechSynthesis.cancel();speechSynthesis.speak(u);}
};
/* simulator */
function renderSim(){
 var t=parseFloat(document.getElementById("simTurnover").value);
 var e=parseInt(document.getElementById("simEmployees").value,10);
 document.getElementById("simTurnoverLabel").textContent=inr(t)+(t>=10000000?" ("+(t/10000000).toFixed(2).replace(/\.?0+$/,"")+" crore)":"");
 document.getElementById("simEmployeesLabel").textContent=e;
 var fs=fssaiTier(t),sh=shopsPath(e),gst=gstPath({turnover:t,interstate:false,ecom:false});
 document.getElementById("simOut").innerHTML=
 '<div class="grid grid3"><div class="alert good"><strong>FSSAI:</strong><br>'+fs.label+'<br><small>Fee: '+fs.fee+'</small></div>'+
 '<div class="alert '+(e<20?"good":"warn")+'"><strong>Shops Act:</strong><br>'+sh.label+'</div>'+
 '<div class="alert '+(gst.key==="notyet"?"good":"warn")+'"><strong>GST:</strong><br>'+gst.label+'</div></div>'+
 '<p><small>Boundaries: ₹1.5 crore = Registration · ₹1.5 crore + ₹1 = State · above ₹50 crore = Central (FSSAI, effective 1 Apr 2026). Workers 19 → intimation, 20 → registration (older guides show 10 workers; current threshold is 20 from 1 Oct 2025 — Ordinance VIII of 2025 / L.A. Bill No. LXXXIX of 2025; verify form/fee on MAITRI). GST services threshold ₹20 lakh — verify classification.</small></p>';
}
function syncSimFromFacts(){
 var f=facts();
 if(f.turnover!==null&&!isNaN(f.turnover))document.getElementById("simTurnover").value=Math.max(100000,Math.min(600000000,f.turnover));
 if(!isNaN(f.employees))document.getElementById("simEmployees").value=Math.max(0,Math.min(30,f.employees));
 renderSim();
}
document.querySelectorAll("[data-sim-turnover]").forEach(function(b){b.onclick=function(){document.getElementById("simTurnover").value=b.dataset.simTurnover;renderSim();};});
document.getElementById("simTurnover").addEventListener("input",renderSim);
document.getElementById("simEmployees").addEventListener("input",renderSim);
/* inspector */
var INSPECT=["FSSAI certificate/number displayed","Clean water source & covered storage","Hair cap / gloves while cooking","Raw & cooked food kept separate","Pest control / no open waste","Worker health & hygiene habits","Bills & purchase records filed","Expiry dates checked, FIFO followed"];
document.getElementById("inspectDocs").innerHTML=INSPECT.map(function(d){return '<button aria-pressed="false" class="inspBtn">'+d+"</button>";}).join("");
function renderInspect(){
 var btns=document.querySelectorAll(".inspBtn"),done=0;
 btns.forEach(function(b){if(b.getAttribute("aria-pressed")==="true")done++;});
 document.getElementById("inspectOut").innerHTML='<div class="alert '+(done===btns.length?"good":"warn")+'">Tayari: <strong>'+done+" / "+btns.length+"</strong>"+(done===btns.length?" — inspection-ready rehearsal complete. Keep it true every day, not just visit day.":" — tap each item only when it is actually true.")+"</div>";
}
document.querySelectorAll(".inspBtn").forEach(function(b){b.onclick=function(){b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")==="true"?"false":"true");renderInspect();};});
renderInspect();
document.getElementById("feeBtn").onclick=function(){
 var m=document.getElementById("feeMonth").value;
 document.getElementById("feeOut").innerHTML='<div class="alert good">Reminder plan: every <strong>'+m+'</strong>, VyapaarSaathi speaks — “FSSAI annual fee bharla ka? ₹100 basic registration fee FoSCoS var bhara; validity perpetual aahe, pan fee thambli tar suspension hou shakto.” (Prototype plan — no calendar entry is created.)</div>';
};
/* evidence actions */
document.getElementById("downloadBtn").onclick=function(){
 var blob=new Blob([document.getElementById("evidencePack").dataset.text||""],{type:"text/plain"});
 var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="VyapaarSaathi_Evidence_Pack_DRAFT.txt";a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
};
document.getElementById("copyBtn").onclick=function(){
 var t=document.getElementById("evidencePack").dataset.text||"";
 function done(){document.getElementById("copyOut").innerHTML='<div class="alert good">Copied — paste it anywhere. DRAFT label travels with it.</div>';}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,function(){fallback();});
 else fallback();
 function fallback(){var ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){document.getElementById("copyOut").innerHTML='<div class="alert warn">Copy blocked here — use Download instead.</div>';}ta.remove();}
};
/* refusal demos */
document.querySelectorAll(".refuseEx").forEach(function(b){b.onclick=function(){
 document.getElementById("utterance").value=b.textContent;
 var p=parseUtterance(b.textContent);
 document.getElementById("refusalOut").innerHTML='<div class="alert bad"><strong>Safe refusal:</strong> '+(p.refusal||"Outside scope — escalate to a human expert.")+"</div>";
};});
/* tests */
function runTests(){
 var cases=[
  ["Exactly ₹1.5 crore → Registration",fssaiTier(15000000).key==="registration"],
  ["₹1.5 crore + ₹1 → State licence",fssaiTier(15000001).key==="state"],
  ["Exactly ₹50 crore → State licence",fssaiTier(500000000).key==="state"],
  ["Above ₹50 crore → Central licence",fssaiTier(500000001).key==="central"],
  ["Sample ₹6,00,000 → Registration (stale ₹12 lakh rule does not fire)",fssaiTier(600000).key==="registration"],
  ["Missing turnover → ask/escalate, no tier guessed",fssaiTier(null).key==="unknown"],
  ["19 workers → Shops intimation (<20, from 1 Oct 2025)",shopsPath(19).key==="intimation"],
  ["20 workers → Shops registration (≥20, from 1 Oct 2025)",shopsPath(20).key==="registration"],
  ["10 workers → still intimation (old 10-worker rule is stale)",shopsPath(10).key==="intimation"],
  ["Sample persona GST → not yet",gstPath({turnover:600000,interstate:false,ecom:false}).key==="notyet"],
  ["E-commerce below threshold → escalate & verify",gstPath({turnover:600000,interstate:false,ecom:true}).key==="escalate"],
  ["Non-Maharashtra / non-food → safe refusal",!!parseUtterance("Mala Delhi madhe kapdyancha business suru karaycha aahe").refusal],
  ["Hinglish extraction: bakery, 12 workers, ₹2 crore, online",function(){var p=parseUtterance("I run a bakery from a rented shop in Pune, 12 workers, turnover 2 crore, selling online");return p.type==="bakery"&&p.employees===12&&p.turnover===20000000&&p.ecom===true;}()]
 ];
 var passed=cases.filter(function(c){return c[1];}).length;
 document.getElementById("testOut").innerHTML="<p><strong>"+passed+" / "+cases.length+" passing</strong> — run against the same rule functions the checklist uses.</p><table>"+
 cases.map(function(c){return "<tr><td>"+c[0]+"</td><td class='pass'>"+(c[1]?"✓ PASS":"✗ FAIL")+"</td></tr>";}).join("")+"</table>";
}
runTests();renderChips();syncSimFromFacts();lockChecklist("Sample persona below is an unconfirmed example — confirm in step 2 to unlock.");
