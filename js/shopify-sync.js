/* Myrrh Sea Mercantile — live Shopify sync via the Storefront GraphQL API.
   The token below is the PUBLIC Storefront access token for the Headless
   storefront "Myrrh Sea Mercantile Headless". It is product-read only
   (unauthenticated_read_product_listings) and is safe to ship in browser
   code. Never put a private/admin token in this file. The Storefront API
   works while the Online Store is password-protected, unlike the old
   /products.json endpoint. Static cards remain as a fallback. */
(function(){
'use strict';
var STORE_DOMAINS=['pume6h-he.myshopify.com','myrrh-sea-mercantile.myshopify.com'];
var STOREFRONT_TOKEN='7fbc4d9f74bc2476d0a45a2df8e23771';
var API_VERSION='2026-10';
var SHOP='https://myrrhseamercantile.com';


var QUERY='{products(first:100){nodes{title handle description productType availableForSale featuredImage{url altText} options{name optionValues{name swatch{color image{previewImage{url}}}}} images(first:6){nodes{url altText}} variants(first:50){nodes{title availableForSale image{url} selectedOptions{name value} price{amount currencyCode} compareAtPrice{amount currencyCode}}}}}}';
var ALL_QUERY=QUERY;QUERY='{collection(handle:"website-order"){title '+QUERY.slice(1,-1).replace('products(first:100)','products(first:100,sortKey:COLLECTION_DEFAULT)')+'}}';function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(v){var n=parseFloat(v);return isNaN(n)?'':'$'+n.toFixed(2);}
function imgSrc(im){return typeof im==='string'?im:(im&&(im.src||im.url))||'';}
function normalize(p){
  var images=((p.images&&p.images.nodes)||[]).map(function(im){return{src:im.url,alt:im.altText||p.title};});
  if(!images.length&&p.featuredImage)images=[{src:p.featuredImage.url,alt:p.featuredImage.altText||p.title}];
  return{title:p.title,handle:p.handle,body_html:p.description||'',product_type:p.productType||'',images:images,options:[],
    options:p.options||[],variants:((p.variants&&p.variants.nodes)||[]).map(function(v){return{title:v.title,image:v.image||null,selectedOptions:v.selectedOptions||[],available:!!v.availableForSale,price:v.price?v.price.amount:null,compare_at_price:v.compareAtPrice?v.compareAtPrice.amount:null};})};
}
function colors(p){var seen={},out=[];function add(c){c=String(c||'').trim();if(c&&!seen[c.toLowerCase()]){seen[c.toLowerCase()]=1;out.push(c);}}var kw=/black|charcoal|white|cream|natural|sand|beige|tan|brown|navy|royal|blue|forest|olive|green|maroon|burgundy|red|pink|purple|orange|yellow|gold|silver|grey|gray|ash|heather|midnight|slate|stone|bone|ivory|ecru|khaki|taupe|teal|rust|washed|vintage|faded|distressed/i;(p.variants||[]).forEach(function(v){(v.selectedOptions||[]).forEach(function(o){if(/colou?r/i.test(o.name||'')||kw.test(o.value||''))add(o.value);});});if(!out.length){(p.variants||[]).forEach(function(v){String(v.title||'').split('/').forEach(function(part){if(kw.test(part))add(part);});});}if(!out.length&&kw.test(p.title||'')){add((String(p.title).match(kw)||[])[0]);}if(!out.length){(p.variants||[]).forEach(function(v){(v.selectedOptions||[]).forEach(function(o){if(!/size/i.test(o.name||'')&&!/^(xs|s|m|l|xl|xxl|xxxl|default title)$/i.test(o.value||''))add(o.value);});});}if(!out.length){(p.variants||[]).forEach(function(v){(v.selectedOptions||[]).forEach(function(o){if(!/size/i.test(o.name||'')&&!/^(xs|s|m|l|xl|xxl|xxxl|default title)$/i.test(o.value||''))add(o.value);});});}return out;} function variantImg(p,c){var src='';(p.variants||[]).forEach(function(v){(v.selectedOptions||[]).forEach(function(o){if(/colou?r|shade/i.test(o.name||'')&&String(o.value).toLowerCase()===String(c).toLowerCase()&&v.image&&v.image.url)src=v.image.url;});});var cols={};(p.variants||[]).forEach(function(v){(v.selectedOptions||[]).forEach(function(o){if(/colou?r|shade/i.test(o.name||''))cols[String(o.value).toLowerCase()]=1;});});if(Object.keys(cols).length<=1)return imgSrc((p.images||[])[0])||src;return src||imgSrc((p.images||[])[0]);}function fixDots(){document.querySelectorAll('.dot[data-swatch-img]').forEach(function(d){if(d.dataset.done)return;d.dataset.done=1;var src=d.getAttribute('data-swatch-img');if(!src)return;var im=new Image();im.crossOrigin='anonymous';im.onload=function(){try{var cv=document.createElement('canvas');cv.width=60;cv.height=60;var x=cv.getContext('2d');x.drawImage(im,0,0,60,60);var px=x.getImageData(18,15,24,36).data;var r=[],g=[],b=[];for(var i=0;i<px.length;i+=4){if(px[i]>242&&px[i+1]>242&&px[i+2]>242)continue;r.push(px[i]);g.push(px[i+1]);b.push(px[i+2]);}if(r.length<40)return;function med(a){a.sort(function(m,n){return m-n;});return a[Math.floor(a.length/2)];}d.style.background='rgb('+med(r)+','+med(g)+','+med(b)+')';}catch(e){}};im.src=src;});}function swatchCss(p,c){setTimeout(fixDots,60);setTimeout(fixDots,700);setTimeout(fixDots,1800);var css='';(p.options||[]).forEach(function(o){if(/colou?r|shade/i.test(o.name||''))(o.optionValues||[]).forEach(function(v){if(String(v.name).toLowerCase()===String(c).toLowerCase()&&v.swatch){if(v.swatch.color)css=v.swatch.color;else if(v.swatch.image&&v.swatch.image.previewImage&&v.swatch.image.previewImage.url)css='url('+v.swatch.image.previewImage.url+') center/cover';}});});var im=variantImg(p,c);return im?('url('+im+') center/600%'):(css||colorCss(c));}function colorCss(c){var k=String(c).toLowerCase();var pairs=[['black','#111111'],['charcoal','#3a3a3a'],['midnight','#1c2433'],['slate','#5a6573'],['stone','#a89f91'],['bone','#e6ddcb'],['ivory','#f4efe2'],['ecru','#e3d5b8'],['khaki','#a99a6b'],['taupe','#8a7a6d'],['teal','#1f6f6b'],['rust','#a0522d'],['distressed','#2b3442'],['washed','#4a4a4a'],['vintage','#5a5a5a'],['faded','#6a6a6a'],['white','#ffffff'],['cream','#f2ead8'],['natural','#e8ddc8'],['sand','#d6c29a'],['beige','#d9c7a7'],['tan','#c8a87a'],['brown','#6f4a2f'],['navy','#1f2a44'],['royal','#2f5aa6'],['blue','#2f5aa6'],['forest','#2e5339'],['olive','#6b7043'],['green','#3d6b4f'],['maroon','#6e2434'],['burgundy','#6e2434'],['red','#b03a2e'],['pink','#e7a7b8'],['purple','#6c4a8a'],['orange','#d97a2b'],['yellow','#e5c84b'],['gold','#c9a227'],['silver','#c0c0c0'],['grey','#9a9a9a'],['gray','#9a9a9a'],['ash','#c9c9c9']];for(var i=0;i<pairs.length;i++){if(k.indexOf(pairs[i][0])>-1)return pairs[i][1];}return '#999999';}
function variantImg(p,c){var src='';(p.variants||[]).forEach(function(v){(v.selectedOptions||[]).forEach(function(o){if(/colou?r|shade/i.test(o.name||'')&&String(o.value).toLowerCase()===String(c).toLowerCase()&&v.image&&v.image.url)src=v.image.url;});});var cols={};(p.variants||[]).forEach(function(v){(v.selectedOptions||[]).forEach(function(o){if(/colou?r|shade/i.test(o.name||''))cols[String(o.value).toLowerCase()]=1;});});if(Object.keys(cols).length<=1)return imgSrc((p.images||[])[0])||src;return src||imgSrc((p.images||[])[0]);}function fixDots(){document.querySelectorAll('.dot[data-swatch-img]').forEach(function(d){if(d.dataset.done)return;d.dataset.done=1;var src=d.getAttribute('data-swatch-img');if(!src)return;var im=new Image();im.crossOrigin='anonymous';im.onload=function(){try{var cv=document.createElement('canvas');cv.width=60;cv.height=60;var x=cv.getContext('2d');x.drawImage(im,0,0,60,60);var px=x.getImageData(18,15,24,36).data;var r=[],g=[],b=[];for(var i=0;i<px.length;i+=4){if(px[i]>242&&px[i+1]>242&&px[i+2]>242)continue;r.push(px[i]);g.push(px[i+1]);b.push(px[i+2]);}if(r.length<40)return;function med(a){a.sort(function(m,n){return m-n;});return a[Math.floor(a.length/2)];}d.style.background='rgb('+med(r)+','+med(g)+','+med(b)+')';}catch(e){}};im.src=src;});}function swatchCss(p,c){setTimeout(fixDots,60);setTimeout(fixDots,700);setTimeout(fixDots,1800);var css='';(p.options||[]).forEach(function(o){if(/colou?r|shade/i.test(o.name||''))(o.optionValues||[]).forEach(function(v){if(String(v.name).toLowerCase()===String(c).toLowerCase()&&v.swatch){if(v.swatch.color)css=v.swatch.color;else if(v.swatch.image&&v.swatch.image.previewImage&&v.swatch.image.previewImage.url)css='url('+v.swatch.image.previewImage.url+') center/cover';}});});var im=variantImg(p,c);return im?('url('+im+') center/600%'):(css||colorCss(c));}function colorCss(c){var k=String(c).toLowerCase();var pairs=[['black','#111111'],['charcoal','#3a3a3a'],['midnight','#1c2433'],['slate','#5a6573'],['stone','#a89f91'],['bone','#e6ddcb'],['ivory','#f4efe2'],['ecru','#e3d5b8'],['khaki','#a99a6b'],['taupe','#8a7a6d'],['teal','#1f6f6b'],['rust','#a0522d'],['distressed','#2b3442'],['washed','#4a4a4a'],['vintage','#5a5a5a'],['faded','#6a6a6a'],['white','#ffffff'],['cream','#f2ead8'],['natural','#e8ddc8'],['sand','#d6c29a'],['beige','#d9c7a7'],['tan','#c8a87a'],['brown','#6f4a2f'],['navy','#1f2a44'],['royal','#2f5aa6'],['blue','#2f5aa6'],['forest','#2e5339'],['olive','#6b7043'],['green','#3d6b4f'],['maroon','#6e2434'],['burgundy','#6e2434'],['red','#b03a2e'],['pink','#e7a7b8'],['purple','#6c4a8a'],['orange','#d97a2b'],['yellow','#e5c84b'],['gold','#c9a227'],['silver','#c0c0c0'],['grey','#9a9a9a'],['gray','#9a9a9a'],['ash','#c9c9c9']];for(var i=0;i<pairs.length;i++){if(k.indexOf(pairs[i][0])>-1)return pairs[i][1];}return '#999999';}
function card(p,i){
  var mode='hover';
  var imgs=(p.images||[]).slice(0,6);
  if(!imgs.length)return'';
  var v=(p.variants||[])[0]||{};
  var price=money(v.price),old=v.compare_at_price&&parseFloat(v.compare_at_price)>parseFloat(v.price)?money(v.compare_at_price):'';
  var layers=imgs.map(function(im,j){return'<img src="'+esc(imgSrc(im))+'" alt="'+esc(p.title)+' — photo '+(j+1)+'" loading="lazy">';}).join('');
  var cols=colors(p);var dots=cols.length?'<div class="pc-swatches" role="img" aria-label="Available colors: '+esc(cols.join(', '))+'">'+cols.map(function(c){return'<span class="sw" title="'+esc(c)+'" data-swatch-img="'+esc(variantImg(p,c))+'" style="background:'+swatchCss(p,c)+'"></span>';}).join('')+'</div>':'';
  
  return'<article class="pc"><div class="pc-img" data-mode="'+mode+'">'
    +'<a class="pc-link" href="'+SHOP+'/products/'+esc(p.handle)+'" target="_blank" rel="noopener" aria-label="'+esc(p.title)+'"></a>'
    
    +'<div class="pc-stack">'+layers+'</div>'
    
    
    +'</div><div class="pc-info"><h3 class="pc-name">'+esc(p.title)+'</h3>'
    +'<div class="pc-price">'+(old?'<span class="pc-old">'+old+'</span> <span class="pc-sale">'+price+'</span>':price)+'</div>'+dots+'</div></article>';
}
function init(scope){scope.querySelectorAll('.pc-img').forEach(function(box){box.setAttribute('data-mode','hover');box.querySelectorAll('.demo-tag,.pc-arrow,.pc-dots,.pc-plus,.pc-sizes').forEach(function(el){el.remove();});var track=box.querySelector('.pc-track');if(track){track.classList.remove('pc-track');track.classList.add('pc-stack');track.style.transform='';}var imgs=box.querySelectorAll('.pc-stack img');if(imgs.length<2)return;function show(n){imgs.forEach(function(im,j){im.style.opacity=j===n?'1':'0';});}show(0);box.addEventListener('mouseenter',function(){show(1);});box.addEventListener('mouseleave',function(){show(0);});box.addEventListener('focusin',function(){show(1);});box.addEventListener('focusout',function(){show(0);});});}
function render(products){
  products=products.filter(function(p){return p.images&&p.images.length&&!/^example product/i.test(p.title||'');});
  if(!products.length)return false;var ol=document.querySelector('[data-order-list]');if(ol)ol.innerHTML=products.map(function(p,i){return '<li><b>'+(i+1)+'.</b> '+esc(p.title)+'</li>';}).join('');
  var grid=document.querySelector('.prod-grid');
  if(grid){grid.innerHTML=products.map(card).join('');init(grid);}
  var count=document.querySelector('.shop-count,.s-count');
  if(count)count.textContent=products.length+' products';
  var track=document.querySelector('.h-track');
  if(track){track.innerHTML=products.slice(0,8).map(function(p,i){return card(p,i+3);}).join('');init(track);}
  var runner=document.querySelector('.strip-runner');
  if(runner){
    var panels=products.slice(0,6).map(function(p){return'<figure class="strip-panel"><img src="'+esc(imgSrc(p.images[0]))+'" alt="'+esc(p.title)+'" loading="lazy"></figure>';}).join('');
    runner.innerHTML=panels+panels;
  }
  var cta=document.querySelector('.shopify-cta p');if(cta)cta.textContent='Live products & pricing';return true;
}
function fetchFrom(domain){
  return fetch('https://'+domain+'/api/'+API_VERSION+'/graphql.json',{
    method:'POST',
    headers:{'Content-Type':'application/json','X-Shopify-Storefront-Access-Token':STOREFRONT_TOKEN},
    body:JSON.stringify({query:QUERY})
  }).then(function(r){if(!r.ok)throw new Error(domain+' Shopify '+r.status);return r.json();})
  .then(function(d){
    if(d.errors&&d.errors.length)throw new Error(domain+' '+d.errors.map(function(e){return e.message;}).join('; '));
    var nodes=(d.data&&((d.data.collection&&d.data.collection.products&&d.data.collection.products.nodes)||(d.data.products&&d.data.products.nodes)))||[];if(!nodes.length&&QUERY!==ALL_QUERY){QUERY=ALL_QUERY;return fetchFrom(domain);}
    if(!nodes.length)throw new Error(domain+' returned no products');
    return nodes;
  });
}
fetchFrom(STORE_DOMAINS[0])
.catch(function(){return fetchFrom(STORE_DOMAINS[1]);})
.then(function(nodes){
  if(!render(nodes.map(normalize)))throw new Error('No Shopify products with images');
  console.info('[Myrrh] Live Shopify products loaded via Storefront API:',nodes.length);
})
.catch(function(e){
  console.info('[Myrrh] Shopify sync unavailable, showing static products.',e&&e.message);
  var count=document.querySelector('.shop-count,.s-count');
  if(count)count.textContent='Shopify sync error: '+(e&&e.message);
});
})();
