(function(){
var PAL=["#6C3BEB","#E0364C","#0B7F76","#1A74D6","#B8620B"];
var TYPES={"pilihan":"Pilihan berganda","betul-salah":"Betul / Salah","isi":"Isi tempat kosong"};
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
function get(u){return fetch(u,{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function opt(u){return get(u).catch(function(){return{items:[]}})}
function shuffle(a){a=a.slice();for(var n=a.length-1;n>0;n--){var k=Math.floor(Math.random()*(n+1)),t=a[n];a[n]=a[k];a[k]=t}return a}
function rel(u){return String(u||"").replace(/^\//,"")}
function touch(){return !!(window.matchMedia&&matchMedia("(pointer:coarse)").matches)}
function norm(t){return String(t).trim().toLowerCase().replace(/\s+/g," ")}
$("y").textContent=new Date().getFullYear();

function openTarget(h){var s=h&&h.length>1?document.querySelector(h):null,d=s&&s.querySelector("details");if(d)d.open=true}
document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener("click",function(){openTarget(a.getAttribute("href"))})});

Promise.all([get("content/site.json"),opt("content/notes.json"),opt("content/quiz.json"),opt("content/games.json")]).then(function(d){
  site(d[0]);notes(d[1].items||[]);quizzes(d[2].items||[]);games(d[3].items||[]);openTarget(location.hash);
}).catch(function(){$("err").hidden=false});

function site(s){
  document.querySelectorAll("[data-t]").forEach(function(e){var v=s[e.getAttribute("data-t")];if(v)e.textContent=v});
  if(s.name)document.title=s.name+" | Bahasa Melayu";
  var wa=s.whatsapp?"https://wa.me/"+String(s.whatsapp).replace(/\D/g,""):"#hubungi";
  $("wa").href=wa;$("wa2").href=wa;$("mail").href=s.email?"mailto:"+s.email:"#hubungi";
  var g=$("subjects");
  (s.subjects||[]).forEach(function(x,i){
    var c=el("div","card");c.style.setProperty("--c",PAL[i%5]);
    c.appendChild(el("h3","",x.name));if(x.levels)c.appendChild(el("p","lv",x.levels));if(x.detail)c.appendChild(el("p","",x.detail));g.appendChild(c);
  });
  if(!(s.subjects||[]).length)$("subjek").hidden=true;
  var L=$("linkList");(s.links||[]).forEach(function(l){var li=el("li"),a=el("a","",l.title);a.href=l.url;li.appendChild(a);L.appendChild(li)});
  if(!(s.links||[]).length)$("links").hidden=true;
  if(!s.rates)$("rates").hidden=true;
  if(!s.about)$("tentang").hidden=true;
}

/* ---------- Nota: ikut bahagian, banyak fail, pratonton dalam laman ---------- */
function viewer(url,name,close){
  var u=rel(url),ext=u.split("?")[0].split(".").pop().toLowerCase(),w=el("div","viewer"),bar=el("div","vbar"),v;
  var dl=el("a","btn","Muat turun"),x=el("button","btn","Tutup");
  dl.href=u;dl.setAttribute("download","");x.type="button";x.addEventListener("click",close);
  bar.appendChild(el("span","vt",name));bar.appendChild(dl);bar.appendChild(x);w.appendChild(bar);
  if(/^(png|jpe?g|gif|webp|svg)$/.test(ext)){v=el("img","vimg");v.src=u;v.alt=name}
  else if(/^(mp4|webm)$/.test(ext)){v=el("video","vframe");v.controls=true;v.src=u}
  else if(/^(mp3|wav|ogg)$/.test(ext)){v=el("audio","vimg");v.controls=true;v.src=u}
  else if(/^(docx?|pptx?|xlsx?)$/.test(ext)){v=el("iframe","vframe");v.src="https://view.officeapps.live.com/op/embed.aspx?src="+encodeURIComponent(new URL(u,location.href).href)}
  else if(ext==="pdf"){v=el("iframe","vframe");v.src=(touch()||navigator.pdfViewerEnabled===false)?"https://mozilla.github.io/pdf.js/web/viewer.html?file="+encodeURIComponent(new URL(u,location.href).href):u}
  else if(/^(html?|txt)$/.test(ext)){v=el("iframe","vframe");v.src=u}
  else v=el("p","vnone","Fail jenis ini tidak boleh dipratonton. Sila guna butang Muat turun.");
  if(v.tagName==="IFRAME")v.title=name;
  w.appendChild(v);return w;
}

function notes(items){
  var host=$("notes"),chips=$("chips"),cats=[],blocks=[];
  items.forEach(function(n){var c=n.category||"Lain-lain";if(cats.indexOf(c)<0)cats.push(c)});
  cats.forEach(function(c,ci){
    var d=el("details","cat"),sm=el("summary","",c),body=el("div","cbody"),ul=el("ul","notes"),slot=el("div"),lis=[],total=0;
    d.style.setProperty("--c",PAL[ci%5]);
    items.filter(function(n){return(n.category||"Lain-lain")===c}).forEach(function(n){
      total++;
      var files=(n.files||(n.file?[{file:n.file}]:[])).filter(function(f){return f.file});
      var li=el("li");li.dataset.f=" "+(n.forms||[]).join(" ")+" ";
      li.appendChild(el("span","ti",n.title));
      if((n.forms||[]).length)li.appendChild(el("span","fm","Tingkatan "+n.forms.join(", ")));
      var row=el("div","files");
      files.forEach(function(f,k){
        var name=f.label||n.title+(files.length>1?" ("+(k+1)+")":"");
        var b=el("button","fbtn","Lihat: "+(f.label||"Fail "+(k+1)));b.type="button";b.setAttribute("aria-pressed","false");
        b.addEventListener("click",function(){
          d.querySelectorAll(".fbtn").forEach(function(x){x.setAttribute("aria-pressed","false")});
          b.setAttribute("aria-pressed","true");slot.textContent="";
          slot.appendChild(viewer(f.file,name,function(){slot.textContent="";b.setAttribute("aria-pressed","false")}));
          slot.scrollIntoView({behavior:"smooth",block:"nearest"});
        });
        row.appendChild(b);
      });
      if(files.length)li.appendChild(row);
      ul.appendChild(li);lis.push(li);
    });
    sm.appendChild(el("span","fm",total+" nota"));
    body.appendChild(ul);body.appendChild(slot);d.appendChild(sm);d.appendChild(body);host.appendChild(d);
    blocks.push({d:d,lis:lis});
  });
  ["all",1,2,3,4,5].forEach(function(f){
    var b=el("button","chip",f==="all"?"Semua":"Tingkatan "+f);b.type="button";b.setAttribute("aria-pressed",f==="all"?"true":"false");
    b.addEventListener("click",function(){
      var shown=0;
      chips.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});
      blocks.forEach(function(bl){var n=0;bl.lis.forEach(function(li){var ok=f==="all"||li.dataset.f.indexOf(" "+f+" ")>-1;li.hidden=!ok;if(ok)n++});bl.d.hidden=n===0;shown+=n});
      $("noNotes").hidden=shown>0;
    });
    chips.appendChild(b);
  });
  if(!items.length){chips.hidden=true;$("nota").hidden=true}
}

/* ---------- Permainan: main terus dalam laman ---------- */
function games(items){
  var g=$("games");if(!items.length){$("permainan").hidden=true;return}
  items.forEach(function(x,i){
    var c=el("div","card gcard"),on=false,slot=el("div","player"),row=el("div","actions"),p=null;
    c.style.setProperty("--c",PAL[(i+1)%5]);
    if(x.thumbnail){var im=el("img","thumb");im.src=rel(x.thumbnail);im.alt="Gambar "+x.title;im.loading="lazy";c.appendChild(im)}
    c.appendChild(el("h3","",x.title));if(x.description)c.appendChild(el("p","",x.description));
    function stop(){slot.textContent="";c.classList.remove("playing");p.textContent="Main di sini";on=false}
    if(x.embed){
      p=el("button","btn sun","Main di sini");p.type="button";
      p.addEventListener("click",function(){
        if(on){stop();return}
        var m=String(x.embed).match(/src=["']([^"']+)["']/),src=String(m?m[1]:x.embed).trim();if(!/^https?:/i.test(src))src=rel(src);
        var f=el("iframe","gframe");f.src=src;f.title=x.title;f.allowFullscreen=true;f.setAttribute("allow","fullscreen; autoplay; gamepad; accelerometer; gyroscope");
        var fsOK=!!(f.requestFullscreen||f.webkitRequestFullscreen);
        function goFs(){var r=f.requestFullscreen||f.webkitRequestFullscreen;if(r)r.call(f)}
        if(window.matchMedia("(max-width:700px)").matches||touch()){
          /* telefon: buka dalam lapisan skrin penuh di dalam laman */
          f.className="oframe";
          var ov=el("div","overlay"),top=el("div","otop"),cl=el("button","btn sun","Tutup"),close,esc;
          cl.type="button";top.appendChild(el("span","ot",x.title));
          if(x.width>x.height)top.appendChild(el("span","ohint","Pusingkan telefon ke mod melintang"));
          if(fsOK){var fb=el("button","btn","Skrin penuh");fb.type="button";fb.addEventListener("click",goFs);top.appendChild(fb)}
          top.appendChild(cl);ov.appendChild(top);ov.appendChild(f);
          close=function(){ov.remove();document.body.classList.remove("noscroll");document.removeEventListener("keydown",esc)};
          esc=function(e){if(e.key==="Escape")close()};
          cl.addEventListener("click",close);document.addEventListener("keydown",esc);
          document.body.classList.add("noscroll");document.body.appendChild(ov);
          return;
        }
        f.style.setProperty("--ar",x.width&&x.height?x.width+"/"+x.height:"16/9");
        var bar=el("div","actions");
        if(fsOK){var fs=el("button","btn ghost","Skrin penuh");fs.type="button";fs.addEventListener("click",goFs);bar.appendChild(fs)}
        slot.appendChild(f);slot.appendChild(bar);
        c.classList.add("playing");p.textContent="Tutup permainan";on=true;
      });
      row.appendChild(p);
    }
    if(x.download){var a=el("a","btn ghost","Muat turun");a.href=rel(x.download);a.setAttribute("download","");row.appendChild(a)}
    c.appendChild(row);c.appendChild(slot);g.appendChild(c);
  });
}

/* ---------- Kuiz: banyak set, banyak jenis ---------- */
function quizzes(items){
  if(items.length&&items[0].q)items=[{title:"Kuiz",type:"pilihan",questions:items}];
  var host=$("quizzes"),n=0;
  items.forEach(function(s,i){
    var qs=s.questions||[];if(!qs.length)return;n++;
    var d=el("details","qset"),sm=el("summary","",s.title||"Kuiz"),box=el("div","quiz");
    d.style.setProperty("--c",PAL[i%5]);box.setAttribute("aria-live","polite");
    sm.appendChild(el("span","tag",TYPES[s.type]||TYPES.pilihan));sm.appendChild(el("span","fm",qs.length+" soalan"));
    d.appendChild(sm);d.appendChild(box);host.appendChild(d);runQuiz(box,s.type||"pilihan",qs);
  });
  if(!n)$("kuiz").hidden=true;
}

function runQuiz(box,type,Q){
  var order,i,score;
  function start(){order=shuffle(Q);i=0;score=0;show()}
  function show(){
    box.textContent="";var d=order[i],done=false;
    box.appendChild(el("p","count","Soalan "+(i+1)+" daripada "+order.length));
    box.appendChild(el("p","q",d.q));
    var fb=el("div","fb"),next=el("button","btn violet",i===order.length-1?"Lihat markah":"Soalan seterusnya");
    next.type="button";next.hidden=true;
    next.addEventListener("click",function(){i++;i<order.length?show():end()});
    function finish(ok,ans){
      if(done)return;done=true;if(ok)score++;
      var shown=type==="pilihan"&&d.q.indexOf("...")>-1?"\u201C"+d.q.replace("...",ans)+"\u201D":ans;
      fb.appendChild(el("strong","",ok?"Betul! ":"Belum tepat. "));
      fb.appendChild(document.createTextNode("Jawapan: "+shown+"."+(d.m?" Penerangan: "+d.m:"")));
      next.hidden=false;next.focus();
    }
    if(type==="isi"){
      var inp=el("input","txt");inp.type="text";inp.autocomplete="off";inp.setAttribute("aria-label","Jawapan anda");
      var chk=el("button","btn sun","Semak");chk.type="button";
      var go=function(){
        var v=norm(inp.value);if(!v||done)return;
        var list=String(d.a).split("|"),ok=list.some(function(x){return norm(x)===v});
        inp.disabled=true;chk.disabled=true;finish(ok,list[0].trim());
      };
      chk.addEventListener("click",go);inp.addEventListener("keydown",function(e){if(e.key==="Enter")go()});
      box.appendChild(inp);box.appendChild(chk);
    }else{
      var bs=type==="betul-salah",ans=bs?(/^s/i.test(String(d.a).trim())?"Salah":"Betul"):d.a;
      (bs?["Betul","Salah"]:shuffle([d.a].concat(d.w||[]))).forEach(function(t){
        var b=el("button","opt",t);b.type="button";
        b.addEventListener("click",function(){
          box.querySelectorAll(".opt").forEach(function(o){o.disabled=true;if(o.textContent===ans)o.classList.add("right");else if(o===b)o.classList.add("wrong")});
          finish(t===ans,ans);
        });
        box.appendChild(b);
      });
    }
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
