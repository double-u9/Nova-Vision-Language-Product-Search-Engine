(function(){
  // Mirrors predict_alpha in nova/pipeline.py:
  // no text -> 0 (image only); no image -> 1 (text only);
  // otherwise 0.3 + min(words/20, 0.4), clamped to [0.3, 0.7].
  var p=document.getElementById('prompt'),img=document.getElementById('hasImg');
  var $=function(id){return document.getElementById(id)};
  var N=32;
  function seeded(seed){var s=seed;return function(){s=(s*9301+49297)%233280;return s/233280}}
  function hash(str){var h=7;for(var i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))%100000;return h}
  function build(el){el.innerHTML='';for(var i=0;i<N;i++)el.appendChild(document.createElement('i'));return el.children}
  var vT=build($('vT')),vI=build($('vI')),vQ=build($('vQ'));
  var imgVec=(function(){var r=seeded(4242),a=[];for(var i=0;i<N;i++)a.push(r());return a})();
  function alphaFor(text,hasImage){
    var t=(text||'').trim();
    if(!t)return hasImage?0:null;
    if(!hasImage)return 1;
    var wc=t.split(/\s+/).length;
    var a=0.3+Math.min(wc/20,0.4);
    return Math.max(0.3,Math.min(0.7,a));
  }
  function update(){
    var text=p.value,has=img.checked,a=alphaFor(text,has);
    var t=text.trim(),wc=t?t.split(/\s+/).length:0;
    $('words').textContent=wc+(wc===1?' word':' words');
    if(a===null){$('alpha').textContent='—';$('mode').textContent='nothing to search';a=0.5}
    else{$('alpha').textContent=a.toFixed(2);$('mode').textContent=a===1?'text only':a===0?'image only':'hybrid'}
    $('tBar').style.flexBasis=(a*100)+'%';$('iBar').style.flexBasis=((1-a)*100)+'%';
    $('tPct').textContent=Math.round(a*100)+'%';$('iPct').textContent=Math.round((1-a)*100)+'%';
    var r=seeded(hash(t.toLowerCase()||'empty')),tv=[];for(var i=0;i<N;i++)tv.push(r());
    var max=0,q=[];
    for(i=0;i<N;i++){var v=a*(t?tv[i]:0)+(1-a)*(has?imgVec[i]:0);q.push(v);if(v>max)max=v}
    for(i=0;i<N;i++){
      vT[i].style.height=(t?8+tv[i]*92:4)+'%';vT[i].style.opacity=t?1:.25;
      vI[i].style.height=(has?8+imgVec[i]*92:4)+'%';vI[i].style.opacity=has?1:.25;
      vQ[i].style.height=(max?8+q[i]/max*92:4)+'%';
    }
  }
  p.addEventListener('input',update);img.addEventListener('change',update);update();
})();
