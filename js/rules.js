/* Deterministic rules, fees and citations. Runtime source of truth. */
var CHECKED="Checked Dec 2026 for this prototype — re-verify on the portal before acting.";
var SRC={
 fssai:{name:"FSSAI FAQs on Amendment Regulations (27 Mar 2026) + FSSAI press release 13 Mar 2026; effective 1 Apr 2026",url:"https://fssai.gov.in/upload/advisories/2026/03/69c6a23234827order_27032026.pdf",url2:"https://fssai.gov.in/docs/latest/press/Press%20Release_FSSAI%20Reforms_130326.pdf"},
 udyam:{name:"Udyam Registration Portal, Ministry of MSME — “Registration Process is totally free”",url:"https://udyamregistration.gov.in/"},
 shops:{name:"Maharashtra Shops & Establishments (RE&CS) Act, 2017, as amended by Ordinance VIII of 2025 (effective 1 Oct 2025; L.A. Bill No. LXXXIX of 2025 to replace it) — “twenty” substituted for “ten”; services via MAITRI / Labour Department",url:"https://portal.mcgm.gov.in/irj/go/km/docs/documents/Services/Shops%20%26%20Establishments/SHOP%20ACT/%e0%a4%b5%e0%a4%bf%e0%a4%a7%e0%a4%be%e0%a4%a8%e0%a4%b8%e0%a4%ad%e0%a4%be%20%e0%a4%b5%e0%a4%bf.%e0%a4%95%e0%a5%8d%e0%a4%b0.%20%e0%a5%ae%e0%a5%af%20-%20%e0%a4%87%e0%a4%82%e0%a4%97%e0%a5%8d%e0%a4%b0%e0%a4%9c%e0%a5%80.pdf",url2:"https://maitri.mahaonline.gov.in/",url2label:"MAITRI portal (verify)"},
 gst:{name:"GST Portal — registration help (threshold/compulsory categories: verify your case on the portal or with a CA)",url:"https://www.gst.gov.in/help/registration"}
};
function inr(n){return "₹"+Number(n).toLocaleString("en-IN");}
function fssaiTier(t){
 if(t===null||t===undefined||isNaN(t))return{key:"unknown",label:"Turnover needed — cannot decide tier",fee:"verify"};
 if(t<=15000000)return{key:"registration",label:"FSSAI Registration (basic)",fee:"₹100/year",why:"Turnover up to ₹1.5 crore falls in the Registration band (effective 1 Apr 2026). Perpetual validity, annual fee still applies."};
 if(t<=500000000)return{key:"state",label:"FSSAI State Licence",fee:"verify on FoSCoS (by kind of business)",why:"Turnover above ₹1.5 crore and up to ₹50 crore needs a State licence (effective 1 Apr 2026)."};
 return{key:"central",label:"FSSAI Central Licence",fee:"verify on FoSCoS",why:"Turnover above ₹50 crore needs a Central licence (effective 1 Apr 2026)."};
}
function shopsPath(e){
 if(e===null||isNaN(e))return{key:"unknown",label:"Worker count needed",fee:"verify"};
 if(e<20)return{key:"intimation",label:"Shops Act intimation (fewer than 20 workers)",fee:"verify on MAITRI/Labour portal",why:"Establishments employing fewer than 20 workers give an intimation of commencement instead of full registration. Older guides show 10 workers; current threshold is 20 from 1 Oct 2025 (Ordinance VIII of 2025, L.A. Bill No. LXXXIX of 2025). Verify the current form/fee on the official portal before filing."};
 return{key:"registration",label:"Shops Act registration (20 or more workers)",fee:"verify on MAITRI/Labour portal",why:"At 20 or more workers the registration provisions apply. Older guides show 10 workers; current threshold is 20 from 1 Oct 2025 (Ordinance VIII of 2025, L.A. Bill No. LXXXIX of 2025). Verify the current form/fee on the official portal before filing."};
}
function gstPath(f){
 if(f.turnover===null||isNaN(f.turnover))return{key:"unknown",label:"GST — turnover needed",fee:"verify",why:"GST applicability turns on turnover and supply type; without turnover we escalate rather than guess."};
 if(f.turnover>2000000)return{key:"likely",label:"GST registration likely required — verify",fee:"verify on gst.gov.in",why:"Turnover above ₹20 lakh crosses the commonly applicable services/mixed-supply threshold in Maharashtra. Confirm your supply classification on the GST portal or with a CA before registering."};
 if(f.interstate||f.ecom)return{key:"escalate",label:"GST — escalate & verify compulsory categories",fee:"verify on gst.gov.in",why:"Inter-state / e-commerce selling can trigger compulsory registration categories even below the turnover threshold, with exceptions that depend on goods vs services. Verify your exact category on the GST portal or with a CA — we will not guess this one."};
 return{key:"notyet",label:"GST — not yet, keep watching the threshold",fee:"not applicable yet — verify if registration becomes required",why:"At this turnover, with no inter-state or e-commerce sales, GST registration is not triggered yet under the services threshold. Re-check if turnover approaches ₹20 lakh or you start selling online / inter-state."};
}
var OFFICIAL={udyam:{fee:0,label:"Udyam registration",note:"Totally free on udyamregistration.gov.in. No agency is authorised to charge."},
 fssai:{fee:100,label:"FSSAI basic registration",note:"₹100/year official fee (FoSCoS). Perpetual validity from 1 Apr 2026, annual fee still applies."},
 gst:{fee:null,label:"GST registration",note:"Verify the current official fee position on gst.gov.in — do not pay an agent's invented 'government fee'."},
 shops:{fee:null,label:"Shops & Establishment",note:"Verify the fee on MAITRI / Labour Department portal for your intimation/registration path."}};
if(typeof module!=="undefined")module.exports={CHECKED:CHECKED,SRC:SRC,OFFICIAL:OFFICIAL,inr:inr,fssaiTier:fssaiTier,shopsPath:shopsPath,gstPath:gstPath};
