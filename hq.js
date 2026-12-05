(function(){
var hv=null,c=window.MENUARA,sb=supabase.createClient(c.url,c.key),plans=[],tenants=[],tab="pending",full=false;
function $(i){return document.getElementById(i)}
function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function note(t,ok){var n=$("note");n.textContent=t;n.className="msg show "+(ok?"ok":"err");setTimeout(function(){n.className="msg"},4000)}
function btn(t,fn,alt){var b=el("button","btn sm"+(alt?" alt":""),t);b.type="button";b.addEventListener("click",fn);return b}
function fmt(d){return d?new Date(d).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}):"-"}
function dlg(title,nodes){$("dt").textContent=title;var b=$("db");b.textContent="";nodes.forEach(function(n){b.append(n)});if(!$("dlg").open)$("dlg").showModal()}
$("dx").addEventListener("click",function(){$("dlg").close()});
function field(label,input){var w=el("div");w.append(el("label","",label),input);return w}
function num(v){var i=el("input");i.type="number";i.min="0";i.value=v;return i}
$("login-form").addEventListener("submit",async function(e){e.preventDefault();var f=e.target;
 var r=await sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value});
 if(r.error){alert("Email or password is not correct.");return}enter()});
$("out").addEventListener("click",async function(){await sb.auth.signOut();location.reload()});
async function enter(){var a=await sb.from("platform_admins").select("access").maybeSingle();
 if(!a.data){await sb.auth.signOut();alert("This account is not a super admin.");return}
 full=a.data.access==="full";$("login").hidden=true;$("app").hidden=false;$("out").hidden=false;$("who").textContent=full?"Full access":"Limited access";await load()}
async function load(){plans=(await sb.from("plans").select("id,code,name,business_type")).data||[];
 tenants=(await sb.from("tenants").select("*").is("deleted_at",null).order("created_at",{ascending:false})).data||[];render()}
function state(t){if(t.status!=="active")return t.status;var e=t.subscription_ends_at&&new Date(t.subscription_ends_at);return e&&e<new Date()?"expired":"active"}
function soon(t){var e=t.subscription_ends_at&&new Date(t.subscription_ends_at);return t.status==="active"&&e&&e>new Date()&&e-new Date()<30*864e5}
function render(){var k=$("kpis");k.textContent="";
 var st=tenants.map(state),n=function(s){return st.filter(function(x){return x===s}).length},sn=tenants.filter(soon).length;
 [["Active",n("active")],["Inactive",n("suspended")+n("rejected")],["Pending approval",n("pending")],["Expiring in 30 days",sn],["Expired",n("expired")]].forEach(function(p){var d=el("div","kpi");d.append(el("b","",p[1]),el("span","",p[0]));k.append(d)});
 var r=$("renewal");r.hidden=!(sn||n("expired"));r.textContent=r.hidden?"":(n("expired")+" expired and "+sn+" expiring soon. Renew them from the Restaurants tab.");
 var q=$("q").value.toLowerCase(),l=$("list");l.textContent="";
 if(hv){clearInterval(hv);hv=null}if(tab==="logs")return logs(l);if(tab==="settings")return psettings(l);if(tab==="templates")return templates(l);if(tab==="webhooks")return webhooks(l);if(tab==="admins")return admins(l);if(tab==="health")return health(l);
 var rows=tenants.filter(function(t){return(tab==="pending"?t.status==="pending":t.status!=="pending")&&t.name.toLowerCase().indexOf(q)>-1});
 if(!rows.length){l.append(el("p","","Nothing here yet."));return}
 var tb=el("table"),h=el("tr");["Business","Type","Status","Ends","Price",""].forEach(function(x){h.append(el("th","",x))});tb.append(h);
 rows.forEach(function(t){var tr=el("tr"),s=state(t);tr.append(el("td","",t.name),el("td","",t.business_type));
  var c3=el("td");c3.append(el("span","badge "+s,s));tr.append(c3,el("td","",fmt(t.subscription_ends_at)),el("td","",t.price_inr?"Rs "+t.price_inr+" / "+t.billing_cycle:"-"));
  var a=el("td","row2");
  if(t.status==="pending"){a.append(btn("Approve",function(){approve(t)}),btn("Reject",function(){reject(t)},true))}
  else{a.append(btn("Renew",function(){renew(t)}),btn("Features",function(){features(t)},true),btn("Delete",function(){delT(t)},true),btn(t.status==="suspended"?"Activate":"Suspend",function(){setStatus(t,t.status==="suspended"?"active":"suspended")},true))}
  tr.append(a);tb.append(tr)});
 var w=el("div","tw");w.append(tb);l.append(w)}
