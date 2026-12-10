// Edit these five values once. They fill in every [BRACKET] on the Terms, Privacy and Contact pages.
const SITE={biz:"[HotShotUs]",email:"[gradypat@icloud.com]",state:"[ North Dakota]",county:"[Williams County, North Dakota]",address:"[5470 Snowy Water Ln]"};
document.querySelectorAll("[data-v]").forEach(e=>{e.textContent=SITE[e.dataset.v]});
document.querySelectorAll("[data-mail]").forEach(a=>{a.href="mailto:"+SITE.email;a.textContent=SITE.email});
const F=document.getElementById("cf");
if(F)F.onsubmit=e=>{e.preventDefault();const g=i=>document.getElementById(i).value;
if(SITE.email.startsWith("[")){alert("Set your email in site.js first.");return}
location.href="mailto:"+SITE.email+"?subject="+encodeURIComponent("Hotshotus message from "+g("cn"))+"&body="+encodeURIComponent("Name: "+g("cn")+"\nEmail: "+g("ce")+"\nI am a: "+g("cr")+"\n\n"+g("cm"))};
