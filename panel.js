(function(){
var c=window.MENUARA,sb=supabase.createClient(c.url,c.key),T,S,tab="live",step=1,timer;
function $(i){return document.getElementById(i)}
function el(t,k,x){var e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e}
function note(t,ok){var n=$("note");n.textContent=t;n.className="msg show "+(ok?"ok":"err");setTimeout(function(){n.className="msg"},4500)}
function btn(t,f,alt){var b=el("button","btn sm"+(alt?" alt":""),t);b.type="button";b.addEventListener("click",f);return b}
function inp(type,val,ph){var i=el("input");i.type=type;if(val!=null)i.value=val;if(ph)i.placeholder=ph;return i}
function sel(o,val){var s=el("select");o.forEach(function(x){var p=el("option","",x[1]);p.value=x[0];s.append(p)});s.value=val;return s}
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
 if(["owner","general_manager","manager"].indexOf(T.role)<0){await sb.auth.signOut();note("Captain and kitchen screens arrive in the next update.",false);return}
 S=(await sb.from("tenant_settings").select("*").eq("tenant_id",T.id).single()).data;
 $("login").hidden=true;$("app").hidden=false;$("out").hidden=false;$("who").textContent=T.name;
 loadMap().then(function(){
  sb.channel("rt-o").on("postgres_changes",{event:"INSERT",schema:"public",table:"orders"},function(p){if(p.new.source==="qr"){beep("order");alertBar("New order, table "+lab(p.new.table_id))}refresh()}).on("postgres_changes",{event:"UPDATE",schema:"public",table:"orders"},refresh).subscribe();
  sb.channel("rt-s").on("postgres_changes",{event:"INSERT",schema:"public",table:"service_calls"},function(p){var b=p.new.kind==="bill";beep(b?"bill":"waiter");alertBar("Table "+lab(p.new.table_id)+": "+KL[p.new.kind]);refresh()}).on("postgres_changes",{event:"UPDATE",schema:"public",table:"service_calls"},refresh).subscribe();
  sb.channel("rt-i").on("postgres_changes",{event:"*",schema:"public",table:"inv_transfers"},function(p){var n=p.new||{};
   if(n.to_tenant===T.id&&n.status==="dispatched"){beep("order");alertBar("Supplies are on the way or delivered. Please confirm when received.")}
   if(n.from_tenant===T.id&&n.status==="received")alertBar("An outlet confirmed it received your supplies.");
   if(n.from_tenant===T.id&&n.status==="requested"){beep("waiter");alertBar("An outlet asked for supplies.")}
   if(tab==="inventory")inventory()}).subscribe();
  sb.channel("rt-t").on("postgres_changes",{event:"*",schema:"public",table:"dining_tables"},function(){loadMap();refresh()}).subscribe()});
 timer=setInterval(function(){autoServe();if(tab==="live"||tab==="kitchen")refresh()},30000);
 await loadAccess();S.setup_done?dash():wiz()}
function refresh(){if(!S.setup_done)return;var f={live:live,kitchen:kitchen,tables:tables,waitlist:waitlist}[tab];if(f)f()}
var KL={waiter:"Waiter called",water:"Water requested",cutlery:"Cutlery requested",bill:"Bill requested"},AC=null,soundOn=true,tmap={};try{soundOn=localStorage.getItem("snd")!=="off"}catch(e){}
document.addEventListener("click",function(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume()});
function tone(f,t0,d){if(!AC)return;var o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t0;o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0.0001,n);g.gain.exponentialRampToValueAtTime(0.45,n+0.02);g.gain.exponentialRampToValueAtTime(0.0001,n+d);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+d+0.05)}
function beep(k){if(!soundOn)return;if(k==="order"){tone(660,0,.18);tone(880,.2,.3)}else if(k==="waiter"){tone(1175,0,.12);tone(1175,.18,.12);tone(1175,.36,.12)}else{tone(523,0,.2);tone(392,.25,.35)}}
function setSnd(){var s=$("snd").querySelector("span");(s||$("snd")).textContent=soundOn?"Sound on":"Sound off"}setSnd();
$("snd").addEventListener("click",function(){soundOn=!soundOn;try{localStorage.setItem("snd",soundOn?"on":"off")}catch(e){}setSnd();beep("order")});
function alertBar(t){var a=$("alerts"),d=el("div","alert");d.append(el("b","",t+"  "),btn("Dismiss",function(){d.remove()},true));a.prepend(d);setTimeout(function(){d.remove()},30000)}
async function loadMap(){var d=(await sb.from("dining_tables").select("id,label").eq("tenant_id",T.id)).data||[];tmap={};d.forEach(function(x){tmap[x.id]=x.label})}
function lab(id){return tmap[id]||"?"}
async function autoServe(){if(S.flow_mode!=="simple")return;var cut=new Date(Date.now()-(S.auto_served_minutes||10)*60000).toISOString();await sb.from("orders").update({status:"served"}).eq("tenant_id",T.id).eq("status","ready").lt("status_changed_at",cut)}
/* setup wizard */
function nav(box,back,next){box.append(el("br"),row(back?btn("Back",back,true):el("span"),btn("Next",next)))}
function fileField(label){var w=el("div"),f=el("input");f.type="file";f.accept="image/jpeg,image/png,image/webp,image/gif";var pv=el("img","thumb");pv.hidden=true;pv.alt="Selected image preview";
 f.addEventListener("change",function(){var x=f.files[0];if(!x){pv.hidden=true;return}if(x.size>3145728||["image/jpeg","image/png","image/webp","image/gif"].indexOf(x.type)<0){note("Use a JPG, PNG, WebP or GIF under 3 MB.",false);f.value="";pv.hidden=true;return}pv.src=URL.createObjectURL(x);pv.hidden=false});
 w.append(el("label","",label),f,pv);w.file=function(){return f.files[0]||null};return w}