$("tabs").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;tab=b.dataset.t;[].forEach.call($("tabs").querySelectorAll("button"),function(x){x.classList.toggle("on",x===b)});$("ptitle").textContent=b.textContent;render()});
$("q").addEventListener("input",render);
function planSelect(type){var s=el("select");plans.filter(function(p){return !type||p.business_type===type}).forEach(function(p){var o=el("option","",p.name);o.value=p.id;s.append(o)});return s}
function priceFields(t){var cy=el("select");["monthly","yearly","custom"].forEach(function(x){var o=el("option","",x);o.value=x;cy.append(o)});cy.value=t.billing_cycle||"monthly";return{cy:cy,pr:num(t.price_inr||"")}}
function approve(t){var pl=planSelect(t.business_type),mo=num(12),p=priceFields(t);
 var go=btn("Approve and start",async function(){
  var r=await sb.rpc("approve_tenant",{p_tenant:t.id,p_plan:pl.value,p_months:parseInt(mo.value,10)});
  if(r.error){note(r.error.message,false);return}
  if(p.pr.value!=="")await sb.rpc("set_tenant_price",{p_tenant:t.id,p_price:Number(p.pr.value),p_cycle:p.cy.value});
  $("dlg").close();note(t.name+" approved. Email the owner that they can sign in.",true);load()});
 dlg("Approve "+t.name,[field("Plan",pl),field("Duration in months",mo),field("Price in rupees",p.pr),field("Billing",p.cy),el("br"),go])}
async function reject(t){if(!confirm("Reject "+t.name+"?"))return;var r=await sb.rpc("reject_tenant",{p_tenant:t.id});if(r.error)note(r.error.message,false);else{note("Rejected.",true);load()}}
function renew(t){var mo=num(12),p=priceFields(t);
 dlg("Renew "+t.name,[field("Add months",mo),field("Price in rupees",p.pr),field("Billing",p.cy),el("br"),btn("Renew",async function(){
  var r=await sb.rpc("renew_tenant",{p_tenant:t.id,p_months:parseInt(mo.value,10)});if(r.error){note(r.error.message,false);return}
  if(p.pr.value!=="")await sb.rpc("set_tenant_price",{p_tenant:t.id,p_price:Number(p.pr.value),p_cycle:p.cy.value});
  $("dlg").close();note("Renewed.",true);load()})])}
async function setStatus(t,s){var r=await sb.from("tenants").update({status:s}).eq("id",t.id);if(r.error)note(r.error.message,false);else{note("Updated.",true);load()}}
async function features(t){
 var cat=(await sb.from("feature_catalog").select("*").order("label")).data||[];
 var pf=(await sb.from("plan_features").select("feature_key").eq("plan_id",t.plan_id)).data||[];
 var tf=(await sb.from("tenant_features").select("*").eq("tenant_id",t.id)).data||[];
 var on={};pf.forEach(function(x){on[x.feature_key]=true});tf.forEach(function(x){on[x.feature_key]=x.enabled});
 var box=el("div","flist");
 cat.forEach(function(f){var l=el("label","chk"),i=el("input");i.type="checkbox";i.checked=f.is_core||!!on[f.key];i.disabled=f.is_core;
  i.addEventListener("change",async function(){var r=await sb.from("tenant_features").upsert({tenant_id:t.id,feature_key:f.key,enabled:i.checked});if(r.error){i.checked=!i.checked;note("Could not save.",false)}else note(f.label+(i.checked?" on":" off"),true)});
  l.append(i,document.createTextNode(f.label+(f.is_core?" (always on)":"")));box.append(l)});
 dlg("Features: "+t.name,[box])}
async function logs(l){var d=(await sb.from("audit_logs").select("id,action,detail,created_at,tenant_id").order("id",{ascending:false}).limit(50)).data||[];
 if(!d.length){l.append(el("p","","No log entries."));return}
 var names={};tenants.forEach(function(t){names[t.id]=t.name});
 var tb=el("table"),h=el("tr");["When","Action","Business",""].forEach(function(x){h.append(el("th","",x))});tb.append(h);
 d.forEach(function(g){var tr=el("tr");tr.append(el("td","",new Date(g.created_at).toLocaleString("en-IN")),el("td","",g.action.replace(/_/g," ")),el("td","",names[g.tenant_id]||"-"));
  var a=el("td");if(full)a.append(btn("Delete",async function(){if(!confirm("Delete this log entry? A deleted entry is recorded."))return;var r=await sb.rpc("delete_audit_log",{p_id:g.id});if(r.error)note(r.error.message,false);else{note("Deleted.",true);render()}},true));tr.append(a);tb.append(tr)});
 var w=el("div","tw");w.append(tb);l.append(w)}
