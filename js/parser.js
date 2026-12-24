/* --- fact extraction: keywords only, never legal conclusions --- */
function parseUtterance(text){
 var s=" "+text.toLowerCase()+" ";
 var out={refusal:null};
 if(/kapde|kapdy|cloth|electronics|mobile shop|salon|tax notice|gst return|loan|bank.*give|court|legal notice/.test(s))
  out.refusal="He ya journey chya baher aahe — this is outside VyapaarSaathi's one prescribed journey (Maharashtra micro food-business formalisation). For tax notices/returns or disputes, take this summary to a CA; for loans, your bank decides. Mi andaj lavnar nahi — I won't guess.";
 if(/delhi|bangalore|bengaluru|hyderabad|chennai|kolkata|ahmedabad|jaipur|lucknow/.test(s))
  out.refusal="VyapaarSaathi currently covers Maharashtra rules only (Shops Act and thresholds differ by state). Your city is outside that scope, so I escalate rather than apply Pune rules to you. Verify with your state's single-window portal / a local CSC.";
 if(out.refusal)return out;
 if(/bakery|cake|bread/.test(s))out.type="bakery";
 else if(/restaurant|hotel|dhaba|eatery|cafe/.test(s))out.type="restaurant";
 else if(/packaged|packet|namkeen|masala pack/.test(s))out.type="packaged_food";
 else if(/tiffin|gharun|ghar se|home food|घर|टिफिन/.test(s))out.type="home_tiffin";
 if(/gharun|ghar se|home|घर/.test(s))out.premises="home";
 else if(/rented|bhadyane|kiraye/.test(s))out.premises="rented_shop";
 else if(/stall|cart|thela|gadi/.test(s))out.premises="stall";
 else if(/shop|dukan|दुकान/.test(s))out.premises="rented_shop";
 var m=s.match(/(\d+(?:\.\d+)?)\s*(crore|cr|karod|करोड़)/);if(m)out.turnover=parseFloat(m[1])*10000000;
 else{m=s.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|lacs|लाख)/);if(m)out.turnover=parseFloat(m[1])*100000;}
 m=s.match(/(\d+)\s*(workers|worker|employees|employee|kamgar|staff|लोग|कर्मचारी)/);if(m)out.employees=parseInt(m[1],10);
 if(/no employee|no worker|ekti|akeli|कोई कर्मचारी नहीं|single/.test(s))out.employees=0;
 if(/online|swiggy|zomato|amazon|flipkart|e-?commerce|app var|app par/.test(s))out.ecom=true;
 if(/other state|dusrya rajyat|inter-?state|बाहर भेज/.test(s))out.interstate=true;
 if(/pune|पुणे/.test(s))out.city="Pune, Maharashtra";
 return out;
}
if(typeof module!=="undefined")module.exports={parseUtterance:parseUtterance};
