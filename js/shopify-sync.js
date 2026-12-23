/* Automatic Shopify sync — no client editing.
   Products uploaded to Shopify appear here automatically via the
   public storefront products.json. If the fetch fails (e.g. store
   password page is on), the static HTML cards stay as fallback. */
(function(){
  var STORE='https://myrrh-sea-mercantile.myshopify.com';
  var SHOP='https://myrrhseamercantile.com';
  var MODES=['hover','slider','fade'];
  var LABELS={hover:'HOVER TO SWAP',slider:'SLIDESHOW',fade:'AUTO-FADE'};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function money(v){var n=parseFloat(v);return isNaN(n)?'':'$'+n.toFixed(2);}
  function imgSrc(im,w){if(!im||!im.src)return'';var s=im.src;if(s.indexOf('//')===0)s='https:'+s;return s+(s.indexOf('?')>-1?'&':'?')+'width='+(w||900);}
  function sizes(p){
    var o=(p.options||[]).filter(function(x){return /size/i.test(x.name);})[0];
    if(o&&o.values&&o.values.length)return o.values;
    var seen={},out=[];
    (p.variants||[]).forEach(function(v){var t=v.title;if(t&&t!=='Default Title'&&!seen[t]){seen[t]=1;out.push(t);}});
    return out;
  }
  function card(p,i){
    var mode=MODES[Math.floor(i/3)%3];
    var imgs=(p.images||[]).slice(0,6);
    if(!imgs.length)return'';
    var v=(p.variants||[])[0]||{};
    var price=money(v.price),old=v.compare_at_price&&parseFloat(v.compare_at_price)>parseFloat(v.price)?money(v.compare_at_price):'';
    var layers=imgs.map(function(im,j){return '<img src="'+esc(imgSrc(im))+'" alt="'+esc(p.title)+' — photo '+(j+1)+'"'+(j?' loading="lazy"':'')+'>';}).join('');
    var sz=sizes(p).map(function(s){return '<button class="pc-sz" type="button">'+esc(s)+'</button>';}).join('');
    var arrows=mode==='slider'&&imgs.length>1?'<button class="pc-arrow prev" type="button" aria-label="Previous photo">&#8249;</button><button class="pc-arrow next" type="button" aria-label="Next photo">&#8250;</button><div class="pc-dots">'+imgs.map(function(_,j){return '<button class="pc-dot'+(j?'':' on')+'" type="button" aria-label="Photo '+(j+1)+'"></button>';}).join('')+'</div>':'';
    return '<article class="pc"><div class="pc-img" data-mode="'+mode+'">'
      +'<a class="pc-link" href="'+SHOP+'/products/'+esc(p.handle)+'" target="_blank" rel="noopener" aria-label="'+esc(p.title)+' on Shopify"></a>'
      +'<span class="demo-tag">'+LABELS[mode]+'</span>'
      +'<div class="'+(mode==='slider'?'pc-track':'pc-stack')+'">'+layers+'</div>'+arrows
      +'<button class="pc-plus" type="button" aria-label="Quick add '+esc(p.title)+'">+</button>'
      +(sz?'<div class="pc-sizes">'+sz+'</div>':'')
      +'</div><div class="pc-info"><h3 class="pc-name">'+esc(p.title)+'</h3>'
      +'<div class="pc-price">'+(old?'<span class="pc-old">'+old+'</span> <span class="pc-sale">'+price+'</span>':price)+'</div></div></article>';
  }
  function init(scope){
    scope.querySelectorAll('.pc-img').forEach(function(box){
      var imgs=box.querySelectorAll('.pc-stack img,.pc-track img');if(imgs.length<2)return;var track=box.querySelector('.pc-track');
      var mode=box.getAttribute('data-mode'),idx=0;
      function show(n){idx=(n+imgs.length)%imgs.length;if(track)track.style.transform='translateX(-'+(idx*100)+'%)';else imgs.forEach(function(im,j){im.style.opacity=j===idx?'1':'0';});box.querySelectorAll('.pc-dot').forEach(function(d,j){d.classList.toggle('on',j===idx);});}
      show(0);
      if(mode==='hover'){
        box.addEventListener('mouseenter',function(){show(1);});
        box.addEventListener('mouseleave',function(){show(0);});
        box.addEventListener('click',function(e){if(e.target.closest('button,a'))return;show(idx?0:1);});
      }else if(mode==='slider'){
        var prev=box.querySelector('.prev'),next=box.querySelector('.next');
        if(prev)prev.addEventListener('click',function(){show(idx-1);});
        if(next)next.addEventListener('click',function(){show(idx+1);});
        box.querySelectorAll('.pc-dot').forEach(function(d,j){d.addEventListener('click',function(){show(j);});});
        var x0=null;
        box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
        box.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)show(idx+(dx<0?1:-1));x0=null;},{passive:true});
      }else if(mode==='fade'){
        setInterval(function(){if(!document.hidden)show(idx+1);},3200);
      }
    });
  }
  function render(products){
    products=products.filter(function(p){return p.images&&p.images.length;});
    if(!products.length)return false;
    var grid=document.querySelector('.prod-grid');
    if(grid){grid.innerHTML=products.map(card).join('');init(grid);}
    var count=document.querySelector('.s-count');
    if(count)count.textContent=products.length+' products';
    var track=document.querySelector('.h-track');
    if(track){track.innerHTML=products.slice(0,8).map(function(p,i){return card(p,i+3);}).join('');init(track);}
    var runner=document.querySelector('.strip-runner');
    if(runner){
      var panels=products.slice(0,6).map(function(p){return '<figure class="strip-panel"><img src="'+esc(imgSrc(p.images[0],1200))+'" alt="'+esc(p.title)+'" loading="lazy"></figure>';}).join('');
      runner.innerHTML=panels+panels;
    }
    return true;
  }
  fetch(STORE+'/products.json?limit=250',{headers:{'Accept':'application/json'}})
    .then(function(r){if(!r.ok)throw new Error('Shopify '+r.status);return r.json();})
    .then(function(d){if(!render(d.products||[]))throw new Error('No Shopify products');console.info('[Myrrh] Live Shopify products loaded:',(d.products||[]).length);})
    .catch(function(e){console.info('[Myrrh] Shopify sync unavailable, showing static products.',e&&e.message);});
})();
