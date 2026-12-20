(function(){
var PAL=["#6C3BEB","#E0364C","#0B7F76","#1A74D6","#B8620B"],SUN="#FFC53D";
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
function get(u){return fetch(u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function shuffle(a){a=a.slice();for(var n=a.length-1;n>0;n--){var k=Math.floor(Math.random()*(n+1)),t=a[n];a[n]=a[k];a[k]=t}return a}
$("y").textContent=new Date().getFullYear();

Promise.all([get("content/site.json"),get("content/notes.json"),get("content/quiz.json"),get("content/games.json").catch(function(){return{items:[]}})]).then(function(d){
  site(d[0]);notes(d[1].items||[]);quiz(d[2].items||[]);games(d[3].items||[]);
}).catch(function(){$("err").hidden=false});

function site(s){
  document.querySelectorAll("[data-t]").forEach(function(e){var v=s[e.getAttribute("data-t")];if(v)e.textContent=v});
  if(s.name)document.title=s.name+" | Bahasa Melayu";
  var wa=s.whatsapp?"https://wa.me/"+String(s.whatsapp).replace(/\D/g,""):"#hubungi";
  $("wa").href=wa;$("wa2").href=wa;
  $("mail").href=s.email?"mailto:"+s.email:"#hubungi";
  var g=$("subjects");
  (s.subjects||[]).forEach(function(x,i){
    var c=el("div","card");c.style.setProperty("--c",i%5===4?SUN:PAL[i%5]);if(i%5===4)c.style.setProperty("--t","#1F1B3D");
    c.appendChild(el("h3","",x.name));if(x.levels)c.appendChild(el("p","lv",x.levels));if(x.detail)c.appendChild(el("p","",x.detail));g.appendChild(c);
  });
  if(!(s.subjects||[]).length)$("subjek").hidden=true;
  var L=$("linkList");(s.links||[]).forEach(function(l){var li=el("li"),a=el("a","",l.title);a.href=l.url;li.appendChild(a);L.appendChild(li)});
  if(!(s.links||[]).length)$("links").hidden=true;
  if(!s.rates)$("rates").hidden=true;
  if(!s.about)$("tentang").hidden=true;
}

function games(items){
  var g=$("games");if(!items.length)return;$("gamesTitle").hidden=false;
  items.forEach(function(x,i){
    var c=el("div","card");c.style.setProperty("--c",PAL[(i+1)%5]);
    c.appendChild(el("h3","",x.title));if(x.description)c.appendChild(el("p","",x.description));
    if(x.file){var a=el("a","btn sun","Main sekarang");a.href=String(x.file).replace(/^\//,"");a.target="_blank";a.rel="noopener";c.appendChild(a)}
    g.appendChild(c);
  });
}

function notes(items){
  var cats=[],list=$("notes"),chips=$("chips"),cur="all";
  items.forEach(function(n){if(cats.indexOf(n.category)<0)cats.push(n.category)});
  items.forEach(function(n){
    var li=el("li");li.style.setProperty("--c",PAL[Math.max(0,cats.indexOf(n.category))%5]);
    li.dataset.f=" "+(n.forms||[]).join(" ")+" ";
    li.appendChild(el("span","ti",n.title));
    if(n.category)li.appendChild(el("span","tag",n.category));
    if((n.forms||[]).length)li.appendChild(el("span","fm","Tingkatan "+n.forms.join(", ")));
    if(n.file){var a=el("a","","Muat turun");a.href=String(n.file).replace(/^\//,"");li.appendChild(a)}
    list.appendChild(li);
  });
  ["all",1,2,3,4,5].forEach(function(f){
    var b=el("button","chip",f==="all"?"Semua":"Tingkatan "+f);b.type="button";b.setAttribute("aria-pressed",f==="all"?"true":"false");
    b.addEventListener("click",function(){
      cur=String(f);var shown=0;
      chips.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});
      list.querySelectorAll("li").forEach(function(li){var ok=cur==="all"||li.dataset.f.indexOf(" "+cur+" ")>-1;li.hidden=!ok;if(ok)shown++});
      $("noNotes").hidden=shown>0;
    });
    chips.appendChild(b);
  });
  if(!items.length){$("noNotes").hidden=false;chips.hidden=true}
}

function quiz(Q){
  var box=$("quiz"),order,i,score;
  if(!Q.length){box.hidden=true;return}
  function start(){order=shuffle(Q);i=0;score=0;show()}
  function show(){
    box.textContent="";var d=order[i];
    box.appendChild(el("p","count","Soalan "+(i+1)+" daripada "+order.length));
    box.appendChild(el("p","q",d.q));
    var fb=el("div","fb"),next=el("button","btn violet",i===order.length-1?"Lihat markah":"Soalan seterusnya");
    next.type="button";next.hidden=true;
    next.addEventListener("click",function(){i++;i<order.length?show():end()});
    shuffle([d.a].concat(d.w||[])).forEach(function(t){
      var b=el("button","opt",t);b.type="button";
      b.addEventListener("click",function(){
        var ok=t===d.a;if(ok)score++;
        box.querySelectorAll(".opt").forEach(function(o){o.disabled=true;if(o.textContent===d.a)o.classList.add("right");else if(o===b)o.classList.add("wrong")});
        fb.appendChild(el("strong","",ok?"Betul! ":"Belum tepat. "));
        fb.appendChild(document.createTextNode("Jawapan: \u201C"+d.q.replace("...",d.a)+"\u201D."+(d.m?" Maksudnya: "+d.m:"")));
        next.hidden=false;next.focus();
      });
      box.appendChild(b);
    });
    box.appendChild(fb);box.appendChild(next);
  }
  function end(){
    box.textContent="";box.appendChild(el("p","count","Tamat"));
    box.appendChild(el("p","q","Markah anda: "+score+" daripada "+order.length));
    var b=el("button","btn violet","Main lagi");b.type="button";b.addEventListener("click",start);box.appendChild(b);
  }
  start();
}
})();
