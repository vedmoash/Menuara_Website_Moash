(function(){
var c=window.MENUARA,sb=supabase.createClient(c.url,c.key),tok="",dev,sid,menu,cart={},cat="all",veg=false,tbl="",rest="",okey=null;
function $(i){return document.getElementById(i)}
function el(t,k,x){var e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e}
function btn(t,f,alt){var b=el("button","btn sm"+(alt?" alt":""),t);b.type="button";b.addEventListener("click",f);return b}
function money(n){return "Rs "+Number(n).toFixed(2)}
function rnd(){var a=new Uint8Array(24);crypto.getRandomValues(a);return Array.from(a,function(b){return b.toString(16).padStart(2,"0")}).join("")}
try{dev=localStorage.getItem("mdev");if(!dev){dev=rnd();localStorage.setItem("mdev",dev)}}catch(e){dev=rnd()}
try{tok=location.hash.slice(1);if(tok){sessionStorage.setItem("mt",tok);history.replaceState(null,"",location.pathname)}else tok=sessionStorage.getItem("mt")||""}catch(e){}
function ended(){try{sessionStorage.removeItem("mt");sessionStorage.removeItem("ms")}catch(e){}msg("Thank you for dining with us. To order again, please scan the QR code on your table.")}
function gone(e){if(e&&e.message&&e.message.indexOf("Session expired")>-1){ended();return true}return false}
function toast(t){var n=$("toast");n.textContent=t;n.className="toast show";setTimeout(function(){n.className="toast"},3500)}
function dlg(t,nodes){$("dt").textContent=t;var b=$("db");b.textContent="";nodes.forEach(function(n){b.append(n)});if(!$("dlg").open)$("dlg").showModal()}
$("dx").addEventListener("click",function(){$("dlg").close()});
function msg(t){var r=$("root");r.textContent="";var w=el("div","wrap narrow"),c2=el("div","card");c2.append(el("p","",t));w.append(c2);r.append(w)}
async function start(){var sv=null;try{sv=JSON.parse(sessionStorage.getItem("ms")||"null")}catch(e){}
 if(sv){var m0=await sb.rpc("customer_menu",{p_session:sv.sid,p_device:dev});if(m0.error){ended();return}sid=sv.sid;tbl=sv.tbl;rest=sv.rest;menu=m0.data;draw();poll();return}
 if(!tok){msg("Please scan the QR code on your table.");return}
 var r=await sb.rpc("open_table_session",{p_token:tok,p_device:dev});
 if(r.error){msg("This QR code is not active. Please ask a waiter.");return}
 var d=r.data;if(d.blocked){msg(d.reason==="bill_pending"?"The bill for this table is being settled. Please ask a waiter.":"Another guest is already ordering at this table. Please ask a waiter to seat you.");return}
 sid=d.session_id;tbl=d.table;rest=d.restaurant;try{sessionStorage.setItem("ms",JSON.stringify({sid:sid,tbl:tbl,rest:rest}))}catch(e){}
 var m1=await sb.rpc("customer_menu",{p_session:sid,p_device:dev});if(m1.error){msg("Could not load the menu. Please refresh.");return}
 menu=m1.data;draw();poll()}
function poll(){setInterval(async function(){var r=await sb.rpc("customer_bill",{p_session:sid,p_device:dev});if(r.error)gone(r.error)},15000)}
function count(){var n=0;for(var k in cart)n+=cart[k].q;return n}
function total(){var s=0;for(var k in cart)s+=cart[k].q*cart[k].i.price;return s}
function setQ(i,d){var x=cart[i.id]||{i:i,q:0};x.q+=d;if(x.q<=0)delete cart[i.id];else cart[i.id]=x;okey=null;draw()}
function draw(){var r=$("root");r.textContent="";
 var h=el("header"),w=el("div","wrap bar");var t=el("div");t.append(el("b","",rest),el("div","sub","Table "+tbl));w.append(t,btn("Bell",bell,true));h.append(w);r.append(h);
 var m=el("main","wrap"),f=el("div","circles");[{id:"all",name:"All"}].concat(menu.categories).forEach(function(x){var b=el("button","circ"+(cat===x.id?" on":""));if(x.image_url){var im=el("img","cimg");im.src=x.image_url;im.alt="";b.append(im)}else b.append(el("span","cimg ph",x.name.charAt(0).toUpperCase()));b.append(el("span","",x.name));b.addEventListener("click",function(){cat=x.id;draw()});f.append(b)});
 var vl=el("label","chk"),vi=el("input");vi.type="checkbox";vi.checked=veg;vi.addEventListener("change",function(){veg=vi.checked;draw()});vl.append(vi,document.createTextNode("Veg only"));m.append(f,vl);
 var list=menu.items.filter(function(i){return(cat==="all"||i.category_id===cat)&&(!veg||i.is_veg)});
 if(!list.length)m.append(el("p","","No dishes here."));
 list.forEach(function(i){var c2=el("div","dish"),a=el("div");a.append(el("span","dot "+(i.is_veg?"v":"n")),el("b","",i.name));if(i.description)a.append(el("p","sub",i.description));a.append(el("div","",money(i.price)));
  var q=cart[i.id]?cart[i.id].q:0,b;
  if(q){b=el("div","step");b.append(btn("-",function(){setQ(i,-1)},true),el("span","",String(q)),btn("+",function(){setQ(i,1)}))}else b=btn("Add",function(){setQ(i,1)},true);
  if(i.image_url){var di=el("img","dimg");di.src=i.image_url;di.alt=i.name;c2.append(di)}c2.append(a,b);m.append(c2)});r.append(m);
 if(count()){var cb=el("div","cartbar"),w2=el("div","wrap bar");w2.append(el("span","",count()+" items, "+money(total())),btn("View cart",review));cb.append(w2);r.append(cb)}}
function review(){var n=[],lines=el("div");for(var k in cart){(function(x){var p=el("div","bar");p.append(el("span","",x.i.name),el("span","",money(x.i.price*x.q)));lines.append(p)})(cart[k])}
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
  if(r.error){if(gone(r.error)){$("dlg").close();return}toast(r.error.message.indexOf("no longer available")>-1?"An item is no longer available. Please review your cart.":"Could not place the order. Please try again.");return}
  try{localStorage.setItem("mguest",JSON.stringify({name:nm.value.trim(),phone:ph.value.trim()}))}catch(e){}
  cart={};okey=null;$("dlg").close();draw();toast("Order sent. Please wait.")})])}
