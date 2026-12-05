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
  sb.channel("rt-t").on("postgres_changes",{event:"*",schema:"public",table:"dining_tables"},function(){loadMap();refresh()}).subscribe()});
 timer=setInterval(function(){autoServe();if(tab==="live")refresh()},30000);
 S.setup_done?dash():wiz()}
function refresh(){if(!S.setup_done)return;if(tab==="live")live();else if(tab==="tables")tables()}
var KL={waiter:"Waiter called",water:"Water requested",cutlery:"Cutlery requested",bill:"Bill requested"},AC=null,soundOn=true,tmap={};try{soundOn=localStorage.getItem("snd")!=="off"}catch(e){}
document.addEventListener("click",function(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume()});
function tone(f,t0,d){if(!AC)return;var o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t0;o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0.0001,n);g.gain.exponentialRampToValueAtTime(0.45,n+0.02);g.gain.exponentialRampToValueAtTime(0.0001,n+d);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+d+0.05)}
function beep(k){if(!soundOn)return;if(k==="order"){tone(660,0,.18);tone(880,.2,.3)}else if(k==="waiter"){tone(1175,0,.12);tone(1175,.18,.12);tone(1175,.36,.12)}else{tone(523,0,.2);tone(392,.25,.35)}}
function setSnd(){$("snd").textContent=soundOn?"Sound on":"Sound off"}setSnd();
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
async function wiz(){var v=$("view");v.textContent="";var box=el("div","card");box.append(el("h2","","Setup, step "+step+" of 5"));v.append(box);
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
function dash(){var t=$("tabs");t.textContent="";[["live","Dashboard"],["tables","Tables and QR"],["menu","Menu"],["settings","Settings"]].forEach(function(x){var b=el("button",x[0]===tab?"on":"",x[1]);b.addEventListener("click",function(){tab=x[0];dash()});t.append(b)});
 if(tab==="live")live();else if(tab==="tables")tables();else if(tab==="menu")menu();else{var v=$("view");v.textContent="";var b=el("div","card");b.append(el("h2","","Settings"),setForm(null));v.append(b)}}
var NEXT={placed:["confirmed","Confirm"],confirmed:["preparing","Start preparing"],preparing:["ready","Mark ready"],ready:["served","Mark served"]};
async function live(){
 var tb=(await sb.from("dining_tables").select("id,label,status").eq("tenant_id",T.id).neq("status","available")).data||[];
 var o=(await sb.from("orders").select("id,status,created_at,note,guest_name,guest_phone,table_id,order_items(name,qty,unit_price),table_sessions!inner(status)").eq("tenant_id",T.id).in("table_sessions.status",["open","ordering","bill_requested"]).order("created_at")).data||[];
 var sc=(await sb.from("service_calls").select("id,kind,table_id").eq("tenant_id",T.id).eq("status","open")).data||[];
 var v=$("view");v.textContent="";tb.sort(function(a,b){return a.label.localeCompare(b.label,undefined,{numeric:true})});
 if(!tb.length){v.append(el("p","","No tables are occupied right now. New orders appear here as cards."));return}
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
sb.auth.getSession().then(function(s){if(s.data.session)enter()});
})();
