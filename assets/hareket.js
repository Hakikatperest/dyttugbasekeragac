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
   Düğme her sayfada ve her zaman görünür (kullanıcı kararı); betiksiz de doğrudan WhatsApp'a gider. Betik varsa tıklayınca küçük bir sohbet penceresi açılır;
   ziyaretçi sayfada birkaç saniye kaldığında bir kez bildirim sesi çalar ve düğmede "1" rozeti görünür. */
(function(){
  var adv=d.querySelector('.wa-sabit'),chat=d.getElementById('wa-sohbet');if(!adv||!chat)return;
  var rozet=adv.querySelector('.wa-sabit-yeni'),hap=adv.querySelector('a.wa-sabit-dgm'),
      yaziyor=chat.querySelector('.wa-sohbet-yaziyor'),mesaj=chat.querySelector('.wa-sohbet-mesaj'),
      saat=mesaj.querySelector('time'),git=chat.querySelector('.wa-sohbet-git');
  var K='dt-sohbet-v1',v={};try{v=JSON.parse(w.sessionStorage.getItem(K)||'{}')||{}}catch(e){}
  function yaz(){try{w.sessionStorage.setItem(K,JSON.stringify(v))}catch(e){}}
  if(!v.t0){v.t0=Date.now();yaz()}
  var AD='Diyetisyene yazın',ses=null,bekleyen=false,caliyor=false,goster=false;
  /* ses dosyası sayfa açılışında değil, bildirim anında istenir */
  function sesAl(){if(ses)return;try{ses=new Audio('/assets/bildirim.mp3');ses.preload='auto';ses.volume=.85}catch(e){}}
  function acik(){return chat.classList.contains('acik')}
  function rozetAc(){if(goster||v.okundu||acik())return;goster=true;rozet.hidden=false;hap.setAttribute('aria-label',AD+': 1 yeni mesaj')}
  function cal(){if(v.caldi){rozetAc();return}sesAl();if(!ses){rozetAc();return}if(caliyor)return;caliyor=true;
    try{var s=ses.play();
      if(s&&s.then)s.then(function(){caliyor=false;v.caldi=1;bekleyen=false;yaz();rozetAc()},function(){caliyor=false;bekleyen=true});
      else{caliyor=false;v.caldi=1;yaz();rozetAc()}}catch(e){caliyor=false;bekleyen=true}}
  /* tarayıcı sesi yalnız ziyaretçi sayfaya dokunduktan sonra çaldırır */
  function dokunus(){if(bekleyen&&!v.okundu&&!acik())cal()}
  ['pointerdown','pointerup','touchend','click','keydown'].forEach(function(t){d.addEventListener(t,dokunus,true)});
  function bildir(){if(v.okundu||acik())return;cal();w.setTimeout(rozetAc,10000)}
  function simdi(){var t=new Date();return('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2)}
  var geldi=false;
  function ac(){chat.hidden=false;w.requestAnimationFrame(function(){w.requestAnimationFrame(function(){chat.classList.add('acik')})});
    rozet.hidden=true;v.okundu=1;yaz();hap.setAttribute('aria-expanded','true');hap.setAttribute('aria-label',AD);
    if(!geldi){yaziyor.hidden=false;w.setTimeout(function(){yaziyor.hidden=true;saat.textContent=simdi();mesaj.hidden=false;geldi=true},1300)}
    w.setTimeout(function(){try{git.focus({preventScroll:true})}catch(e){}},350)}
  function kapat(){chat.classList.remove('acik');hap.setAttribute('aria-expanded','false');
    w.setTimeout(function(){if(!acik())chat.hidden=true},280)}
  function degistir(e){e.preventDefault();if(acik()){kapat();try{hap.focus({preventScroll:true})}catch(x){}}else ac()}
  hap.removeAttribute('href');hap.removeAttribute('target');hap.removeAttribute('rel');
  hap.setAttribute('role','button');hap.setAttribute('tabindex','0');hap.setAttribute('aria-haspopup','dialog');
  hap.setAttribute('aria-expanded','false');hap.setAttribute('aria-controls','wa-sohbet');hap.setAttribute('aria-label',AD);
  hap.addEventListener('click',degistir);
  hap.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')degistir(e)});
  chat.querySelector('.wa-sohbet-kapat').addEventListener('click',function(){kapat();try{hap.focus({preventScroll:true})}catch(x){}});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&acik())kapat()});
  /* sayfa önceden hazırlanıyorsa (ön işleme) sayaç, ziyaretçi sayfayı gerçekten açınca başlar */
  function basla(){if(!v.okundu)w.setTimeout(bildir,Math.max(0,7000-(Date.now()-v.t0)))}
  if(d.prerendering)d.addEventListener('prerenderingchange',basla,{once:true});else basla();
})();
})();