function inp(type,v,ph){var i=el("input");i.type=type;if(v!=null)i.value=v;if(ph)i.placeholder=ph;return i}
function sel(o,v){var s2=el("select");o.forEach(function(x){var p=el("option","",x[1]);p.value=x[0];s2.append(p)});s2.value=v;return s2}
function ta(v){var t=el("textarea");t.value=v||"";t.rows=5;return t}
async function delT(t){if(!confirm("Delete "+t.name+"? It is hidden and suspended. This is recorded in the audit log."))return;var r=await sb.rpc("delete_tenant",{p_id:t.id});if(r.error)note(r.error.message,false);else{note("Deleted.",true);load()}}
async function psettings(l){var d=(await sb.from("platform_settings").select("*")).data||[],m={};d.forEach(function(x){m[x.key]=x.value});
 var c2=el("div","card"),se=inp("email",m.support_email),st=inp("text",m.support_text),mo=sel([["false","Off"],["true","On"]],m.maintenance_on||"false"),mm=ta(m.maintenance_message);
 c2.append(el("h2","","Platform settings"),field("Support email",se),field("Support message",st),el("h3","","Maintenance mode"),el("p","sub","When on, restaurant owners and managers see your message at the top of their panel. Customers are not shown it."),field("Maintenance",mo),field("Message to owners and managers",mm),el("br"),
  btn("Save settings",async function(){if(!full){note("Full access is needed.",false);return}var o={support_email:se.value.trim(),support_text:st.value.trim(),maintenance_on:mo.value,maintenance_message:mm.value.trim()};
   var r=await sb.from("platform_settings").upsert(Object.keys(o).map(function(k){return{key:k,value:o[k],updated_at:new Date().toISOString()}}));if(r.error)note(r.error.message,false);else note("Settings saved.",true)}));l.append(c2)}
async function templates(l){var d=(await sb.from("message_templates").select("*").order("name")).data||[];l.append(btn("New template",function(){tplDlg(null)}),el("br"),el("br"));
 if(!d.length){l.append(el("p","","No templates yet."));return}
 var tb=el("table"),h=el("tr");["Name","Channel","Subject",""].forEach(function(x){h.append(el("th","",x))});tb.append(h);
 d.forEach(function(x){var r=el("tr");r.append(el("td","",x.name),el("td","",x.channel),el("td","",x.subject||"-"));var a=el("td","row2");a.append(btn("Edit",function(){tplDlg(x)},true),btn("Delete",async function(){if(confirm("Delete this template?")){await sb.from("message_templates").delete().eq("id",x.id);render()}},true));r.append(a);tb.append(r)});
 var w=el("div","tw");w.append(tb);l.append(w)}
function tplDlg(x){var n=inp("text",x&&x.name),ch=sel([["email","Email"],["whatsapp","WhatsApp"],["panel","Panel message"]],x?x.channel:"email"),sj=inp("text",x&&x.subject),bd=ta(x&&x.body);
 dlg(x?"Edit template":"New template",[field("Name",n),field("Channel",ch),field("Subject (email)",sj),field("Message",bd),el("br"),btn("Save",async function(){if(!n.value.trim()||!bd.value.trim()){note("Name and message are required.",false);return}
  var row={name:n.value.trim(),channel:ch.value,subject:sj.value.trim()||null,body:bd.value.trim(),updated_at:new Date().toISOString()},r=x?await sb.from("message_templates").update(row).eq("id",x.id):await sb.from("message_templates").insert(row);
  if(r.error)note(r.error.message,false);else{$("dlg").close();note("Saved.",true);render()}})])}
async function webhooks(l){var d=(await sb.from("webhook_endpoints").select("*").order("created_at",{ascending:false})).data||[];
 l.append(el("p","sub","Register the addresses that should receive events. Sending to them is switched on when integrations go live."),btn("Add webhook",whDlg),el("br"),el("br"));
 if(!d.length){l.append(el("p","","No webhooks yet."));return}
 var tb=el("table"),h=el("tr");["Name","Address","Events","Status",""].forEach(function(x){h.append(el("th","",x))});tb.append(h);
 d.forEach(function(x){var r=el("tr");r.append(el("td","",x.name),el("td","",x.url),el("td","",x.events.join(", ")||"-"));var s3=el("td");s3.append(el("span","badge "+(x.is_active?"active":"rejected"),x.is_active?"active":"paused"));r.append(s3);
  var a=el("td","row2");a.append(btn(x.is_active?"Pause":"Resume",async function(){await sb.from("webhook_endpoints").update({is_active:!x.is_active}).eq("id",x.id);render()},true),btn("Secret",function(){dlg("Signing secret",[el("p","url",x.secret)])},true),btn("Delete",async function(){if(confirm("Delete this webhook?")){await sb.from("webhook_endpoints").delete().eq("id",x.id);render()}},true));r.append(a);tb.append(r)});
 var w=el("div","tw");w.append(tb);l.append(w)}
