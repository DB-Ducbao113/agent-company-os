/* Skills IT: user-initiated snapshot, no original scripts are exported. */
(() => {
  'use strict';
  if (window.__REBUILD_LENS__) return;
  const LIMIT=1000;
  const SVG='http://www.w3.org/2000/svg';
  const SKIP=new Set(['script','style','link','meta','base','noscript','template','iframe','object','embed']);
  const SECRET=/(?:token|secret|password|passwd|authorization|credential|session|signature|api[_-]?key|access[_-]?key|x-amz-|x-goog-)/i;
  const ESC=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  function rectOf(el) { const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,top:r.top,left:r.left,right:r.right,bottom:r.bottom}; }
  function viewport() {const v=window.visualViewport;return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scrollX,scrollY,visualViewport:v?{width:v.width,height:v.height,offsetLeft:v.offsetLeft,offsetTop:v.offsetTop,scale:v.scale}:null};}
  function safeUrl(value,base=document.baseURI) {
    if(!value) return null;
    if(value.startsWith('#')) return value;
    try {
      const u=new URL(value,base);
      if(u.protocol==='data:') return /^data:(?:image\/(?:png|jpeg|gif|webp|avif|svg\+xml)|font\/|application\/(?:font|vnd\.ms-fontobject|octet-stream))/i.test(value)?value:null;
      if(!['https:','http:','blob:'].includes(u.protocol)&&!(u.protocol==='file:'&&location.protocol==='file:')) return null;
      u.username='';u.password='';
      if([...u.searchParams.keys()].some(k=>SECRET.test(k))) return null;
      return u.href;
    }catch{return null;}
  }
  function sourceUrl() {try{const u=new URL(location.href);u.username='';u.password='';u.search='';u.hash='';return u.href;}catch{return '';}}
  function copyStyle(style) {const result={};for(const p of style){if(!p.startsWith('--')) result[p]=style.getPropertyValue(p);}return result;}
  function cssUrls(value,register,kind='image',base=document.baseURI) {
    return value.replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi,(_,a,b,c)=>{
      const raw=(a??b??c??'').trim();
      const url=safeUrl(raw,base);
      if(!url) return 'url("data:,")';
      if(url.startsWith('#')) return `url("${url}")`;
      register(url,kind);
      return `url("${url.replace(/"/g,'%22')}")`;
    });
  }
  function inertCss(css,assets=new Map()) {
    return css.replace(/url\(\s*"((?:https?:|blob:|file:)[^"]*)"\s*\)/gi,(_,url)=>`url("${assets.get(url)?.dataUrl||'data:,'}")`);
  }
  async function embedSourceAssets(assets) {
    const assetLimit=6*1024*1024,packLimit=8*1024*1024;
    let totalBytes=[...assets.values()].reduce((sum,asset)=>sum+(asset.dataUrl?Math.ceil(asset.dataUrl.length*.75):0),0);
    // Read only already discovered resources available to this document. Other origins
    // keep the explicit permission flow in Studio. Bound the entire capture delay.
    const deadline=AbortSignal.timeout(4000);
    for(const asset of assets.values()) {
      if(asset.dataUrl)continue;
      const url=new URL(asset.url);
      if(url.protocol==='file:')continue;
      if(url.protocol!=='blob:'&&url.origin!==location.origin)continue;
      if(deadline.aborted) {asset.reason='Hết thời gian nhúng khi chụp. Có thể thử lại từ Studio.';continue;}
      const limit=Math.min(assetLimit,packLimit-totalBytes);
      if(limit<=0) {asset.reason='Đạt ngân sách nhúng khi chụp. Có thể thử lại từ Studio.';continue;}
      let reader;
      try {
        const response=await fetch(url.href,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:deadline,cache:'no-store'});
        if(!response.ok)throw new Error(`HTTP ${response.status}`);
        const mime=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()||'';
        const allowed=asset.kind==='font'?/^(?:font\/|application\/(?:font|x-font|vnd\.ms-fontobject|octet-stream))/:/^image\/(?:png|jpeg|gif|webp|avif|svg\+xml)$/;
        if(!allowed.test(mime))throw new Error('Định dạng tài nguyên không hợp lệ.');
        if(Number(response.headers.get('content-length')||0)>limit)throw new Error('Tài nguyên vượt giới hạn kích thước.');
        reader=response.body.getReader();
        const chunks=[];
        let bytes=0;
        while(true) {
          const {done,value}=await reader.read();
          if(done)break;
          bytes+=value.byteLength;
          if(bytes>limit)throw new Error('Tài nguyên vượt giới hạn kích thước.');
          chunks.push(value);
        }
        const blob=new Blob(chunks,{type:mime});
        const dataUrl=await new Promise((resolve,reject)=>{
          const fileReader=new FileReader();
          fileReader.onload=()=>resolve(fileReader.result);
          fileReader.onerror=()=>reject(new Error('Không đọc được tài nguyên.'));
          fileReader.readAsDataURL(blob);
        });
        asset.dataUrl=dataUrl;asset.bytes=bytes;asset.status='embedded';
        asset.fetchedAt=new Date().toISOString();delete asset.reason;totalBytes+=bytes;
      }catch(error) {
        asset.status='missing';asset.reason=error.message||String(error);
      }finally {
        if(reader)await reader.cancel().catch(()=>{});
      }
    }
  }
  function serializeStyle(style,register) {
    return Object.entries(style).map(([p,v])=>`${p}:${cssUrls(v,register)};`).join('');
  }
  function staticHtml(body,css,width,height,bg) {
    return `<!doctype html><html lang="${ESC(document.documentElement.lang||'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'; script-src 'none'; connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'"><title>Skills IT — static replay</title><style>html,body{margin:0!important;padding:0!important;border:0!important;width:${width}px!important;min-height:${height}px!important;background:${bg}!important;}body{overflow:hidden!important;}#rl-stage{position:relative;width:${width}px;height:${height}px;overflow:hidden;}*{animation:none!important;transition:none!important;caret-color:transparent!important;scroll-behavior:auto!important;}a{pointer-events:none;} ${css.replace(/</g,'\\3c ')}</style></head><body><div id="rl-stage">${body}</div></body></html>`;
  }
  const RECT_EDGES=['top','left','bottom','right'];
  function differs(first,second,fields) {
    return fields.some(field=>Math.abs(first[field]-second[field])>0.5);
  }
  function observeCapture(root, requireVisible) {
    let startViewport=viewport(), startRect=null, quietSample=null;
    let lastSpatialChange=performance.now();
    const quietMs=150, settleBudgetMs=600, prepareDeadline=lastSpatialChange+5000;
    const sourceHref=location.href;
    const observations={
      startedAt:new Date().toISOString(),snapshotAt:null,screenshotAt:null,rootRects:[],
      mutationObserved:false,geometryChanged:false,viewportChanged:false,
      scrollChanged:false,dynamicContentDetected:false
    };
    let rootRemoved=false, sourceHidden=false, missingFrames=false, fontFailed=false;
    let fonts='unavailable';
    let images={total:0,decoded:0,failed:0,timedOut:0};
    const listeners=new AbortController();
    const listenerOptions={capture:true,signal:listeners.signal};
    function noteMutations(records) {
      for(const record of records) {
        if(record.type==='childList' && [...record.removedNodes].some(node=>node.contains(root)))rootRemoved=true;
        const target=record.target;
        if(root.contains(target) || (record.type==='attributes' && target.contains(root)) || document.head?.contains(target)) {
          observations.mutationObserved=true;
        }
      }
    }
    const mutations=new MutationObserver(noteMutations);
    mutations.observe(document,{subtree:true,childList:true,characterData:true,attributes:true});
    const onScroll=()=>{observations.scrollChanged=true;lastSpatialChange=performance.now();};
    const onResize=()=>{observations.viewportChanged=true;lastSpatialChange=performance.now();};
    window.addEventListener('scroll',event=>{
      const target=event.target;
      if(target===window||(target instanceof Node&&(root.contains(target)||target.contains(root)))) {
        onScroll();
      }
    },listenerOptions);
    window.addEventListener('resize',onResize,listenerOptions);
    window.visualViewport?.addEventListener('scroll',onScroll,listenerOptions);
    window.visualViewport?.addEventListener('resize',onResize,listenerOptions);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)sourceHidden=true;},listenerOptions);
    document.fonts?.addEventListener('loadingerror',()=>{fontFailed=true;},listenerOptions);

    const scrollDiffers=(a,b)=>differs(a,b,['scrollX','scrollY']);
    function viewportDiffers(a,b) {
      const av=a.visualViewport, bv=b.visualViewport;
      return differs(a,b,['width','height'])||a.dpr!==b.dpr||Boolean(av)!==Boolean(bv)||
        (av&&bv&&(av.scale!==bv.scale||differs(av,bv,['width','height','offsetLeft','offsetTop'])));
    }

    function sample() {
      noteMutations(mutations.takeRecords());
      if(rootRemoved||!root.isConnected||root.ownerDocument!==document||location.href!==sourceHref||
          (requireVisible&&(sourceHidden||document.hidden||document.querySelector('[data-rl-overlay]')))) {
        throw new Error('Trang hoặc vùng nguồn đã thay đổi. Hãy chọn và chụp lại.');
      }
      const currentViewport=viewport();
      const rect=rectOf(root);
      startRect??=rect;
      observations.rootRects.push(rect);
      if(differs(startRect,rect,RECT_EDGES))observations.geometryChanged=true;
      if(scrollDiffers(startViewport,currentViewport))observations.scrollChanged=true;
      if(viewportDiffers(startViewport,currentViewport))observations.viewportChanged=true;
      if(!quietSample||differs(quietSample.rect,rect,RECT_EDGES)||
          scrollDiffers(quietSample.viewport,currentViewport)||viewportDiffers(quietSample.viewport,currentViewport)) {
        quietSample={rect,viewport:currentViewport};
        lastSpatialChange=performance.now();
      }
      const moving=element=>element.getAnimations?.({subtree:element===root})
        .some(animation=>animation.pending||animation.playState==='running');
      const dynamic='canvas,video,iframe,object,embed,animate,animateMotion,animateTransform';
      if(root.matches(dynamic)||root.querySelector(dynamic)||moving(root))observations.dynamicContentDetected=true;
      for(let ancestor=root.parentElement;ancestor&&!observations.dynamicContentDetected;ancestor=ancestor.parentElement) {
        if(moving(ancestor))observations.dynamicContentDetected=true;
      }
      return {rect,viewport:currentViewport};
    }
    async function beginSnapshot() {
      const deadline=Math.min(prepareDeadline,performance.now()+settleBudgetMs);
      let anchor=sample();
      while(performance.now()-lastSpatialChange<quietMs&&performance.now()<deadline) {
        await sleep(Math.min(40,Math.max(0,deadline-performance.now())));
        anchor=sample();
      }
      if(performance.now()-lastSpatialChange>=quietMs) {
        // Before the snapshot no image or DOM measurement has been pinned.
        // Once pinned, any later scroll or layout change stays recorded.
        startRect=anchor.rect;
        startViewport=anchor.viewport;
        observations.geometryChanged=false;
        observations.scrollChanged=false;
        observations.viewportChanged=false;
      }
      observations.snapshotAt=new Date().toISOString();
    }
    async function prepare() {
      sample();
      const observedImages=[...(root.matches('img')?[root]:[]),...root.querySelectorAll('img')]
        .filter(image=>image.getClientRects().length>0);
      let decoded=0, failed=0, fontReady=false, framesReady=false;
      const decode=observedImages.slice(0,80).map(async image=>{
        try {
          await image.decode?.();
          if(image.complete&&image.naturalWidth>0)decoded++;
          else failed++;
        } catch {failed++;}
      });
      const fontSet=document.fonts;
      const readyFonts=fontSet&&Promise.resolve(fontSet.ready).then(()=>{fontReady=true;});
      let frameRequest, timeout;
      const readyFrames=new Promise(resolve=>{
        frameRequest=requestAnimationFrame(()=>{
          frameRequest=requestAnimationFrame(()=>{framesReady=true;resolve();});
        });
      });
      try {
        for(let index=0;index<2;index++) {
          await sleep(100);
          sample();
        }
        await Promise.race([
          Promise.allSettled([readyFonts,readyFrames,...decode]),
          new Promise(resolve=>{timeout=setTimeout(resolve,Math.max(0,prepareDeadline-performance.now()));})
        ]);
      } finally {
        clearTimeout(timeout);
        cancelAnimationFrame(frameRequest);
      }
      fonts=fontSet?(fontReady?'ready':'timeout'):'unavailable';
      images={total:observedImages.length,decoded,failed,timedOut:observedImages.length-decoded-failed};
      missingFrames=!framesReady;
    }
    function read() {
      const current=sample();
      const fontError=fontFailed||[...(document.fonts||[])].some(face=>face.status==='error');
      const fontStatus=fontError?'unavailable':document.fonts?.status==='loading'?'timeout':fonts;
      const changed=observations.mutationObserved||observations.geometryChanged||
        observations.viewportChanged||observations.scrollChanged;
      const uncertain=fontStatus!=='ready'||images.failed>0||images.timedOut>0||
        missingFrames||observations.dynamicContentDetected;
      return {...current,readiness:{status:changed?'changed':uncertain?'uncertain':'stable',
        fonts:fontStatus,images,observations}};
    }
    return {prepare,beginSnapshot,read,sample,stop:()=>{
      mutations.disconnect();
      listeners.abort();
    }};
  }
  let liveCapture=null;
  function releaseCapture(id) {
    if(liveCapture?.id!==id)return;
    clearTimeout(liveCapture.expiration);
    liveCapture.observation.stop();
    liveCapture=null;
  }
  function inspectCapture(id) {
    if(liveCapture?.id!==id)throw new Error('Lần quan sát đã hết hạn. Hãy chụp lại.');
    const preferences={
      colorScheme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light',
      reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches?'reduce':'no-preference',
      locale:navigator.language||null
    };
    return {...liveCapture.observation.read(),preferences};
  }
  async function captureElement(target,options={}) {
    if(!(target instanceof Element))throw new Error('Không tìm thấy phần tử cần chụp.');
    const {retainObservation=false}=options;
    if(retainObservation&&liveCapture)throw new Error('Đang chụp một vùng khác.');
    const id=crypto.randomUUID();
    const observation=observeCapture(target,retainObservation);
    if(retainObservation)liveCapture={id,observation,expiration:setTimeout(()=>releaseCapture(id),25000)};
    let keep=false;
    try {
      await observation.prepare();
      await observation.beginSnapshot();
      observation.sample();
      const capture=await collectSnapshot(target,options,id);
      observation.sample();
      keep=retainObservation;
      return capture;
    } finally {
      if(!keep) {
        if(retainObservation)releaseCapture(id);
        else observation.stop();
      }
    }
  }
  async function collectSnapshot(target,options,id) {
    const initialViewport=viewport(), selectionRect=rectOf(target), warnings=new Set(), assets=new Map(), nodes=[], rules=[], colors=new Map(), fonts=new Map(), sizes=new Map();
    if(selectionRect.width<=0||selectionRect.height<=0) throw new Error('Phần tử không có kích thước hiển thị.');
    const register=(url,kind='image')=>{if(!url||url.startsWith('#'))return;if(!assets.has(url))assets.set(url,{url,kind,status:url.startsWith('data:')?'embedded':'external',...(url.startsWith('data:')?{dataUrl:url}:{})});};
    const count=(map,value)=>{if(value&&value!=='rgba(0, 0, 0, 0)'&&value!=='transparent')map.set(value,(map.get(value)||0)+1);};
    const ancestors=[];
    let background='rgb(255, 255, 255)',foundBackground=false;
    for(let p=target.parentElement;p;p=p.parentElement) {
      const s=getComputedStyle(p), item={tag:p.tagName.toLowerCase(),rect:rectOf(p),display:s.display,position:s.position,transform:s.transform,opacity:s.opacity,overflow:s.overflow,backgroundColor:s.backgroundColor,backgroundImage:cssUrls(s.backgroundImage,()=>{}),gridTemplateColumns:s.gridTemplateColumns,gap:s.gap};
      ancestors.push(item);
      if(!foundBackground&&s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent'){background=s.backgroundColor;foundBackground=true;}
      if(s.transform!=='none'||s.filter!=='none'||s.perspective!=='none'||s.opacity!=='1')warnings.add('Ancestor có transform, filter, perspective hoặc opacity: replay tách vùng có thể lệch. Ngữ cảnh đo được nằm trong capture.json.');
      if(s.backgroundImage!=='none')warnings.add('Ảnh nền/gradient của ancestor không được tái dựng đầy đủ trong replay tách vùng. Dùng ảnh tham chiếu để đối chiếu.');
    }
    let total=0;
    const svgIdMap=new Map();
    for(const e of [target,...target.querySelectorAll('[id]')])if(e.id)svgIdMap.set(e.id,`rl-ref-${svgIdMap.size}`);
    const cloneNode=(node,parentId=null,isRoot=false)=>{
      if(node.nodeType===Node.TEXT_NODE) return document.createTextNode(node.textContent||'');
      if(node.nodeType!==Node.ELEMENT_NODE) return null;
      const el=node,tag=el.tagName.toLowerCase();
      if(el.hasAttribute('data-rl-overlay'))return null;
      if(SKIP.has(tag)){warnings.add(`Đã loại phần tử <${tag}>; nội dung nhúng/iframe không được chạy trong replay.`);return null;}
      if(tag==='input'&&el.type==='hidden')return null;
      const cs=getComputedStyle(el);
      if(cs.display==='none')return null;
      if(++total>LIMIT)throw Object.assign(
        new Error('Vùng vượt giới hạn 1.000 phần tử. Dùng Chọn một thành phần để chụp vùng nhỏ hơn.'),
        {code:'CAPTURE_NODE_LIMIT'}
      );
      const id=`n${nodes.length}`,style=copyStyle(cs),r=rectOf(el);
      for(const key of Object.keys(style))style[key]=cssUrls(style[key],register);
      const item={id,parentId,tag,rect:r,style,text:tag==='input'||tag==='textarea'?'':([...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('')).slice(0,5000),attributes:{},pseudo:{}};
      count(colors,cs.color);count(colors,cs.backgroundColor);count(fonts,cs.fontFamily);count(sizes,cs.fontSize);
      if(cs.animationName!=='none')warnings.add('Có animation. Replay đóng băng style đo được; ảnh chuyển động vẫn có thể khác giữa các lần chụp.');
      if(['fixed','sticky'].includes(cs.position))warnings.add('Có phần tử fixed/sticky: chỉ đối chiếu tại viewport và vị trí cuộn đã chụp.');
      if(cs.transform!=='none'&&isRoot)warnings.add('Phần tử gốc có transform. Hình bao được đo, nhưng replay tách vùng không khôi phục hoàn toàn phép biến đổi.');
      if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1) {item.scroll={left:el.scrollLeft,top:el.scrollTop,width:el.scrollWidth,height:el.scrollHeight};if(el.scrollTop||el.scrollLeft)warnings.add('Có vùng cuộn bên trong. Vị trí cuộn được ghi lại nhưng replay không chạy script để khôi phục vùng đó.');}
      nodes.push(item);
      let out;
      if(tag==='canvas') {
        out=document.createElement('img');
        try{const data=el.toDataURL('image/png');out.src=data;register(data,'canvas');item.canvasCaptured=true;}catch{warnings.add('Canvas không đọc được (có thể do tài nguyên cross-origin). Xem screenshot tham chiếu.');out.alt='Canvas unavailable';}
      }else if(tag==='video'){
        out=document.createElement('div');warnings.add('Video được giữ bằng khung/ảnh poster; logic và chuyển động không được phục hồi.');
        const poster=safeUrl(el.poster);if(poster){style['background-image']=`url("${poster}")`;style['background-size']='cover';register(poster,'image');}
      }else if(el.namespaceURI===SVG)out=document.createElementNS(SVG,el.tagName);
      else out=document.createElement(['html','body','form','dialog'].includes(tag)?'div':tag.includes('-')?'div':tag);
      out.setAttribute('data-rl-node',id);
      if(isRoot)out.setAttribute('data-rl-root','');
      const safeAttrs=new Set(['alt','title','role','aria-label','colspan','rowspan','span','start','reversed','type','dir','lang','viewBox','viewbox','d','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','fill-rule','clip-rule','points','x','y','x1','y1','x2','y2','cx','cy','r','rx','ry','width','height','xmlns','preserveAspectRatio','preserveaspectratio','gradientUnits','gradientunits','gradientTransform','gradienttransform','offset','stop-color','stop-opacity','patternUnits','patternunits','patternContentUnits','patterncontentunits','markerWidth','markerHeight','orient','refX','refY','text-anchor','dominant-baseline']);
      for(const a of el.attributes){
        if(safeAttrs.has(a.name)&&!/^on/i.test(a.name)&&!/(?:javascript:|expression\s*\()/i.test(a.value)) {
          const attrValue=/url\(/i.test(a.value)?cssUrls(a.value,register):a.value;
          out.setAttribute(a.name,attrValue);if(['alt','title','role','aria-label'].includes(a.name))item.attributes[a.name]=attrValue;
        }
      }
      if(el.namespaceURI===SVG&&el.id)out.id=svgIdMap.get(el.id)||'';
      if(tag==='use') {
        const href=el.getAttribute('href')||el.getAttribute('xlink:href');
        if(href?.startsWith('#')&&svgIdMap.has(href.slice(1)))out.setAttribute('href','#'+svgIdMap.get(href.slice(1)));
        else warnings.add('SVG <use> tham chiếu ngoài vùng chọn chưa được nhúng.');
      }
      if(tag==='image'&&el.namespaceURI===SVG){
        const url=safeUrl(el.getAttribute('href')||el.getAttribute('xlink:href'));
        if(url){out.setAttribute('href',url);register(url,'image');}
        else warnings.add('Một ảnh SVG không lấy được URL an toàn.');
      }
      if(tag==='img') {
        const url=safeUrl(el.currentSrc||el.src);
        if(url){out.setAttribute('src',url);register(url,'image');item.image={url,naturalWidth:el.naturalWidth,naturalHeight:el.naturalHeight};}
        else{out.setAttribute('src','data:,');warnings.add('Một URL ảnh không được xuất vì giao thức/chuỗi truy vấn nhạy cảm.');}
        out.removeAttribute('srcset');out.removeAttribute('loading');
      }
      if(['input','textarea','select'].includes(tag)) {
        warnings.add('Giá trị các ô nhập liệu bị bỏ khỏi replay/capture.json. Screenshot vẫn có thể chứa thông tin đang nhìn thấy.');
        if(tag==='input'){out.setAttribute('value','');out.removeAttribute('checked');out.setAttribute('readonly','');}
        if(tag==='textarea'){out.textContent='';out.setAttribute('readonly','');}
        if(tag==='select'){out.appendChild(document.createElement('option'));out.setAttribute('disabled','');}
      }
      let serialized=serializeStyle(style,register);
      serialized=serialized.replace(/url\("#([^"\s]+)"\)/g,(all,id)=>svgIdMap.has(id)?`url("#${svgIdMap.get(id)}")`:all);
      if(isRoot){
        serialized+=`position:relative!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;margin:0!important;box-sizing:border-box!important;width:${r.width}px!important;height:${r.height}px!important;min-width:0!important;max-width:none!important;min-height:0!important;max-height:none!important;transform:none!important;translate:none!important;rotate:none!important;scale:none!important;float:none!important;`;
      }
      out.setAttribute('style',serialized);
      for(const pseudo of ['::before','::after','::marker']) {
        try{const ps=getComputedStyle(el,pseudo);if(ps.content&&ps.content!=='none'&&ps.content!=='normal'&&ps.display!=='none'){
          const data=copyStyle(ps);for(const key of Object.keys(data))data[key]=cssUrls(data[key],register);item.pseudo[pseudo]=data;
          rules.push(`[data-rl-node="${id}"]${pseudo}{${serializeStyle(data,register)}}`);
        }}catch{}
      }
      let shadow=el.shadowRoot;
      try{if(!shadow&&typeof chrome!=='undefined')shadow=chrome.dom?.openOrClosedShadowRoot?.(el);}catch{}
      if(shadow){warnings.add('Có Shadow DOM. Đã ghi nhận phần host; replay chưa flatten slot/shadow tree.');item.shadowRootDetected=true;}
      if(!['input','textarea','select','canvas','video'].includes(tag)) {
        for(const child of el.childNodes){const copy=cloneNode(child,id,false);if(copy)out.appendChild(copy);}
      }
      return out;
    };
    const clone=cloneNode(target,null,true);
    if(!clone)throw new Error('Phần tử này không hỗ trợ tái hiện.');
    const fontFaces=[],stylesheets=[];
    function inspectSheet(sheet,depth=0) {
      if(depth>4)return;
      const href=sheet.href?safeUrl(sheet.href):null;
      if(href&&!stylesheets.includes(href))stylesheets.push(href);
      let list;
      try{list=sheet.cssRules;}catch{warnings.add('Một stylesheet khác origin không đọc được. Có thể thử Nhúng tài nguyên để lấy font từ stylesheet đó.');return;}
      for(const rule of list||[]){
        if(rule.type===CSSRule.FONT_FACE_RULE){
          const style={};for(const p of rule.style)style[p]=rule.style.getPropertyValue(p);
          if(style.src){style.src=cssUrls(style.src,register,'font',sheet.href||document.baseURI);fontFaces.push(style);}
        }else if(rule.styleSheet)inspectSheet(rule.styleSheet,depth+1);
        else if(rule.cssRules){for(const inner of rule.cssRules){if(inner.type===CSSRule.FONT_FACE_RULE){const style={};for(const p of inner.style)style[p]=inner.style.getPropertyValue(p);if(style.src){style.src=cssUrls(style.src,register,'font',sheet.href||document.baseURI);fontFaces.push(style);}}}}
      }
    }
    for(const sheet of document.styleSheets)inspectSheet(sheet);
    const faceCss=fontFaces.map(f=>'@font-face{'+Object.entries(f).map(([k,v])=>`${k}:${v};`).join('')+'}').join('\n');
    const width=Math.ceil(selectionRect.width),height=Math.ceil(selectionRect.height);
    const css=`html{font-size:${getComputedStyle(document.documentElement).fontSize};}\n`+faceCss+'\n'+rules.join('\n');
    await embedSourceAssets(assets);
    const rawHtml=staticHtml(clone.outerHTML,css,width,height,background);
    const inertHolder=document.createElement('template');inertHolder.innerHTML=clone.outerHTML;
    for(const image of inertHolder.content.querySelectorAll('img'))if(!image.src.startsWith('data:'))image.setAttribute('src',assets.get(image.src)?.dataUrl||'data:,');
    for(const image of inertHolder.content.querySelectorAll('svg image'))if(!image.getAttribute('href')?.startsWith('data:'))image.setAttribute('href',assets.get(image.getAttribute('href'))?.dataUrl||'data:,');
    for(const e of inertHolder.content.querySelectorAll('[style]'))e.setAttribute('style',inertCss(e.getAttribute('style'),assets));
    const html=staticHtml(inertHolder.innerHTML,inertCss(css,assets),width,height,background);
    if([...assets.values()].some(a=>!a.dataUrl))warnings.add('Ảnh/font bên ngoài chưa được nhúng. Replay mặc định chặn mạng; dùng Nhúng tài nguyên hoặc đối chiếu screenshot.');
    const capture={id,schemaVersion:1,title:document.title,url:sourceUrl(),createdAt:new Date().toISOString(),viewport:initialViewport,selection:{mode:options.mode||'element',tag:target.tagName.toLowerCase(),rect:selectionRect,nodeCount:nodes.length},replay:{width,height,mode:'frozen-computed-style',background},html,rawHtml,css,nodes,ancestors,assets:[...assets.values()],fontFaces,stylesheets,tokens:{colors:[...colors].map(([value,count])=>({value,count})).sort((a,b)=>b.count-a.count).slice(0,30),fonts:[...fonts].map(([family,count])=>({family,count})).sort((a,b)=>b.count-a.count),fontSizes:[...sizes].map(([value,count])=>({value,count})).sort((a,b)=>b.count-a.count)},warnings:[...warnings],metrics:{nodeCount:nodes.length,assetCount:assets.size,fontFaceCount:fontFaces.length},embedded:[...assets.values()].every(asset=>Boolean(asset.dataUrl))};
    if(new Blob([JSON.stringify(capture)]).size>32*1024*1024)throw Object.assign(
      new Error('Dữ liệu vùng vượt giới hạn 32 MiB. Dùng Chọn một thành phần để chụp vùng nhỏ hơn.'),
      {code:'CAPTURE_BYTE_LIMIT'}
    );
    return capture;
  }
  let cleanup=null;
  function startPicker(token,fromStudio=false) {
    cleanup?.();
    const overlay=document.createElement('div');overlay.setAttribute('data-rl-overlay','');
    overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;pointer-events:none;';
    const outline=document.createElement('div');
    outline.style.cssText='position:absolute;display:none;pointer-events:none;border:2px solid #9ef01a;background:rgba(158,240,26,.08);box-sizing:border-box;';
    const label=document.createElement('div');
    label.setAttribute('role','status');
    label.style.cssText='position:absolute;pointer-events:none;left:50%;bottom:12px;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;background:#11201b;color:white;font:12px/1.5 system-ui;padding:6px 10px;border-radius:5px;text-align:center;white-space:pre-line;';
    overlay.append(outline,label);document.documentElement.appendChild(overlay);
    const listeners=new AbortController();
    const options={capture:true,signal:listeners.signal};
    const help='↑ vùng cha · ↓ vùng con · Enter hoặc click để chụp · Esc hủy';
    let origin=null,candidate=null,working=false,limitNotice='',expiry;
    function pickRect(element) {
      if(!(element instanceof Element)||element===document.documentElement||!element.isConnected)return null;
      const rect=element.getBoundingClientRect();
      return rect.width>0&&rect.height>0?rect:null;
    }
    function draw() {
      if(working)return;
      const rect=pickRect(candidate);
      const selection=rect
        ? `${candidate.localName} · ${Math.round(rect.width)} × ${Math.round(rect.height)} · ${help}`
        : `Trỏ hoặc dùng Tab để chọn vùng · ${help}`;
      let notice=limitNotice;
      if(!notice&&rect) {
        const {width,height,visualViewport}=viewport();
        // Match the crop's fractional dimensions when desktop zoom rounds innerWidth/Height.
        const natural=visualViewport?.scale===1&&!visualViewport.offsetLeft&&!visualViewport.offsetTop;
        const right=natural&&Math.round(visualViewport.width)===width?visualViewport.width:width;
        const bottom=natural&&Math.round(visualViewport.height)===height?visualViewport.height:height;
        if(rect.right<=0||rect.bottom<=0||rect.left>=right||rect.top>=bottom) {
          notice='Vùng nằm ngoài khung nhìn. Cuộn tới vùng cần chụp.';
        } else if(rect.left<0||rect.top<0||rect.right>right||rect.bottom>bottom) {
          notice='Ảnh chỉ chụp phần vùng đang thấy trong khung nhìn.';
        }
      }
      const text=notice?`${notice}\n${selection}`:selection;
      if(label.textContent!==text)label.textContent=text;
      outline.style.display=rect?'block':'none';
      if(rect)Object.assign(outline.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
    }
    function point(event) {
      if(!event.isTrusted||working)return;
      const element=event.target;
      if(!pickRect(element))return;
      if(element===candidate||(!limitNotice&&candidate!==origin&&candidate?.contains(element)))return;
      origin=candidate=element;
      limitNotice='';
      draw();
    }
    function cancel() {
      listeners.abort();
      overlay.remove();
      clearTimeout(expiry);
      cleanup=null;
    }
    function stop(failed=false) {
      cancel();
      if(fromStudio) void chrome.runtime.sendMessage({type:'CANCEL_PICK',token,failed}).catch(()=>{});
    }
    async function confirm(element) {
      if(element!==candidate)origin=candidate=element;
      working=true;
      overlay.remove();
      let capture;
      try {
        capture=await captureElement(element,{retainObservation:true});
        if(listeners.signal.aborted)return;
        cancel();
        const result=await chrome.runtime.sendMessage({type:'COMPLETE_CAPTURE',token,capture});
        if(!result?.ok)throw new Error(result?.error||'Chụp thất bại.');
      } catch(error) {
        if(!listeners.signal.aborted&&(error.code==='CAPTURE_NODE_LIMIT'||error.code==='CAPTURE_BYTE_LIMIT')) {
          const reason=error.code==='CAPTURE_NODE_LIMIT'?'Vùng vượt 1.000 phần tử.':'Dữ liệu vùng vượt 32 MiB.';
          limitNotice=`${reason} Dùng ↓ hoặc trỏ vào vùng nhỏ hơn.`;
          working=false;
          document.documentElement.appendChild(overlay);
          draw();
        } else if(capture||!listeners.signal.aborted) {
          if(!listeners.signal.aborted)stop(true);
          if(!fromStudio)alert('Skills IT: '+error.message);
        }
      }
      finally{if(capture)releaseCapture(capture.id);}
    }
    function key(event) {
      if(!event.isTrusted)return;
      if(event.key==='Escape') {
        event.preventDefault();event.stopImmediatePropagation();stop();
        return;
      }
      if(working||!pickRect(candidate)||!['ArrowUp','ArrowDown','Enter'].includes(event.key)||
          event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing)return;
      event.preventDefault();event.stopImmediatePropagation();
      if(event.key==='Enter'){if(!event.repeat)void confirm(candidate);return;}
      const previous=candidate;
      if(event.key==='ArrowUp') {
        let parent=candidate.parentElement;
        while(parent&&parent!==document.documentElement&&!pickRect(parent))parent=parent.parentElement;
        if(pickRect(parent))candidate=parent;
      } else if(candidate.contains(origin)) {
        let child=null;
        for(let element=origin;element!==candidate;element=element.parentElement) {
          if(pickRect(element))child=element;
        }
        if(child)candidate=child;
      }
      if(candidate!==previous)limitNotice='';
      draw();
    }
    document.addEventListener('pointermove',point,options);
    document.addEventListener('focusin',point,options);
    document.addEventListener('keydown',key,options);
    document.addEventListener('click',event=>{
      if(!event.isTrusted||working)return;
      event.preventDefault();event.stopImmediatePropagation();
      // Pointer-down may focus a link or player wrapper before the click arrives.
      const selectedParent=!limitNotice&&candidate!==origin&&pickRect(candidate)&&candidate.contains(event.target);
      const element=selectedParent?candidate:event.target;
      if(pickRect(element))void confirm(element);
    },options);
    window.addEventListener('scroll',draw,options);
    window.addEventListener('resize',draw,options);
    cleanup=cancel;
    if(fromStudio)expiry=setTimeout(()=>stop(),120000);
    if(document.activeElement!==document.body&&pickRect(document.activeElement))origin=candidate=document.activeElement;
    draw();
  }
  async function capturePage(){cleanup?.();return captureElement(document.body,{mode:'page',retainObservation:true});}
  window.__REBUILD_LENS__={captureElement,capturePage,inspectCapture,releaseCapture,startPicker,cancel:()=>cleanup?.(),version:'0.1.0'};
})();
