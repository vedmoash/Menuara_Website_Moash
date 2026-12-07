(function(){
var c=window.MENUARA,sb=supabase.createClient(c.url,c.key),tok="",dev,sid,menu,cart={},cat="all",diet="all",q="",tm=null,focusQ=false,tbl="",rest="",okey=null,cool={};
function $(i){return document.getElementById(i)}
function el(t,k,x){var e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e}
function btn(t,f,alt){var b=el("button","btn sm"+(alt?" alt":""),t);b.type="button";b.addEventListener("click",f);return b}
function money(n){return "Rs "+Number(n).toFixed(2)}
function rnd(){var a=new Uint8Array(24);crypto.getRandomValues(a);return Array.from(a,function(b){return b.toString(16).padStart(2,"0")}).join("")}
var IC={bell:["M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9","M10.3 21a1.94 1.94 0 0 0 3.4 0"],user:["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"],water:["M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"],cutlery:["M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2","M7 2v20","M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"],pin:["M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z","M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],clock:["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z","M12 6v6l4 2"],store:["M3 9l1.5-5h15L21 9","M4 9v11h16V9","M9 20v-6h6v6"],phone:["M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"],bill:["M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z","M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8","M12 17.5v-11"]};
function icon(n){var s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","ic");s.setAttribute("aria-hidden","true");IC[n].forEach(function(d){var p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",d);s.appendChild(p)});return s}
try{dev=localStorage.getItem("mdev");if(!dev){dev=rnd();localStorage.setItem("mdev",dev)}}catch(e){dev=rnd()}
try{tok=location.hash.slice(1);if(tok){sessionStorage.setItem("mt",tok);history.replaceState(null,"",location.pathname)}else tok=sessionStorage.getItem("mt")||""}catch(e){}
function toast(t){var n=$("toast");n.textContent=t;n.className="toast show";setTimeout(function(){n.className="toast"},3500)}
function dlg(t,nodes){$("dt").textContent=t;var b=$("db");b.textContent="";nodes.forEach(function(n){b.append(n)});if(!$("dlg").open)$("dlg").showModal()}
$("dx").addEventListener("click",function(){$("dlg").close()});
function msg(t){var r=$("root");r.textContent="";var w=el("div","wrap narrow"),c2=el("div","card");c2.append(el("p","",t));w.append(c2);r.append(w)}
function ended(){try{sessionStorage.removeItem("mt");sessionStorage.removeItem("ms")}catch(e){}$("dlg").close();msg("Thank you for dining with us. To order again, please scan the QR code on your table.")}
var payId=null,payTimer=null,tip=0,coupon="";
function clearPay(){payId=null;try{sessionStorage.removeItem("mp")}catch(e){}}
function gone(e){if(e&&e.message&&e.message.indexOf("Session expired")>-1){if(payId)return true;ended();return true}return false}
function theme(){var b=menu.brand;if(b&&b.colour){document.body.style.setProperty("--gold",b.colour);document.body.style.setProperty("--goldtext",b.colour)}}
function splash(){var s=el("div","splash"),k=el("div"),lg;if(menu.brand&&menu.brand.logo){lg=el("img","sp-logo");lg.src=menu.brand.logo;lg.alt=""}else lg=el("div","sp-logo",rest.charAt(0).toUpperCase());
 k.append(lg,el("div","sub","WELCOME TO"),el("h1","",rest),el("p","sub","Scan, order and enjoy."));s.append(k);document.body.append(s);setTimeout(function(){s.className="splash out"},1500);setTimeout(function(){s.remove()},1950)}
function t12(h){if(!h)return"";var p=h.split(":"),n=parseInt(p[0],10);return(n%12||12)+":"+p[1]+" "+(n<12?"AM":"PM")}
function infoScreen(d){if(d.colour){document.body.style.setProperty("--gold",d.colour);document.body.style.setProperty("--goldtext",d.colour)}
 var r=$("root");r.textContent="";var w=el("div","wrap narrow"),cd=el("div","card info"),lg;
 if(d.logo){lg=el("img","sp-logo");lg.src=d.logo;lg.alt=""}else{lg=el("div","sp-logo");lg.append(icon("store"))}
 var h=el("div","center");h.append(lg,el("h1","",d.name));var st=el("div","stat center");st.append(el("span",d.active?"dotw on":"dotw"),el("span","",d.active?"Table ordering is available":"Table ordering is currently inactive"));h.append(st);cd.append(h);
 var how=el("div","how");how.append(el("b","","How to start ordering"),el("p","","To see our menu and place an order, scan the QR code on your dining table with your phone camera."));cd.append(how);
 cd.append(el("h3","sub","QUICK 3-STEP GUIDE"));
 [["Scan the table QR","Point your camera at the QR code on your table"],["Browse the menu","See dishes, photos and prices"],["Place your order","Your order goes straight to the restaurant"]].forEach(function(x,i){var c2=el("div","stepc");c2.append(el("b","",String(i+1)),el("div"));c2.lastChild.append(el("b","",x[0]),el("div","sub",x[1]));cd.append(c2)});
 function line(ic,t){var l=el("div","stat");l.append(icon(ic),el("span","",t));cd.append(l)}
 if(d.address)line("pin",d.address);if(d.open&&d.close)line("clock","Hours: "+t12(d.open)+" to "+t12(d.close));if(d.phone)line("phone",d.phone);
 cd.append(el("p","sub","Seated at a table? Ask the floor staff to activate your session."));w.append(cd);r.append(w)}
async function start(){var mp=null;try{mp=sessionStorage.getItem("mp")}catch(e){}if(mp){payId=mp;msg("Checking your payment");watchPay();return}var sv=null;try{sv=JSON.parse(sessionStorage.getItem("ms")||"null")}catch(e){}
 if(sv){var m0=await sb.rpc("customer_menu",{p_session:sv.sid,p_device:dev});if(m0.error){ended();return}sid=sv.sid;tbl=sv.tbl;rest=sv.rest;menu=m0.data;theme();draw();poll();return}
 if(!tok){msg("Please scan the QR code on your table.");return}
 var r=await sb.rpc("open_table_session",{p_token:tok,p_device:dev});
 if(r.error){var pi=await sb.rpc("table_public_info",{p_token:tok});if(pi.data)infoScreen(pi.data);else msg("This QR code is not active. Please ask a waiter.");return}
 var d=r.data;if(d.blocked){msg(d.reason==="bill_pending"?"The bill for this table is being settled. Please ask a waiter.":"Another guest is already ordering at this table. Please ask a waiter to seat you.");return}
 sid=d.session_id;tbl=d.table;rest=d.restaurant;try{sessionStorage.setItem("ms",JSON.stringify({sid:sid,tbl:tbl,rest:rest}))}catch(e){}
 var m1=await sb.rpc("customer_menu",{p_session:sid,p_device:dev});if(m1.error){msg("Could not load the menu. Please refresh.");return}
 menu=m1.data;theme();draw();splash();poll()}
function poll(){setInterval(async function(){if(payId)return;var r=await sb.rpc("customer_bill",{p_session:sid,p_device:dev});if(r.error)gone(r.error)},15000)}
function count(){var n=0;for(var k in cart)n+=cart[k].q;return n}
function total(){var s=0;for(var k in cart)s+=cart[k].q*cart[k].i.price;return s}
function setQ(i,d){var x=cart[i.id]||{i:i,q:0};x.q+=d;if(x.q<=0)delete cart[i.id];else cart[i.id]=x;okey=null;draw()}
function dishCard(i){var c2=el("div","dish"),a=el("div");if(i.image_url){var di=el("img","dimg");di.src=i.image_url;di.alt=i.name;c2.append(di)}
 a.append(el("span","dot "+(i.is_veg?"v":"n")),el("b","",i.name));if(i.description)a.append(el("p","sub",i.description));a.append(el("div","",money(i.price)));
 var n=cart[i.id]?cart[i.id].q:0,b;if(n){b=el("div","step");b.append(btn("-",function(){setQ(i,-1)},true),el("span","",String(n)),btn("+",function(){setQ(i,1)}))}else b=btn("Add",function(){setQ(i,1)},true);c2.append(a,b);return c2}
function draw(){var r=$("root");r.textContent="";
 var h=el("header"),w=el("div","wrap bar"),t=el("div");t.append(el("b","",rest),el("div","sub","Table "+tbl));w.append(t);h.append(w);r.append(h);
 var m=el("main","wrap"),si=el("input","search");si.type="search";si.placeholder="Search dishes";si.value=q;si.setAttribute("aria-label","Search dishes");
 si.addEventListener("input",function(){clearTimeout(tm);var v=si.value;tm=setTimeout(function(){q=v;focusQ=true;draw()},250)});m.append(si);
 var seg=el("div","seg");[["all","All"],["veg","Veg"],["non","Non-veg"]].forEach(function(x){var b=el("button","segb"+(diet===x[0]?" on":""),x[1]);b.type="button";b.addEventListener("click",function(){diet=x[0];draw()});seg.append(b)});m.append(seg);
 var ql=q.trim().toLowerCase(),ok=function(i){return diet==="all"||(diet==="veg")===i.is_veg};
 if(cat==="all"&&!ql){m.append(el("h2","","What would you like to order?"));var g=el("div","catgrid"),cs=menu.categories.slice();
  if(menu.items.some(function(i){return !i.category_id}))cs.push({id:"none",name:"More dishes"});
  cs.forEach(function(x){var b=el("button","catc");b.type="button";if(x.image_url){var im=el("img");im.src=x.image_url;im.alt="";b.append(im)}else b.append(el("span","catph",x.name.charAt(0).toUpperCase()));b.append(el("span","lbl",x.name));b.addEventListener("click",function(){cat=x.id;draw()});g.append(b)});
  if(!cs.length)m.append(el("p","","The menu is being set up."));m.append(g)}
 else{if(cat!=="all"&&!ql){var bk=el("div","bar backbar");bk.append(btn("Back to categories",function(){cat="all";draw()},true));m.append(bk)}
  var list=menu.items.filter(function(i){return ok(i)&&(ql?(i.name+" "+(i.description||"")).toLowerCase().indexOf(ql)>-1:(cat==="none"?!i.category_id:i.category_id===cat))});
  if(!list.length)m.append(el("p","","No dishes found."));list.forEach(function(i){m.append(dishCard(i))})}
 r.append(m);
 var fb=el("button","fab");fb.type="button";fb.setAttribute("aria-label","Call for help");fb.append(icon("bell"));fb.addEventListener("click",bell);r.append(fb);
 if(count()){var cb=el("div","cartbar"),w2=el("div","wrap bar");w2.append(el("span","",count()+" items, "+money(total())),btn("View cart",review));cb.append(w2);r.append(cb)}
 if(focusQ){focusQ=false;si.focus();si.setSelectionRange(si.value.length,si.value.length)}}
function review(){var lines=el("div");for(var k in cart){(function(x){var p=el("div","bar");p.append(el("span","",x.q+" x "+x.i.name),el("span","",money(x.i.price*x.q)));lines.append(p)})(cart[k])}
 var note=el("textarea");note.placeholder="Special instructions (optional)";note.maxLength=300;
 dlg("Your order",[lines,el("p","","Total before taxes "+money(total())),note,el("br"),btn("Continue",function(){confirm2(note.value)})])}
function guest(){try{return JSON.parse(localStorage.getItem("mguest")||"{}")}catch(e){return{}}}
function confirm2(note){var g=guest(),has=!!(g.name||g.phone),nm=el("input"),ph=el("input"),form=el("div");
 nm.placeholder="Your name (optional)";ph.placeholder="Phone number (optional)";ph.type="tel";nm.maxLength=60;ph.maxLength=20;nm.value=g.name||"";ph.value=g.phone||"";form.append(nm,ph);form.hidden=has;
 var who=el("p","",has?"Ordering as "+[g.name,g.phone].filter(Boolean).join(", "):"A name and number are optional."),ch=btn("Change details",function(){form.hidden=false;ch.hidden=true;who.textContent="Update your details."},true);ch.hidden=!has;
 dlg("Confirm order",[el("p","","Please check your order."),who,form,ch,el("br"),btn("Place order",async function(){
  if(!okey)okey=rnd().slice(0,24);
  var items=Object.keys(cart).map(function(k){return{item_id:k,qty:cart[k].q}});
  var r=await sb.rpc("place_order",{p_session:sid,p_device:dev,p_items:items,p_name:nm.value.trim()||null,p_phone:ph.value.trim()||null,p_note:note.trim()||null,p_key:okey});
  if(r.error){if(gone(r.error))return;toast(r.error.message.indexOf("no longer available")>-1?"An item is no longer available. Please review your cart.":"Could not place the order. Please try again.");return}
  try{localStorage.setItem("mguest",JSON.stringify({name:nm.value.trim(),phone:ph.value.trim()}))}catch(e){}
  cart={};okey=null;$("dlg").close();draw();toast("Order sent. Please wait.")})])}
var ST={placed:"Sent to the restaurant",confirmed:"Accepted",preparing:"Being prepared",ready:"Ready",served:"Served",cancelled:"Cancelled"};
function bell(){var g=el("div","tiles");[["waiter","user","Call waiter"],["water","water","Fresh water"],["cutlery","cutlery","Cutlery"],["bill","bill","Request bill"]].forEach(function(x){
  var b=el("button","tile"+(cool[x[0]]&&Date.now()-cool[x[0]]<30000?" sent":""));b.type="button";b.append(icon(x[1]),el("span","",x[2]));
  b.addEventListener("click",async function(){if(x[0]==="bill"){bill();return}
   if(cool[x[0]]&&Date.now()-cool[x[0]]<30000){toast("Request already sent. Please wait.");return}
   var r=await sb.rpc("call_service",{p_session:sid,p_device:dev,p_kind:x[0]});if(r.error){if(!gone(r.error))toast("Please try again.");return}
   cool[x[0]]=Date.now();toast("Sent. A waiter is on the way.");$("dlg").close()});g.append(b)});
 dlg("Request assistance",[g])}
function coin(n){for(var i=0;i<n;i++){(function(i){setTimeout(function(){var c=el("div","coin","Rs");document.body.append(c);setTimeout(function(){c.remove()},900)},i*160)})(i)}var d=$("dlg");d.classList.remove("shake");void d.offsetWidth;d.classList.add("shake")}
async function bill(){var r=await sb.rpc("customer_bill",{p_session:sid,p_device:dev,p_coupon:coupon||null});
 if(r.error){if(gone(r.error))return;if(coupon&&(r.error.message.indexOf("coupon")>-1||r.error.message.indexOf("Minimum")>-1)){toast(r.error.message);coupon="";return bill()}toast("Could not load the bill.");return}
 var b=r.data;if(!b.items.length){dlg("Bill",[el("p","","You have not ordered yet. Place an order first.")]);return}
 var n=[];b.items.forEach(function(i){var p=el("div","bar");p.append(el("span","",i.qty+" x "+i.name),el("span","",money(i.qty*i.price)));n.push(p)});
 function line(a,c,strong){var p=el("div","bar");p.append(el(strong?"b":"span","",a),el(strong?"b":"span","",c));n.push(p)}
 n.push(el("hr"));line("Subtotal",money(b.subtotal));if(b.discount>0)line("Discount ("+b.coupon+")","-"+money(b.discount));if(b.service>0)line("Service charge",money(b.service));line("GST",money(b.gst));if(tip>0)line("Tip",money(tip));
 var total=Number(b.subtotal)-Number(b.discount)+Number(b.service)+Number(b.gst)+tip;n.push(el("hr"));line("Total",money(total),true);
 var ci=el("input");ci.placeholder="Coupon code";ci.value=coupon;var cr=el("div","row2");cr.append(ci,btn("Apply",function(){coupon=ci.value.trim();bill()},true));n.push(el("br"),cr);
 n.push(el("p","sub","Add a tip for the staff (optional)"));var tg=el("div","tips");[0,10,20,30,50,100].forEach(function(v){var t=el("button","tipb"+(tip===v?" on":""),v===0?"No tip":"Rs "+v);t.type="button";t.addEventListener("click",function(){tip=v;if(v>0)coin(v<=20?1:v<=50?2:3);setTimeout(bill,v>0?900:0)});tg.append(t)});
 var ot=el("button","tipb","Other");ot.type="button";ot.addEventListener("click",function(){var a=prompt("Tip amount in rupees");var v=Math.max(0,Math.min(100000,Math.round(Number(a)||0)));tip=v;if(v>0)coin(3);setTimeout(bill,v>0?900:0)});tg.append(ot);n.push(tg,el("br"));
 var mt=el("select");[["upi","UPI"],["cash","Cash"],["card","Card"]].forEach(function(x){var o=el("option","",x[1]);o.value=x[0];mt.append(o)});
 var pr=el("div","row2");pr.append(btn("Order more",function(){$("dlg").close()},true),btn("Request payment",async function(){
  var q=await sb.rpc("request_payment",{p_session:sid,p_device:dev,p_tip:tip,p_method:mt.value,p_coupon:coupon||null});if(q.error){if(!gone(q.error))toast(q.error.message.indexOf("waiting")>-1?"A payment request is already waiting.":q.error.message);return}
  payId=q.data;try{sessionStorage.setItem("mp",payId)}catch(e){}
  if(mt.value==="upi"&&b.upi&&b.upi.id){window.location.href="upi://pay?pa="+encodeURIComponent(b.upi.id)+"&pn="+encodeURIComponent(b.upi.name||rest)+"&am="+total.toFixed(2)+"&cu=INR&tn="+encodeURIComponent("Table "+tbl)}
  watchPay()}));
 n.push(fldW("Pay by",mt),el("br"),pr);dlg("Your bill",n)}
function fldW(l,i){var w=el("div");w.append(el("p","sub",l),i);return w}
function waitDlg(){if($("dlg").open)return;dlg("Waiting for confirmation",[el("div","spin"),el("p","","The manager is confirming your payment. Please keep this page open.")])}
function watchPay(){clearInterval(payTimer);var chk=async function(){var r=await sb.rpc("payment_receipt",{p_id:payId,p_device:dev});if(r.error){clearInterval(payTimer);clearPay();ended();return}var d=r.data;
  if(d.status==="approved"){clearInterval(payTimer);showReceipt(d)}else if(d.status==="rejected"){clearInterval(payTimer);clearPay();$("dlg").close();toast("The manager could not confirm this payment. Please ask a waiter.");if(sid)draw();else start()}else waitDlg()};chk();payTimer=setInterval(chk,4000)}
function showReceipt(d){$("dlg").close();var o=el("div","rcv"),r=el("div","receipt"),i=d.info||{};r.append(el("h2","",i.name||"Receipt"));if(i.address)r.append(el("div","sub",i.address));if(i.gstin)r.append(el("div","sub","GSTIN "+i.gstin));
 r.append(el("div","sub","Table "+d.table_label+", "+new Date(d.decided_at||d.created_at).toLocaleString("en-IN")),el("hr"));
 var txt=(i.name||"Receipt")+"\nTable "+d.table_label+"\n";function line(a,c,s){var p=el("div","bar");p.append(el(s?"b":"span","",a),el(s?"b":"span","",c));r.append(p);txt+=a+": "+c+"\n"}
 d.items.forEach(function(x){line(x.qty+" x "+x.name,money(x.qty*x.price))});r.append(el("hr"));line("Subtotal",money(d.subtotal));if(d.discount>0)line("Discount"+(d.coupon_code?" ("+d.coupon_code+")":""),"-"+money(d.discount));if(d.service>0)line("Service charge",money(d.service));line("GST",money(d.gst));if(d.tip>0)line("Tip",money(d.tip));
 r.append(el("hr"));line("Total",money(d.total),true);r.append(el("p","sub","Paid by "+d.method.toUpperCase()),el("div","stamp","PAID"),el("p","sub","Thank you for dining with us."));
 var a=el("div","row2 noprint");a.append(btn("Save as PDF",function(){window.print()},true),btn("Share on WhatsApp",function(){window.open("https://wa.me/?text="+encodeURIComponent(txt+"Thank you!"),"_blank","noopener")},true),btn("Close",function(){o.remove();clearPay();ended()}));r.append(a);o.id="receipt";o.append(r);document.body.append(o)}
start();
})();
