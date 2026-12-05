(function(){
var NS="http://www.w3.org/2000/svg";
var P={grid:["M3 3h7v9H3z","M14 3h7v5h-7z","M14 12h7v9h-7z","M3 16h7v5H3z"],chef:["M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1z","M6 17h12"],qr:["M3 3h7v7H3z","M14 3h7v7h-7z","M3 14h7v7H3z","M14 14h3v3h-3z","M20 14v3","M14 20h3","M20 20v1"],clock:["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z","M12 6v6l4 2"],calendar:["M8 2v4","M16 2v4","M3 10h18","M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"],utensils:["M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2","M7 2v20","M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"],box:["M21 8l-9-5-9 5v8l9 5 9-5z","M3 8l9 5 9-5","M12 13v8"],users:["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2","M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z","M23 21v-2a4 4 0 0 0-3-3.87","M16 3.13a4 4 0 0 1 0 7.75"],chart:["M22 7l-8.5 8.5-5-5L2 17","M16 7h6v6"],history:["M3 12a9 9 0 1 0 3-6.7L3 8","M3 3v5h5","M12 7v5l4 2"],gear:["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M12 2v3","M12 19v3","M4.9 4.9l2.1 2.1","M17 17l2.1 2.1","M2 12h3","M19 12h3","M4.9 19.1L7 17","M17 7l2.1-2.1"],menu:["M3 6h18","M3 12h18","M3 18h18"],lock:["M7 11V7a5 5 0 0 1 10 0v4","M5 11h14v10H5z"],logout:["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4","M16 17l5-5-5-5","M21 12H9"],check:["M20 6L9 17l-5-5"],store:["M3 9l1.5-5h15L21 9","M4 9v11h16V9","M9 20v-6h6v6"],activity:["M22 12h-4l-3 9L9 3l-3 9H2"],mail:["M4 4h16v16H4z","M22 6l-10 7L2 6"],link:["M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7","M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"],file:["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z","M14 2v6h6","M16 13H8","M16 17H8"],bell:["M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9","M10.3 21a1.94 1.94 0 0 0 3.4 0"],bill:["M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z","M12 17.5v-11"],volume:["M11 5L6 9H2v6h4l5 4z","M15.5 8.5a5 5 0 0 1 0 7"],download:["M12 3v12","M7 10l5 5 5-5","M5 21h14"],plus:["M12 5v14","M5 12h14"]};
function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
window.mIcon=function(n){var s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","ic");s.setAttribute("aria-hidden","true");(P[n]||P.grid).forEach(function(d){var p=document.createElementNS(NS,"path");p.setAttribute("d",d);s.appendChild(p)});return s};
[].forEach.call(document.querySelectorAll("[data-i]"),function(n){n.insertBefore(window.mIcon(n.getAttribute("data-i")),n.firstChild)});
function tick(){var c=document.getElementById("clock");if(!c)return;var d=new Date();c.querySelector(".ct").textContent=d.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit",second:"2-digit"});c.querySelector(".cd").textContent=d.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"short",year:"numeric"})}
setInterval(tick,1000);tick();
var mb=document.getElementById("menubtn"),sd=document.getElementById("side");
if(mb&&sd){mb.addEventListener("click",function(){sd.classList.toggle("open")});sd.addEventListener("click",function(e){if(e.target.closest("button.nv"))sd.classList.remove("open")})}
var PALS=["gold","forest","navy","ink","walnut"];
window.mPal=function(){try{var p=localStorage.getItem("mpal");return PALS.indexOf(p)>-1?p:"gold"}catch(e){return"gold"}};
window.mSetPal=function(p){PALS.forEach(function(x){document.body.classList.remove("pal-"+x)});document.body.classList.add("pal-"+p);try{localStorage.setItem("mpal",p)}catch(e){}};
window.mSetPal(window.mPal());
window.ymd=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
window.mCal=function(init,getMarks,pick){var m=new Date(init.getFullYear(),init.getMonth(),1),root=mk("div","cal");
 async function draw(){var marks=await getMarks(m);root.textContent="";var h=mk("div","calh"),pv=mk("button","iconbtn","<"),nx=mk("button","iconbtn",">");pv.type=nx.type="button";
  pv.onclick=function(){m=new Date(m.getFullYear(),m.getMonth()-1,1);draw()};nx.onclick=function(){m=new Date(m.getFullYear(),m.getMonth()+1,1);draw()};
  h.append(pv,mk("b","",m.toLocaleDateString("en-IN",{month:"long",year:"numeric"})),nx);root.append(h);
  var g=mk("div","calg");["Mo","Tu","We","Th","Fr","Sa","Su"].forEach(function(x){g.append(mk("span","dow",x))});
  var off=(m.getDay()+6)%7,n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),td=window.ymd(new Date());for(var i=0;i<off;i++)g.append(mk("span"));
  for(var d=1;d<=n;d++){(function(d){var k=window.ymd(new Date(m.getFullYear(),m.getMonth(),d)),b=mk("button","day"+(k===td?" today":"")+(marks[k]?" has":""),String(d));b.type="button";b.title=marks[k]?marks[k]+" reservation(s)":"";b.onclick=function(){pick(k)};g.append(b)})(d)}
  root.append(g)}
 draw();return root};
})();
