(function(){
var c=window.MENUARA,sb=supabase.createClient(c.url,c.key),plans=[],tenants=[],tab="pending",full=false;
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
 if(tab==="logs"){return logs(l)}
 var rows=tenants.filter(function(t){return(tab==="pending"?t.status==="pending":t.status!=="pending")&&t.name.toLowerCase().indexOf(q)>-1});
 if(!rows.length){l.append(el("p","","Nothing here yet."));return}
 var tb=el("table"),h=el("tr");["Business","Type","Status","Ends","Price",""].forEach(function(x){h.append(el("th","",x))});tb.append(h);
 rows.forEach(function(t){var tr=el("tr"),s=state(t);tr.append(el("td","",t.name),el("td","",t.business_type));
  var c3=el("td");c3.append(el("span","badge "+s,s));tr.append(c3,el("td","",fmt(t.subscription_ends_at)),el("td","",t.price_inr?"Rs "+t.price_inr+" / "+t.billing_cycle:"-"));
  var a=el("td","row2");
  if(t.status==="pending"){a.append(btn("Approve",function(){approve(t)}),btn("Reject",function(){reject(t)},true))}
  else{a.append(btn("Renew",function(){renew(t)}),btn("Features",function(){features(t)},true),btn(t.status==="suspended"?"Activate":"Suspend",function(){setStatus(t,t.status==="suspended"?"active":"suspended")},true))}
  tr.append(a);tb.append(tr)});
 var w=el("div","tw");w.append(tb);l.append(w)}
$("tabs").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;tab=b.dataset.t;[].forEach.call($("tabs").children,function(x){x.className=x===b?"on":""});render()});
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
sb.auth.getSession().then(function(s){if(s.data.session)enter()});
})();
