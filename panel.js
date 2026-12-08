(function(){
var c=window.MENUARA,sb=supabase.createClient(c.url,c.key),T,S,tab="live",step=1,timer;
function $(i){return document.getElementById(i)}
function el(t,k,x){var e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e}
function note(t,ok){var n=$("note");n.textContent=t;n.className="msg show "+(ok?"ok":"err");setTimeout(function(){n.className="msg"},4500)}
function btn(t,f,alt){var b=el("button","btn sm"+(alt?" alt":""),t);b.type="button";b.addEventListener("click",f);return b}
function inp(type,val,ph){var i=el("input");i.type=type;if(val!=null)i.value=val;if(ph)i.placeholder=ph;return i}
function nsel(o,val){var s=el("select");o.forEach(function(x){var p=el("option","",x[1]);p.value=x[0];s.append(p)});s.value=val;return s}
function choice(o,val){var d=el("div","choice"),bs=[];d._v=val;o.forEach(function(x){var b=el("button","optb"+(x[0]===val?" on":""),x[1]);b.type="button";b.addEventListener("click",function(){if(d._v===x[0])return;d._v=x[0];bs.forEach(function(z,i){z.classList.toggle("on",o[i][0]===x[0])});d.dispatchEvent(new Event("change"))});bs.push(b);d.append(b)});Object.defineProperty(d,"value",{get:function(){return d._v},set:function(v){d._v=v;bs.forEach(function(z,i){z.classList.toggle("on",o[i][0]===v)})}});d.options=o;return d}
function sel(o,val){return o.length<=4?choice(o,val):nsel(o,val)}
function tagPick(have){var d=el("div","tagpick"),cur=(have||[]).slice();(S.dish_tags||[]).forEach(function(g){var b=el("button","optb"+(cur.indexOf(g)>-1?" on":""),g);b.type="button";b.addEventListener("click",function(){var i=cur.indexOf(g);if(i>-1)cur.splice(i,1);else cur.push(g);b.classList.toggle("on")});d.append(b)});d.get=function(){return cur};return d}
var SEQ=0,CURV=null;
function VW(){if(CURV)return CURV;var r=$("view");r.textContent="";return r}
async function paint(fn){var id=++SEQ,buf=document.createElement("div");CURV=buf;var pr;try{pr=fn()}finally{CURV=null}await pr;if(id===SEQ){var real=$("view");real.replaceChildren.apply(real,[].slice.call(buf.childNodes))}}
function fld(l,i){var w=el("div");w.append(el("label","",l),i);return w}
function row(){var r=el("div","row2");[].slice.call(arguments).forEach(function(b){r.append(b)});return r}
function money(n){return "Rs "+Number(n).toFixed(2)}
function r2(x){return Math.round(x*100)/100}
function rnd(){var a=new Uint8Array(18);crypto.getRandomValues(a);return Array.from(a,function(b){return b.toString(16).padStart(2,"0")}).join("")}
function dlg(t,nodes){$("dt").textContent=t;var b=$("db");b.textContent="";nodes.forEach(function(n){b.append(n)});if(!$("dlg").open)$("dlg").showModal()}
$("dx").addEventListener("click",function(){$("dlg").close()});
$("out").addEventListener("click",async function(){await sb.auth.signOut();location.reload()});
$("login-form").addEventListener("submit",async function(e){e.preventDefault();var f=e.target;
 var r=await sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value});
 if(r.error){note("Email or password is not correct.",false);return}enter()});
async function enter(){
 var uid=(await sb.auth.getSession()).data.session.user.id;
 var q=await sb.from("memberships").select("role,tenants(id,name,business_type,status,subscription_ends_at)").eq("is_active",true).eq("user_id",uid);
 var m=q.data&&q.data[0];
 if(!m){await sb.auth.signOut();note("This account has no restaurant. Super admins use the /hq page. Sign in with a restaurant account here.",false);return}
 T=m.tenants;T.role=m.role;
 if(T.status==="pending"){await sb.auth.signOut();note("Your request is waiting for approval. We will contact you by email.",false);return}
 if(T.status!=="active"||new Date(T.subscription_ends_at)<new Date()){await sb.auth.signOut();note("This account is not active. Please contact Menuara to renew.",false);return}
 if(["owner","general_manager","manager","captain","kitchen","receptionist"].indexOf(T.role)<0){await sb.auth.signOut();note("Your role does not have access to this panel.",false);return}
 S=(await sb.from("tenant_settings").select("*").eq("tenant_id",T.id).single()).data;
 $("login").hidden=true;$("app").hidden=false;$("out").hidden=false;$("who").textContent=(T.role||"").replace("_"," ");
 loadMap().then(function(){
  sb.channel("rt-o").on("postgres_changes",{event:"INSERT",schema:"public",table:"orders"},function(p){if(p.new.source==="qr"){beep("order");alertBar("New order, table "+lab(p.new.table_id),"live")}refresh()}).on("postgres_changes",{event:"UPDATE",schema:"public",table:"orders"},refresh).subscribe();
  sb.channel("rt-s").on("postgres_changes",{event:"INSERT",schema:"public",table:"service_calls"},function(p){var b=p.new.kind==="bill";beep(b?"bill":"waiter");alertBar("Table "+lab(p.new.table_id)+": "+KL[p.new.kind],"live");refresh()}).on("postgres_changes",{event:"UPDATE",schema:"public",table:"service_calls"},refresh).subscribe();
  sb.channel("rt-p").on("postgres_changes",{event:"INSERT",schema:"public",table:"payments"},function(q){var n=q.new||{};if(n.source==="customer"){beep("bill");alertBar("Table "+(n.table_label||"?")+": payment requested, "+money(n.total),"live")}refresh()}).subscribe();
  sb.channel("rt-i").on("postgres_changes",{event:"*",schema:"public",table:"inv_transfers"},function(p){var n=p.new||{};
   if(n.to_tenant===T.id&&n.status==="dispatched"){beep("order");alertBar("Supplies are on the way or delivered. Please confirm when received.","inventory")}
   if(n.from_tenant===T.id&&n.status==="received")alertBar("An outlet confirmed it received your supplies.","inventory");
   if(n.from_tenant===T.id&&n.status==="requested"){beep("waiter");alertBar("An outlet asked for supplies.","inventory")}
   if(tab==="inventory")inventory()}).subscribe();
  sb.channel("rt-t").on("postgres_changes",{event:"*",schema:"public",table:"dining_tables"},function(){loadMap();refresh()}).subscribe()});
 timer=setInterval(function(){autoServe();if(tab==="live"||tab==="kitchen")refresh()},30000);
 await loadAccess();(S.setup_done||T.role!=="owner")?dash():wiz()}
var RT=null;
function refresh(){clearTimeout(RT);RT=setTimeout(function(){if(!S.setup_done)return;var f={live:live,kitchen:kitchen,tables:tables,waitlist:waitlist}[tab];if(f)f()},250)}
var KL={waiter:"Waiter called",water:"Water requested",cutlery:"Cutlery requested",bill:"Bill requested"},AC=null,soundOn=true,tmap={};try{soundOn=localStorage.getItem("snd")!=="off"}catch(e){}
document.addEventListener("click",function(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume()});
function tone(f,t0,d){if(!AC)return;var o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t0;o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0.0001,n);g.gain.exponentialRampToValueAtTime(0.45,n+0.02);g.gain.exponentialRampToValueAtTime(0.0001,n+d);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+d+0.05)}
function beep(k){if(!soundOn)return;if(k==="order"){tone(660,0,.18);tone(880,.2,.3)}else if(k==="waiter"){tone(1175,0,.12);tone(1175,.18,.12);tone(1175,.36,.12)}else{tone(523,0,.2);tone(392,.25,.35)}}
function setSnd(){var s=$("snd").querySelector("span");(s||$("snd")).textContent=soundOn?"Sound on":"Sound off"}setSnd();
$("snd").addEventListener("click",function(){soundOn=!soundOn;try{localStorage.setItem("snd",soundOn?"on":"off")}catch(e){}setSnd();beep("order")});
var NOTES=[],unread=0,SUP="";
function bcount(){var b=$("bcnt");b.textContent=unread>9?"9+":String(unread);b.hidden=!unread}
function goTab(go){if(!go||!T||!S||!S.setup_done)return;tab=go;if($("dlg").open)$("dlg").close();dash()}
function alertBar(t,go){NOTES.unshift({t:t,at:new Date(),go:go});NOTES=NOTES.slice(0,40);unread++;bcount();var a=$("alerts"),d=el("div","alert clickable");d.append(el("span","",t),btn("Close",function(){d.remove()},true));d.addEventListener("click",function(e){if(e.target.closest("button"))return;d.remove();goTab(go)});a.prepend(d);setTimeout(function(){d.remove()},20000)}
async function loadMap(){var d=(await sb.from("dining_tables").select("id,label").eq("tenant_id",T.id)).data||[];tmap={};d.forEach(function(x){tmap[x.id]=x.label})}
function lab(id){return tmap[id]||"?"}
async function autoServe(){sb.rpc("cleanup_sessions",{p_tenant:T.id});if(S.flow_mode!=="simple")return;var cut=new Date(Date.now()-(S.auto_served_minutes||10)*60000).toISOString();await sb.from("orders").update({status:"served"}).eq("tenant_id",T.id).eq("status","ready").lt("status_changed_at",cut)}
/* setup wizard */
function nav(box,back,next){box.append(el("br"),row(back?btn("Back",back,true):el("span"),btn("Next",next)))}
function fileField(label){var w=el("div"),f=el("input");f.type="file";f.accept="image/jpeg,image/png,image/webp,image/gif";var pv=el("img","thumb");pv.hidden=true;pv.alt="Selected image preview";
 f.addEventListener("change",function(){var x=f.files[0];if(!x){pv.hidden=true;return}if(x.size>10485760||["image/jpeg","image/png","image/webp","image/gif"].indexOf(x.type)<0){note("Use a JPG, PNG, WebP or GIF under 10 MB.",false);f.value="";pv.hidden=true;return}pv.src=URL.createObjectURL(x);pv.hidden=false});
 w.append(el("label","",label),f,pv);w.file=function(){return f.files[0]||null};return w}
async function upload(file){if(!file)return null;var ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,5)||"jpg",p=T.id+"/"+rnd()+"."+ext;
 var r=await sb.storage.from("menu-images").upload(p,file,{contentType:file.type,cacheControl:"3600"});if(r.error)throw new Error("Image upload failed ("+r.error.message+")");return sb.storage.from("menu-images").getPublicUrl(p).data.publicUrl}
function thumb(u,alt){var i=el("img","thumb");i.src=u;i.alt=alt;return i}
function previewMenu(cs,it){var d=el("div","pvmenu"),r=el("div","circles");cs.forEach(function(x){var c2=el("div","circ");c2.append(x.image_url?thumb(x.image_url,x.name):el("span","ph",x.name.charAt(0).toUpperCase()),el("span","",x.name));r.append(c2)});d.append(r);
 it.forEach(function(x){var p=el("div","dishp");if(x.image_url)p.append(thumb(x.image_url,x.name));var t=el("div");t.append(el("b","",x.name),el("div","",money(x.price)+(x.is_veg?"  Veg":"  Non-veg")));p.append(t);d.append(p)});return d}
function dishForm(cs,done){var d=el("div"),ct=sel(cs.map(function(x){return[x.id,x.name]}),cs[0].id),n=inp("text","","Dish name"),p=inp("number","","Price"),v=sel([["true","Veg"],["false","Non-veg"]],"true"),ds=inp("text","","Short description (optional)"),tp=tagPick([]),ff=fileField("Dish image or GIF (optional)");
 d.append(fld("Category",ct),fld("Dish",n),fld("Price in rupees",p),fld("Description",ds),fld("Type",v),el("label","","Tags"),tp,ff,el("br"),btn("Add dish",async function(){
  if(!n.value.trim()||p.value===""||Number(p.value)<0){note("Enter a dish name and a price.",false);return}
  try{var u=await upload(ff.file());var r=await sb.from("menu_items").insert({tenant_id:T.id,category_id:ct.value,name:n.value.trim(),price:Number(p.value),is_veg:v.value==="true",description:ds.value.trim()||null,tags:tp.get(),image_url:u});if(r.error)throw r.error;note("Dish added: "+n.value.trim(),true);done()}
  catch(e){note("Could not add the dish: "+(e.message||"unknown error"),false)}}));return d}
