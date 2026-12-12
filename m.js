(function(){
var c=window.MENUARA,sb=supabase.createClient(c.url,c.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}),t0=Date.now(),tok="",dev,sid,menu,cart={},cat="all",diet="all",q="",ftags=[],fopen=false,tm=null,tbl="",rest="",okey=null,cool={},payId=null,payTimer=null,tip=0,coupon="",openedAt=null,payM="upi",tmr=null,ctls={},brand=null,body=null,cbar=null,cartBtn=null,badge=null,fpan=null;
function $(i){return document.getElementById(i)}
function el(t,k,x){var e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e}
function btn(t,f,cls){var b=el("button","btn "+(cls||""),t);b.type="button";b.addEventListener("click",f);return b}
function money(n){return "Rs "+Number(n).toFixed(2)}
function mon(n){n=Number(n);return "Rs "+(n%1?n.toFixed(2):n)}
function r2(x){return Math.round(x*100)/100}
function rnd(){var a=new Uint8Array(24);crypto.getRandomValues(a);return Array.from(a,function(b){return b.toString(16).padStart(2,"0")}).join("")}
var IC={bell:["M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9","M10.3 21a1.94 1.94 0 0 0 3.4 0"],user:["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"],water:["M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"],cutlery:["M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2","M7 2v20","M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"],bill:["M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z","M12 17.5v-11"],pin:["M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z","M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],clock:["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z","M12 6v6l4 2"],store:["M3 9l1.5-5h15L21 9","M4 9v11h16V9","M9 20v-6h6v6"],phone:["M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"],back:["M15 18l-6-6 6-6"],cart:["M6 6h15l-2 9H8z","M6 6L5 3H2","M9 20h.01","M18 20h.01"],search:["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z","M21 21l-4.3-4.3"],x:["M18 6L6 18","M6 6l12 12"],filter:["M3 5h18","M6 12h12","M10 19h4"],copy:["M9 9h11v11H9z","M5 15H4V4h11v1"],globe:["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z","M2 12h20","M12 2a15 15 0 0 1 0 20","M12 2a15 15 0 0 0 0 20"],star:["M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5L9 8.9z"],insta:["M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z","M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z","M17.5 6.5h.01"],cash:["M2 6h20v12H2z","M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],card:["M2 5h20v14H2z","M2 10h20"],check:["M20 6L9 17l-5-5"]};
function icon(n){var s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","ic");s.setAttribute("aria-hidden","true");(IC[n]||IC.store).forEach(function(d){var p=document.createElementNS("http://www.w3.org/2000/svg","path");p.setAttribute("d",d);s.appendChild(p)});return s}
try{dev=localStorage.getItem("mdev");if(!dev){dev=rnd();localStorage.setItem("mdev",dev)}}catch(e){dev=rnd()}
try{tok=location.hash.slice(1);if(tok){sessionStorage.setItem("mt",tok);history.replaceState(null,"",location.pathname)}else tok=sessionStorage.getItem("mt")||""}catch(e){}
try{brand=JSON.parse(localStorage.getItem("mbrand")||"null")}catch(e){}
$("dx").append(icon("x"));
function theme(col){if(col){document.body.style.setProperty("--gold",col);document.body.style.setProperty("--goldtext",col)}}
function toast(t){var n=$("toast");n.textContent=t;n.className="toast show";setTimeout(function(){n.className="toast"},3200)}
function dlg(t,nodes){$("dt").textContent=t;var b=$("db");b.textContent="";nodes.forEach(function(n){b.append(n)});if(!$("dlg").open)$("dlg").showModal()}
$("dx").addEventListener("click",function(){$("dlg").close()});
$("dlg").addEventListener("click",function(e){var d=$("dlg"),r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
/* splash on every load */
var sp=el("div","splash");document.body.append(sp);
function splashFill(b){sp.textContent="";var k=el("div","spk"),lg;if(b&&b.logo){lg=el("img","sp-logo");lg.src=b.logo;lg.alt=""}else{lg=el("div","sp-logo");if(b&&b.name)lg.textContent=b.name.charAt(0).toUpperCase();else lg.append(icon("store"))}
 k.append(lg,el("div","sub","WELCOME TO"),el("h1","",(b&&b.name)||"Loading menu"),el("p","sub tag","SCAN, ORDER AND ENJOY"));var d=el("div","dots");d.append(el("i"),el("i"),el("i"));k.append(d);sp.append(k);if(b&&b.colour)theme(b.colour)}
function hideSplash(){var w=Math.max(0,1500-(Date.now()-t0));setTimeout(function(){sp.className="splash out";setTimeout(function(){sp.remove()},450)},w)}
splashFill(brand);
/* info screens */
function okLink(u){return /^https?:\/\//i.test(u||"")}
function t12(h){if(!h)return"";var p=h.split(":"),n=parseInt(p[0],10);return(n%12||12)+":"+p[1]+" "+(n<12?"AM":"PM")}
function linkBtn(ic,label,url,cls){var a=el("a","lnk "+(cls||""));a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.append(icon(ic),el("span","",label));return a}
function infoScreen(d,o){o=o||{};theme(d.colour);var r=$("root");r.textContent="";var w=el("div","wrap narrow"),cd=el("div","card info"),lg;
 if(d.logo){lg=el("img","sp-logo");lg.src=d.logo;lg.alt=""}else{lg=el("div","sp-logo");lg.append(icon("store"))}
 var h=el("div","center");h.append(lg,el("h1","",d.name||"Restaurant"));var st=el("div","stat center");st.append(el("span",(d.active||o.thanks)?"dotw on":"dotw"),el("span","",o.thanks?"Thank you for dining with us":d.active?"Table ordering is available":"Table ordering is currently inactive"));h.append(st);cd.append(h);
 var how=el("div","how");how.append(el("b","",o.thanks?"Want to order again?":"How to start ordering"),el("p","",o.thanks?"Scan the QR code on your dining table to open the menu again.":"To see our menu and place an order, scan the QR code on your dining table with your phone camera."));cd.append(how);
 if(o.thanks&&okLink(d.review)){cd.append(linkBtn("star","Rate us on Google",d.review,"review"))}
 cd.append(el("h3","sub","QUICK 3-STEP GUIDE"));
 [["Scan the table QR","Point your camera at the QR code on your table"],["Browse the menu","See dishes, photos and prices"],["Place your order","Your order goes straight to the restaurant"]].forEach(function(x,i){var c2=el("div","stepc fadeup");c2.style.animationDelay=i*90+"ms";c2.append(el("b","",String(i+1)),el("div"));c2.lastChild.append(el("b","",x[0]),el("div","sub",x[1]));cd.append(c2)});
 function line(ic,t){var l=el("div","stat");l.append(icon(ic),el("span","",t));cd.append(l)}
 if(d.address)line("pin",d.address);if(d.open&&d.close)line("clock","Hours: "+t12(d.open)+" to "+t12(d.close));if(d.phone)line("phone",d.phone);
 var ls=el("div","links");if(!o.thanks&&okLink(d.review))ls.append(linkBtn("star","Google reviews",d.review,"review"));if(okLink(d.instagram))ls.append(linkBtn("insta","Follow us on Instagram",d.instagram,"insta"));if(okLink(d.website))ls.append(linkBtn("globe","Visit our website",d.website));if(ls.children.length)cd.append(ls);
 if(o.extra)cd.append(o.extra);
 cd.append(el("p","sub","Seated at a table? Ask the floor staff to activate your session."),el("p","sub pw","Powered by Menuara"));w.append(cd);r.append(w);hideSplash()}
function msg(t){var r=$("root");r.textContent="";var w=el("div","wrap narrow"),c2=el("div","card");c2.append(el("p","",t));w.append(c2);r.append(w);hideSplash()}
function ended(){clearInterval(tmr);try{sessionStorage.removeItem("mt");sessionStorage.removeItem("ms")}catch(e){}$("dlg").close();var d=brand||{name:rest};infoScreen(d,{thanks:true})}
function clearPay(){payId=null;try{sessionStorage.removeItem("mp")}catch(e){}}
function gone(e){if(e&&e.message&&e.message.indexOf("Session expired")>-1){if(payId)return true;ended();return true}return false}
function blocked(reason,info){var x=el("div","blk"),b=btn("Call a waiter",async function(){var r=await sb.rpc("call_table_waiter",{p_token:tok,p_device:dev});if(r.error){toast("Please try again.");return}b.textContent="Waiter called";b.disabled=true;toast("A waiter is on the way.")});
 x.append(el("div","blkt",reason==="bill_pending"?"The bill for this table is being settled":"This table is already being served"),el("p","sub",reason==="bill_pending"?"Please wait a moment or call a waiter and we will help you.":"Someone at your table has already opened the menu. Ask them to order, or call a waiter and we will help you."),b,btn("Try again",function(){location.reload()},"alt"));
 infoScreen(info||brand||{name:"Restaurant",active:true},{extra:x})}
async function start(){var mp=null,sv=null;try{mp=sessionStorage.getItem("mp")}catch(e){}
 if(mp){payId=mp;watchPay();return}
 try{sv=JSON.parse(sessionStorage.getItem("ms")||"null")}catch(e){}
 if(sv){var m0=await sb.rpc("customer_menu",{p_session:sv.sid,p_device:dev});if(m0.error){ended();return}sid=sv.sid;tbl=sv.tbl;rest=sv.rest;openedAt=sv.at;menu=m0.data;loaded();return}
 if(!tok){if(brand)infoScreen(brand,{});else msg("Please scan the QR code on your table.");return}
 var pi=sb.rpc("table_public_info",{p_token:tok}),os=sb.rpc("open_table_session",{p_token:tok,p_device:dev}),a=await pi;if(a.data)splashFill(a.data);var r=await os;
 if(r.error){if(a.data)infoScreen(a.data,{});else msg("This QR code is not active. Please ask a waiter.");return}
 var d=r.data;if(d.blocked){blocked(d.reason,a.data);return}
 sid=d.session_id;tbl=d.table;rest=d.restaurant;openedAt=d.opened_at;try{sessionStorage.setItem("ms",JSON.stringify({sid:sid,tbl:tbl,rest:rest,at:openedAt}))}catch(e){}
 var m1=await sb.rpc("customer_menu",{p_session:sid,p_device:dev});if(m1.error){msg("Could not load the menu. Please refresh.");return}menu=m1.data;loaded()}
function loaded(){brand=Object.assign({name:rest},menu.brand||{});try{localStorage.setItem("mbrand",JSON.stringify(brand))}catch(e){}theme(brand.colour);draw();hideSplash();poll()}
function poll(){setInterval(async function(){if(payId)return;var r=await sb.rpc("customer_bill",{p_session:sid,p_device:dev});if(r.error)gone(r.error)},15000)}
/* cart */
function count(){var n=0;for(var k in cart)n+=cart[k].q;return n}
function total(){var s=0;for(var k in cart)s+=cart[k].q*cart[k].i.price;return s}
function tmin(){if(!openedAt)return"00:00";var s=Math.max(0,Math.floor((Date.now()-new Date(openedAt))/1000)),m=Math.floor(s/60);return m<60?String(m).padStart(2,"0")+":"+String(s%60).padStart(2,"0"):Math.floor(m/60)+"h "+String(m%60).padStart(2,"0")+"m"}
function renderCtl(i,ctl){ctl.textContent="";var n=cart[i.id]?cart[i.id].q:0;
 if(!n){var a=el("button","addb","ADD +");a.type="button";a.addEventListener("click",function(){setQ(i,1,a)});ctl.append(a)}
 else{var s=el("div","stp"),mi=el("button","stb","-"),pl=el("button","stb","+");mi.type=pl.type="button";mi.addEventListener("click",function(){setQ(i,-1)});pl.addEventListener("click",function(){setQ(i,1,pl)});s.append(mi,el("span","stn",String(n)),pl);ctl.append(s)}}
function setQ(i,d,src){var x=cart[i.id]||{i:i,q:0};x.q+=d;if(x.q<=0)delete cart[i.id];else cart[i.id]=x;okey=null;(ctls[i.id]||[]).forEach(function(c3){renderCtl(i,c3)});updateBar();if(d>0){if(src)fly(src);bump()}}
function updateBar(){var n=count();if(badge){badge.textContent=String(n);badge.hidden=!n}if(cbar){cbar.classList.toggle("show",n>0);if(n){cbar.querySelector(".cbl").textContent=n+(n===1?" item":" items");cbar.querySelector(".cbt").textContent=money(total())}}}
function fly(src){if(!cartBtn||(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches))return;var a=src.getBoundingClientRect(),b=cartBtn.getBoundingClientRect(),d=el("div","flydot");d.style.left=a.left+a.width/2+"px";d.style.top=a.top+a.height/2+"px";document.body.append(d);var dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);if(d.animate){d.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale(.3)",opacity:.5}],{duration:650,easing:"cubic-bezier(.5,-.3,.7,1)"}).onfinish=function(){d.remove()}}else d.remove()}
function bump(){[cartBtn,cbar].forEach(function(x){if(x){x.classList.remove("bump");void x.offsetWidth;x.classList.add("bump")}})}
/* screens */
function okItem(i){if(diet==="veg"&&!i.is_veg)return false;if(diet==="non"&&i.is_veg)return false;for(var k=0;k<ftags.length;k++){if((i.tags||[]).indexOf(ftags[k])<0)return false}var ql=q.trim().toLowerCase();if(ql&&(i.name+" "+(i.description||"")).toLowerCase().indexOf(ql)<0)return false;return true}
function dishCard(i,ix){var c2=el("div","dc fadeup");c2.style.animationDelay=Math.min(ix,10)*45+"ms";var im=el("div","dci");
 if(i.image_url){var p=el("img");p.src=i.image_url;p.alt=i.name;p.loading="lazy";im.append(p)}else im.append(el("span","ph2",i.name.charAt(0).toUpperCase()));
 im.append(el("span","dot dotc "+(i.is_veg?"v":"n")));if((i.tags||[]).length)im.append(el("span","tg",i.tags[0]));
 var bd=el("div","dcb"),ctl=el("div","dctl");bd.append(el("div","dpr",mon(i.price)),el("b","dn2",i.name));if(i.description)bd.append(el("p","dds",i.description));bd.append(el("hr","dhr"));(ctls[i.id]=ctls[i.id]||[]).push(ctl);renderCtl(i,ctl);bd.append(ctl);c2.append(im,bd);return c2}
function drawBody(){ctls={};body.textContent="";var act=q.trim()||ftags.length;
 if(cat==="all"&&!act){body.append(el("h2","ttl","What would you like to order?"));var g=el("div","catgrid"),cs=menu.categories.slice();if(menu.items.some(function(i){return !i.category_id}))cs.push({id:"none",name:"More dishes"});
  cs.forEach(function(x,ix){var b=el("button","catc fadeup"),n=menu.items.filter(function(i){return(x.id==="none"?!i.category_id:i.category_id===x.id)&&okItem(i)}).length;b.type="button";b.style.animationDelay=Math.min(ix,10)*50+"ms";
   if(x.image_url){var im=el("img");im.src=x.image_url;im.alt="";b.append(im)}else b.append(el("span","catph",x.name.charAt(0).toUpperCase()));b.append(el("span","lbl",x.name+"  "+n));b.addEventListener("click",function(){cat=x.id;draw()});g.append(b)});
  if(!cs.length)body.append(el("p","","The menu is being set up."));body.append(g)}
 else{if(cat!=="all"&&!act){var co=menu.categories.filter(function(z){return z.id===cat})[0]||{name:"More dishes"},bn=el("div","cbanner");if(co.image_url){var bi=el("img");bi.src=co.image_url;bi.alt="";bn.append(bi)}bn.append(el("span","lbl",co.name));body.append(bn);
   var ch=el("div","ccats");[{id:"all",name:"All"}].concat(menu.categories).forEach(function(x){var n=x.id==="all"?menu.items.length:menu.items.filter(function(i){return i.category_id===x.id}).length,b=el("button","ccat"+(cat===x.id?" on":""),x.name+" "+n);b.type="button";b.addEventListener("click",function(){cat=x.id;draw()});ch.append(b)});body.append(ch)}
  else body.append(el("h2","ttl","Results"));
  var list=menu.items.filter(function(i){return okItem(i)&&(act||cat==="all"?true:(cat==="none"?!i.category_id:i.category_id===cat))});
  if(!list.length)body.append(el("div","empty2","No dishes found. Try another word or filter."));var g2=el("div","dgrid");list.forEach(function(i,ix){g2.append(dishCard(i,ix))});body.append(g2)}
 updateBar()}
function draw(){clearInterval(tmr);var r=$("root");r.textContent="";ctls={};
 var h=el("header","ch"),w=el("div","wrap hrow"),L=el("div","hl2"),bk=el("button","ib");bk.type="button";bk.setAttribute("aria-label","Back");bk.append(icon("back"));bk.hidden=cat==="all"&&!q.trim()&&!ftags.length;bk.addEventListener("click",function(){cat="all";q="";ftags=[];draw()});
 var lg;if(brand&&brand.logo){lg=el("img","lg");lg.src=brand.logo;lg.alt=""}else lg=el("span","lg",(rest||"M").charAt(0).toUpperCase());
 L.append(bk,lg,el("b","rn2",rest));var R=el("div","hr2"),tc=el("div","tcard3");tc.append(el("span","tl","TABLE"),el("b","",tbl),el("span","tmr",tmin()));
 var cb=el("button","ib cartb");cb.type="button";cb.setAttribute("aria-label","View cart");cb.append(icon("cart"));var bd=el("span","bdg","0");bd.hidden=true;cb.append(bd);cb.addEventListener("click",review);cartBtn=cb;badge=bd;
 var ob=el("button","ib");ob.type="button";ob.setAttribute("aria-label","My orders");ob.append(icon("bill"));ob.addEventListener("click",function(){myOrders()});R.append(tc,ob,cb);w.append(L,R);h.append(w);r.append(h);
 var m=el("main","wrap"),sw=el("div","srch");sw.append(icon("search"));var si=el("input");si.type="search";si.placeholder="Search dishes";si.value=q;si.setAttribute("aria-label","Search dishes");
 si.addEventListener("input",function(){clearTimeout(tm);tm=setTimeout(function(){q=si.value;bk.hidden=cat==="all"&&!q.trim()&&!ftags.length;drawBody()},200)});
 var fb=el("button","ib fbtn");fb.type="button";fb.setAttribute("aria-label","Filters");fb.append(icon("filter"));fb.addEventListener("click",function(){fopen=!fopen;fpan.hidden=!fopen});sw.append(si,fb);
 fpan=el("div","fpan");fpan.hidden=!fopen;var tags=((menu.brand&&menu.brand.tags)||[]).filter(function(g){return menu.items.some(function(i){return(i.tags||[]).indexOf(g)>-1})});
 if(!tags.length)fpan.append(el("span","sub","No filters set up yet."));tags.forEach(function(g){var b=el("button","fchip"+(ftags.indexOf(g)>-1?" on":""),g);b.type="button";b.addEventListener("click",function(){var i=ftags.indexOf(g);if(i>-1)ftags.splice(i,1);else ftags.push(g);b.classList.toggle("on");bk.hidden=cat==="all"&&!q.trim()&&!ftags.length;drawBody()});fpan.append(b)});
 body=el("div","body");m.append(sw,fpan,body);r.append(m);
 cbar=el("button","cbar");cbar.type="button";cbar.append(el("span","cbl"),el("span","cbt"),el("span","cbg","View cart"));cbar.addEventListener("click",review);r.append(cbar);
 var fbar=el("div","fbar");[["all","All",""],["veg","Veg","v"],["non","Non-veg","n"]].forEach(function(x){var b=el("button","fb"+(diet===x[0]?" on":""));b.type="button";if(x[2])b.append(el("span","dot "+x[2]));b.append(document.createTextNode(x[1]));b.addEventListener("click",function(){diet=x[0];[].forEach.call(fbar.children,function(z){z.classList.remove("on")});b.classList.add("on");drawBody()});fbar.append(b)});r.append(fbar);
 var fab=el("button","fab");fab.type="button";fab.setAttribute("aria-label","Call for help");fab.append(icon("bell"));fab.addEventListener("click",bell);r.append(fab);
 drawBody();tmr=setInterval(function(){[].forEach.call(document.querySelectorAll(".tmr"),function(e){e.textContent=tmin()})},1000)}
function review(){if(!count()){toast("Your cart is empty.");return}var lines=el("div","lines"),tt=el("div","bar tt"),note=el("textarea");note.placeholder="For example: less spicy, no onion";note.maxLength=300;
 function dl(){if(!count()){$("dlg").close();return}lines.textContent="";for(var k in cart){(function(x){var p=el("div","cl"),s=el("div","stp"),mi=el("button","stb","-"),pl=el("button","stb","+");mi.type=pl.type="button";mi.addEventListener("click",function(){setQ(x.i,-1);dl()});pl.addEventListener("click",function(){setQ(x.i,1);dl()});s.append(mi,el("span","stn",String(x.q)),pl);var nm=el("div","cn");nm.append(el("b","",x.i.name),el("span","sub",mon(x.i.price)+" each"));p.append(nm,s,el("span","cp",money(x.i.price*x.q)));lines.append(p)})(cart[k])}tt.textContent="";tt.append(el("span","","Total before taxes"),el("b","",money(total())))}
 dl();dlg("Your cart",[lines,tt,el("label","","Special instructions (optional)"),note,el("br"),btn("Continue",function(){confirm2(note.value)},"full"),btn("Add more items",function(){$("dlg").close()},"alt full")])}
function guest(){try{return JSON.parse(localStorage.getItem("mguest")||"{}")}catch(e){return{}}}
function confirm2(note){var g=guest(),has=!!(g.name||g.phone),B=menu.brand||{},sub=total(),svp=Number(B.service)||0,gp=Number(B.gst)||0,sv=r2(sub*svp/100),gs=r2((sub+sv)*gp/100),tot=r2(sub+sv+gs),r=el("div","rcpt rc2");
 r.append(el("div","rh","YOUR ORDER"),el("div","rs","Table "+tbl),el("div","rd"));var hd=el("div","rrow rhead");hd.append(el("span","","ITEM"),el("span","","QTY"),el("span","","AMOUNT"));r.append(hd);
 for(var k in cart){var x=cart[k],w=el("div","rrow");w.append(el("span","",x.i.name),el("span","",String(x.q)),el("span","",money(x.i.price*x.q)));r.append(w)}r.append(el("div","rd"));
 function tl(a,c,s){var w=el("div","rrow2"+(s?" rtot":""));w.append(el("span","",a),el("span","",c));r.append(w)}
 tl("Subtotal",money(sub));if(sv>0)tl("Service charge ("+svp+"%)",money(sv));tl("GST ("+gp+"%)",money(gs));r.append(el("div","rd"));tl("TOTAL",money(tot),true);if(note.trim())r.append(el("div","rs","Note: "+note.trim()));
 var nm=el("input"),ph=el("input"),form=el("div");nm.placeholder="Your name (optional)";ph.placeholder="Phone number (optional)";ph.type="tel";nm.maxLength=60;ph.maxLength=20;nm.value=g.name||"";ph.value=g.phone||"";form.append(nm,ph);form.hidden=has;
 var who=el("p","sub",has?"Ordering as "+[g.name,g.phone].filter(Boolean).join(", "):"Name and phone are optional. They are shared only with this restaurant so the staff can reach you about your order."),ch=btn("Change details",function(){form.hidden=false;ch.hidden=true;who.textContent="Update your details. They are shared only with this restaurant."},"alt sm");ch.hidden=!has;
 dlg("Confirm your order",[r,el("br"),who,form,ch,el("br"),btn("Place order  "+money(tot),async function(){if(!okey)okey=rnd().slice(0,24);
  var items=Object.keys(cart).map(function(k){return{item_id:k,qty:cart[k].q}});
  var rr=await sb.rpc("place_order",{p_session:sid,p_device:dev,p_items:items,p_name:nm.value.trim()||null,p_phone:ph.value.trim()||null,p_note:note.trim()||null,p_key:okey});
  if(rr.error){if(gone(rr.error))return;toast(rr.error.message.indexOf("no longer available")>-1?"An item is no longer available. Please review your cart.":"Could not place the order. Please try again.");return}
  try{localStorage.setItem("mguest",JSON.stringify({name:nm.value.trim(),phone:ph.value.trim()}))}catch(e){}
  cart={};okey=null;$("dlg").close();draw();toast("Order sent. The kitchen has it.")},"full"),btn("Back to cart",review,"alt full")])}
var ST={placed:"Sent to the restaurant",confirmed:"Accepted",preparing:"Being prepared",ready:"Ready",served:"Served",cancelled:"Cancelled"};
function bell(){var g=el("div","tiles");[["waiter","user","Call waiter"],["water","water","Fresh water"],["cutlery","cutlery","Cutlery"],["bill","bill","View bill"]].forEach(function(x,ix){
  var b=el("button","tile fadeup"+(cool[x[0]]&&Date.now()-cool[x[0]]<30000?" sent":""));b.type="button";b.style.animationDelay=ix*60+"ms";b.append(icon(x[1]),el("span","",x[2]));
  b.addEventListener("click",async function(){if(x[0]==="bill"){bill();return}if(cool[x[0]]&&Date.now()-cool[x[0]]<30000){toast("Request already sent. Please wait.");return}
   var r=await sb.rpc("call_service",{p_session:sid,p_device:dev,p_kind:x[0]});if(r.error){if(!gone(r.error))toast("Please try again.");return}cool[x[0]]=Date.now();b.classList.add("sent");toast("Sent. A waiter is on the way.");setTimeout(function(){$("dlg").close()},500)});g.append(b)});
 dlg("Need help?",[g])}
function coin(n){for(var i=0;i<n;i++){(function(i){setTimeout(function(){var c2=el("div","coin","Rs");document.body.append(c2);setTimeout(function(){c2.remove()},900)},i*160)})(i)}var d=$("dlg");d.classList.remove("shake");void d.offsetWidth;d.classList.add("shake")}
async function bill(){var r=await sb.rpc("customer_bill",{p_session:sid,p_device:dev,p_coupon:coupon||null});
 if(r.error){if(gone(r.error))return;if(coupon&&(r.error.message.indexOf("coupon")>-1||r.error.message.indexOf("Minimum")>-1)){toast(r.error.message);coupon="";return bill()}toast("Could not load the bill.");return}
 var b=r.data,B=menu.brand||{};if(!b.items.length){dlg("Your bill",[el("p","","You have not ordered yet. Place an order first.")]);return}
 var rc=el("div","rcpt rc2");rc.append(el("div","rh",(rest||"").toUpperCase()));if(B.address)rc.append(el("div","rs",B.address));if(B.gstin)rc.append(el("div","rs","GSTIN: "+B.gstin));rc.append(el("div","rd"),el("div","rs","Table "+tbl),el("div","rd"));
 var hd=el("div","rrow rhead");hd.append(el("span","","ITEM"),el("span","","QTY"),el("span","","AMOUNT"));rc.append(hd);b.items.forEach(function(i){var w=el("div","rrow");w.append(el("span","",i.name),el("span","",String(i.qty)),el("span","",money(i.qty*i.price)));rc.append(w)});rc.append(el("div","rd"));
 function tl(a,c,s){var w=el("div","rrow2"+(s?" rtot":""));w.append(el("span","",a),el("span","",c));rc.append(w)}
 tl("Subtotal",money(b.subtotal));if(b.discount>0)tl("Discount ("+b.coupon+")","-"+money(b.discount));if(b.service>0)tl("Service charge",money(b.service));tl("GST",money(b.gst));if(tip>0)tl("Tip",money(tip));
 var total2=Number(b.subtotal)-Number(b.discount)+Number(b.service)+Number(b.gst)+tip;rc.append(el("div","rd"));tl("TOTAL",money(total2),true);
 var n=[rc,el("br")];b.orders.forEach(function(o){n.push(el("p","sub",ST[o.status]||o.status))});
 var ci=el("input");ci.placeholder="Coupon code";ci.value=coupon;var cr=el("div","crow");cr.append(ci,btn("Apply",function(){coupon=ci.value.trim();bill()},"alt sm"));n.push(cr);
 n.push(el("p","sub lbl2","Add a tip for the staff (optional)"));var tg=el("div","tips");[0,10,20,30,50,100].forEach(function(v){var t=el("button","tipb"+(tip===v?" on":""),v===0?"No tip":"Rs "+v);t.type="button";t.addEventListener("click",function(){tip=v;if(v>0)coin(v<=20?1:v<=50?2:3);setTimeout(bill,v>0?900:0)});tg.append(t)});
 var ot=el("button","tipb","Other");ot.type="button";ot.addEventListener("click",function(){var a=prompt("Tip amount in rupees"),v=Math.max(0,Math.min(100000,Math.round(Number(a)||0)));tip=v;if(v>0)coin(3);setTimeout(bill,v>0?900:0)});tg.append(ot);n.push(tg);
 n.push(el("p","sub lbl2","How will you pay?"));var upiBox=el("div","upibox"),pm=el("div","pboxes"),hasUpi=b.upi&&b.upi.id;
 function setUpi(){upiBox.hidden=payM!=="upi"||!hasUpi}
 [["upi","UPI","bill"],["cash","Cash","cash"],["card","Card","card"]].forEach(function(x){var pb=el("button","pbox"+(payM===x[0]?" on":""));pb.type="button";pb.append(icon(x[1+1]),el("span","",x[1]));pb.addEventListener("click",function(){payM=x[0];[].forEach.call(pm.children,function(z){z.classList.remove("on")});pb.classList.add("on");setUpi()});pm.append(pb)});n.push(pm);
 if(hasUpi){var up="upi://pay?pa="+encodeURIComponent(b.upi.id)+"&pn="+encodeURIComponent(b.upi.name||rest)+"&am="+total2.toFixed(2)+"&cu=INR&tn="+encodeURIComponent("Table "+tbl);upiBox.append(el("b","","Pay "+money(total2)+" to "+(b.upi.name||rest)),el("div","sub",b.upi.id));
  var ur=el("div","row2"),oa=el("a","btn alt sm","Open UPI app");oa.href=up;ur.append(oa,btn("Copy UPI ID",function(){if(navigator.clipboard)navigator.clipboard.writeText(b.upi.id).then(function(){toast("UPI ID copied.")})},"alt sm"));upiBox.append(ur,el("p","sub","After paying, tap Request payment so the manager can confirm."))}else upiBox.hidden=true;n.push(upiBox);setUpi();
 n.push(el("br"),btn("Request payment  "+money(total2),async function(){var q2=await sb.rpc("request_payment",{p_session:sid,p_device:dev,p_tip:tip,p_method:payM,p_coupon:coupon||null});
  if(q2.error){if(!gone(q2.error))toast(q2.error.message.indexOf("waiting")>-1?"A payment request is already waiting.":q2.error.message);return}payId=q2.data;try{sessionStorage.setItem("mp",payId)}catch(e){}watchPay()},"full"));
 var two=el("div","two2");two.append(btn("Order more",function(){$("dlg").close()},"alt"),btn("Close",function(){$("dlg").close()},"alt"));n.push(two);dlg("Your bill",n)}
function waitDlg(){if($("dlg").open)return;dlg("Waiting for confirmation",[el("div","spin"),el("p","center","The manager is confirming your payment. Please keep this page open.")])}
function watchPay(){clearInterval(payTimer);var chk=async function(){var r=await sb.rpc("payment_receipt",{p_id:payId,p_device:dev});if(r.error){clearInterval(payTimer);clearPay();ended();return}var d=r.data;
  if(d.status==="approved"){clearInterval(payTimer);showReceipt(d)}else if(d.status==="rejected"){clearInterval(payTimer);clearPay();$("dlg").close();toast("The manager could not confirm this payment. Please ask a waiter.");if(sid)draw();else start()}else waitDlg()};chk();payTimer=setInterval(chk,4000)}
function showReceipt(d){$("dlg").close();var o=el("div","rcv"),r=el("div","receipt rcpt"),i=d.info||{};r.append(el("div","rh",(i.name||"Receipt").toUpperCase()));if(i.address)r.append(el("div","rs",i.address));if(i.gstin)r.append(el("div","rs","GSTIN: "+i.gstin));
 r.append(el("div","rd"),el("div","rs","Table "+d.table_label+"   "+new Date(d.decided_at||d.created_at).toLocaleString("en-IN")),el("div","rd"));
 var txt=(i.name||"Receipt")+"\nTable "+d.table_label+"\n";var hd=el("div","rrow rhead");hd.append(el("span","","ITEM"),el("span","","QTY"),el("span","","AMOUNT"));r.append(hd);
 d.items.forEach(function(x){var w=el("div","rrow");w.append(el("span","",x.name),el("span","",String(x.qty)),el("span","",money(x.qty*x.price)));r.append(w);txt+=x.qty+" x "+x.name+": "+money(x.qty*x.price)+"\n"});r.append(el("div","rd"));
 function tl(a,c,s){var w=el("div","rrow2"+(s?" rtot":""));w.append(el("span","",a),el("span","",c));r.append(w);txt+=a+": "+c+"\n"}
 tl("Subtotal",money(d.subtotal));if(d.discount>0)tl("Discount"+(d.coupon_code?" ("+d.coupon_code+")":""),"-"+money(d.discount));if(d.service>0)tl("Service charge",money(d.service));tl("GST",money(d.gst));if(d.tip>0)tl("Tip",money(d.tip));r.append(el("div","rd"));tl("TOTAL",money(d.total),true);
 r.append(el("div","rs","Paid by "+d.method.toUpperCase()),el("div","stamp","PAID"),el("div","rs","Thank you. Please visit again."));
 var a=el("div","row2 noprint");a.append(btn("Save as PDF",function(){window.print()},"alt sm"),btn("Share on WhatsApp",function(){window.open("https://wa.me/?text="+encodeURIComponent(txt+"Thank you!"),"_blank","noopener")},"alt sm"),btn("Close",function(){o.remove();clearPay();ended()},"sm"));r.append(a);o.id="receipt";o.append(r);document.body.append(o)}
/* ===== v4 customer ===== */
$("toast").setAttribute("popover","manual");
var liveT=null,curView="",lastSig="",lastOrdSig="",cmsg=null,viewSent=0,lastPay=null;
function stopLive(){clearInterval(liveT);liveT=null;curView=""}
$("dlg").addEventListener("close",stopLive);
function dlg(t,nodes){$("dt").textContent=t;var b=$("db");b.textContent="";nodes.forEach(function(n){b.append(n)});if(!$("dlg").open)$("dlg").showModal()}
function toast(t){var n=$("toast");n.textContent=t;n.className="toast show";try{if(!n.matches(":popover-open"))n.showPopover()}catch(e){}clearTimeout(n._t);n._t=setTimeout(function(){n.className="toast";try{n.hidePopover()}catch(e){}},3200)}
function top2(e){e.setAttribute("popover","manual");document.body.append(e);try{e.showPopover()}catch(x){}return e}
function fly(src){if(!cartBtn||(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches))return;var a=src.getBoundingClientRect(),b=cartBtn.getBoundingClientRect(),d=top2(el("div","flydot"));d.style.left=a.left+a.width/2+"px";d.style.top=a.top+a.height/2+"px";var dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);if(d.animate){d.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale(.3)",opacity:.5}],{duration:650,easing:"cubic-bezier(.5,-.3,.7,1)"}).onfinish=function(){d.remove()}}else d.remove()}
function coin(n){for(var i=0;i<n;i++){(function(i){setTimeout(function(){var c2=top2(el("div","coin","Rs"));setTimeout(function(){c2.remove()},900)},i*160)})(i)}}
function confetti(){var w=top2(el("div","confetti")),cols=["#FFC107","#E91E63","#4CAF50","#2196F3","#FF5722","#9C27B0"];for(var i=0;i<80;i++){var p=el("i");p.style.left=Math.random()*100+"%";p.style.background=cols[i%6];p.style.animationDelay=Math.random()*.5+"s";p.style.animationDuration=(1.6+Math.random()*1.3)+"s";w.append(p)}setTimeout(function(){w.remove()},3400)}
function taxRows(tl,sub,disc,sv,g){var base=sub-disc+sv,pc=base>0?r2(g/base*100):0,g1=r2(g/2);tl("CGST ("+r2(pc/2)+"%)",money(g1));tl("SGST ("+r2(pc/2)+"%)",money(r2(g-g1)))}
function loadPdf(){return new Promise(function(res,rej){if(window.jspdf)return res(window.jspdf);var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js";s.onload=function(){res(window.jspdf)};s.onerror=rej;document.head.append(s)})}
async function receiptPdf(d){var J=await loadPdf(),i=d.info||{},doc=new J.jsPDF({unit:"mm",format:[80,Math.max(130,100+d.items.length*6)]}),y=10;
 function C(t,s,b){doc.setFont("courier",b?"bold":"normal");doc.setFontSize(s);doc.text(String(t),40,y,{align:"center"});y+=s*.42+1.5}
 function L(a,c,b){doc.setFont("courier",b?"bold":"normal");doc.setFontSize(8.5);doc.text(String(a).slice(0,26),6,y);doc.text(String(c),74,y,{align:"right"});y+=4.6}
 function D(){doc.setFont("courier","normal");doc.setFontSize(8);doc.text("-".repeat(38),40,y,{align:"center"});y+=4.2}
 C((i.name||"Receipt").toUpperCase(),12,true);if(i.address)C(i.address,7.5);if(i.gstin)C("GSTIN: "+i.gstin,7.5);D();C("Table "+d.table_label+"   "+new Date(d.decided_at||d.created_at).toLocaleString("en-IN"),7.5);D();
 L("ITEM","AMOUNT",true);d.items.forEach(function(x){L(x.qty+" x "+x.name,money(x.qty*x.price).replace("Rs ",""))});D();
 L("Subtotal",money(d.subtotal).replace("Rs ",""));if(d.discount>0)L("Discount"+(d.coupon_code?" "+d.coupon_code:""),"-"+money(d.discount).replace("Rs ",""));if(d.service>0)L("Service charge",money(d.service).replace("Rs ",""));
 var base=d.subtotal-d.discount+d.service,pc=base>0?r2(d.gst/base*100):0,g1=r2(d.gst/2);L("CGST ("+r2(pc/2)+"%)",money(g1).replace("Rs ",""));L("SGST ("+r2(pc/2)+"%)",money(r2(d.gst-g1)).replace("Rs ",""));if(d.tip>0)L("Tip",money(d.tip).replace("Rs ",""));D();L("TOTAL (Rs)",money(d.total).replace("Rs ",""),true);y+=1;C("Paid by "+d.method.toUpperCase()+"   PAID",8.5,true);y+=1;C("Thank you. Please visit again.",8);
 return doc.output("blob")}
function saveBlob(b,name){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove()}
async function sharePdf(d){try{var blob=await receiptPdf(d),f=new File([blob],"receipt.pdf",{type:"application/pdf"});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:"Receipt",text:"Receipt from "+((d.info&&d.info.name)||"")});return}catch(e){if(e&&e.name==="AbortError")return}}
 saveBlob(blob,"receipt.pdf");toast("Receipt saved. Attach the PDF in WhatsApp.");window.open("https://wa.me/","_blank","noopener")}catch(e){toast("Could not create the PDF. Please try again.")}}
function ratingBox(pid){var b=el("div","rating"),st=el("div","stars"),sel2=0;b.append(el("b","","How was your experience?"));
 for(var i=1;i<=5;i++){(function(i){var s=el("button","star","\u2605");s.type="button";s.setAttribute("aria-label",i+" star");s.addEventListener("click",async function(){sel2=i;[].forEach.call(st.children,function(z,k){z.classList.toggle("on",k<i)});var r=await sb.rpc("submit_feedback",{p_payment:pid,p_device:dev,p_rating:i,p_comment:null});b.textContent="";b.append(el("b","","Thank you for your feedback!"))});st.append(s)})(i)}b.append(st);return b}
function ended(){clearInterval(tmr);stopLive();try{sessionStorage.removeItem("mt");sessionStorage.removeItem("ms")}catch(e){}$("dlg").close();var d=brand||{name:rest},pid=lastPay;lastPay=null;infoScreen(d,{thanks:true,extra:pid?ratingBox(pid):null})}
async function myOrders(mode){var r=await sb.rpc("customer_orders",{p_session:sid,p_device:dev});if(r.error){if(!gone(r.error)&&mode!==2)toast("Could not load your orders.");return}
 var d=r.data,sig=JSON.stringify(d.orders);if(mode===2&&sig===lastOrdSig)return;lastOrdSig=sig;var n=[],tot=0;
 if(!d.orders.length)n.push(el("div","empty2","You have not ordered yet."));
 d.orders.forEach(function(o,ix){var c2=el("div","ord2"),h=el("div","bar");h.append(el("b","","Order "+(ix+1)),el("span","sub",new Date(o.at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})+(o.by!=="qr"?", added by staff":"")+(o.paid?", paid":"")));c2.append(h);var sub=0;o.items.forEach(function(i){sub+=i.qty*i.price;var w=el("div","bar");w.append(el("span","",i.qty+" x "+i.name),el("span","",money(i.qty*i.price)));c2.append(w)});if(!o.paid&&o.status!=="pending_payment")tot+=sub;n.push(c2)});
 if(d.orders.length){var ft=el("div","bar tt");ft.append(el("span","","Unpaid, before taxes"),el("b","",money(tot)));n.push(ft,btn("Proceed to bill",function(){bill()},"full"))}
 dlg("Your orders",n);curView="orders";if(!liveT)liveT=setInterval(function(){if(curView==="orders"&&$("dlg").open)myOrders(2)},4000)}
async function applyCoupon(code){code=(code||"").trim().toUpperCase();if(!code)return;var r=await sb.rpc("customer_bill",{p_session:sid,p_device:dev,p_coupon:code});
 if(r.error){cmsg={ok:false,t:r.error.message.indexOf("Minimum")>-1?r.error.message:"That coupon is not valid."};coupon=""}else if(Number(r.data.discount)>0){coupon=code;cmsg={ok:true,t:"Coupon "+code+" applied. You saved "+money(r.data.discount)};confetti()}else{cmsg={ok:false,t:"That coupon gives no discount on this bill."};coupon=""}bill(true)}
async function bill(mode){var r=await sb.rpc("customer_bill",{p_session:sid,p_device:dev,p_coupon:coupon||null});
 if(r.error){if(gone(r.error))return;if(coupon&&(r.error.message.indexOf("coupon")>-1||r.error.message.indexOf("Minimum")>-1)){cmsg={ok:false,t:"That coupon is not valid."};coupon="";return bill(true)}if(mode!==2)toast("Could not load the bill.");return}
 var b=r.data,B=menu.brand||{},sig=JSON.stringify([b.items,b.subtotal,b.discount,b.gst,tip,coupon,payM]);
 if(mode===2){if(sig===lastSig)return;var ae=document.activeElement;if(ae&&$("dlg").contains(ae)&&ae.tagName==="INPUT")return}lastSig=sig;
 if(!mode&&Date.now()-viewSent>120000){viewSent=Date.now();sb.rpc("call_service",{p_session:sid,p_device:dev,p_kind:"bill_view"})}
 if(!b.items.length){dlg("Your bill",[el("div","empty2",B.timing==="prepaid"?"Your orders are already paid.":"Nothing to pay yet. Place an order first."),btn("Close",function(){$("dlg").close()},"alt full")]);curView="bill";return}
 var rc=el("div","rcpt rc2");rc.append(el("div","rh",(rest||"").toUpperCase()));if(B.address)rc.append(el("div","rs",B.address));if(B.gstin)rc.append(el("div","rs","GSTIN: "+B.gstin));rc.append(el("div","rd"),el("div","rs","Table "+tbl),el("div","rd"));
 var hd=el("div","rrow rhead");hd.append(el("span","","ITEM"),el("span","","QTY"),el("span","","AMOUNT"));rc.append(hd);b.items.forEach(function(i){var w=el("div","rrow");w.append(el("span","",i.name),el("span","",String(i.qty)),el("span","",money(i.qty*i.price)));rc.append(w)});rc.append(el("div","rd"));
 function tl(a,c,s){var w=el("div","rrow2"+(s?" rtot":""));w.append(el("span","",a),el("span","",c));rc.append(w)}
 var disc=Number(b.discount),sv=Number(b.service),g=Number(b.gst);tl("Subtotal",money(b.subtotal));if(disc>0)tl("Discount"+(b.coupon?" ("+b.coupon+")":""),"-"+money(disc));if(sv>0)tl("Service charge",money(sv));taxRows(tl,Number(b.subtotal),disc,sv,g);if(tip>0)tl("Tip",money(tip));
 var total2=Number(b.subtotal)-disc+sv+g+tip;rc.append(el("div","rd"));tl("TOTAL",money(total2),true);var n=[rc,el("br")];
 var ci=el("input");ci.placeholder="Coupon code";ci.value=coupon;ci.autocapitalize="characters";ci.addEventListener("input",function(){ci.value=ci.value.toUpperCase()});var cr=el("div","crow");cr.append(ci,btn("Apply",function(){applyCoupon(ci.value)},"alt sm"));n.push(cr);
 if(cmsg){n.push(el("div","cmsg "+(cmsg.ok?"good":"bad"),cmsg.t));if(!cmsg.ok)cmsg=null}
 n.push(el("p","sub lbl2","Add a tip for the staff (optional)"));var tg=el("div","tips");[0,10,20,30,50,100].forEach(function(v){var t=el("button","tipb"+(tip===v?" on":""),v===0?"No tip":"Rs "+v);t.type="button";t.addEventListener("click",function(){tip=v;if(v>0)coin(v<=20?1:v<=50?2:3);setTimeout(function(){bill(true)},v>0?900:0)});tg.append(t)});
 var ot=el("button","tipb","Other");ot.type="button";ot.addEventListener("click",function(){var a=el("input");a.type="number";a.placeholder="Amount in rupees";a.min="0";dlg("Tip amount",[a,el("br"),btn("Add tip",function(){tip=Math.max(0,Math.min(100000,Math.round(Number(a.value)||0)));if(tip>0)coin(3);bill(true)},"full")])});tg.append(ot);n.push(tg);
 n.push(el("p","sub lbl2","How will you pay?"));var upiBox=el("div","upibox"),pm=el("div","pboxes"),hasUpi=b.upi&&b.upi.id;function setUpi(){upiBox.hidden=payM!=="upi"||!hasUpi}
 [["upi","UPI","bill"],["cash","Cash","cash"],["card","Card","card"]].forEach(function(x){var pb=el("button","pbox"+(payM===x[0]?" on":""));pb.type="button";pb.append(icon(x[2]),el("span","",x[1]));pb.addEventListener("click",function(){payM=x[0];[].forEach.call(pm.children,function(z){z.classList.remove("on")});pb.classList.add("on");setUpi()});pm.append(pb)});n.push(pm);
 if(hasUpi){var up="upi://pay?pa="+encodeURIComponent(b.upi.id)+"&pn="+encodeURIComponent(b.upi.name||rest)+"&am="+total2.toFixed(2)+"&cu=INR&tn="+encodeURIComponent("Table "+tbl);upiBox.append(el("b","","Pay "+money(total2)+" to "+(b.upi.name||rest)),el("div","sub",b.upi.id));var ur=el("div","row2"),oa=el("a","btn alt sm","Open UPI app");oa.href=up;ur.append(oa,btn("Copy UPI ID",function(){if(navigator.clipboard)navigator.clipboard.writeText(b.upi.id).then(function(){toast("UPI ID copied.")})},"alt sm"));upiBox.append(ur,el("p","sub","After paying, tap Request payment so the manager can confirm."))}else upiBox.hidden=true;n.push(upiBox);setUpi();
 n.push(el("br"),btn("Request payment  "+money(total2),async function(){var q2=await sb.rpc("request_payment",{p_session:sid,p_device:dev,p_tip:tip,p_method:payM,p_coupon:coupon||null});
  if(q2.error){if(!gone(q2.error))toast(q2.error.message.indexOf("waiting")>-1?"A payment request is already waiting.":q2.error.message);return}payId=q2.data;try{sessionStorage.setItem("mp",payId)}catch(e){}stopLive();watchPay()},"full"));
 var two=el("div","two2");two.append(btn("Order more",function(){$("dlg").close()},"alt"),btn("Close",function(){$("dlg").close()},"alt"));n.push(two);
 dlg("Your bill",n);curView="bill";if(!liveT)liveT=setInterval(function(){if(curView==="bill"&&$("dlg").open)bill(2)},4000)}
function guestOk(){var g=guest();if(g.phone&&!/^\d{10}$/.test(g.phone))g.phone="";return g}
function confirm2(note){var g=guestOk(),B=menu.brand||{},pre=B.timing==="prepaid",has=!!(g.name||g.phone),sub=total(),svp=Number(B.service)||0,gp=Number(B.gst)||0,sv=r2(sub*svp/100),gs=r2((sub+sv)*gp/100),tot=r2(sub+sv+gs),r=el("div","rcpt rc2");
 r.append(el("div","rh","YOUR ORDER"),el("div","rs","Table "+tbl),el("div","rd"));var hd=el("div","rrow rhead");hd.append(el("span","","ITEM"),el("span","","QTY"),el("span","","AMOUNT"));r.append(hd);
 for(var k in cart){var x=cart[k],w=el("div","rrow");w.append(el("span","",x.i.name),el("span","",String(x.q)),el("span","",money(x.i.price*x.q)));r.append(w)}r.append(el("div","rd"));
 function tl(a,c,s){var w=el("div","rrow2"+(s?" rtot":""));w.append(el("span","",a),el("span","",c));r.append(w)}
 tl("Subtotal",money(sub));if(sv>0)tl("Service charge ("+svp+"%)",money(sv));var g1=r2(gs/2);tl("CGST ("+r2(gp/2)+"%)",money(g1));tl("SGST ("+r2(gp/2)+"%)",money(r2(gs-g1)));r.append(el("div","rd"));tl("TOTAL",money(tot),true);if(note.trim())r.append(el("div","rs","Note: "+note.trim()));
 var nm=el("input"),ph=el("input"),form=el("div");nm.placeholder="Your name (optional)";ph.placeholder="10 digit phone (optional)";ph.type="tel";ph.inputMode="numeric";ph.maxLength=10;nm.maxLength=60;nm.value=g.name||"";ph.value=g.phone||"";ph.addEventListener("input",function(){ph.value=ph.value.replace(/\D/g,"").slice(0,10)});form.append(nm,ph);form.hidden=has;
 var who=el("p","sub",has?"Ordering as "+[g.name,g.phone].filter(Boolean).join(", "):"Name and phone are optional. They are shared only with this restaurant so the staff can reach you about your order."),ch=btn("Change details",function(){form.hidden=false;ch.hidden=true;who.textContent="Update your details. They are shared only with this restaurant."},"alt sm");ch.hidden=!has;
 var nodes=[r,el("br"),who,form,ch],cc=el("input"),upiBox=el("div","upibox"),hasUpi=B.upi&&B.upi.id;
 if(pre){cc.placeholder="Coupon code (optional)";cc.addEventListener("input",function(){cc.value=cc.value.toUpperCase()});var pm=el("div","pboxes");[["upi","UPI","bill"],["cash","Cash","cash"],["card","Card","card"]].forEach(function(x){var pb=el("button","pbox"+(payM===x[0]?" on":""));pb.type="button";pb.append(icon(x[2]),el("span","",x[1]));pb.addEventListener("click",function(){payM=x[0];[].forEach.call(pm.children,function(z){z.classList.remove("on")});pb.classList.add("on");upiBox.hidden=payM!=="upi"||!hasUpi});pm.append(pb)});
  if(hasUpi){upiBox.append(el("b","","Pay "+money(tot)+" to "+(B.upi.name||rest)),el("div","sub",B.upi.id),el("p","sub","Your UPI app opens after you tap the button below."))}upiBox.hidden=payM!=="upi"||!hasUpi;nodes.push(el("br"),el("p","sub lbl2","Pay now to place your order"),pm,upiBox,cc)}
 nodes.push(el("br"),btn(pre?"Pay and place order  "+money(tot):"Place order  "+money(tot),async function(){if(ph.value&&ph.value.length!==10){toast("Enter a 10 digit phone number.");return}if(!okey)okey=rnd().slice(0,24);
  var items=Object.keys(cart).map(function(k){return{item_id:k,qty:cart[k].q}}),args={p_session:sid,p_device:dev,p_items:items,p_name:nm.value.trim()||null,p_phone:ph.value.trim()||null,p_note:note.trim()||null,p_key:okey};
  var rr=pre?await sb.rpc("place_prepaid_order",Object.assign(args,{p_method:payM,p_coupon:cc.value.trim().toUpperCase()||null})):await sb.rpc("place_order",args);
  if(rr.error){if(gone(rr.error))return;toast(rr.error.message.indexOf("no longer available")>-1?"An item is no longer available. Please review your cart.":rr.error.message.indexOf("coupon")>-1||rr.error.message.indexOf("Minimum")>-1?"That coupon is not valid for this order.":rr.error.message.indexOf("10 digits")>-1?"Enter a 10 digit phone number.":"Could not place the order. Please try again.");return}
  try{localStorage.setItem("mguest",JSON.stringify({name:nm.value.trim(),phone:ph.value.trim()}))}catch(e){}cart={};okey=null;$("dlg").close();
  if(pre){payId=rr.data;try{sessionStorage.setItem("mp",payId)}catch(e){}draw();if(payM==="upi"&&hasUpi)window.location.href="upi://pay?pa="+encodeURIComponent(B.upi.id)+"&pn="+encodeURIComponent(B.upi.name||rest)+"&am="+tot.toFixed(2)+"&cu=INR&tn="+encodeURIComponent("Table "+tbl);watchPay()}else{draw();toast("Order sent. The kitchen has it.")}},"full"),btn("Back to cart",review,"alt full"));
 dlg("Confirm your order",nodes)}
function showReceipt(d){$("dlg").close();lastPay=d.kind==="prepaid"?null:d.id;var o=el("div","rcv"),r=el("div","receipt rcpt"),i=d.info||{};r.append(el("div","rh",(i.name||"Receipt").toUpperCase()));if(i.address)r.append(el("div","rs",i.address));if(i.gstin)r.append(el("div","rs","GSTIN: "+i.gstin));
 r.append(el("div","rd"),el("div","rs","Table "+d.table_label+"   "+new Date(d.decided_at||d.created_at).toLocaleString("en-IN")),el("div","rd"));var hd=el("div","rrow rhead");hd.append(el("span","","ITEM"),el("span","","QTY"),el("span","","AMOUNT"));r.append(hd);
 d.items.forEach(function(x){var w=el("div","rrow");w.append(el("span","",x.name),el("span","",String(x.qty)),el("span","",money(x.qty*x.price)));r.append(w)});r.append(el("div","rd"));
 function tl(a,c,s){var w=el("div","rrow2"+(s?" rtot":""));w.append(el("span","",a),el("span","",c));r.append(w)}
 tl("Subtotal",money(d.subtotal));if(d.discount>0)tl("Discount"+(d.coupon_code?" ("+d.coupon_code+")":""),"-"+money(d.discount));if(d.service>0)tl("Service charge",money(d.service));taxRows(tl,Number(d.subtotal),Number(d.discount),Number(d.service),Number(d.gst));if(d.tip>0)tl("Tip",money(d.tip));r.append(el("div","rd"));tl("TOTAL",money(d.total),true);
 r.append(el("div","rs","Paid by "+d.method.toUpperCase()),el("div","stamp","PAID"),el("div","rs","Thank you. Please visit again."));
 var a=el("div","row2 noprint");a.append(btn("Save as PDF",async function(){try{saveBlob(await receiptPdf(d),"receipt.pdf")}catch(e){toast("Could not create the PDF.")}},"alt sm"),btn("Share on WhatsApp",function(){sharePdf(d)},"alt sm"),btn("Close",function(){o.remove();clearPay();if(d.kind==="prepaid"){draw();toast("Your order is confirmed.")}else ended()},"sm"));r.append(a);o.id="receipt";o.append(r);document.body.append(o)}

start();
})();
