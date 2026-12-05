(function(){var c=window.MENUARA,sb=supabase.createClient(c.url,c.key),f=document.getElementById("join-form"),m=document.getElementById("msg");
function say(t,ok){m.textContent=t;m.className="msg show "+(ok?"ok":"err")}
f.addEventListener("submit",async function(e){e.preventDefault();var b=f.querySelector("button");b.disabled=true;var r;
 if(!f.code.value.trim()){say("Enter your invite code.",false);b.disabled=false;return}
 if(f.mode.value==="new"){if(f.password.value.length<8){say("Use a password of at least 8 characters.",false);b.disabled=false;return}
  r=await sb.auth.signUp({email:f.email.value.trim(),password:f.password.value,options:{data:{full_name:f.fullname.value.trim()}}});
  if(r.error||!r.data.session){say(r.error?"Could not create the account. If you already have one, choose Already have an account.":"Account created. Please ask the owner for help.",false);b.disabled=false;return}}
 else{r=await sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value});if(r.error){say("Email or password is not correct.",false);b.disabled=false;return}}
 var q=await sb.rpc("redeem_invite",{p_code:f.code.value});await sb.auth.signOut();
 if(q.error){say(q.error.message,false);b.disabled=false;return}say("You have joined your team. Sign in with your account.",true);b.disabled=false})})();