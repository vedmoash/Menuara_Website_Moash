(function(){
var c=window.MENUARA,sb=window.supabase&&window.supabase.createClient(c.url,c.key);
function show(el,t,ok){el.textContent=t;el.className="msg show "+(ok?"ok":"err")}
function busy(b,on){b.disabled=on;b.textContent=on?"Please wait":b.dataset.label}
var lf=document.getElementById("login-form");
if(lf)lf.addEventListener("submit",async function(e){
 e.preventDefault();var m=document.getElementById("msg"),b=lf.querySelector("button");b.dataset.label=b.dataset.label||b.textContent;busy(b,true);
 var r=await sb.auth.signInWithPassword({email:lf.email.value.trim(),password:lf.password.value});
 if(r.error){show(m,"Email or password is not correct.",false);busy(b,false);return}
 var a=await sb.from("platform_admins").select("access").maybeSingle();
 if(a.data){show(m,"Signed in as super admin. The Super Admin panel is added in the next stage.",true);busy(b,false);return}
 var q=await sb.from("memberships").select("role,tenants(name,status,subscription_ends_at)").eq("is_active",true);
 var t=q.data&&q.data[0]&&q.data[0].tenants;
 if(!t){await sb.auth.signOut();show(m,"No business is linked to this account.",false);busy(b,false);return}
 if(t.status==="pending"){await sb.auth.signOut();show(m,"Your request is waiting for approval. We will contact you by email.",false)}
 else if(t.status==="rejected"||t.status==="suspended"){await sb.auth.signOut();show(m,"This account is not active. Please email us.",false)}
 else if(t.subscription_ends_at&&new Date(t.subscription_ends_at)<new Date()){show(m,"Your subscription has ended. Please contact us to renew.",false)}
 else show(m,"Signed in to "+t.name+". The admin panel is added in the next stage.",true);
 busy(b,false)});
var rf=document.getElementById("request-form");
if(rf)rf.addEventListener("submit",async function(e){
 e.preventDefault();var m=document.getElementById("msg"),b=rf.querySelector("button");b.dataset.label=b.dataset.label||b.textContent;
 if(rf.password.value.length<8){show(m,"Use a password of at least 8 characters.",false);return}
 busy(b,true);
 var s=await sb.auth.signUp({email:rf.email.value.trim(),password:rf.password.value,options:{data:{full_name:rf.fullname.value.trim()}}});
 if(s.error||!s.data.session){show(m,s.error?"Could not create the account. This email may already be registered.":"Account created. Please contact us to continue.",false);busy(b,false);return}
 var r=await sb.rpc("request_signup",{p_name:rf.business.value.trim(),p_type:rf.type.value});
 await sb.auth.signOut();
 if(r.error){show(m,"Could not save your request. Please try again.",false);busy(b,false);return}
 rf.reset();show(m,"Request received. We will contact you by email after we review it. You can log in once approved.",true);busy(b,false)});
})();