function okUrl(u){return !u||/^https?:\/\//i.test(u)}
function setForm(done){var f=el("div","fgrid"),DT=S.dish_tags||["Spicy","Sweet","Jain","Bestseller","Chef special"],
 ad=inp("text",S.address||"","Street, area, city"),ph=inp("tel",S.public_phone||"","Optional"),ot=inp("time",(S.open_time||"09:00").slice(0,5)),ct=inp("time",(S.close_time||"23:00").slice(0,5)),oe=sel([["true","On"],["false","Off"]],String(S.ordering_enabled!==false)),
 gs=inp("text",S.gstin||"","GSTIN (optional)"),up=inp("text",S.upi_id||"","name@bank (optional)"),un=inp("text",S.upi_name||"","Name on UPI (optional)"),g=inp("number",S.gst_percent),sv=inp("number",S.service_charge_percent),
 k=sel([["none","Captain only"],["kds","Kitchen display"],["printer","Printer chits"]],S.kitchen_mode),cm=sel([["captain","Captain confirms"],["direct","Straight to kitchen"]],S.confirm_mode),mn=inp("number",S.auto_close_minutes),
 ap=sel([["true","Manager approves"],["false","No approval"]],String(S.require_payment_approval)),fm=sel([["simple","Simple"],["full","Full"]],S.flow_mode||"simple"),am=inp("number",S.auto_served_minutes||10),
 bc=inp("color",S.brand_colour||"#215C48"),lf=fileField("Restaurant logo (optional)"),ig=inp("url",S.instagram_url||"","https://instagram.com/yourpage"),wb=inp("url",S.website_url||"","https://yourwebsite.com"),gr=inp("url",S.google_review_url||"","Google review link"),tg=inp("text",DT.join(", "),"Spicy, Sweet, Jain");
 f.append(fld("Address shown to guests",ad),fld("Phone shown to guests",ph),fld("Opens (India time)",ot),fld("Closes (India time)",ct),fld("Table ordering",oe),fld("GSTIN on bills",gs),fld("UPI ID for guests",up),fld("UPI account name",un),fld("GST percent",g),fld("Service charge percent",sv),fld("Kitchen",k),fld("New orders",cm),fld("Close an empty table after (minutes)",mn),fld("Payment",ap),fld("Order steps",fm),fld("Served after ready (minutes)",am),fld("Menu accent colour",bc),lf,fld("Instagram link",ig),fld("Website",wb),fld("Google review link",gr),fld("Dish tags (separated by commas)",tg),btn("Save",async function(){
  if(!okUrl(ig.value.trim())||!okUrl(wb.value.trim())||!okUrl(gr.value.trim())){note("Links must start with https://",false);return}
  var tags=tg.value.split(",").map(function(z){return z.trim()}).filter(Boolean).filter(function(z,i,a){return a.indexOf(z)===i}).slice(0,24);
  var v={gst_percent:Number(g.value),service_charge_percent:Number(sv.value),kitchen_mode:k.value,confirm_mode:cm.value,auto_close_minutes:parseInt(mn.value,10),require_payment_approval:ap.value==="true",flow_mode:fm.value,auto_served_minutes:parseInt(am.value,10),address:ad.value.trim()||null,gstin:gs.value.trim()||null,upi_id:up.value.trim()||null,upi_name:un.value.trim()||null,open_time:ot.value||null,close_time:ct.value||null,public_phone:ph.value.trim()||null,ordering_enabled:oe.value==="true",instagram_url:ig.value.trim()||null,website_url:wb.value.trim()||null,google_review_url:gr.value.trim()||null,dish_tags:tags.length?tags:DT};
  try{var lu=await upload(lf.file());if(lu)v.logo_url=lu}catch(e){note("Logo upload failed: "+e.message,false);return}v.brand_colour=bc.value;
  var r=await sb.from("tenant_settings").update(v).eq("tenant_id",T.id);if(r.error){note("Could not save: "+r.error.message,false);return}Object.assign(S,v);renderChip();note("Saved.",true);done&&done()}));return f}
async function wiz(){var v=VW();$("ptitle").textContent="Set up your restaurant";$("psub").textContent="A few quick steps, then you are ready for service";$("tabs").textContent="";var box=el("div","card");box.append(el("h2","","Setup, step "+step+" of 5"));v.append(box);
 if(step===1){var n=inp("text",T.name);box.append(fld("Business name",n),el("p","","Business type: "+T.business_type));
  nav(box,null,async function(){var r=await sb.from("tenants").update({name:n.value.trim()}).eq("id",T.id);if(r.error){note("Could not save.",false);return}T.name=n.value.trim();renderChip();step=2;wiz()})}
 else if(step===2){var cs=(await sb.from("categories").select("*").eq("tenant_id",T.id).order("sort")).data||[],it=(await sb.from("menu_items").select("*").eq("tenant_id",T.id).order("created_at")).data||[];
  box.append(el("h3","","Categories"));
  cs.forEach(function(x){var p=el("div","rowitem");if(x.image_url)p.append(thumb(x.image_url,x.name));p.append(el("span","",x.name),btn("Remove",async function(){if(!confirm("Remove "+x.name+" and its dishes?"))return;var r=await sb.from("categories").delete().eq("id",x.id);if(r.error)note(r.error.message,false);else{note("Category removed.",true);wiz()}},true));box.append(p)});
  var cn=inp("text","","New category, for example Starters"),cf=fileField("Category image or GIF (optional)");
  box.append(cn,cf,el("br"),btn("Add category",async function(){var nm=cn.value.trim();if(!nm){note("Type a category name first.",false);return}
   try{var u=await upload(cf.file());var r=await sb.from("categories").insert({tenant_id:T.id,name:nm,sort:cs.length,image_url:u});if(r.error)throw r.error;note("Category added: "+nm,true);wiz()}catch(e){note("Could not add the category: "+(e.message||"unknown error"),false)}}));
  if(cs.length){box.append(el("h3","","Dishes"),dishForm(cs,wiz));it.forEach(function(x){var p=el("div","rowitem");if(x.image_url)p.append(thumb(x.image_url,x.name));p.append(el("span","",x.name+", "+money(x.price)+", "+(x.is_veg?"Veg":"Non-veg")),btn("Remove",async function(){var r=await sb.from("menu_items").delete().eq("id",x.id);if(r.error)note(r.error.message,false);else{note("Dish removed.",true);wiz()}},true));box.append(p)})}
  if(cs.length)box.append(el("h3","","How customers will see it"),previewMenu(cs,it));
  nav(box,function(){step=1;wiz()},function(){if(cn.value.trim()){note("You typed a category but did not press Add category.",false);return}if(!cs.length||!it.length){note("Add at least one category and one dish.",false);return}step=3;wiz()})}
 else if(step===3){var ex=(await sb.from("dining_tables").select("label").eq("tenant_id",T.id)).data||[],n=inp("number",ex.length||8);
  box.append(el("p","","How many tables need a QR code? Use 0 if you only bill at the counter."),fld("Number of tables",n));
  nav(box,function(){step=2;wiz()},async function(){var k=parseInt(n.value,10);if(isNaN(k)||k<0||k>200){note("Enter a number from 0 to 200.",false);return}
   var rows=[];for(var i=1;i<=k;i++)rows.push({tenant_id:T.id,label:String(i)});
   if(rows.length){var r=await sb.from("dining_tables").upsert(rows,{onConflict:"tenant_id,label",ignoreDuplicates:true});if(r.error){note("Could not create tables.",false);return}}step=4;wiz()})}
 else if(step===4){box.append(setForm(null));nav(box,function(){step=3;wiz()},function(){step=5;wiz()})}
 else{var cs=(await sb.from("categories").select("*").eq("tenant_id",T.id).order("sort")).data||[],it=(await sb.from("menu_items").select("*").eq("tenant_id",T.id)).data||[];
  box.append(el("h3","","Menu preview"),previewMenu(cs,it));
  var sub=it.slice(0,2).reduce(function(a,i){return a+Number(i.price)},0),sv=r2(sub*S.service_charge_percent/100),g=r2((sub+sv)*S.gst_percent/100);
  box.append(el("h3","","Bill preview"),el("p","","Subtotal "+money(sub)),el("p","","Service charge "+money(sv)),el("p","","GST "+money(g)),el("b","","Total "+money(sub+sv+g)));
  nav(box,function(){step=4;wiz()},async function(){var r=await sb.from("tenant_settings").update({setup_done:true}).eq("tenant_id",T.id);if(r.error){note("Could not finish setup.",false);return}S.setup_done=true;dash()})}}
/* dashboard */
var NAV=[["OPERATIONS",[["live","Dashboard","grid","Live operations at a glance"],["kitchen","Kitchen display","chef","Orders by stage for the kitchen"],["tables","Tables and QR","qr","Table status, QR codes and quick actions"],["waitlist","Waitlist","clock","Guests waiting for a table"],["reservations","Reservations","calendar","Bookings by date"]]],["MENU",[["menu","Menu and dishes","utensils","Dishes, photos and availability"],["inventory","Inventory","box","Stock, wastage and outlet supplies"]]],["BUSINESS",[["customers","Customers","users","Guests who ordered with a phone number"],["coupons","Coupons","bill","Discount codes for guests"],["analytics","Analytics","chart","Sales, busy hours and top dishes"]]],["MANAGEMENT",[["history","Order history","history","Your latest orders"],["staff","Staff","users","Team, invites, passwords and access"],["settings","Settings","gear","Billing, hours, kitchen and appearance"]]]],HOTEL=["HOTEL",[["rooms","Rooms","bed","Room status board"],["bookings","Bookings","calendar","Reservations, check in and guest bills"]]];
function dash(){var t=$("tabs");t.textContent="";var cur,flat=[],nav=T.business_type==="hotel"?[NAV[0],HOTEL].concat(NAV.slice(1)):NAV;
 nav.forEach(function(g){var items=g[1].filter(function(x){return can(x[0])});if(!items.length)return;t.append(el("div","ng",g[0]));items.forEach(function(x){flat.push(x);var b=el("button","nv"+(x[0]===tab?" on":""));b.type="button";b.append(mIcon(x[2]),el("span","",x[1]));if(x[0]===tab)cur=x;b.addEventListener("click",function(){tab=x[0];dash()});t.append(b)})});
 if(!cur){if(!flat.length){note("No pages are available for your role.",false);return}tab=flat[0][0];return dash()}
 $("ptitle").textContent=cur[1];$("psub").textContent=cur[3];
 var v=$("view");v.classList.remove("enter");void v.offsetWidth;v.classList.add("enter");
 ({live:live,kitchen:kitchen,tables:tables,waitlist:waitlist,reservations:reservations,menu:menu,inventory:inventory,customers:customers,coupons:coupons,analytics:analytics,history:orderHistory,staff:staff,settings:settingsPage,rooms:rooms,bookings:bookings})[tab]()}
async function live_raw(){var v=VW();sb.rpc("cleanup_sessions",{p_tenant:T.id});
 var tb=(await sb.from("dining_tables").select("id,label,status").eq("tenant_id",T.id).in("status",["occupied","bill_requested"])).data||[];
 var o=(await sb.from("orders").select("id,status,created_at,table_id,order_items(name,qty,unit_price),table_sessions!inner(status)").eq("tenant_id",T.id).in("table_sessions.status",["open","ordering","bill_requested"]).order("created_at")).data||[];
 var sc=(await sb.from("service_calls").select("id,kind,table_id").eq("tenant_id",T.id).eq("status","open")).data||[],pq=(await sb.from("payments").select("table_id,total,method").eq("tenant_id",T.id).eq("status","requested")).data||[];
 await dashKpi(v,tb,o);tb.sort(function(a,b){return a.label.localeCompare(b.label,undefined,{numeric:true})});
 if(!tb.length){v.append(emptyState("No live orders right now","New table orders appear here automatically."));return}
 var g=el("div","tiles2");
 tb.forEach(function(t){var os=o.filter(function(x){return x.table_id===t.id&&x.status!=="cancelled"}),cl=sc.filter(function(z){return z.table_id===t.id}),pp=pq.filter(function(z){return z.table_id===t.id}),sub=0,lines=[],c2=el("button","tile2 "+t.status);c2.type="button";
  os.forEach(function(x){x.order_items.forEach(function(i){sub+=i.qty*i.unit_price;lines.push(i.qty+" x "+i.name)})});
  var mins=os.length?Math.max(0,Math.round((Date.now()-new Date(os[0].created_at))/60000)):0,hd=el("div","t2h");hd.append(el("b","t2n","Table "+t.label),el("span","chip2",t.status==="bill_requested"?"bill requested":mins+" min"));
  var bd=el("div","t2b");lines.slice(0,4).forEach(function(l){bd.append(el("div","t2l",l))});if(lines.length>4)bd.append(el("div","t2l sub","+"+(lines.length-4)+" more"));if(!lines.length)bd.append(el("div","t2l sub","No orders yet"));
  var sv=r2(sub*S.service_charge_percent/100),gs2=r2((sub+sv)*S.gst_percent/100),ft=el("div","t2f"),al=el("div","achips");ft.append(el("div","t2t",money(r2(sub+sv+gs2))));
  cl.forEach(function(z){al.append(el("span","achip "+z.kind,KL[z.kind]))});pp.forEach(function(z){al.append(el("span","achip pay","Payment "+money(z.total)))});ft.append(al);
  c2.append(hd,bd,ft);c2.addEventListener("click",function(){tableDrawer(t)});g.append(c2)});
 v.append(g)}
async function tableDrawer(t){
 var os=(await sb.from("orders").select("id,status,created_at,note,guest_name,guest_phone,order_items(name,qty,unit_price),table_sessions!inner(status)").eq("table_id",t.id).in("table_sessions.status",["open","ordering","bill_requested"]).order("created_at")).data||[],cl=(await sb.from("service_calls").select("id,kind").eq("table_id",t.id).eq("status","open")).data||[],pp=(await sb.from("payments").select("id,total,method").eq("table_id",t.id).eq("status","requested")).data||[];
 var n=[],sub=0,first=os[0],mins=first?Math.max(0,Math.round((Date.now()-new Date(first.created_at))/60000)):0,gu=os.filter(function(x){return x.guest_name||x.guest_phone})[0];
 n.push(el("p","sub","Seated "+mins+" min"+(gu?", "+[gu.guest_name,gu.guest_phone].filter(Boolean).join(", "):"")));
 cl.forEach(function(z){var a=el("div","alert");a.append(el("b","",KL[z.kind]+"  "),btn("Done",async function(){await sb.from("service_calls").update({status:"done"}).eq("id",z.id);tableDrawer(t);refresh()},true));n.push(a)});
 pp.forEach(function(z){var a=el("div","alert");a.append(el("b","","Payment requested: "+money(z.total)+" by "+z.method.toUpperCase()+"  "),btn("Review",function(){settle(t)}));n.push(a)});
 os.forEach(function(x){var b=el("div","ord");b.append(el("span","badge "+(x.status==="placed"?"pending":x.status==="cancelled"?"rejected":"active"),x.status==="placed"?"needs confirmation":x.status));
  x.order_items.forEach(function(i){b.append(el("p","",i.qty+" x "+i.name));if(x.status!=="cancelled")sub+=i.qty*i.unit_price});if(x.note)b.append(el("p","sub","Note: "+x.note));
  if(x.status==="placed")b.append(row(btn("Confirm order",async function(){var r=await sb.from("orders").update({status:"confirmed"}).eq("id",x.id);if(r.error)note(r.error.message,false);else{tableDrawer(t);refresh()}}),btn("Reject",async function(){await sb.from("orders").update({status:"cancelled"}).eq("id",x.id);tableDrawer(t);refresh()},true)));n.push(b)});
 var sv=r2(sub*S.service_charge_percent/100),gs2=r2((sub+sv)*S.gst_percent/100);n.push(el("h3","","Total "+money(r2(sub+sv+gs2))),el("br"),row(btn("Add items",function(){addItems(t)},true),btn("Bill and settle",function(){settle(t)})));
 dlg("Table "+t.label,n)}
async function addItems(t){var cs=(await sb.from("categories").select("id,name").eq("tenant_id",T.id).eq("is_active",true).order("sort")).data||[],it=(await sb.from("menu_items").select("id,category_id,name,price,image_url,is_featured").eq("tenant_id",T.id).eq("is_available",true)).data||[],cart={},cur="all",box=el("div"),head=el("div"),list=el("div","flist"),foot=el("div"),si=inp("search","","Search dishes"),chips=el("div","circles");box.append(head,list,foot);head.append(si,chips);
 function chipsDraw(){chips.textContent="";[{id:"all",name:"All"},{id:"fav",name:"Specials"}].concat(cs).forEach(function(c3){var b=el("button","cchip"+(cur===c3.id?" on":""),c3.name);b.type="button";b.addEventListener("click",function(){cur=c3.id;chipsDraw();listDraw()});chips.append(b)})}
 function footDraw(){foot.textContent="";var n=Object.keys(cart).reduce(function(a,k){return a+cart[k]},0);foot.append(el("br"),btn("Send order ("+n+" items)",async function(){if(!n){note("Pick at least one dish.",false);return}var items2=Object.keys(cart).filter(function(k){return cart[k]>0}).map(function(k){return{item_id:k,qty:cart[k]}});var r=await sb.rpc("staff_place_order",{p_table:t.id,p_items:items2,p_note:null});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Order added to table "+t.label+".",true);refresh()}))}
 function listDraw(){list.textContent="";var s=si.value.trim().toLowerCase();it.filter(function(i){return(cur==="all"||(cur==="fav"?i.is_featured:i.category_id===cur))&&(!s||i.name.toLowerCase().indexOf(s)>-1)}).forEach(function(i){var r=el("div","rowitem");if(i.image_url)r.append(thumb(i.image_url,i.name));r.append(el("span","",i.name+", "+money(i.price)));var q2=el("span","",String(cart[i.id]||0)),s2=el("div","step");s2.append(btn("-",function(){cart[i.id]=Math.max(0,(cart[i.id]||0)-1);q2.textContent=String(cart[i.id]);footDraw()},true),q2,btn("+",function(){cart[i.id]=(cart[i.id]||0)+1;q2.textContent=String(cart[i.id]);footDraw()}));r.append(s2);list.append(r)});if(!list.children.length)list.append(el("p","sub","No dishes found."))}
 si.addEventListener("input",listDraw);chipsDraw();listDraw();footDraw();dlg("Add items, table "+t.label,[box])}
async function billOf(tid){var ss=(await sb.from("table_sessions").select("id").eq("table_id",tid).in("status",["open","ordering","bill_requested"])).data||[],sub=0,items={};
 if(ss.length){var oi=(await sb.from("order_items").select("name,qty,unit_price,orders!inner(status,session_id)").in("orders.session_id",ss.map(function(x){return x.id})).neq("orders.status","cancelled")).data||[];oi.forEach(function(x){sub+=x.qty*x.unit_price;var k=x.name+"|"+x.unit_price;items[k]=items[k]||{name:x.name,qty:0,price:x.unit_price};items[k].qty+=x.qty})}
 var sv=r2(sub*S.service_charge_percent/100),g=r2((sub+sv)*S.gst_percent/100);return{sub:sub,sv:sv,g:g,t:r2(sub+sv+g),items:Object.keys(items).map(function(k){return items[k]})}}
function billCard(t,b){var r=el("div","rcpt");r.append(el("div","rh",(T.name||"").toUpperCase()));if(S.address)r.append(el("div","rs",S.address));if(S.public_phone)r.append(el("div","rs","Phone: "+S.public_phone));if(S.gstin)r.append(el("div","rs","GSTIN: "+S.gstin));
 r.append(el("div","rd"),el("div","rs","Table "+t.label+"   "+new Date().toLocaleString("en-IN")),el("div","rd"));
 var hd=el("div","rrow rhead");hd.append(el("span","","ITEM"),el("span","","QTY"),el("span","","AMOUNT"));r.append(hd);
 (b.items||[]).forEach(function(i){var w=el("div","rrow");w.append(el("span","",i.name),el("span","",String(i.qty)),el("span","",money(i.qty*i.price)));r.append(w)});r.append(el("div","rd"));
 function tl(a,c,s){var w=el("div","rrow2"+(s?" rtot":""));w.append(el("span","",a),el("span","",c));r.append(w)}
 tl("Subtotal",money(b.sub));if(b.sv>0)tl("Service charge ("+S.service_charge_percent+"%)",money(b.sv));tl("GST ("+S.gst_percent+"%)",money(b.g));r.append(el("div","rd"));tl("TOTAL",money(b.t),true);r.append(el("div","rs","Thank you. Please visit again."));return r}
var flsel="all";
async function tables_raw(){var v=VW();await sb.rpc("cleanup_sessions",{p_tenant:T.id});
 var d=(await sb.from("dining_tables").select("*").eq("tenant_id",T.id)).data||[],ss=(await sb.from("table_sessions").select("table_id,opened_at").eq("tenant_id",T.id).in("status",["open","ordering","bill_requested"])).data||[],sm={};ss.forEach(function(x){sm[x.table_id]=x.opened_at});
 d.sort(function(a,b){return a.label.localeCompare(b.label,undefined,{numeric:true})});
 var bar=el("div","tools");bar.append(el("span","sub","Manage dining sections, live session QR codes and table statuses."),row(btn("Book table",function(){resForm(d)},true),btn("Waitlist",function(){tab="waitlist";dash()},true),btn("Add table",addTable)));v.append(bar);
 if(!d.length){v.append(emptyState("No tables yet","Use Add table to create your first table and its QR code."));return}
 var cnt=function(s){return d.filter(function(x){return s==="occupied"?(x.status==="occupied"||x.status==="bill_requested"):x.status===s}).length},sg=el("div","sumgrid");
 [["Available","av","available"],["Occupied","oc","occupied"],["Reserved","rs","reserved"],["Cleaning","cl","cleaning"]].forEach(function(x){var s2=el("div","sum "+x[1]);s2.append(el("span","kl",x[0]),el("b","",String(cnt(x[2]))),el("span","ks","of "+d.length+" tables"));sg.append(s2)});v.append(sg);
 var oc=cnt("occupied"),pc=Math.round(oc/d.length*100),o2=el("div","card occ");o2.append(el("b","","Overall floor occupancy"),el("span","sub",oc+" of "+d.length+" tables occupied ("+pc+"%)"));var br=el("div","bar2"),fi=el("i");fi.style.width=pc+"%";br.append(fi);o2.append(br);v.append(el("br"),o2);
 var kr=el("div","keyrow card");kr.append(el("span","kl","STATUS KEY"));[["#047857","Available"],["#B45309","Occupied"],["#4F46E5","Reserved"],["#6B7280","Cleaning"]].forEach(function(k){var c3=el("span","key"),i2=el("i");i2.style.background=k[0];c3.append(i2,document.createTextNode(k[1]));kr.append(c3)});v.append(el("br"),kr);
 var fls=[];d.forEach(function(x){if(fls.indexOf(x.floor)<0)fls.push(x.floor)});var fb=el("div","floors");
 [["all","All floors ("+d.length+")"]].concat(fls.map(function(f){return[f,f+" ("+d.filter(function(x){return x.floor===f}).length+")"]})).forEach(function(f){var b=el("button","fl"+(flsel===f[0]?" on":""),f[1]);b.type="button";b.addEventListener("click",function(){flsel=f[0];tables()});fb.append(b)});v.append(el("br"),fb);
 fls.filter(function(f){return flsel==="all"||flsel===f}).forEach(function(f){var c3=el("div","card"),h=el("div","bar");h.append(el("b","kl",f.toUpperCase()),el("span","sub",d.filter(function(x){return x.floor===f}).length+" tables"));c3.append(h,el("br"));var g=el("div","tgrid");
  d.filter(function(x){return x.floor===f}).forEach(function(x){var t=el("div","ttile "+x.status);t.tabIndex=0;t.append(el("h3","",x.label),el("span","seat",x.seats+" seats"),el("span","chip2",x.status.replace("_"," ")+(sm[x.id]&&(x.status==="occupied"||x.status==="bill_requested")?", "+Math.max(0,Math.round((Date.now()-new Date(sm[x.id]))/60000))+" min":"")));t.addEventListener("click",function(){tableDlg(x,d)});g.append(t)});c3.append(g);v.append(el("br"),c3)})}
async function tableDlg(x,all){var a0=new Date();a0.setHours(0,0,0,0);
 var rs=(await sb.from("reservations").select("*").eq("table_id",x.id).eq("status","booked").gte("starts_at",a0.toISOString()).lt("starts_at",new Date(a0.getTime()+864e5).toISOString()).order("starts_at")).data||[],free=["available","reserved","cleaning"].indexOf(x.status)>-1;
 var st=el("div","bar");st.append(el("span","kl","CURRENT STATUS"),el("span","chip2",x.status.replace("_"," ")));
 var n=[el("p","sub",x.seats+" seats, "+x.floor),st,el("br"),btn("View and print QR code",function(){qr(x)},true),el("br"),el("br")];
 if(free)n.push(btn("Open session and seat guests",async function(){var r=await sb.rpc("staff_seat_table",{p_table:x.id});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Table "+x.label+" is now occupied.",true);tables()}),el("br"),el("br"));
 else n.push(btn("Bill and settle",function(){settle(x)}),el("br"),el("br"));
 n.push(el("div","kl","CHANGE STATUS"));var sr=el("div","row2");
 ["available","reserved","cleaning"].forEach(function(s){var b=btn(s.charAt(0).toUpperCase()+s.slice(1),async function(){var r=await sb.rpc("set_table_status",{p_table:x.id,p_status:s});if(r.error){note(r.error.message,false);return}$("dlg").close();tables()},x.status!==s);b.disabled=!free||x.status===s;sr.append(b)});n.push(sr,el("br"));
 var up=el("div","bar");up.append(el("span","kl","UPCOMING TODAY"),btn("Book",function(){$("dlg").close();resForm(all,x.id)},true));n.push(up);
 if(!rs.length)n.push(el("p","sub","No reservations for this table today."));rs.forEach(function(r){n.push(el("p","",new Date(r.starts_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})+"  "+r.name+", "+r.party_size+" guests"))});
 n.push(el("br"),btn("Delete table",async function(){if(!confirm("Delete table "+x.label+"? Its QR code will stop working."))return;var r=await sb.from("dining_tables").delete().eq("id",x.id);if(r.error)note(r.error.message,false);else{$("dlg").close();note("Table deleted.",true);tables()}},true));
 dlg("Table "+x.label+" quick actions",n)}
function addTable(){var l=inp("text","","For example T-A2"),s=inp("number","4"),f=inp("text","Ground floor");
 dlg("Add table",[fld("Table name",l),fld("Seats",s),fld("Floor or section",f),el("br"),btn("Add table",async function(){if(!l.value.trim()){note("Enter a table name.",false);return}
  var r=await sb.from("dining_tables").insert({tenant_id:T.id,label:l.value.trim(),seats:parseInt(s.value,10)||4,floor:f.value.trim()||"Ground floor"});
  if(r.error){note(r.error.message.indexOf("duplicate")>-1?"A table with this name already exists.":r.error.message,false);return}$("dlg").close();note("Table added.",true);loadMap();tables()})])}
function copy(t){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){note("Link copied.",true)},function(){note("Could not copy. Select the link and copy it.",false)})}else note("Copy is not available here.",false)}
function qr(t){var url=location.origin+"/m#"+t.qr_token,q=qrcode(0,"M");q.addData(url);q.make();var im=el("img","qrimg");im.src=q.createDataURL(8,2);im.alt="QR code for table "+t.label;
 var card=el("div","qrcard");card.append(el("div","qrn",T.name),el("div","sub","Scan to see the menu and order"),im,el("div","qrt","Table "+t.label));
 var u=el("div","urlbox");u.append(el("span","url",url));
 dlg("Table "+t.label+" QR code",[card,u,row(btn("Copy link",function(){copy(url)},true),btn("Open link",function(){window.open(url,"_blank","noopener")},true),btn("Print",function(){window.print()},true)),el("br"),btn("Make a new QR code",async function(){if(!confirm("The old QR code will stop working. Continue?"))return;var k=rnd(),r=await sb.from("dining_tables").update({qr_token:k}).eq("id",t.id);if(r.error)note("Could not change the QR code.",false);else{t.qr_token=k;qr(t)}},true)])}
async function settle(t){var b=await billOf(t.id),p=((await sb.from("payments").select("*").eq("table_id",t.id).eq("status","requested").order("created_at",{ascending:false}).limit(1)).data||[])[0],cps=(await sb.from("coupons").select("code").eq("tenant_id",T.id).eq("is_active",true)).data||[],n=[billCard(t,b)];
 var mt=choice([["cash","Cash"],["upi","UPI"],["card","Card"]].concat(!p&&T.business_type==="hotel"?[["room","Room"]]:[]),"");
 if(p){var bx=el("div","alert");bx.append(el("b","","Guest asked to pay "+money(p.total)+" by "+p.method.toUpperCase()+(Number(p.tip)>0?", tip "+money(p.tip):"")+(p.coupon_code?", coupon "+p.coupon_code:"")));
  var ap=btn("Approve payment",async function(){var r=await sb.rpc("decide_payment",{p_id:p.id,p_approve:true,p_method:mt.value});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Payment approved. Table "+t.label+" is free.",true);refresh()});ap.disabled=true;
  mt.addEventListener("change",function(){ap.disabled=!mt.value});
  n.push(el("br"),bx,el("p","sub","Choose how the guest actually paid (required), then approve."),mt,el("br"),row(ap,btn("Reject",async function(){var r=await sb.rpc("decide_payment",{p_id:p.id,p_approve:false,p_method:null});if(r.error)note(r.error.message,false);else{$("dlg").close();note("Payment rejected. The guest can try again.",true);refresh()}},true),btn("Print bill",function(){window.print()},true)));dlg("Table "+t.label+" payment",n);return}
 var tp=inp("number","0"),cp=inp("text","","Coupon code (optional)"),cc=el("div","tagpick"),bk=nsel([["","Choose guest"]],""),bw=fld("Guest room",bk);bw.hidden=true;
 cps.forEach(function(c3){var bb=el("button","optb",c3.code);bb.type="button";bb.addEventListener("click",function(){cp.value=c3.code});cc.append(bb)});
 if(T.business_type==="hotel"){var gl=(await sb.from("bookings").select("id,guest_name,rooms(number)").eq("tenant_id",T.id).eq("status","checked_in")).data||[];gl.forEach(function(g){var o=el("option","",g.guest_name+", room "+(g.rooms?g.rooms.number:"?"));o.value=g.id;bk.append(o)})}
 var rec=btn("Payment received, free the table",async function(){var r=await sb.rpc("record_payment",{p_table:t.id,p_method:mt.value,p_tip:Number(tp.value)||0,p_coupon:cp.value.trim()||null,p_booking:mt.value==="room"?(bk.value||null):null});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Payment recorded. Table "+t.label+" is free.",true);refresh()});rec.disabled=true;
 mt.addEventListener("change",function(){rec.disabled=!mt.value;bw.hidden=mt.value!=="room"});
 n.push(el("br"),el("p","sub","How did the guest pay? (required)"),mt,bw,fld("Tip (optional)",tp),fld("Coupon",cp),cps.length?cc:el("span"),el("br"),row(rec,btn("Print bill",function(){window.print()},true)));
 dlg("Table "+t.label+" bill",n)}
var mcat="all",mq="";
async function menu_raw(){var v=VW();
 var cs=(await sb.from("categories").select("*").eq("tenant_id",T.id).order("sort")).data||[],it=(await sb.from("menu_items").select("*").eq("tenant_id",T.id).order("created_at")).data||[];
 var bar=el("div","tools"),q=inp("search",mq,"Search dishes");q.className="grow";bar.append(q,row(btn("Manage categories",function(){catDlg()},true),btn("Add dish",function(){if(!cs.length){note("Add a category first.",false);catDlg(cs);return}dlg("Add dish",[dishForm(cs,function(){$("dlg").close();menu()})])})));v.append(bar);
 var chips=el("div","cchips");[{id:"all",name:"All"}].concat(cs).forEach(function(c3){var n=c3.id==="all"?it.length:it.filter(function(i){return i.category_id===c3.id}).length,b=el("button","cchip"+(mcat===c3.id?" on":""),c3.name+" ("+n+")");b.type="button";b.addEventListener("click",function(){mcat=c3.id;menu()});chips.append(b)});v.append(chips);
 var box=el("div");v.append(box);
 function draw(){box.textContent="";var s=mq.trim().toLowerCase(),l=it.filter(function(i){return(mcat==="all"||i.category_id===mcat)&&(!s||i.name.toLowerCase().indexOf(s)>-1)});
  if(!l.length){box.append(emptyState("No dishes here","Use Add dish to create one."));return}
  l.forEach(function(x){var r=el("div","dishrow");r.append(x.image_url?thumb(x.image_url,x.name):el("span","thumb ph",x.name.charAt(0).toUpperCase()));
   var m=el("div","grow"),h=el("div","dn");h.append(el("b","",x.name),el("span","dot "+(x.is_veg?"v":"n")));if(x.is_featured)h.append(el("span","badge active","Bestseller"));(x.tags||[]).forEach(function(g){h.append(el("span","badge",g))});m.append(h,el("div","dp",money(x.price)));r.append(m);
   var a=el("div","row2");a.append(btn(x.is_available?"Live":"Sold out",async function(){var u=await sb.from("menu_items").update({is_available:!x.is_available}).eq("id",x.id);if(u.error)note(u.error.message,false);else menu()},!x.is_available),btn("Edit",function(){editDish(x,cs)},true),btn("Delete",async function(){if(!confirm("Delete "+x.name+"?"))return;var u=await sb.from("menu_items").delete().eq("id",x.id);if(u.error)note(u.error.message,false);else{note("Dish deleted.",true);menu()}},true));r.append(a);box.append(r)})}
 q.addEventListener("input",function(){mq=q.value;draw()});draw()}
function sortable(box,done){var drag=null;
 box.addEventListener("pointerdown",function(e){var gp=e.target.closest(".grip");if(!gp)return;drag=gp.closest(".catrow");drag.classList.add("lift");try{gp.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()});
 box.addEventListener("pointermove",function(e){if(!drag)return;var rows=[].slice.call(box.children).filter(function(x){return x!==drag}),ref=null;for(var i=0;i<rows.length;i++){var b=rows[i].getBoundingClientRect();if(e.clientY<b.top+b.height/2){ref=rows[i];break}}if(ref!==drag.nextSibling)box.insertBefore(drag,ref)});
 function end(){if(!drag)return;drag.classList.remove("lift");drag=null;done([].slice.call(box.children).map(function(r){return r.dataset.id}))}
 box.addEventListener("pointerup",end);box.addEventListener("pointercancel",end)}
async function catDlg(){var cs=(await sb.from("categories").select("*").eq("tenant_id",T.id).order("sort")).data||[],box=el("div","catlist");
 cs.forEach(function(c3){var r=el("div","catrow"+(c3.is_active?"":" off")),gp=el("span","grip"),inf=el("div","grow"),a=el("div","row2");r.dataset.id=c3.id;gp.append(mIcon("menu"));inf.append(el("b","",c3.name),el("div","vis "+(c3.is_active?"on":"off"),c3.is_active?"Visible":"Hidden"));
  a.append(btn(c3.is_active?"Hide":"Show",async function(){var u=await sb.from("categories").update({is_active:!c3.is_active}).eq("id",c3.id);if(u.error)note(u.error.message,false);else{catDlg();menu()}},true),btn("Edit",function(){catEdit(c3)},true));
  r.append(gp);if(c3.image_url)r.append(thumb(c3.image_url,c3.name));r.append(inf,a);box.append(r)});
 sortable(box,function(ids){Promise.all(ids.map(function(id,i){return sb.from("categories").update({sort:i}).eq("id",id)})).then(function(){note("Order saved.",true);menu()})});
 dlg("Category management",[btn("+ Add new category",function(){catEdit(null)},true),el("br"),el("br"),cs.length?box:el("p","sub","No categories yet."),el("p","sub","Hold the handle on the left and drag to change the order.")])}
function catEdit(c3){var n=inp("text",c3?c3.name:"","Category name"),ff=fileField("Image or GIF (optional)"),a=[fld("Name",n),c3&&c3.image_url?thumb(c3.image_url,c3.name):el("span"),ff,el("br"),btn(c3?"Save changes":"Add category",async function(){
  if(!n.value.trim()){note("Type a category name.",false);return}
  try{var u=await upload(ff.file()),r;if(c3){var v2={name:n.value.trim()};if(u)v2.image_url=u;r=await sb.from("categories").update(v2).eq("id",c3.id)}else{var mx=(await sb.from("categories").select("sort").eq("tenant_id",T.id).order("sort",{ascending:false}).limit(1)).data||[];r=await sb.from("categories").insert({tenant_id:T.id,name:n.value.trim(),sort:(mx[0]?mx[0].sort:-1)+1,image_url:u})}if(r.error)throw r.error;note("Saved.",true);catDlg();menu()}catch(e){note("Could not save: "+(e.message||"error"),false)}})];
 if(c3)a.push(el("br"),el("br"),btn("Delete category",async function(){if(!confirm("Delete "+c3.name+"? Its dishes move to More dishes."))return;var u=await sb.from("categories").delete().eq("id",c3.id);if(u.error)note(u.error.message,false);else{note("Category deleted.",true);catDlg();menu()}},true));
 dlg(c3?"Edit category":"New category",a)}
function editDish(x,cs){var n=inp("text",x.name),pr=inp("number",x.price),ds=inp("text",x.description||""),ct=sel(cs.map(function(c3){return[c3.id,c3.name]}),x.category_id||cs[0].id),vg=sel([["true","Veg"],["false","Non-veg"]],String(x.is_veg)),ft=sel([["false","No"],["true","Yes"]],String(!!x.is_featured)),tp=tagPick(x.tags||[]),ff=fileField("Replace image or GIF (optional)");
 dlg("Edit dish",[fld("Name",n),fld("Price in rupees",pr),fld("Description",ds),fld("Category",ct),fld("Type",vg),fld("Show Bestseller badge",ft),el("label","","Tags"),tp,ff,el("br"),btn("Save changes",async function(){
  if(!n.value.trim()||pr.value===""||Number(pr.value)<0){note("Enter a name and a price.",false);return}
  try{var u=await upload(ff.file()),v2={name:n.value.trim(),price:Number(pr.value),description:ds.value.trim()||null,category_id:ct.value,is_veg:vg.value==="true",is_featured:ft.value==="true",tags:tp.get()};if(u)v2.image_url=u;var r=await sb.from("menu_items").update(v2).eq("id",x.id);if(r.error)throw r.error;$("dlg").close();note("Dish updated.",true);menu()}catch(e){note("Could not save: "+(e.message||"error"),false)}})])}
/* inventory */
var STT={requested:"Requested",dispatched:"On the way",received:"Received",cancelled:"Cancelled"},UNITS=["kg","g","l","ml","pcs","pack","dozen"];
function tbl(h){var t=el("table"),r=el("tr");h.forEach(function(x){r.append(el("th","",x))});t.append(r);return t}
function wrap(t){var w=el("div","tw");w.append(t);return w}
function fdt(d){return d?new Date(d).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):""}
async function inventory_raw(){var v=VW();
 var it=(await sb.from("inv_levels").select("*").eq("tenant_id",T.id).eq("is_active",true).order("name")).data||[],og=(await sb.rpc("org_outlets",{p_tenant:T.id})).data||{};
 var c=el("div","card");c.append(el("h2","","Stock"));
 var low=it.filter(function(x){return Number(x.min_level)>0&&Number(x.on_hand)<=Number(x.min_level)});if(low.length)c.append(el("div","alert",low.length+" item(s) at or below the minimum level."));
 c.append(btn("Add item",addItem),el("br"),el("br"));
 if(!it.length)c.append(el("p","","No stock items yet. Add your first item."));
 else{var t=tbl(["Item","On hand","Minimum","Status",""]);it.forEach(function(x){var r=el("tr"),oh=Number(x.on_hand),lw=Number(x.min_level)>0&&oh<=Number(x.min_level);
  r.append(el("td","",x.name),el("td","",oh+" "+x.unit),el("td","",x.min_level+" "+x.unit));var s2=el("td");s2.append(el("span","badge "+(lw?"rejected":"active"),lw?"Low":"OK"));r.append(s2);
  var a=el("td","row2");a.append(btn("Stock in",function(){move(x,"stock_in")},true),btn("Take out",function(){move(x,"stock_out")},true),btn("Wastage",function(){move(x,"wastage")},true),btn("History",function(){hist(x)},true));r.append(a);t.append(r)});c.append(wrap(t))}
 v.append(c);await transfers(v,og,it)}
function addItem(){var n=inp("text","","Item name, for example Basmati rice"),u=sel(UNITS.map(function(x){return[x,x]}),"kg"),m=inp("number","0"),o=inp("number","0");
 dlg("Add stock item",[fld("Name",n),fld("Unit",u),fld("Minimum level (alert below this)",m),fld("Opening stock",o),el("br"),btn("Save item",async function(){
  if(!n.value.trim()){note("Enter an item name.",false);return}
  var r=await sb.from("inv_items").insert({tenant_id:T.id,name:n.value.trim(),unit:u.value,min_level:Number(m.value)||0}).select("id").single();
  if(r.error){note(r.error.message.indexOf("duplicate")>-1?"This item already exists.":r.error.message,false);return}
  if(Number(o.value)>0){var q=await sb.rpc("stock_move",{p_item:r.data.id,p_kind:"stock_in",p_qty:Number(o.value),p_reason:"Opening stock"});if(q.error){note(q.error.message,false);return}}
  $("dlg").close();note("Item added: "+n.value.trim(),true);inventory()})])}
function move(x,kind){var q=inp("number","","Quantity in "+x.unit),rs=kind==="wastage"?sel(["Spoilage","Expired","Dropped","Overcooked","Other"].map(function(z){return[z,z]}),"Spoilage"):inp("text","","Note (optional)");
 var title={stock_in:"Stock in",stock_out:"Take out",wastage:"Record wastage"}[kind]+": "+x.name;
 dlg(title,[el("p","sub","On hand: "+Number(x.on_hand)+" "+x.unit),fld("Quantity",q),fld(kind==="wastage"?"Reason":"Note",rs),el("br"),btn("Save",async function(){
  var n=Number(q.value);if(!(n>0)){note("Enter a quantity above zero.",false);return}
  var r=await sb.rpc("stock_move",{p_item:x.id,p_kind:kind,p_qty:n,p_reason:rs.value||null});if(r.error){note(r.error.message,false);return}
  $("dlg").close();note("Saved.",true);inventory()})])}
async function hist(x){var d=(await sb.from("inv_movements").select("qty,kind,reason,created_at").eq("item_id",x.id).order("id",{ascending:false}).limit(30)).data||[],b=el("div","flist");
 if(!d.length)b.append(el("p","","No movements yet."));d.forEach(function(m){var p=el("p","",fdt(m.created_at)+"  "+(Number(m.qty)>0?"+":"")+Number(m.qty)+" "+x.unit+"  "+m.kind.replace("_"," ")+(m.reason?", "+m.reason:""));b.append(p)});dlg("History: "+x.name,[b])}
async function transfers(v,og,items){var c=el("div","card");c.append(el("h2","","Supply transfers"));
 if(!og.org){c.append(el("p","","This restaurant is not part of an outlet group yet. Ask Menuara to link your outlets to send and receive supplies."));v.append(c);return}
 var nm={},hub=null;(og.outlets||[]).forEach(function(o){nm[o.id]=o.name;if(o.is_hub)hub=o});
 c.append(og.is_hub?btn("Send supplies",function(){sendDlg(og,items)}):btn("Request supplies",function(){reqDlg(hub)}),el("br"),el("br"));
 var tr=(await sb.from("inv_transfers").select("*,inv_transfer_lines(*)").or("from_tenant.eq."+T.id+",to_tenant.eq."+T.id).order("created_at",{ascending:false}).limit(30)).data||[];
 if(!tr.length)c.append(el("p","","No transfers yet."));
 else{var t=tbl(["Ref","From","To","Items","Status",""]);tr.forEach(function(x){var r=el("tr");
  r.append(el("td","",x.id.slice(0,6).toUpperCase()),el("td","",nm[x.from_tenant]||"-"),el("td","",nm[x.to_tenant]||"-"),el("td","",x.inv_transfer_lines.map(function(l){return(x.status==="received"&&l.received_qty!=null?l.received_qty:l.qty)+" "+l.unit+" "+l.name}).join(", ")));
  var s2=el("td");s2.append(el("span","badge "+(x.status==="received"?"active":x.status==="cancelled"?"rejected":"pending"),STT[x.status]),el("div","sub","Requested "+fdt(x.created_at)+(x.dispatched_at?", sent "+fdt(x.dispatched_at):"")+(x.received_at?", received "+fdt(x.received_at):"")));r.append(s2);
  var a=el("td","row2");
  if(x.status==="requested"&&x.from_tenant===T.id)a.append(btn("Send now",async function(){var q=await sb.rpc("dispatch_transfer",{p_id:x.id});if(q.error)note(q.error.message,false);else{note("Sent. The outlet has been told.",true);inventory()}}));
  if(x.status==="requested")a.append(btn("Cancel",async function(){var q=await sb.rpc("cancel_transfer",{p_id:x.id});if(q.error)note(q.error.message,false);else inventory()},true));
  if(x.status==="dispatched"&&x.to_tenant===T.id)a.append(btn("Confirm received",function(){recvDlg(x)}));
  r.append(a);t.append(r)});c.append(wrap(t))}
 v.append(c)}
function sendDlg(og,items){var to=sel((og.outlets||[]).filter(function(o){return !o.is_hub}).map(function(o){return[o.id,o.name]}),""),q={},box=el("div","flist"),have=items.filter(function(i){return Number(i.on_hand)>0});
 if(!to.options.length){note("No outlets are linked to your group yet.",false);return}
 have.forEach(function(i){var r=el("div","rowitem"),n=inp("number","","0");n.min="0";n.step="any";q[i.id]=n;r.append(el("span","",i.name+" ("+Number(i.on_hand)+" "+i.unit+" in stock)"),n);box.append(r)});
 if(!have.length)box.append(el("p","","Add stock first. Nothing is available to send."));
 dlg("Send supplies",[fld("To outlet",to),box,el("br"),btn("Send",async function(){var lines=have.filter(function(i){return Number(q[i.id].value)>0}).map(function(i){return{item_id:i.id,qty:Number(q[i.id].value)}});
  if(!lines.length){note("Enter a quantity for at least one item.",false);return}
  var r=await sb.rpc("create_transfer",{p_from:T.id,p_to:to.value,p_lines:lines,p_dispatch:true});if(r.error){note(r.error.message,false);return}
  $("dlg").close();note("Sent. The outlet will be asked to confirm receipt.",true);inventory()})])}
function reqDlg(hub){if(!hub){note("No main house is set for your group.",false);return}var rows=[],box=el("div");
 for(var i=0;i<5;i++){(function(){var n=inp("text","","Item"),u=sel(UNITS.map(function(x){return[x,x]}),"kg"),q=inp("number","","Qty");q.min="0";q.step="any";var r=el("div","rowitem");r.append(n,u,q);rows.push({n:n,u:u,q:q});box.append(r)})()}
 dlg("Request supplies from "+hub.name,[box,el("br"),btn("Send request",async function(){var lines=rows.filter(function(x){return x.n.value.trim()&&Number(x.q.value)>0}).map(function(x){return{name:x.n.value.trim(),unit:x.u.value,qty:Number(x.q.value)}});
  if(!lines.length){note("Add at least one item with a quantity.",false);return}
  var r=await sb.rpc("create_transfer",{p_from:hub.id,p_to:T.id,p_lines:lines,p_dispatch:false});if(r.error){note(r.error.message,false);return}
  $("dlg").close();note("Request sent to the main house.",true);inventory()})])}
function recvDlg(x){var box=el("div","flist"),q={};x.inv_transfer_lines.forEach(function(l){var r=el("div","rowitem"),n=inp("number",l.qty);n.min="0";n.max=l.qty;n.step="any";q[l.id]=n;r.append(el("span","",l.name+" sent: "+l.qty+" "+l.unit),n);box.append(r)});
 dlg("Confirm supplies received",[el("p","sub","Check what arrived. Change a quantity if something is short."),box,el("br"),btn("Confirm received",async function(){
  var rec=x.inv_transfer_lines.map(function(l){return{line_id:l.id,qty:Number(q[l.id].value)}});
  var r=await sb.rpc("receive_transfer",{p_id:x.id,p_received:rec});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Stock added to your inventory.",true);inventory()})])}
/* access, history, analytics, staff */
var RA=[];
var ROLE_TABS={captain:["live","tables","waitlist","reservations","kitchen"],kitchen:["kitchen"],receptionist:["rooms","bookings","tables","waitlist","reservations"]};
function can(t){if(T.role==="owner")return true;if(ROLE_TABS[T.role])return ROLE_TABS[T.role].indexOf(t)>-1;var x=RA.filter(function(r){return r.tab===t})[0];return x?x.allowed:(t!=="staff"&&t!=="settings")}
async function loadAccess(){renderChip();RA=(await sb.from("role_access").select("tab,allowed").eq("tenant_id",T.id).eq("role",T.role)).data||[];
 var ps=(await sb.from("platform_settings").select("key,value")).data||[],m={};ps.forEach(function(x){m[x.key]=x.value});
 if(m.maintenance_on==="true"){var b=el("div","alert");b.append(el("b","","Maintenance notice:  "),document.createTextNode(m.maintenance_message||"The system is under maintenance."));$("alerts").prepend(b)}
 SUP=m.support_email||""}
async function orderHistory_raw(){var v=VW();var o=(await sb.from("orders").select("id,status,created_at,table_id,order_items(name,qty,unit_price)").eq("tenant_id",T.id).order("created_at",{ascending:false}).limit(100)).data||[];
 var c2=el("div","card");c2.append(el("h2","","Order history"),el("p","sub","Your latest 100 orders."));
 if(!o.length){c2.append(el("p","","No orders yet."));v.append(c2);return}
 var t=tbl(["Time","Table","Items","Total before tax","Status"]);o.forEach(function(x){var tot=x.order_items.reduce(function(a,i){return a+i.qty*i.unit_price},0),r=el("tr");
  r.append(el("td","",fdt(x.created_at)),el("td","",lab(x.table_id)),el("td","",x.order_items.map(function(i){return i.qty+" x "+i.name}).join(", ")),el("td","",money(tot)));var s2=el("td");s2.append(el("span","badge "+(x.status==="cancelled"?"rejected":"active"),x.status));r.append(s2);t.append(r)});
 c2.append(wrap(t));v.append(c2)}
function bars(m,fmt){var d=el("div","hb"),mx=Math.max.apply(null,Object.keys(m).map(function(k){return m[k]}).concat([1]));Object.keys(m).forEach(function(k){var r=el("div","hrow"),b=el("div","hfill");b.style.width=Math.max(2,m[k]/mx*100)+"%";r.append(el("span","hl",k),b,el("span","hv",fmt?fmt(m[k]):String(m[k])));d.append(r)});return d}
var arange=7;
async function analytics_raw(){var v=VW();
 var bar=el("div","tools"),rg=el("div","seg");[[7,"7D"],[30,"30D"],[60,"60D"]].forEach(function(x){var b=el("button","segb"+(arange===x[0]?" on":""),x[1]);b.type="button";b.addEventListener("click",function(){arange=x[0];analytics()});rg.append(b)});bar.append(el("span","sub","Sales are shown before tax and charges."),rg);v.append(bar);
 var since=new Date(Date.now()-arange*864e5).toISOString(),o=(await sb.from("orders").select("created_at,guest_phone,order_items(name,qty,unit_price)").eq("tenant_id",T.id).neq("status","cancelled").gte("created_at",since).limit(5000)).data||[];
 var day={},top={},heat=[[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],tot=0,ph={},SL=[["11 AM to 2 PM",11,14],["2 PM to 5 PM",14,17],["5 PM to 8 PM",17,20],["8 PM to 11 PM",20,24]];
 for(var i=arange-1;i>=0;i--)day[ymd(new Date(Date.now()-i*864e5))]=0;
 o.forEach(function(x){var d=new Date(x.created_at),sum=0;x.order_items.forEach(function(it){sum+=it.qty*it.unit_price;top[it.name]=(top[it.name]||0)+it.qty});tot+=sum;var k=ymd(d);if(k in day)day[k]+=sum;if(x.guest_phone)ph[x.guest_phone]=1;var h=d.getHours(),dw=(d.getDay()+6)%7;SL.forEach(function(s,si){if(h>=s[1]&&h<s[2])heat[si][dw]++})});
 kpiRow(v,[["Total sales",money(tot),"chart","last "+arange+" days","k-green"],["Total orders",o.length,"bill","last "+arange+" days","k-blue"],["Average order value",money(o.length?tot/o.length:0),"chart","per order","k-amber"],["Customers",Object.keys(ph).length,"users","with a phone number","k-red"]]);
 var keys=Object.keys(day),mx=Math.max.apply(null,keys.map(function(k){return day[k]}).concat([1])),W=720,H=190,pd=26,NS="http://www.w3.org/2000/svg",sv=document.createElementNS(NS,"svg");
 var xs=function(i){return pd+i*(W-2*pd)/Math.max(1,keys.length-1)};sv.setAttribute("viewBox","0 0 "+W+" "+H);sv.setAttribute("class","trend");
 var pl=document.createElementNS(NS,"polyline");pl.setAttribute("points",keys.map(function(k,i){return xs(i).toFixed(1)+","+(H-pd-day[k]/mx*(H-2*pd)).toFixed(1)}).join(" "));pl.setAttribute("fill","none");pl.setAttribute("stroke","currentColor");pl.setAttribute("stroke-width","2.5");pl.setAttribute("stroke-linejoin","round");sv.appendChild(pl);
 keys.forEach(function(k,i){if(keys.length<=14||i%Math.ceil(keys.length/10)===0){var t=document.createElementNS(NS,"text");t.setAttribute("x",xs(i));t.setAttribute("y",H-6);t.setAttribute("text-anchor","middle");t.setAttribute("font-size","10");t.setAttribute("fill","#65736A");t.textContent=k.slice(5);sv.appendChild(t)}});
 var c1=el("div","card");c1.append(el("h3","","Sales trend"),sv);
 var t5={};Object.keys(top).sort(function(a,b){return top[b]-top[a]}).slice(0,6).forEach(function(k){t5[k]=top[k]});
 var c2=el("div","card");c2.append(el("h3","","Top dishes"),Object.keys(t5).length?bars(t5):el("p","sub","No data yet."));
 var two=el("div","two");two.append(c1,c2);v.append(el("br"),two);
 var hm=el("div","card"),mxh=Math.max.apply(null,[].concat.apply([],heat).concat([1])),g=el("div","heat");hm.append(el("h3","","Peak hourly rush"),el("p","sub","Orders by weekday and time slot."));
 g.append(el("span"));["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].forEach(function(d){g.append(el("span","hh",d))});
 SL.forEach(function(s,si){g.append(el("span","hl2",s[0]));heat[si].forEach(function(c3){var r=c3/mxh,lv=!c3?"h0":r<=.25?"h1":r<=.5?"h2":r<=.75?"h3":"h4";g.append(el("span","hc "+lv,String(c3)))})});hm.append(g);v.append(el("br"),hm)}
var ROLES=[["general_manager","General manager"],["manager","Manager"],["captain","Captain"],["kitchen","Kitchen"],["receptionist","Receptionist"],["housekeeping","Housekeeping"],["maintenance","Maintenance"],["laundry","Laundry"],["security","Security"],["accounts","Accounts"]],TABS=[["live","Dashboard"],["tables","Tables and QR"],["menu","Menu"],["inventory","Inventory"],["history","Order history"],["analytics","Analytics"],["settings","Settings"]];
async function staff_raw(){var v=VW();
 var ms=(await sb.from("memberships").select("id,user_id,role,is_active").eq("tenant_id",T.id)).data||[],pf=(await sb.from("profiles").select("id,full_name,email").in("id",ms.map(function(x){return x.user_id}))).data||[],pm={};pf.forEach(function(x){pm[x.id]=x});
 var c1=el("div","card");c1.append(el("h2","","Team"));var t=tbl(["Name","Email","Role","Status",""]);
 ms.forEach(function(x){var p=pm[x.user_id]||{},r=el("tr");r.append(el("td","",p.full_name||"-"),el("td","",p.email||"-"));var rc=el("td");
  if(x.role==="owner")rc.textContent="Owner";else{var s2=sel(ROLES,x.role);s2.addEventListener("change",async function(){var q=await sb.from("memberships").update({role:s2.value}).eq("id",x.id);note(q.error?q.error.message:"Role updated.",!q.error)});rc.append(s2)}
  r.append(rc);var st=el("td");st.append(el("span","badge "+(x.is_active?"active":"rejected"),x.is_active?"active":"off"));r.append(st);var a=el("td","row2");
  if(x.role!=="owner")a.append(btn("Reset password",function(){resetPw(x,p)},true),btn(x.is_active?"Deactivate":"Activate",async function(){var q=await sb.from("memberships").update({is_active:!x.is_active}).eq("id",x.id);if(q.error)note(q.error.message,false);else staff()},true));r.append(a);t.append(r)});
 c1.append(wrap(t));v.append(c1,el("br"));
 var c2=el("div","card"),rs=sel(ROLES,"captain");c2.append(el("h3","","Invite staff"),el("p","sub","Create a code and give it to your staff. They join at "+location.origin+"/join. Codes work once and expire in 7 days."),fld("Role",rs),el("br"),
  btn("Create invite code",async function(){var r=await sb.rpc("create_invite",{p_tenant:T.id,p_role:rs.value});if(r.error){note(r.error.message,false);return}dlg("Invite code",[el("h2","",r.data),el("p","","Share this code and the link "+location.origin+"/join")])}));v.append(c2,el("br"));
 if(T.role==="owner"){var c3=el("div","card");c3.append(el("h3","","What each role can see"),el("p","sub","Untick a page to hide it from that role. The owner always sees everything."));
  var ra=(await sb.from("role_access").select("*").eq("tenant_id",T.id)).data||[];
  [["general_manager","General manager"],["manager","Manager"]].forEach(function(rl){c3.append(el("b","",rl[1]));TABS.forEach(function(tb2){var cur=ra.filter(function(z){return z.role===rl[0]&&z.tab===tb2[0]})[0],def=tb2[0]!=="settings",l=el("label","chk"),i=el("input");i.type="checkbox";i.checked=cur?cur.allowed:def;
   i.addEventListener("change",async function(){var q=await sb.from("role_access").upsert({tenant_id:T.id,role:rl[0],tab:tb2[0],allowed:i.checked});if(q.error){i.checked=!i.checked;note(q.error.message,false)}else note("Saved.",true)});l.append(i,document.createTextNode(tb2[1]));c3.append(l)})});v.append(c3)}}
/* app shell pages */
function emptyState(t,s){var d=el("div","empty");d.append(mIcon("grid"),el("b","",t),el("span","sub",s));return d}
function countUp(b,n){if(typeof n!=="number"||n<2)return;var s=0,st=Math.max(1,Math.ceil(n/12)),i=setInterval(function(){s+=st;if(s>=n){s=n;clearInterval(i)}b.textContent=String(s)},35)}
function kpiRow(v,items){var k=el("div","kpis");items.forEach(function(x,ix){var d=el("div","kpi "+(x[4]||["k-red","k-blue","k-amber","k-green"][ix%4])),i=el("span","ki"),b=el("b","",String(x[1]));i.append(mIcon(x[2]));d.append(el("span","kl",x[0]),b,el("span","ks",x[3]||""),i);k.append(d);countUp(b,x[1])});v.append(k)}
async function dashKpi(v,tb,o){var all=(await sb.from("dining_tables").select("id",{count:"exact",head:true}).eq("tenant_id",T.id)).count||0,ses=(await sb.from("table_sessions").select("id",{count:"exact",head:true}).eq("tenant_id",T.id).in("status",["open","ordering","bill_requested"])).count||0;
 kpiRow(v,[["Pending bills",tb.filter(function(t){return t.status==="bill_requested"}).length,"bill","bill requests waiting"],["Kitchen orders",o.filter(function(x){return["placed","confirmed","preparing"].indexOf(x.status)>-1}).length,"chef","in the kitchen"],["Occupied tables",tb.length,"qr","of "+all+" tables"],["Guest sessions",ses,"users","open table sessions"]]);
 var h=el("h2","sec");h.append(el("span","pulse"),document.createTextNode("Live orders"));v.append(h)}
async function kitchen_raw(){var v=VW();
 var o=(await sb.from("orders").select("id,status,created_at,note,table_id,order_items(name,qty),table_sessions!inner(status)").eq("tenant_id",T.id).in("status",["placed","confirmed","preparing","ready"]).in("table_sessions.status",["open","ordering","bill_requested"]).order("created_at")).data||[];
 var bar=el("div","tools");bar.append(el("span","sub","Tap the button on a ticket to move it on. Green is on time, amber over 10 minutes, red over 20."),btn("Full screen",function(){var d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen()},true));v.append(bar);
 var nx={placed:["preparing","Start"],confirmed:["preparing","Start"],preparing:["ready","Ready"],ready:["served","Served"]},cols=[["New",["placed","confirmed"]],["Preparing",["preparing"]],["Ready to serve",["ready"]]],g=el("div","kboard");
 cols.forEach(function(cl){var c2=el("div","kcol"),l=o.filter(function(x){return cl[1].indexOf(x.status)>-1});c2.append(el("h3","",cl[0]+" ("+l.length+")"));if(!l.length)c2.append(el("p","sub","Nothing here."));
  l.forEach(function(x){var m=Math.max(0,Math.round((Date.now()-new Date(x.created_at))/60000)),k=el("div","ticket "+(m>20?"late":m>10?"warn":"ok")),h=el("div","bar");h.append(el("b","","Table "+lab(x.table_id)),el("span","sub",m+" min"));k.append(h);
   x.order_items.forEach(function(i){k.append(el("p","",i.qty+" x "+i.name))});if(x.note)k.append(el("p","sub","Note: "+x.note));
   var n=nx[x.status];k.append(el("br"),btn(n[1],async function(){var r=await sb.from("orders").update({status:n[0]}).eq("id",x.id);if(r.error)note(r.error.message,false);else kitchen()}));c2.append(k)});g.append(c2)});v.append(g)}
async function waitlist_raw(){var v=VW();var w=(await sb.from("waitlist").select("*").eq("tenant_id",T.id).eq("status","waiting").order("created_at")).data||[];
 var c1=el("div","card"),n=inp("text","","Guest name"),ph=inp("tel","","Phone (optional)"),ps=inp("number","2"),nt=inp("text","","Note (optional)");ps.min="1";
 var fg=el("div","fgrid");fg.append(fld("Name",n),fld("Phone",ph),fld("Party size",ps),fld("Note",nt));c1.append(el("h3","","Add a party"),fg,el("br"),btn("Add to waitlist",async function(){if(!n.value.trim()){note("Enter the guest name.",false);return}
  var r=await sb.from("waitlist").insert({tenant_id:T.id,name:n.value.trim(),phone:ph.value.trim()||null,party_size:parseInt(ps.value,10)||2,note:nt.value.trim()||null});if(r.error)note(r.error.message,false);else{note("Added to the waitlist.",true);waitlist()}}));
 v.append(c1,el("br"));if(!w.length){v.append(emptyState("Nobody is waiting","Parties you add appear here with their waiting time."));return}
 var g=el("div","grid");w.forEach(function(x){var c2=el("div","card"),m=Math.max(0,Math.round((Date.now()-new Date(x.created_at))/60000));
  c2.append(el("h3","",x.name+", "+x.party_size+" guests"),el("span","badge pending","waiting "+m+" min"));if(x.phone)c2.append(el("p","sub",x.phone));if(x.note)c2.append(el("p","sub",x.note));
  c2.append(el("br"),row(btn("Seat",function(){seatPick("waitlist",x)}),btn("Remove",async function(){await sb.from("waitlist").update({status:"cancelled"}).eq("id",x.id);waitlist()},true),btn("No show",async function(){await sb.from("waitlist").update({status:"no_show"}).eq("id",x.id);waitlist()},true)));g.append(c2)});v.append(g)}
async function seatPick(kind,x){var t=(await sb.from("dining_tables").select("id,label,status").eq("tenant_id",T.id).in("status",["available","reserved","cleaning"])).data||[];
 if(!t.length){note("No free tables right now.",false);return}t.sort(function(a,b){return a.label.localeCompare(b.label,undefined,{numeric:true})});
 var s2=sel(t.map(function(z){return[z.id,"Table "+z.label+" ("+z.status+")"]}),t[0].id);
 dlg("Seat "+x.name,[fld("Table",s2),el("br"),btn("Seat guests",async function(){var r=await sb.rpc(kind==="waitlist"?"seat_waitlist":"seat_reservation",{p_id:x.id,p_table:s2.value});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Seated. The table is now occupied.",true);dash()})])}
var rdate=null;
async function reservations_raw(){var v=VW();if(!rdate)rdate=ymd(new Date());var a=new Date(rdate+"T00:00:00"),b=new Date(a.getTime()+864e5);
 var rs=(await sb.from("reservations").select("*").eq("tenant_id",T.id).gte("starts_at",a.toISOString()).lt("starts_at",b.toISOString()).order("starts_at")).data||[],tb=(await sb.from("dining_tables").select("id,label").eq("tenant_id",T.id)).data||[];
 tb.sort(function(x,y){return x.label.localeCompare(y.label,undefined,{numeric:true})});
 var bar=el("div","tools"),dt=inp("date",rdate);dt.addEventListener("change",function(){rdate=dt.value||ymd(new Date());reservations()});bar.append(fld("Date",dt),btn("New reservation",function(){resForm(tb)}));v.append(bar);
 if(!rs.length){v.append(emptyState("No reservations on this date","Add one with New reservation."));return}
 var t=tbl(["Time","Guest","Party","Table","Status",""]);rs.forEach(function(x){var r=el("tr");r.append(el("td","",new Date(x.starts_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})),el("td","",x.name+(x.phone?" ("+x.phone+")":"")),el("td","",String(x.party_size)),el("td","",x.table_id?lab(x.table_id):"-"));
  var s2=el("td");s2.append(el("span","badge "+(x.status==="booked"?"pending":x.status==="seated"||x.status==="completed"?"active":"rejected"),x.status.replace("_"," ")));r.append(s2);var a2=el("td","row2");
  if(x.status==="booked")a2.append(btn("Seat",function(){seatPick("reservation",x)}),btn("Cancel",async function(){await sb.from("reservations").update({status:"cancelled"}).eq("id",x.id);reservations()},true),btn("No show",async function(){await sb.from("reservations").update({status:"no_show"}).eq("id",x.id);reservations()},true));
  if(x.status==="seated")a2.append(btn("Complete",async function(){await sb.from("reservations").update({status:"completed"}).eq("id",x.id);reservations()},true));r.append(a2);t.append(r)});v.append(wrap(t))}
function resForm(tb,pre){var n=inp("text","","Guest name"),ph=inp("tel","","Phone"),ps=inp("number","2"),d=inp("date",rdate||ymd(new Date())),tm=inp("time","20:00"),tt=sel([["","No table yet"]].concat(tb.map(function(z){return[z.id,"Table "+z.label]})),pre||""),nt=inp("text","","Note (optional)");
 dlg("New reservation",[fld("Name",n),fld("Phone",ph),fld("Party size",ps),fld("Date",d),fld("Time",tm),fld("Table",tt),fld("Note",nt),el("br"),btn("Save reservation",async function(){if(!n.value.trim()||!d.value||!tm.value){note("Enter name, date and time.",false);return}
  var r=await sb.from("reservations").insert({tenant_id:T.id,name:n.value.trim(),phone:ph.value.trim()||null,party_size:parseInt(ps.value,10)||2,starts_at:new Date(d.value+"T"+tm.value).toISOString(),table_id:tt.value||null,note:nt.value.trim()||null});
  if(r.error){note(r.error.message,false);return}$("dlg").close();note("Reservation saved.",true);rdate=d.value;reservations()})])}
async function customers_raw(){var v=VW();var d=(await sb.from("customer_stats").select("*").eq("tenant_id",T.id).order("last_visit",{ascending:false}).limit(500)).data||[];
 var bar=el("div","tools"),q=inp("search","","Search by name or phone");bar.append(q,btn("Export CSV",function(){csv(d)},true));v.append(bar);var box=el("div");v.append(box);
 function draw(){box.textContent="";var s=q.value.trim().toLowerCase(),l=d.filter(function(x){return!s||((x.name||"")+" "+x.phone).toLowerCase().indexOf(s)>-1});
  if(!l.length){box.append(emptyState("No customers yet","Guests who add a phone number when ordering appear here."));return}
  var t=tbl(["Name","Phone","Orders","Spent before tax","Last visit"]);l.forEach(function(x){var r=el("tr");r.append(el("td","",x.name||"-"),el("td","",x.phone),el("td","",String(x.orders)),el("td","",money(x.spent)),el("td","",fdt(x.last_visit)));t.append(r)});box.append(wrap(t))}
 q.addEventListener("input",draw);draw()}
function csv(d){var rows=[["Name","Phone","Orders","Spent","Last visit"]].concat(d.map(function(x){return[x.name||"",x.phone,x.orders,x.spent,x.last_visit]}));
 var s2=rows.map(function(r){return r.map(function(c){c=String(c);if(/^[=+\-@]/.test(c))c="'"+c;return'"'+c.replace(/"/g,'""')+'"'}).join(",")}).join("\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s2],{type:"text/csv"}));a.download="customers.csv";document.body.append(a);a.click();a.remove()}
function settingsPage_raw(){var v=VW();var a=el("div","card"),sw=el("div","swatches");a.append(el("h3","","Appearance"),el("p","sub","Pick the look of this panel. It only changes this device."));
 [["forest","Forest","#8FBE98","#215C48"],["brass","Brass","#B8862B","#1B1B1B"],["navy","Navy","#FF6B5B","#14213D"],["ink","Ink","#E65BC4","#050505"],["walnut","Walnut","#E2582D","#3B241B"]].forEach(function(q){var b=el("button","sw"+(mPal()===q[0]?" on":""));b.type="button";b.title=q[1];b.setAttribute("aria-label",q[1]);b.style.background="linear-gradient(135deg,"+q[3]+" 50%,"+q[2]+" 50%)";b.addEventListener("click",function(){mSetPal(q[0]);settingsPage()});sw.append(b)});a.append(sw);
 var b2=el("div","card");b2.append(el("h2","","Business settings"),setForm(null));v.append(a,el("br"),b2)}
function genPw(){var c="abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789",a=new Uint8Array(10);crypto.getRandomValues(a);return Array.from(a,function(b){return c[b%c.length]}).join("")}
function resetPw(x,p){var n=inp("text",genPw());dlg("Reset password for "+((p&&(p.full_name||p.email))||"staff"),[el("p","sub","Set a temporary password and tell it to the staff member. They are signed out everywhere and should change it after logging in."),fld("Temporary password",n),el("br"),row(btn("Generate new",function(){n.value=genPw()},true),btn("Reset password",async function(){var r=await sb.rpc("reset_staff_password",{p_tenant:T.id,p_user:x.user_id,p_new:n.value});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Password reset. Share the temporary password with them.",true)}))])}
$("pw").addEventListener("click",function(){var a=inp("password","","New password"),b=inp("password","","Repeat new password");dlg("Change my password",[fld("New password",a),fld("Repeat",b),el("br"),btn("Save password",async function(){if(a.value.length<8){note("Use at least 8 characters.",false);return}if(a.value!==b.value){note("The passwords do not match.",false);return}var r=await sb.auth.updateUser({password:a.value});if(r.error)note(r.error.message,false);else{$("dlg").close();note("Password changed.",true)}})])});
var ip=null;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();ip=e;$("inst").hidden=false});
$("inst").addEventListener("click",async function(){if(!ip)return;ip.prompt();await ip.userChoice;ip=null;$("inst").hidden=true});
$("calbtn").addEventListener("click",function(){if(!T)return;dlg("Calendar",[mCal(new Date(),async function(m){var a=new Date(m.getFullYear(),m.getMonth(),1).toISOString(),b=new Date(m.getFullYear(),m.getMonth()+1,1).toISOString(),d=(await sb.from("reservations").select("starts_at").eq("tenant_id",T.id).in("status",["booked","seated"]).gte("starts_at",a).lt("starts_at",b)).data||[],o={};d.forEach(function(x){var k=ymd(new Date(x.starts_at));o[k]=(o[k]||0)+1});return o},function(k){rdate=k;tab="reservations";$("dlg").close();if(S&&S.setup_done)dash()}),el("p","sub","Dots mark days with reservations. Tap a day to open it.")])});
if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(function(){});
var HELP={live:["Dashboard",["Every occupied table shows as a card with its orders, timer and total.","New orders, waiter calls and bill requests pop up at the top right with a sound.","Use Start preparing, Mark ready and Mark served to move an order along.","Use Add items to add dishes for a table, and Bill and settle when the guest pays."]],kitchen:["Kitchen display",["Orders appear in three columns: New, Preparing and Ready to serve.","Tap the button on a ticket to move it to the next stage.","Green means on time, amber over 10 minutes, red over 20 minutes.","Use Full screen on a kitchen monitor."]],tables:["Tables and QR",["Add tables with seats and a floor, then print each table QR code.","Tap a table to open quick actions: QR code, seat guests, change status or delete.","A guest scans the QR code to open the menu for that table only.","Settle the bill to free the table."]],waitlist:["Waitlist",["Add a party that is waiting for a table.","When a table is free, press Seat and pick the table.","Use Remove or No show to clear a party."]],reservations:["Reservations",["Pick a date, then add a reservation with name, phone, time and table.","Press Seat when the guests arrive, which opens the table.","The calendar at the top shows days that have reservations."]],menu:["Menu and dishes",["Manage categories to add or remove sections with images.","Add dish creates a dish with price, type and a photo or GIF.","Live and Sold out controls what guests can order right now.","Switch on the Bestseller badge in Edit."]],inventory:["Inventory",["Add stock items with a unit and a minimum level.","Use Stock in, Take out and Wastage to keep counts right.","Outlets in a group can send, request and confirm supplies."]],customers:["Customers",["Guests who add a phone number when ordering appear here.","Search by name or phone, or export the list as CSV."]],analytics:["Analytics",["Choose 7D, 30D or 60D at the top.","Sales are before tax and charges.","The rush grid shows which weekdays and times are busiest."]],history:["Order history",["Your latest 100 orders with table, items, total and status."]],staff:["Staff",["Create an invite code for a role and share it with your staff.","Reset password sets a temporary password for a team member.","Choose what each role can see."]],settings:["Settings",["Set address, opening hours, GST and service charge.","Table ordering Off shows guests your info screen instead of the menu.","Pick an appearance for this device."]]};
$("helpbtn").addEventListener("click",function(){var h=HELP[tab]||HELP.live,ul=el("ul");h[1].forEach(function(x){ul.append(el("li","",x))});dlg("Help: "+h[0],[ul,el("br"),row(btn("Open the full guide",function(){window.open("/guide#"+tab,"_blank","noopener")}),btn("Contact support",function(){location.href="mailto:"+(SUP||"ved.moash@gmail.com")},true))])});
$("bellbtn").addEventListener("click",function(){var b=el("div","flist");if(!NOTES.length)b.append(el("p","sub","No notifications yet."));NOTES.forEach(function(n){var r=el("button","noterow");r.type="button";r.append(el("span","",n.t),el("span","sub",n.at.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})));r.addEventListener("click",function(){goTab(n.go)});b.append(r)});unread=0;bcount();dlg("Notifications",[b])});
function renderChip(){var c3=$("rchip");if(!c3||!T)return;c3.textContent="";var l;if(S&&S.logo_url){l=el("img","rl");l.src=S.logo_url;l.alt=""}else l=el("span","rl",(T.name||"M").charAt(0).toUpperCase());var n=el("div","rn");n.append(el("b","",T.name),el("span","",T.business_type));c3.append(l,n)}
var gst=null,PAGES=[["live","Dashboard"],["kitchen","Kitchen display"],["tables","Tables and QR"],["waitlist","Waitlist"],["reservations","Reservations"],["menu","Menu and dishes"],["inventory","Inventory"],["customers","Customers"],["coupons","Coupons"],["analytics","Analytics"],["history","Order history"],["staff","Staff"],["settings","Settings"],["rooms","Rooms"],["bookings","Bookings"]];
$("gs").addEventListener("input",function(){clearTimeout(gst);var q=$("gs").value.trim();if(q.length<1){$("gsr").hidden=true;return}gst=setTimeout(function(){gsearch(q)},200)});
$("gs").addEventListener("keydown",function(e){if(e.key==="Enter"){var f=$("gsr").querySelector("button");if(f)f.click()}});
document.addEventListener("click",function(e){if(!e.target.closest(".gsw"))$("gsr").hidden=true});
function sq(p){return p.then(function(r){return r.data||[]},function(){return[]})}
async function gsearch(q){if(!T||!S||!S.setup_done)return;var s=q.replace(/[%,()*\\]/g,""),l=s.toLowerCase(),I="%"+s+"%",tid=T.id;if(!s)return;
 var r=await Promise.all([sq(sb.from("dining_tables").select("label").eq("tenant_id",tid).ilike("label",I).limit(5)),sq(sb.from("menu_items").select("name,price").eq("tenant_id",tid).or("name.ilike."+I+",description.ilike."+I).limit(6)),sq(sb.from("categories").select("name").eq("tenant_id",tid).ilike("name",I).limit(4)),sq(sb.from("customer_stats").select("name,phone").eq("tenant_id",tid).or("name.ilike."+I+",phone.ilike."+I).limit(5)),sq(sb.from("coupons").select("code").eq("tenant_id",tid).ilike("code",I).limit(3)),sq(sb.from("reservations").select("name,phone").eq("tenant_id",tid).or("name.ilike."+I+",phone.ilike."+I).limit(4)),sq(sb.from("waitlist").select("name").eq("tenant_id",tid).eq("status","waiting").ilike("name",I).limit(3)),sq(sb.from("inv_items").select("name").eq("tenant_id",tid).ilike("name",I).limit(4)),sq(sb.from("orders").select("guest_name,guest_phone,table_id").eq("tenant_id",tid).or("guest_name.ilike."+I+",guest_phone.ilike."+I).limit(4))]);
 var box=$("gsr");box.textContent="";var n=0;function add(kind,t,sub,tk){n++;var b=el("button","gsi");b.type="button";b.append(el("b","",t),el("span","sub",kind+(sub?", "+sub:"")));b.addEventListener("click",function(){box.hidden=true;$("gs").value="";goTab(tk)});box.append(b)}
 PAGES.filter(function(p){return p[1].toLowerCase().indexOf(l)>-1}).slice(0,3).forEach(function(p){add("Page",p[1],"",p[0])});
 r[0].forEach(function(x){add("Table","Table "+x.label,"","tables")});r[1].forEach(function(x){add("Dish",x.name,money(x.price),"menu")});r[2].forEach(function(x){add("Category",x.name,"","menu")});r[3].forEach(function(x){add("Customer",x.name||x.phone,x.phone,"customers")});r[4].forEach(function(x){add("Coupon",x.code,"","coupons")});r[5].forEach(function(x){add("Reservation",x.name,x.phone,"reservations")});r[6].forEach(function(x){add("Waitlist",x.name,"","waitlist")});r[7].forEach(function(x){add("Stock item",x.name,"","inventory")});r[8].forEach(function(x){add("Order by",x.guest_name||x.guest_phone,"Table "+lab(x.table_id),"history")});
 if(!n)box.append(el("p","sub gnone","No matches for "+q+"."));box.hidden=false}
/* coupons and hotel */
async function coupons_raw(){var v=VW();var d=(await sb.from("coupons").select("*").eq("tenant_id",T.id).order("created_at",{ascending:false})).data||[];
 var bar=el("div","tools");bar.append(el("span","sub","Discount codes guests can enter on their bill."),btn("New coupon",cpDlg));v.append(bar);
 if(!d.length){v.append(emptyState("No coupons yet","Create one with New coupon."));return}
 var t=tbl(["Code","Discount","Minimum order","Valid","Used","Status",""]);d.forEach(function(x){var r=el("tr");r.append(el("td","",x.code),el("td","",x.kind==="percent"?x.value+"%":money(x.value)),el("td","",money(x.min_order)),el("td","",(x.valid_from||"any")+" to "+(x.valid_to||"any")),el("td","",x.used+(x.max_uses?" / "+x.max_uses:"")));var s2=el("td");s2.append(el("span","badge "+(x.is_active?"active":"rejected"),x.is_active?"active":"off"));r.append(s2);var a=el("td","row2");
  a.append(btn(x.is_active?"Turn off":"Turn on",async function(){await sb.from("coupons").update({is_active:!x.is_active}).eq("id",x.id);coupons()},true),btn("Delete",async function(){if(confirm("Delete this coupon?")){await sb.from("coupons").delete().eq("id",x.id);coupons()}},true));r.append(a);t.append(r)});v.append(wrap(t))}
function cpDlg(){var c=inp("text","","For example WELCOME10"),k=sel([["percent","Percent off"],["fixed","Fixed amount off"]],"percent"),val=inp("number","","Value"),mn=inp("number","0"),f=inp("date",""),to=inp("date",""),mu=inp("number","","Unlimited");
 dlg("New coupon",[fld("Code",c),fld("Type",k),fld("Value",val),fld("Minimum order (Rs)",mn),fld("Valid from (optional)",f),fld("Valid until (optional)",to),fld("Maximum uses (optional)",mu),el("br"),btn("Save coupon",async function(){
  if(!c.value.trim()||!(Number(val.value)>0)){note("Enter a code and a value.",false);return}
  var r=await sb.from("coupons").insert({tenant_id:T.id,code:c.value.trim().toUpperCase(),kind:k.value,value:Number(val.value),min_order:Number(mn.value)||0,valid_from:f.value||null,valid_to:to.value||null,max_uses:mu.value?parseInt(mu.value,10):null});
  if(r.error){note(r.error.message.indexOf("duplicate")>-1?"This code already exists.":r.error.message,false);return}$("dlg").close();note("Coupon saved.",true);coupons()})])}
async function rooms_raw(){var v=VW();var d=(await sb.from("rooms").select("*").eq("tenant_id",T.id)).data||[];d.sort(function(a,b){return a.number.localeCompare(b.number,undefined,{numeric:true})});
 var bar=el("div","tools");bar.append(el("span","sub","Room status board. Tap a room for actions."),btn("Add room",addRoom));v.append(bar);
 if(!d.length){v.append(emptyState("No rooms yet","Use Add room to create your rooms."));return}
 var cnt=function(s){return d.filter(function(x){return x.status===s}).length},sg=el("div","sumgrid");
 [["Available","av","available"],["Occupied","oc","occupied"],["Cleaning","cl","cleaning"],["Maintenance","rs","maintenance"]].forEach(function(x){var s2=el("div","sum "+x[1]);s2.append(el("span","kl",x[0]),el("b","",String(cnt(x[2]))),el("span","ks","of "+d.length+" rooms"));sg.append(s2)});v.append(sg,el("br"));
 var g=el("div","tgrid");d.forEach(function(x){var t=el("div","ttile "+x.status);t.tabIndex=0;t.append(el("h3","",x.number),el("span","seat",x.room_type),el("span","chip2",x.status+", "+money(x.rate)+" per night"));t.addEventListener("click",function(){roomDlg(x)});g.append(t)});v.append(g)}
function addRoom(){var n=inp("text","","For example 101"),ty=inp("text","Standard"),fl=inp("text","Ground floor"),r=inp("number","","Rate per night");
 dlg("Add room",[fld("Room number",n),fld("Room type",ty),fld("Floor",fl),fld("Rate per night (Rs)",r),el("br"),btn("Add room",async function(){if(!n.value.trim()||!(Number(r.value)>=0)||r.value===""){note("Enter a room number and a rate.",false);return}
  var q=await sb.from("rooms").insert({tenant_id:T.id,number:n.value.trim(),room_type:ty.value.trim()||"Standard",floor:fl.value.trim()||"Ground floor",rate:Number(r.value)});if(q.error){note(q.error.message.indexOf("duplicate")>-1?"This room already exists.":q.error.message,false);return}$("dlg").close();note("Room added.",true);rooms()})])}
function roomDlg(x){var rate=inp("number",x.rate),sr=el("div","row2");
 ["available","cleaning","maintenance"].forEach(function(s){var b=btn(s.charAt(0).toUpperCase()+s.slice(1),async function(){var q=await sb.from("rooms").update({status:s}).eq("id",x.id);if(q.error)note(q.error.message,false);else{$("dlg").close();rooms()}},x.status!==s);b.disabled=x.status==="occupied"||x.status===s;sr.append(b)});
 dlg("Room "+x.number,[el("p","sub",x.room_type+", "+x.floor),el("div","kl","CHANGE STATUS"),sr,el("br"),fld("Rate per night (Rs)",rate),btn("Save rate",async function(){var q=await sb.from("rooms").update({rate:Number(rate.value)||0}).eq("id",x.id);if(q.error)note(q.error.message,false);else{$("dlg").close();note("Rate saved.",true);rooms()}},true),el("br"),el("br"),
  btn("Delete room",async function(){if(!confirm("Delete room "+x.number+"?"))return;var q=await sb.from("rooms").delete().eq("id",x.id);if(q.error)note(q.error.message,false);else{$("dlg").close();rooms()}},true)])}
var bfilt="all";
async function bookings_raw(){var v=VW();var rm=(await sb.from("rooms").select("id,number,rate,status").eq("tenant_id",T.id)).data||[],rmap={};rm.forEach(function(r){rmap[r.id]=r});
 var d=(await sb.from("bookings").select("*").eq("tenant_id",T.id).order("check_in",{ascending:false}).limit(100)).data||[];
 var bar=el("div","tools"),fs=sel([["all","All bookings"],["booked","Upcoming"],["checked_in","In house"],["checked_out","Checked out"],["cancelled","Cancelled"]],bfilt);fs.addEventListener("change",function(){bfilt=fs.value;bookings()});bar.append(fs,btn("New booking",function(){bkDlg(rm)}));v.append(bar);
 var l=d.filter(function(x){return bfilt==="all"||x.status===bfilt});if(!l.length){v.append(emptyState("No bookings","Use New booking to add one."));return}
 var t=tbl(["Guest","Room","Stay","Status",""]);l.forEach(function(x){var r=el("tr");r.append(el("td","",x.guest_name+(x.phone?" ("+x.phone+")":"")),el("td","",rmap[x.room_id]?rmap[x.room_id].number:"-"),el("td","",x.check_in+" to "+x.check_out));var s2=el("td");s2.append(el("span","badge "+(x.status==="checked_in"?"active":x.status==="booked"?"pending":x.status==="cancelled"?"rejected":""),x.status.replace("_"," ")));r.append(s2);var a=el("td","row2");
  if(x.status==="booked")a.append(btn("Check in",async function(){var q=await sb.rpc("check_in_booking",{p_id:x.id});if(q.error)note(q.error.message,false);else{note("Checked in.",true);bookings()}}),btn("Cancel",async function(){if(!confirm("Cancel this booking?"))return;await sb.from("bookings").update({status:"cancelled"}).eq("id",x.id);bookings()},true));
  if(x.status==="checked_in"||x.status==="checked_out"||x.status==="booked")a.append(btn("Guest bill",function(){folio(x)},true));r.append(a);t.append(r)});v.append(wrap(t))}
function bkDlg(rm){if(!rm.length){note("Add rooms first.",false);return}var ro=sel(rm.map(function(r){return[r.id,"Room "+r.number+" ("+money(r.rate)+")"]}),rm[0].id),n=inp("text","","Guest name"),ph=inp("tel","","Phone"),ip=inp("text","","ID proof type and last digits (optional)"),ad=inp("number","1"),a=inp("date",ymd(new Date())),b=inp("date",ymd(new Date(Date.now()+864e5))),rt=inp("number",rm[0].rate),av=inp("number","0"),sr=sel(["Walk-in","Phone","Website","Travel agent","Other"].map(function(z){return[z,z]}),"Walk-in"),nt=inp("text","","Note (optional)");
 ro.addEventListener("change",function(){var r=rm.filter(function(z){return z.id===ro.value})[0];if(r)rt.value=r.rate});
 var g=el("div","fgrid");g.append(fld("Room",ro),fld("Guest name",n),fld("Phone",ph),fld("ID proof",ip),fld("Adults",ad),fld("Check in",a),fld("Check out",b),fld("Rate per night (Rs)",rt),fld("Advance paid (Rs)",av),fld("Source",sr),fld("Note",nt));
 dlg("New booking",[g,el("br"),btn("Save booking",async function(){if(!n.value.trim()||!a.value||!b.value||b.value<=a.value){note("Enter the guest name and valid dates.",false);return}
  var ov=await sb.from("bookings").select("id",{count:"exact",head:true}).eq("room_id",ro.value).in("status",["booked","checked_in"]).lt("check_in",b.value).gt("check_out",a.value);if((ov.count||0)>0){note("This room is already booked for those dates.",false);return}
  var q=await sb.from("bookings").insert({tenant_id:T.id,room_id:ro.value,guest_name:n.value.trim(),phone:ph.value.trim()||null,id_proof:ip.value.trim()||null,adults:parseInt(ad.value,10)||1,check_in:a.value,check_out:b.value,rate:Number(rt.value)||0,advance:Number(av.value)||0,source:sr.value,note:nt.value.trim()||null}).select("id").single();
  if(q.error){note(q.error.message,false);return}if(Number(av.value)>0)await sb.from("folio_charges").insert({tenant_id:T.id,booking_id:q.data.id,description:"Advance payment",amount:Number(av.value),kind:"payment",taxable:false});
  $("dlg").close();note("Booking saved.",true);bookings()})])}
async function folio(b){var ln=(await sb.from("folio_charges").select("*").eq("booking_id",b.id).order("created_at")).data||[],nights=Math.max(1,Math.round((new Date(b.check_out)-new Date(b.check_in))/864e5)),tx=b.rate*nights,ot=0,paid=0,nodes=[];
 ln.forEach(function(x){if(x.kind==="payment")paid+=Number(x.amount);else if(x.taxable)tx+=Number(x.amount);else ot+=Number(x.amount)});
 var g=r2(tx*S.gst_percent/100),tot=r2(tx+g+ot),bal=r2(tot-paid);
 function line(a,c){var p=el("div","bar");p.append(el("span","",a),el("span","",c));nodes.push(p)}
 nodes.push(el("p","sub",b.guest_name+", "+b.check_in+" to "+b.check_out));line("Room, "+nights+" night(s) at "+money(b.rate),money(b.rate*nights));
 ln.forEach(function(x){line((x.kind==="payment"?"Paid: ":"")+x.description,(x.kind==="payment"?"-":"")+money(x.amount))});
 nodes.push(el("hr"));line("GST on room and charges ("+S.gst_percent+"%)",money(g));nodes.push(el("h3","","Total "+money(tot)),el("p","","Paid "+money(paid)),el("h3","",bal>0?"Balance due "+money(bal):"Fully paid"),el("br"));
 if(b.status!=="checked_out"&&b.status!=="cancelled"){nodes.push(row(btn("Add charge",function(){chargeDlg(b,"charge")},true),btn("Add payment",function(){chargeDlg(b,"payment",bal)},true)));
  if(b.status==="checked_in")nodes.push(el("br"),btn("Check out",async function(){var q=await sb.rpc("check_out_booking",{p_id:b.id});if(q.error){note(q.error.message,false);return}$("dlg").close();note("Checked out. The room is marked for cleaning.",true);bookings()}))}
 dlg("Guest bill",nodes)}
function chargeDlg(b,kind,def){var d=inp("text",kind==="payment"?"Payment":"","Description, for example Laundry"),a=inp("number",def>0?def:"","Amount (Rs)");
 dlg(kind==="payment"?"Add payment":"Add charge",[kind==="payment"?el("span"):fld("Description",d),fld("Amount (Rs)",a),el("br"),btn("Save",async function(){if(!(Number(a.value)>0)){note("Enter an amount.",false);return}
  var q=await sb.from("folio_charges").insert({tenant_id:T.id,booking_id:b.id,description:d.value.trim()||"Payment",amount:Number(a.value),kind:kind,taxable:kind==="charge"});if(q.error){note(q.error.message,false);return}note("Saved.",true);folio(b)})])}
function live(){return paint(live_raw)}
function kitchen(){return paint(kitchen_raw)}
function tables(){return paint(tables_raw)}
function waitlist(){return paint(waitlist_raw)}
function reservations(){return paint(reservations_raw)}
function menu(){return paint(menu_raw)}
function inventory(){return paint(inventory_raw)}
function customers(){return paint(customers_raw)}
function coupons(){return paint(coupons_raw)}
function analytics(){return paint(analytics_raw)}
function orderHistory(){return paint(orderHistory_raw)}
function staff(){return paint(staff_raw)}
function rooms(){return paint(rooms_raw)}
function bookings(){return paint(bookings_raw)}
function settingsPage(){return paint(settingsPage_raw)}
sb.auth.getSession().then(function(s){if(s.data.session)enter()});
})();