var ST={placed:"Sent to the restaurant",confirmed:"Accepted",preparing:"Being prepared",ready:"Ready",served:"Served",cancelled:"Cancelled"};
async function bell(){var w=btn("Call waiter",async function(){var r=await sb.rpc("call_service",{p_session:sid,p_device:dev,p_kind:"waiter"});toast(r.error?"Please try again.":"A waiter is on the way.");$("dlg").close()});
 dlg("Need help?",[w,el("br"),el("br"),btn("View bill",bill,true)])}
async function bill(){var r=await sb.rpc("customer_bill",{p_session:sid,p_device:dev});if(r.error){toast("Could not load the bill.");return}var b=r.data;
 if(!b.items.length){dlg("Bill",[el("p","","You have not ordered yet. Place an order first.")]);return}
 var n=[];b.items.forEach(function(i){var p=el("div","bar");p.append(el("span","",i.qty+" x "+i.name),el("span","",money(i.qty*i.price)));n.push(p)});
 var tt=Number(b.subtotal)+Number(b.service)+Number(b.gst);
 n.push(el("p","","Subtotal "+money(b.subtotal)),el("p","","Service charge "+money(b.service)),el("p","","GST "+money(b.gst)),el("h3","","Total "+money(tt)));
 b.orders.forEach(function(o){n.push(el("p","sub",(ST[o.status]||o.status)))});
 n.push(row2(btn("Order more",function(){$("dlg").close()},true),btn(b.status==="bill_requested"?"Bill requested":"Request bill",async function(){var q=await sb.rpc("call_service",{p_session:sid,p_device:dev,p_kind:"bill"});toast(q.error?"Please try again.":"The manager has been told. Please wait.");$("dlg").close()})));dlg("Your bill",n)}
function row2(){var d=el("div","row2");[].slice.call(arguments).forEach(function(b){d.append(b)});return d}
start();
})();