function whDlg(){var n=inp("text","","Name"),u=inp("url","","https://example.com/hook"),ev=inp("text","","order.created, bill.paid");
 dlg("Add webhook",[field("Name",n),field("Address (https only)",u),field("Events, separated by commas",ev),el("br"),btn("Save",async function(){var r=await sb.from("webhook_endpoints").insert({name:n.value.trim(),url:u.value.trim(),events:ev.value.split(",").map(function(z){return z.trim()}).filter(Boolean)});
  if(r.error)note(r.error.message.indexOf("check")>-1?"The address must start with https://":r.error.message,false);else{$("dlg").close();note("Webhook added.",true);render()}})])}
function pwCard(){var c3=el("div","card"),em=inp("email","","Email of any user"),pw=inp("text","","New temporary password");c3.append(el("h3","","Reset a password"),el("p","sub","Works for any restaurant owner or staff member. They are signed out everywhere."),field("Email",em),field("Temporary password (8+ characters)",pw),el("br"),btn("Reset password",async function(){var r=await sb.rpc("admin_reset_password",{p_email:em.value,p_new:pw.value});if(r.error)note(r.error.message,false);else{note("Password reset. Share the temporary password with the user.",true);pw.value=""}}));return c3}
async function admins(l){var d=(await sb.from("platform_admins").select("user_id,access,created_at")).data||[],ps=(await sb.from("profiles").select("id,email,full_name").in("id",d.map(function(x){return x.user_id}))).data||[],pm={};ps.forEach(function(p){pm[p.id]=p});
 var em=inp("email","","Email of an existing user"),ac=sel([["limited","Limited"],["full","Full access"]],"limited");
 var c2=el("div","card");c2.append(el("h3","","Add an admin"),el("p","sub","Create the user in Supabase Authentication first, then add their email here."),field("Email",em),field("Access",ac),el("br"),btn("Add admin",async function(){var r=await sb.rpc("add_platform_admin",{p_email:em.value,p_access:ac.value});if(r.error)note(r.error.message,false);else{note("Admin added.",true);render()}}));l.append(c2,el("br"),pwCard(),el("br"));
 var tb=el("table"),h=el("tr");["Admin","Access",""].forEach(function(x){h.append(el("th","",x))});tb.append(h);
 d.forEach(function(x){var p=pm[x.user_id]||{},r=el("tr");r.append(el("td","",(p.email||x.user_id)),el("td","",x.access==="full"?"Full access":"Limited"));var a=el("td","row2");
  a.append(btn(x.access==="full"?"Make limited":"Make full",async function(){var q=await sb.from("platform_admins").update({access:x.access==="full"?"limited":"full"}).eq("user_id",x.user_id);if(q.error)note(q.error.message,false);else render()},true),btn("Remove",async function(){if(!confirm("Remove this admin?"))return;var q=await sb.from("platform_admins").delete().eq("user_id",x.user_id);if(q.error)note(q.error.message,false);else render()},true));r.append(a);tb.append(r)});
 var w=el("div","tw");w.append(tb);l.append(w)}
async function health(l){var box=el("div"),pings=[];l.append(box);
 async function tick(){var t0=performance.now(),r=await sb.from("plans").select("id").limit(1),ms=Math.round(performance.now()-t0);pings.push(r.error?null:ms);if(pings.length>20)pings.shift();
  var since=new Date(Date.now()-864e5).toISOString(),o=await sb.from("orders").select("id",{count:"exact",head:true}).gte("created_at",since),ss=await sb.from("table_sessions").select("id",{count:"exact",head:true}).in("status",["open","ordering","bill_requested"]),al=await sb.from("audit_logs").select("id",{count:"exact",head:true}).gte("created_at",since);
  box.textContent="";var k=el("div","kpis");[["Database round trip",(r.error?"Error":ms+" ms")],["Orders, last 24 hours",o.count==null?"-":o.count],["Open table sessions",ss.count==null?"-":ss.count],["Audit events, last 24 hours",al.count==null?"-":al.count]].forEach(function(p){var d2=el("div","kpi");d2.append(el("b","",p[1]),el("span","",p[0]));k.append(d2)});box.append(k);
  var mx=Math.max.apply(null,pings.filter(Boolean).concat([100])),ch=el("div","bars");pings.forEach(function(p){var b=el("div","bar1");b.style.height=(p==null?100:Math.max(4,p/mx*100))+"%";if(p==null)b.className="bar1 bad";ch.append(b)});box.append(el("h3","","Response time (last 20 checks)"),ch,el("p","sub","Checks every 10 seconds while this tab is open."))}
 await tick();hv=setInterval(tick,10000)}
sb.auth.getSession().then(function(s){if(s.data.session)enter()});
})();
