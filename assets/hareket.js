/* dyttugbasekeragac.com — hareket katmanı
   1) okuma ilerlemesi  2) kaydırınca beliren öğeler  3) sabit WhatsApp düğmesi ve sohbet penceresi
   Betik çalışmazsa içerik olduğu gibi görünür; hareket azaltma açıksa yalnız 3. bölümün işlevi çalışır. */
(function(){'use strict';
var d=document,w=window,kok=d.documentElement;
var az=!!(w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches);
var konuSayfasi=!!d.querySelector('details.konu');

/* ---------- 1) okuma ilerlemesi: sayfanın ne kadarının okunduğunu üstte ince bir çizgi gösterir ---------- */
(function(){
  if(!konuSayfasi)return;
  var kap=d.createElement('div'),cub=d.createElement('i'),bekle=0;
  kap.className='ilerleme';kap.setAttribute('aria-hidden','true');kap.appendChild(cub);d.body.appendChild(kap);
  function ciz(){bekle=0;var ust=w.pageYOffset||kok.scrollTop||0,boy=kok.scrollHeight-w.innerHeight;
    cub.style.transform='scaleX('+(boy>0?Math.min(1,Math.max(0,ust/boy)):0).toFixed(4)+')'}
  function iste(){if(!bekle)bekle=w.requestAnimationFrame(ciz)}
  w.addEventListener('scroll',iste,{passive:true});w.addEventListener('resize',iste);ciz();
})();

/* ---------- 2) kaydırınca beliren öğeler ----------
   Yalnız betik çalıştığı anda ekranın ALTINDA kalan öğeler gizlenir; ekrandakilere dokunulmaz (titreme olmaz).
   Konu kartlarında kayan parça başlık satırıdır, kartın kendisi yerinden oynamaz: çapaya atlama ölçümleri şaşmaz. */
(function(){
  if(az||!konuSayfasi||!('IntersectionObserver' in w))return;
  var sec='.konu-grup,details.konu,#gercek-vakalar .wrap>*,#danisan-yorumlari .blm-bas,.g-ozet,.yorum,#iletisim .wrap>*';
  var vh=w.innerHeight,adaylar=[].filter.call(d.querySelectorAll(sec),function(x){return x.getBoundingClientRect().top>vh});
  if(!adaylar.length)return;
  function bitir(x){x.classList.remove('hrk-gir','hrk-gor');x.style.removeProperty('--gk')}
  var io=new IntersectionObserver(function(kayit){var n=0;
    kayit.forEach(function(k){if(!k.isIntersecting)return;var x=k.target,g=Math.min(n++,5)*70;io.unobserve(x);
      x.style.setProperty('--gk',g+'ms');x.classList.add('hrk-gor');
      w.setTimeout(function(){bitir(x)},1400+g)})},{rootMargin:'0px 0px -5% 0px',threshold:0.01});
  kok.classList.add('hrk');
  adaylar.forEach(function(x){x.classList.add('hrk-gir');io.observe(x)});
  /* yazdırırken hiçbir şey gizli kalmasın */
  w.addEventListener('beforeprint',function(){adaylar.forEach(function(x){io.unobserve(x);bitir(x)})});
})();

/* ---------- 3) sabit WhatsApp düğmesi ----------
   Düğme betiksiz de doğrudan WhatsApp'a gider. Betik varsa tıklayınca küçük bir sohbet penceresi açılır;
   ziyaretçi sayfada birkaç saniye kaldığında bir kez bildirim sesi çalar ve düğmede "1" rozeti görünür. */
(function(){
  var adv=d.querySelector('.wa-sabit'),chat=d.getElementById('wa-sohbet');if(!adv||!chat)return;
  var rozet=adv.querySelector('.wa-sabit-yeni'),hap=adv.querySelector('a.wa-sabit-dgm'),
      yaziyor=chat.querySelector('.wa-sohbet-yaziyor'),mesaj=chat.querySelector('.wa-sohbet-mesaj'),
      saat=mesaj.querySelector('time'),git=chat.querySelector('.wa-sohbet-git');
  var K='dt-sohbet-v1',v={};try{v=JSON.parse(w.sessionStorage.getItem(K)||'{}')||{}}catch(e){}
  function yaz(){try{w.sessionStorage.setItem(K,JSON.stringify(v))}catch(e){}}
  if(!v.t0){v.t0=Date.now();yaz()}
  var AD='Diyetisyene yazın',ses=null,bekleyen=false,caliyor=false,goster=false,ertelendi=false;
  try{ses=new Audio('/assets/bildirim.mp3');ses.preload='auto';ses.volume=.85}catch(e){}
  function acik(){return chat.classList.contains('acik')}
  function gizli(){return adv.classList.contains('bekle')}
  function rozetAc(){if(goster||v.okundu||acik())return;goster=true;rozet.hidden=false;hap.setAttribute('aria-label',AD+': 1 yeni mesaj')}
  function cal(){if(v.caldi||!ses){rozetAc();return}if(caliyor)return;caliyor=true;
    try{var s=ses.play();
      if(s&&s.then)s.then(function(){caliyor=false;v.caldi=1;bekleyen=false;yaz();rozetAc()},function(){caliyor=false;bekleyen=true});
      else{caliyor=false;v.caldi=1;yaz();rozetAc()}}catch(e){caliyor=false;bekleyen=true}}
  /* tarayıcı sesi yalnız ziyaretçi sayfaya dokunduktan sonra çaldırır */
  function dokunus(){if(bekleyen&&!v.okundu&&!acik()&&!gizli())cal()}
  ['pointerdown','pointerup','touchend','click','keydown'].forEach(function(t){d.addEventListener(t,dokunus,true)});
  function bildir(){if(v.okundu||acik())return;if(gizli()){ertelendi=true;return}cal();w.setTimeout(rozetAc,10000)}
  function simdi(){var t=new Date();return('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2)}
  var geldi=false;
  function ac(){chat.hidden=false;w.requestAnimationFrame(function(){w.requestAnimationFrame(function(){chat.classList.add('acik')})});
    rozet.hidden=true;v.okundu=1;yaz();hap.setAttribute('aria-expanded','true');hap.setAttribute('aria-label',AD);
    if(!geldi){yaziyor.hidden=false;w.setTimeout(function(){yaziyor.hidden=true;saat.textContent=simdi();mesaj.hidden=false;geldi=true},1300)}
    w.setTimeout(function(){try{git.focus({preventScroll:true})}catch(e){}},350)}
  function kapat(){chat.classList.remove('acik');hap.setAttribute('aria-expanded','false');uygula();
    w.setTimeout(function(){if(!acik())chat.hidden=true},280)}
  function degistir(e){e.preventDefault();if(acik()){kapat();try{hap.focus({preventScroll:true})}catch(x){}}else ac()}
  hap.removeAttribute('href');hap.removeAttribute('target');hap.removeAttribute('rel');
  hap.setAttribute('role','button');hap.setAttribute('tabindex','0');hap.setAttribute('aria-haspopup','dialog');
  hap.setAttribute('aria-expanded','false');hap.setAttribute('aria-controls','wa-sohbet');hap.setAttribute('aria-label',AD);
  hap.addEventListener('click',degistir);
  hap.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')degistir(e)});
  chat.querySelector('.wa-sohbet-kapat').addEventListener('click',function(){kapat();try{hap.focus({preventScroll:true})}catch(x){}});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&acik())kapat()});
  /* düğme sayfa açıldıktan sonra yerine gelir; sayfanın kendi WhatsApp düğmelerinin üstüne bineceği anda bekler,
     onlar kaydırılıp altından çıkınca görünür */
  var dugmeler=d.querySelectorAll('.hero-cta .dgm,.kart-dgm .dgm'),gorunen=[],sira=0;
  /* data-bekle: sayfanın açılış canlandırması bitene kadar (ms) düğme görünmez; hareket azaltmada beklenmez */
  var ilk=az?0:(parseInt(adv.getAttribute('data-bekle'),10)||0),basla=Date.now();
  function biniyor(){if(!gorunen.length)return false;
    var cs=w.getComputedStyle(adv),sag=(parseFloat(cs.left)||0)+adv.offsetWidth+12,
        ust=w.innerHeight-(parseFloat(cs.bottom)||0)-adv.offsetHeight-22;
    return gorunen.some(function(x){var r=x.getBoundingClientRect();return r.left<sag&&r.bottom>ust&&r.top<w.innerHeight})}
  function uygula(){sira=0;var sakla=!acik()&&(Date.now()-basla<ilk||biniyor());adv.classList.toggle('bekle',sakla);
    if(!sakla&&ertelendi){ertelendi=false;w.setTimeout(bildir,1500)}}
  function iste(){if(gorunen.length&&!sira)sira=w.requestAnimationFrame(uygula)}
  adv.classList.add('hazir','bekle');
  if(ilk)w.setTimeout(uygula,ilk+30);
  if(dugmeler.length&&'IntersectionObserver' in w){
    var bak=new IntersectionObserver(function(kayit){kayit.forEach(function(k){var i=gorunen.indexOf(k.target);
      if(k.isIntersecting){if(i<0)gorunen.push(k.target)}else if(i>=0)gorunen.splice(i,1)});uygula()});
    [].forEach.call(dugmeler,function(x){bak.observe(x)});
    w.addEventListener('scroll',iste,{passive:true});w.addEventListener('resize',iste);
  }else w.requestAnimationFrame(function(){w.requestAnimationFrame(uygula)});
  if(!v.okundu)w.setTimeout(bildir,Math.max(0,7000-(Date.now()-v.t0)));
})();
})();