async function upload(file){if(!file)return null;var ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,5)||"jpg",p=T.id+"/"+rnd()+"."+ext;
 var r=await sb.storage.from("menu-images").upload(p,file,{contentType:file.type,cacheControl:"3600"});if(r.error)throw new Error("Image upload failed ("+r.error.message+")");return sb.storage.from("menu-images").getPublicUrl(p).data.publicUrl}
function thumb(u,alt){var i=el("img","thumb");i.src=u;i.alt=alt;return i}
function previewMenu(cs,it){var d=el("div","pvmenu"),r=el("div","circles");cs.forEach(function(x){var c2=el("div","circ");c2.append(x.image_url?thumb(x.image_url,x.name):el("span","ph",x.name.charAt(0).toUpperCase()),el("span","",x.name));r.append(c2)});d.append(r);
 it.forEach(function(x){var p=el("div","dishp");if(x.image_url)p.append(thumb(x.image_url,x.name));var t=el("div");t.append(el("b","",x.name),el("div","",money(x.price)+(x.is_veg?"  Veg":"  Non-veg")));p.append(t);d.append(p)});return d}
function dishForm(cs,done){var d=el("div"),ct=sel(cs.map(function(x){return[x.id,x.name]}),cs[0].id),n=inp("text","","Dish name"),p=inp("number","","Price"),v=sel([["true","Veg"],["false","Non-veg"]],"true"),ff=fileField("Dish image or GIF (optional)");
 d.append(fld("Category",ct),fld("Dish",n),fld("Price in rupees",p),fld("Type",v),ff,el("br"),btn("Add dish",async function(){
  if(!n.value.trim()||p.value===""||Number(p.value)<0){note("Enter a dish name and a price.",false);return}
  try{var u=await upload(ff.file());var r=await sb.from("menu_items").insert({tenant_id:T.id,category_id:ct.value,name:n.value.trim(),price:Number(p.value),is_veg:v.value==="true",image_url:u});if(r.error)throw r.error;note("Dish added: "+n.value.trim(),true);done()}
  catch(e){note("Could not add the dish: "+(e.message||"unknown error"),false)}}));return d}
function setForm(done){var f=el("div"),g=inp("number",S.gst_percent),sv=inp("number",S.service_charge_percent),
 k=sel([["none","No kitchen screen, captain handles it"],["kds","Kitchen display screen"],["printer","Printer chits"]],S.kitchen_mode),
 cm=sel([["captain","Captain confirms each order"],["direct","Orders go straight to the kitchen"]],S.confirm_mode),mn=inp("number",S.auto_close_minutes),ad=inp("text",S.address||"","Street, area, city"),ot=inp("time",(S.open_time||"09:00").slice(0,5)),ct=inp("time",(S.close_time||"23:00").slice(0,5)),pp=inp("tel",S.public_phone||"","Optional"),oe=sel([["true","On"],["false","Off"]],String(S.ordering_enabled!==false)),fm=sel([["simple","Simple: one tap for Ready, then served automatically"],["full","Full: tap every step"]],S.flow_mode||"simple"),am=inp("number",S.auto_served_minutes||10),bc=inp("color",S.brand_colour||"#B8862B"),lf=fileField("Restaurant logo (optional)"),
 ap=sel([["true","Manager approves payment"],["false","No approval needed"]],String(S.require_payment_approval));
 f.append(fld("Address shown to guests",ad),fld("Opens (India time)",ot),fld("Closes (India time)",ct),fld("Phone shown to guests",pp),fld("Table ordering",oe),fld("GST percent",g),fld("Service charge percent",sv),fld("Kitchen",k),fld("New orders",cm),fld("Close an empty table after (minutes)",mn),fld("Payment",ap),fld("Order steps",fm),fld("Mark ready orders as served after (minutes)",am),fld("Menu accent colour",bc),lf,el("br"),btn("Save",async function(){
  var v={gst_percent:Number(g.value),service_charge_percent:Number(sv.value),kitchen_mode:k.value,confirm_mode:cm.value,auto_close_minutes:parseInt(mn.value,10),require_payment_approval:ap.value==="true",flow_mode:fm.value,address:ad.value.trim()||null,open_time:ot.value||null,close_time:ct.value||null,public_phone:pp.value.trim()||null,ordering_enabled:oe.value==="true",auto_served_minutes:parseInt(am.value,10)};
  try{var lu=await upload(lf.file());if(lu)v.logo_url=lu}catch(e){note("Logo upload failed: "+e.message,false);return}v.brand_colour=bc.value;var r=await sb.from("tenant_settings").update(v).eq("tenant_id",T.id);if(r.error){note("Could not save. Check the values.",false);return}
  Object.assign(S,v);note("Saved.",true);done&&done()}));return f}
