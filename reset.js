(function(){var c=window.MENUARA,sb=supabase.createClient(c.url,c.key,{auth:{storageKey:"menuara-reset-auth"}}),f=document.getElementById("rform"),m=document.getElementById("msg"),s=document.getElementById("rsub");
function say(t,ok){m.textContent=t;m.className="msg show "+(ok?"ok":"err")}
function ready(){f.hidden=false;s.textContent="Type a new password of at least 8 characters."}
sb.auth.onAuthStateChange(function(ev){if(ev==="PASSWORD_RECOVERY")ready()});
setTimeout(function(){if(f.hidden)s.textContent="This link is not valid or has expired. Ask for a new reset link."},3000);
f.addEventListener("submit",async function(e){e.preventDefault();var a=document.getElementById("p1").value,b=document.getElementById("p2").value;if(a.length<8||a!==b){say("Use at least 8 characters, typed the same twice.",false);return}
 var r=await sb.auth.updateUser({password:a});if(r.error){say(r.error.message,false);return}await sb.auth.signOut();f.hidden=true;s.textContent="Your password was changed. You can sign in now at /panel or /hq.";say("Password changed.",true)})})();