async function wiz(){var v=$("view");v.textContent="";$("ptitle").textContent="Set up your restaurant";$("psub").textContent="A few quick steps, then you are ready for service";$("tabs").textContent="";var box=el("div","card");box.append(el("h2","","Setup, step "+step+" of 5"));v.append(box);
 if(step===1){var n=inp("text",T.name);box.append(fld("Business name",n),el("p","","Business type: "+T.business_type));
  nav(box,null,async function(){var r=await sb.from("tenants").update({name:n.value.trim()}).eq("id",T.id);if(r.error){note("Could not save.",false);return}T.name=n.value.trim();$("who").textContent=T.name;step=2;wiz()})}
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
var NAV=[["OPERATIONS",[["live","Dashboard","grid","Live operations at a glance"],["kitchen","Kitchen display","chef","Orders by stage for the kitchen"],["tables","Tables and QR","qr","Table status, QR codes and quick actions"],["waitlist","Waitlist","clock","Guests waiting for a table"],["reservations","Reservations","calendar","Bookings by date"]]],["MENU",[["menu","Menu and dishes","utensils","Dishes, photos and availability"],["inventory","Inventory","box","Stock, wastage and outlet supplies"]]],["BUSINESS",[["customers","Customers","users","Guests who ordered with a phone number"],["analytics","Analytics","chart","Sales, busy hours and top dishes"]]],["MANAGEMENT",[["history","Order history","history","Your latest orders"],["staff","Staff","users","Team, invites, passwords and access"],["settings","Settings","gear","Billing, hours, kitchen and appearance"]]]];
function dash(){var t=$("tabs");t.textContent="";var cur;
 NAV.forEach(function(g){var items=g[1].filter(function(x){return can(x[0])});if(!items.length)return;t.append(el("div","ng",g[0]));items.forEach(function(x){var b=el("button","nv"+(x[0]===tab?" on":""));b.type="button";b.append(mIcon(x[2]),el("span","",x[1]));if(x[0]===tab)cur=x;b.addEventListener("click",function(){tab=x[0];dash()});t.append(b)})});
 if(!cur){tab="live";return dash()}
 $("ptitle").textContent=cur[1];$("psub").textContent=cur[3];
 var v=$("view");v.classList.remove("enter");void v.offsetWidth;v.classList.add("enter");
 ({live:live,kitchen:kitchen,tables:tables,waitlist:waitlist,reservations:reservations,menu:menu,inventory:inventory,customers:customers,analytics:analytics,history:orderHistory,staff:staff,settings:settingsPage})[tab]()}
var NEXT={placed:["confirmed","Confirm"],confirmed:["preparing","Start preparing"],preparing:["ready","Mark ready"],ready:["served","Mark served"]};
async function live(){
 var tb=(await sb.from("dining_tables").select("id,label,status").eq("tenant_id",T.id).in("status",["occupied","bill_requested"])).data||[];
 var o=(await sb.from("orders").select("id,status,created_at,note,guest_name,guest_phone,table_id,order_items(name,qty,unit_price),table_sessions!inner(status)").eq("tenant_id",T.id).in("table_sessions.status",["open","ordering","bill_requested"]).order("created_at")).data||[];
 var sc=(await sb.from("service_calls").select("id,kind,table_id").eq("tenant_id",T.id).eq("status","open")).data||[];
 var v=$("view");v.textContent="";await dashKpi(v,tb,o);tb.sort(function(a,b){return a.label.localeCompare(b.label,undefined,{numeric:true})});
 if(!tb.length){v.append(emptyState("No live orders right now","New table orders appear here as cards automatically."));return}
 var g=el("div","grid");
 tb.forEach(function(t){var os=o.filter(function(x){return x.table_id===t.id}),cl=sc.filter(function(x){return x.table_id===t.id}),c2=el("div","card tcard");
  var mins=os.length?Math.max(0,Math.round((Date.now()-new Date(os[0].created_at))/60000)):0;
  c2.append(el("h3","","Table "+t.label),el("span","badge "+(t.status==="bill_requested"?"rejected":"pending"),t.status==="bill_requested"?"bill requested":"seated "+mins+" min"));
  cl.forEach(function(x){var a=el("div","alert");a.append(el("b","",KL[x.kind]+"  "),btn("Done",async function(){await sb.from("service_calls").update({status:"done"}).eq("id",x.id);live()},true));c2.append(a)});
  var gu=os.filter(function(x){return x.guest_name||x.guest_phone})[0];if(gu)c2.append(el("p","sub",[gu.guest_name,gu.guest_phone].filter(Boolean).join(", ")));
  var sub=0;
  os.forEach(function(x){var b=el("div","ord");b.append(el("span","badge "+(x.status==="placed"?"pending":x.status==="cancelled"?"rejected":"active"),x.status));
   x.order_items.forEach(function(i){b.append(el("p","",i.qty+" x "+i.name));if(x.status!=="cancelled")sub+=i.qty*i.unit_price});if(x.note)b.append(el("p","sub","Note: "+x.note));
   var n=NEXT[x.status],a=[];if(n)a.push(btn(n[1],async function(){var r=await sb.from("orders").update({status:n[0]}).eq("id",x.id);if(r.error)note(r.error.message,false);live()}));
   if(x.status==="placed"||x.status==="confirmed"||x.status==="preparing")a.push(btn("Cancel",async function(){if(confirm("Cancel this order?")){await sb.from("orders").update({status:"cancelled"}).eq("id",x.id);live()}},true));
   if(a.length)b.append(row.apply(null,a));c2.append(b)});
  var sv=r2(sub*S.service_charge_percent/100),gs=r2((sub+sv)*S.gst_percent/100);
  c2.append(el("h3","","Total "+money(sub+sv+gs)),row(btn("Add items",function(){addItems(t)},true),btn("Bill and settle",function(){settle(t)})));g.append(c2)});
 v.append(g)}
async function addItems(t){var cs=(await sb.from("categories").select("id,name,image_url").eq("tenant_id",T.id).eq("is_active",true).order("sort")).data||[],it=(await sb.from("menu_items").select("id,category_id,name,price,image_url").eq("tenant_id",T.id).eq("is_available",true)).data||[],cart={},cur=cs[0]&&cs[0].id,box=el("div");
 function draw(){box.textContent="";var ch=el("div","circles");cs.forEach(function(c3){var b=el("button","circ"+(cur===c3.id?" on":""));b.type="button";b.append(c3.image_url?thumb(c3.image_url,c3.name):el("span","ph",c3.name.charAt(0).toUpperCase()),el("span","",c3.name));b.addEventListener("click",function(){cur=c3.id;draw()});ch.append(b)});box.append(ch);
  it.filter(function(i){return i.category_id===cur}).forEach(function(i){var r=el("div","rowitem");if(i.image_url)r.append(thumb(i.image_url,i.name));r.append(el("span","",i.name+", "+money(i.price)));var q=cart[i.id]||0,s=el("div","step");s.append(btn("-",function(){cart[i.id]=Math.max(0,q-1);draw()},true),el("span","",String(q)),btn("+",function(){cart[i.id]=q+1;draw()}));r.append(s);box.append(r)});
  var n=Object.keys(cart).reduce(function(a,k){return a+cart[k]},0);
  box.append(el("br"),btn("Send order ("+n+" items)",async function(){if(!n){note("Pick at least one dish.",false);return}
   var items=Object.keys(cart).filter(function(k){return cart[k]>0}).map(function(k){return{item_id:k,qty:cart[k]}});
   var r=await sb.rpc("staff_place_order",{p_table:t.id,p_items:items,p_note:null});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Order added to table "+t.label+".",true);refresh()}))}
 draw();dlg("Add items, table "+t.label,[box])}
async function billOf(tid){var ss=(await sb.from("table_sessions").select("id").eq("table_id",tid).in("status",["open","ordering","bill_requested"])).data||[],sub=0;
 if(ss.length){var oi=(await sb.from("order_items").select("qty,unit_price,orders!inner(status,session_id)").in("orders.session_id",ss.map(function(x){return x.id})).neq("orders.status","cancelled")).data||[];oi.forEach(function(x){sub+=x.qty*x.unit_price})}
 var sv=r2(sub*S.service_charge_percent/100),g=r2((sub+sv)*S.gst_percent/100);return{sub:sub,sv:sv,g:g,t:r2(sub+sv+g)}}
async function tables(){var d=(await sb.from("dining_tables").select("*").eq("tenant_id",T.id)).data||[];d.sort(function(a,b){return a.label.localeCompare(b.label,undefined,{numeric:true})});
 var v=$("view");v.textContent="";if(!d.length){v.append(el("p","","No tables yet. Add tables in setup or ask Menuara."));return}
 var g=el("div","grid");d.forEach(function(x){var c2=el("div","card");c2.append(el("h3","","Table "+x.label),el("span","badge "+(x.status==="available"?"active":x.status==="occupied"?"pending":"rejected"),x.status.replace("_"," ")),el("br"),el("br"));
  var a=[btn("QR code",function(){qr(x)},true)];if(x.status!=="available")a.push(btn("Bill and settle",function(){settle(x)}));c2.append(row.apply(null,a));g.append(c2)});v.append(g)}
function qr(t){var url=location.origin+"/m#"+t.qr_token,q=qrcode(0,"M");q.addData(url);q.make();var im=el("img");im.src=q.createDataURL(6,2);im.alt="QR code for table "+t.label;
 var u=el("p","",url);u.className="url";dlg("Table "+t.label+" QR",[im,u,row(btn("Print",function(){window.print()},true),btn("Make a new QR",async function(){if(!confirm("The old QR code will stop working. Continue?"))return;var k=rnd();var r=await sb.from("dining_tables").update({qr_token:k}).eq("id",t.id);if(r.error)note("Could not change the QR.",false);else{t.qr_token=k;qr(t)}},true))])}
async function settle(t){var b=await billOf(t.id);dlg("Table "+t.label+" bill",[el("p","","Subtotal "+money(b.sub)),el("p","","Service charge "+money(b.sv)),el("p","","GST "+money(b.g)),el("h3","","Collect "+money(b.t)),
 btn("Payment received, free the table",async function(){var r=await sb.rpc("settle_table",{p_table:t.id});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Table "+t.label+" is free.",true);refresh()})])}
async function menu(){var cs=(await sb.from("categories").select("*").eq("tenant_id",T.id).order("sort")).data||[],it=(await sb.from("menu_items").select("*").eq("tenant_id",T.id).order("created_at")).data||[];
 var v=$("view");v.textContent="";var b=el("div","card");b.append(el("h2","","Menu"));
 if(cs.length)b.append(dishForm(cs,menu));it.forEach(function(x){var l=el("label","chk"),i=el("input");i.type="checkbox";i.checked=x.is_available;
  i.addEventListener("change",async function(){var r=await sb.from("menu_items").update({is_available:i.checked}).eq("id",x.id);if(r.error){i.checked=!i.checked;note("Could not update.",false)}});
  l.append(i);if(x.image_url)l.append(thumb(x.image_url,x.name));l.append(document.createTextNode(x.name+", "+money(x.price)+(x.is_available?"":" (sold out)")));b.append(l)});v.append(b)}
/* inventory */
var STT={requested:"Requested",dispatched:"On the way",received:"Received",cancelled:"Cancelled"},UNITS=["kg","g","l","ml","pcs","pack","dozen"];
function tbl(h){var t=el("table"),r=el("tr");h.forEach(function(x){r.append(el("th","",x))});t.append(r);return t}
function wrap(t){var w=el("div","tw");w.append(t);return w}
function fdt(d){return d?new Date(d).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}):""}
async function inventory(){var v=$("view");v.textContent="";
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
function can(t){if(T.role==="owner")return true;var x=RA.filter(function(r){return r.tab===t})[0];return x?x.allowed:(t!=="staff"&&t!=="settings")}
async function loadAccess(){RA=(await sb.from("role_access").select("tab,allowed").eq("tenant_id",T.id).eq("role",T.role)).data||[];
 var ps=(await sb.from("platform_settings").select("key,value")).data||[],m={};ps.forEach(function(x){m[x.key]=x.value});
 if(m.maintenance_on==="true"){var b=el("div","alert");b.append(el("b","","Maintenance notice:  "),document.createTextNode(m.maintenance_message||"The system is under maintenance."));$("alerts").prepend(b)}
 if(m.support_email){$("who").title="Support: "+m.support_email}}
async function orderHistory(){var v=$("view");v.textContent="";var o=(await sb.from("orders").select("id,status,created_at,table_id,order_items(name,qty,unit_price)").eq("tenant_id",T.id).order("created_at",{ascending:false}).limit(100)).data||[];
 var c2=el("div","card");c2.append(el("h2","","Order history"),el("p","sub","Your latest 100 orders."));
 if(!o.length){c2.append(el("p","","No orders yet."));v.append(c2);return}
 var t=tbl(["Time","Table","Items","Total before tax","Status"]);o.forEach(function(x){var tot=x.order_items.reduce(function(a,i){return a+i.qty*i.unit_price},0),r=el("tr");
  r.append(el("td","",fdt(x.created_at)),el("td","",lab(x.table_id)),el("td","",x.order_items.map(function(i){return i.qty+" x "+i.name}).join(", ")),el("td","",money(tot)));var s2=el("td");s2.append(el("span","badge "+(x.status==="cancelled"?"rejected":"active"),x.status));r.append(s2);t.append(r)});
 c2.append(wrap(t));v.append(c2)}
function bars(m,fmt){var d=el("div","hb"),mx=Math.max.apply(null,Object.keys(m).map(function(k){return m[k]}).concat([1]));Object.keys(m).forEach(function(k){var r=el("div","hrow"),b=el("div","hfill");b.style.width=Math.max(2,m[k]/mx*100)+"%";r.append(el("span","hl",k),b,el("span","hv",fmt?fmt(m[k]):String(m[k])));d.append(r)});return d}
async function analytics(){var v=$("view");v.textContent="";var since=new Date(Date.now()-7*864e5).toISOString();
 var o=(await sb.from("orders").select("created_at,order_items(name,qty,unit_price)").eq("tenant_id",T.id).neq("status","cancelled").gte("created_at",since).limit(3000)).data||[];
 var day={},top={},hr={},tot=0,today=0,td=new Date().toDateString();
 o.forEach(function(x){var d=new Date(x.created_at),sum=0;x.order_items.forEach(function(i){sum+=i.qty*i.unit_price;top[i.name]=(top[i.name]||0)+i.qty});tot+=sum;if(d.toDateString()===td)today+=sum;
  var k=d.toLocaleDateString("en-IN",{day:"2-digit",month:"short"});day[k]=(day[k]||0)+sum;var h=d.getHours()+":00";hr[h]=(hr[h]||0)+1});
 var kp=el("div","kpis");[["Sales today",money(today)],["Sales, last 7 days",money(tot)],["Orders, last 7 days",String(o.length)],["Average order",money(o.length?tot/o.length:0)]].forEach(function(a){var d=el("div","kpi");d.append(el("b","",a[1]),el("span","",a[0]));kp.append(d)});v.append(kp);
 var t5={};Object.keys(top).sort(function(a,b){return top[b]-top[a]}).slice(0,6).forEach(function(k){t5[k]=top[k]});
 var hs={};Object.keys(hr).sort(function(a,b){return parseInt(a)-parseInt(b)}).forEach(function(k){hs[k]=hr[k]});
 [["Sales by day (before tax)",day,money],["Busiest hours (orders)",hs],["Top dishes (quantity sold)",t5]].forEach(function(a){var c2=el("div","card");c2.append(el("h3","",a[0]));c2.append(Object.keys(a[1]).length?bars(a[1],a[2]):el("p","","No data yet."));v.append(c2,el("br"))})}
var ROLES=[["general_manager","General manager"],["manager","Manager"],["captain","Captain"],["kitchen","Kitchen"],["receptionist","Receptionist"],["housekeeping","Housekeeping"],["maintenance","Maintenance"],["laundry","Laundry"],["security","Security"],["accounts","Accounts"]],TABS=[["live","Dashboard"],["tables","Tables and QR"],["menu","Menu"],["inventory","Inventory"],["history","Order history"],["analytics","Analytics"],["settings","Settings"]];
async function staff(){var v=$("view");v.textContent="";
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
function kpiRow(v,items){var k=el("div","kpis");items.forEach(function(x){var d=el("div","kpi"),i=el("span","ki"),b=el("b","",String(x[1]));i.append(mIcon(x[2]));d.append(el("span","kl",x[0]),b,el("span","ks",x[3]||""),i);k.append(d);countUp(b,x[1])});v.append(k)}
async function dashKpi(v,tb,o){var all=(await sb.from("dining_tables").select("id",{count:"exact",head:true}).eq("tenant_id",T.id)).count||0,ses=(await sb.from("table_sessions").select("id",{count:"exact",head:true}).eq("tenant_id",T.id).in("status",["open","ordering","bill_requested"])).count||0;
 kpiRow(v,[["Pending bills",tb.filter(function(t){return t.status==="bill_requested"}).length,"bill","bill requests waiting"],["Kitchen orders",o.filter(function(x){return["placed","confirmed","preparing"].indexOf(x.status)>-1}).length,"chef","in the kitchen"],["Occupied tables",tb.length,"qr","of "+all+" tables"],["Guest sessions",ses,"users","open table sessions"]]);
 var h=el("h2","sec");h.append(el("span","pulse"),document.createTextNode("Live orders"));v.append(h)}
async function kitchen(){var v=$("view");v.textContent="";
 var o=(await sb.from("orders").select("id,status,created_at,note,table_id,order_items(name,qty),table_sessions!inner(status)").eq("tenant_id",T.id).in("status",["placed","confirmed","preparing","ready"]).in("table_sessions.status",["open","ordering","bill_requested"]).order("created_at")).data||[];
 var bar=el("div","tools");bar.append(el("span","sub","Tap the button on a ticket to move it on. Green is on time, amber over 10 minutes, red over 20."),btn("Full screen",function(){var d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen()},true));v.append(bar);
 var nx={placed:["preparing","Start"],confirmed:["preparing","Start"],preparing:["ready","Ready"],ready:["served","Served"]},cols=[["New",["placed","confirmed"]],["Preparing",["preparing"]],["Ready to serve",["ready"]]],g=el("div","kboard");
 cols.forEach(function(cl){var c2=el("div","kcol"),l=o.filter(function(x){return cl[1].indexOf(x.status)>-1});c2.append(el("h3","",cl[0]+" ("+l.length+")"));if(!l.length)c2.append(el("p","sub","Nothing here."));
  l.forEach(function(x){var m=Math.max(0,Math.round((Date.now()-new Date(x.created_at))/60000)),k=el("div","ticket "+(m>20?"late":m>10?"warn":"ok")),h=el("div","bar");h.append(el("b","","Table "+lab(x.table_id)),el("span","sub",m+" min"));k.append(h);
   x.order_items.forEach(function(i){k.append(el("p","",i.qty+" x "+i.name))});if(x.note)k.append(el("p","sub","Note: "+x.note));
   var n=nx[x.status];k.append(el("br"),btn(n[1],async function(){var r=await sb.from("orders").update({status:n[0]}).eq("id",x.id);if(r.error)note(r.error.message,false);else kitchen()}));c2.append(k)});g.append(c2)});v.append(g)}
async function waitlist(){var v=$("view");v.textContent="";var w=(await sb.from("waitlist").select("*").eq("tenant_id",T.id).eq("status","waiting").order("created_at")).data||[];
 var c1=el("div","card"),n=inp("text","","Guest name"),ph=inp("tel","","Phone (optional)"),ps=inp("number","2"),nt=inp("text","","Note (optional)");ps.min="1";
 c1.append(el("h3","","Add a party"),fld("Name",n),fld("Phone",ph),fld("Party size",ps),fld("Note",nt),el("br"),btn("Add to waitlist",async function(){if(!n.value.trim()){note("Enter the guest name.",false);return}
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
async function reservations(){var v=$("view");v.textContent="";if(!rdate)rdate=ymd(new Date());var a=new Date(rdate+"T00:00:00"),b=new Date(a.getTime()+864e5);
 var rs=(await sb.from("reservations").select("*").eq("tenant_id",T.id).gte("starts_at",a.toISOString()).lt("starts_at",b.toISOString()).order("starts_at")).data||[],tb=(await sb.from("dining_tables").select("id,label").eq("tenant_id",T.id)).data||[];
 tb.sort(function(x,y){return x.label.localeCompare(y.label,undefined,{numeric:true})});
 var bar=el("div","tools"),dt=inp("date",rdate);dt.addEventListener("change",function(){rdate=dt.value||ymd(new Date());reservations()});bar.append(fld("Date",dt),btn("New reservation",function(){resForm(tb)}));v.append(bar);
 if(!rs.length){v.append(emptyState("No reservations on this date","Add one with New reservation."));return}
 var t=tbl(["Time","Guest","Party","Table","Status",""]);rs.forEach(function(x){var r=el("tr");r.append(el("td","",new Date(x.starts_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})),el("td","",x.name+(x.phone?" ("+x.phone+")":"")),el("td","",String(x.party_size)),el("td","",x.table_id?lab(x.table_id):"-"));
  var s2=el("td");s2.append(el("span","badge "+(x.status==="booked"?"pending":x.status==="seated"||x.status==="completed"?"active":"rejected"),x.status.replace("_"," ")));r.append(s2);var a2=el("td","row2");
  if(x.status==="booked")a2.append(btn("Seat",function(){seatPick("reservation",x)}),btn("Cancel",async function(){await sb.from("reservations").update({status:"cancelled"}).eq("id",x.id);reservations()},true),btn("No show",async function(){await sb.from("reservations").update({status:"no_show"}).eq("id",x.id);reservations()},true));
  if(x.status==="seated")a2.append(btn("Complete",async function(){await sb.from("reservations").update({status:"completed"}).eq("id",x.id);reservations()},true));r.append(a2);t.append(r)});v.append(wrap(t))}
function resForm(tb){var n=inp("text","","Guest name"),ph=inp("tel","","Phone"),ps=inp("number","2"),d=inp("date",rdate||ymd(new Date())),tm=inp("time","20:00"),tt=sel([["","No table yet"]].concat(tb.map(function(z){return[z.id,"Table "+z.label]})),""),nt=inp("text","","Note (optional)");
 dlg("New reservation",[fld("Name",n),fld("Phone",ph),fld("Party size",ps),fld("Date",d),fld("Time",tm),fld("Table",tt),fld("Note",nt),el("br"),btn("Save reservation",async function(){if(!n.value.trim()||!d.value||!tm.value){note("Enter name, date and time.",false);return}
  var r=await sb.from("reservations").insert({tenant_id:T.id,name:n.value.trim(),phone:ph.value.trim()||null,party_size:parseInt(ps.value,10)||2,starts_at:new Date(d.value+"T"+tm.value).toISOString(),table_id:tt.value||null,note:nt.value.trim()||null});
  if(r.error){note(r.error.message,false);return}$("dlg").close();note("Reservation saved.",true);rdate=d.value;reservations()})])}
async function customers(){var v=$("view");v.textContent="";var d=(await sb.from("customer_stats").select("*").eq("tenant_id",T.id).order("last_visit",{ascending:false}).limit(500)).data||[];
 var bar=el("div","tools"),q=inp("search","","Search by name or phone");bar.append(q,btn("Export CSV",function(){csv(d)},true));v.append(bar);var box=el("div");v.append(box);
 function draw(){box.textContent="";var s=q.value.trim().toLowerCase(),l=d.filter(function(x){return!s||((x.name||"")+" "+x.phone).toLowerCase().indexOf(s)>-1});
  if(!l.length){box.append(emptyState("No customers yet","Guests who add a phone number when ordering appear here."));return}
  var t=tbl(["Name","Phone","Orders","Spent before tax","Last visit"]);l.forEach(function(x){var r=el("tr");r.append(el("td","",x.name||"-"),el("td","",x.phone),el("td","",String(x.orders)),el("td","",money(x.spent)),el("td","",fdt(x.last_visit)));t.append(r)});box.append(wrap(t))}
 q.addEventListener("input",draw);draw()}
function csv(d){var rows=[["Name","Phone","Orders","Spent","Last visit"]].concat(d.map(function(x){return[x.name||"",x.phone,x.orders,x.spent,x.last_visit]}));
 var s2=rows.map(function(r){return r.map(function(c){c=String(c);if(/^[=+\-@]/.test(c))c="'"+c;return'"'+c.replace(/"/g,'""')+'"'}).join(",")}).join("\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s2],{type:"text/csv"}));a.download="customers.csv";document.body.append(a);a.click();a.remove()}
function settingsPage(){var v=$("view");v.textContent="";var a=el("div","card"),sw=el("div","swatches");a.append(el("h3","","Appearance"),el("p","sub","Pick the look of this panel. It only changes this device."));
 [["gold","Brass","#B8862B","#1B1B1B"],["forest","Forest","#6D3BFF","#1F3D2B"],["navy","Navy","#FF6B5B","#14213D"],["ink","Ink","#E65BC4","#050505"],["walnut","Walnut","#E2582D","#3B241B"]].forEach(function(q){var b=el("button","sw"+(mPal()===q[0]?" on":""));b.type="button";b.title=q[1];b.setAttribute("aria-label",q[1]);b.style.background="linear-gradient(135deg,"+q[3]+" 50%,"+q[2]+" 50%)";b.addEventListener("click",function(){mSetPal(q[0]);settingsPage()});sw.append(b)});a.append(sw);
 var b2=el("div","card");b2.append(el("h2","","Business settings"),setForm(null));v.append(a,el("br"),b2)}
function genPw(){var c="abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789",a=new Uint8Array(10);crypto.getRandomValues(a);return Array.from(a,function(b){return c[b%c.length]}).join("")}
function resetPw(x,p){var n=inp("text",genPw());dlg("Reset password for "+((p&&(p.full_name||p.email))||"staff"),[el("p","sub","Set a temporary password and tell it to the staff member. They are signed out everywhere and should change it after logging in."),fld("Temporary password",n),el("br"),row(btn("Generate new",function(){n.value=genPw()},true),btn("Reset password",async function(){var r=await sb.rpc("reset_staff_password",{p_tenant:T.id,p_user:x.user_id,p_new:n.value});if(r.error){note(r.error.message,false);return}$("dlg").close();note("Password reset. Share the temporary password with them.",true)}))])}
$("pw").addEventListener("click",function(){var a=inp("password","","New password"),b=inp("password","","Repeat new password");dlg("Change my password",[fld("New password",a),fld("Repeat",b),el("br"),btn("Save password",async function(){if(a.value.length<8){note("Use at least 8 characters.",false);return}if(a.value!==b.value){note("The passwords do not match.",false);return}var r=await sb.auth.updateUser({password:a.value});if(r.error)note(r.error.message,false);else{$("dlg").close();note("Password changed.",true)}})])});
var ip=null;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();ip=e;$("inst").hidden=false});
$("inst").addEventListener("click",async function(){if(!ip)return;ip.prompt();await ip.userChoice;ip=null;$("inst").hidden=true});
$("calbtn").addEventListener("click",function(){if(!T)return;dlg("Calendar",[mCal(new Date(),async function(m){var a=new Date(m.getFullYear(),m.getMonth(),1).toISOString(),b=new Date(m.getFullYear(),m.getMonth()+1,1).toISOString(),d=(await sb.from("reservations").select("starts_at").eq("tenant_id",T.id).in("status",["booked","seated"]).gte("starts_at",a).lt("starts_at",b)).data||[],o={};d.forEach(function(x){var k=ymd(new Date(x.starts_at));o[k]=(o[k]||0)+1});return o},function(k){rdate=k;tab="reservations";$("dlg").close();if(S&&S.setup_done)dash()}),el("p","sub","Dots mark days with reservations. Tap a day to open it.")])});
if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(function(){});
sb.auth.getSession().then(function(s){if(s.data.session)enter()});
})();
