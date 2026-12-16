/* Global search + interactive lesson reader for Novin Leather Marquetry */
(() => {
  const PAGES = [
    ['خانه','index.html'],['دانشنامه تخصصی','encyclopedia.html'],['معرفی صنعت','about.html'],
    ['خاستگاه و هویت','history.html'],['تکنیک‌های اجرایی','techniques.html'],
    ['آموزش و استاندارد','education.html'],['مبانی هنرهای تجسمی','visual-arts.html'],
    ['مقاله تصویری','article-illustrated.html'],['گالری آثار','gallery.html'],
    ['نمونه‌کارها','portfolio.html'],['معرفی مؤلف','artist.html'],['ارتباط','contact.html']
  ];
  const normalize = value => (value||'').toString().toLowerCase()
    .replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ۀة]/g,'ه')
    .replace(/[\u064B-\u065F\u0670]/g,'').replace(/\s+/g,' ').trim();
  const escapeHtml = value => value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const addStyles = () => { if(!document.querySelector('[data-lx-style]')) { const link=document.createElement('link'); link.rel='stylesheet';link.href='css/learning-experience.css';link.dataset.lxStyle='';document.head.appendChild(link); } };
  const makeSearch = () => {
    const header=document.querySelector('.site-header .container');
    if(!header || document.querySelector('.lx-search-trigger')) return;
    const trigger=document.createElement('button');trigger.type='button';trigger.className='lx-search-trigger';
    trigger.innerHTML='<span aria-hidden="true">⌕</span><span>جست‌وجوی درس‌ها</span><kbd>Ctrl K</kbd>';
    trigger.setAttribute('aria-label','جست‌وجو در همه صفحات سایت');
    const nav=header.querySelector('.main-nav'); header.insertBefore(trigger,nav||null);
    const backdrop=document.createElement('div');backdrop.className='lx-search-backdrop';backdrop.innerHTML=
      '<section class="lx-search-dialog" role="dialog" aria-modal="true" aria-label="جست‌وجوی سراسری">'+
      '<div class="lx-search-head"><strong>جست‌وجو در دانشنامه و درسنامه‌ها</strong><div class="lx-search-row">'+
      '<input type="search" placeholder="عنوان درس، اصطلاح یا تکنیک را بنویسید…" autocomplete="off" aria-label="عبارت جست‌وجو">'+
      '<button class="lx-search-close" type="button">بستن</button></div></div><div class="lx-search-results" aria-live="polite"><div class="lx-search-empty">برای آغاز، واژه‌ای وارد کنید.</div></div></section>';
    document.body.appendChild(backdrop);
    const input=backdrop.querySelector('input'),results=backdrop.querySelector('.lx-search-results');
    let cache=null, timer=null;
    const load=async()=>{if(cache)return cache;cache=await Promise.all(PAGES.map(async([label,url])=>{
      try{const response=await fetch(url,{credentials:'same-origin'});if(!response.ok)throw 0;
        const html=await response.text(),doc=new DOMParser().parseFromString(html,'text/html');
        doc.querySelectorAll('nav,header,footer,script,style,noscript').forEach(n=>n.remove());
        const nodes=[...doc.querySelectorAll('h1,h2,h3,p,li')].map(n=>n.textContent.replace(/\s+/g,' ').trim()).filter(t=>t.length>2);
        return {label,url,title:doc.querySelector('h1')?.textContent.trim()||label,nodes};
      }catch(e){return {label,url,title:label,nodes:[]};}
    }));return cache;};
    const run=async()=>{
      const q=normalize(input.value);if(q.length<2){results.innerHTML='<div class="lx-search-empty">برای جست‌وجو دست‌کم دو نویسه وارد کنید.</div>';return;}
      results.innerHTML='<div class="lx-search-empty">در حال جست‌وجو در درسنامه‌ها…</div>';
      const pages=await load(),matches=[];
      pages.forEach(page=>page.nodes.forEach(line=>{const at=normalize(line).indexOf(q);if(at>=0)matches.push({page,line,at});}));
      const unique=[],seen=new Set();for(const m of matches){const key=m.page.url+'|'+normalize(m.line);if(!seen.has(key)){seen.add(key);unique.push(m);}}
      if(!unique.length){results.innerHTML='<div class="lx-search-empty">نتیجه‌ای یافت نشد. واژه دیگری را امتحان کنید.</div>';return;}
      results.innerHTML=unique.slice(0,30).map(m=>{
        const start=Math.max(0,m.at-55),snippet=(start?'…':'')+m.line.slice(start,Math.min(m.line.length,m.at+q.length+95))+(m.line.length>m.at+q.length+95?'…':'');
        return '<a class="lx-search-result" href="'+m.page.url+'"><b>'+escapeHtml(m.page.title)+'</b><small>'+escapeHtml(m.page.label)+'</small><span>'+escapeHtml(snippet)+'</span></a>';
      }).join('');
    };
    trigger.addEventListener('click',()=>{backdrop.classList.add('open');input.focus();});
    backdrop.querySelector('.lx-search-close').addEventListener('click',()=>backdrop.classList.remove('open'));
    backdrop.addEventListener('click',e=>{if(e.target===backdrop)backdrop.classList.remove('open');});
    input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(run,140);});
    document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();backdrop.classList.add('open');input.focus();}if(e.key==='Escape')backdrop.classList.remove('open');});
  };
  const enhanceLessons = () => {
    const main=document.querySelector('main');if(!main||!main.querySelector('.content-block'))return;
    const progress=document.createElement('div');progress.className='lx-progress';progress.innerHTML='<span></span>';document.body.appendChild(progress);
    const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.firstElementChild.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%';};
    addEventListener('scroll',update,{passive:true});update();
    const tools=document.createElement('div');tools.className='lx-tools';tools.setAttribute('aria-label','ابزارهای مطالعه');
    tools.innerHTML='<button type="button" data-action="toc">فهرست درس‌ها</button><button type="button" data-action="font-up">الف+ بزرگ‌نمایی متن</button><button type="button" data-action="font-down">الف− کوچک‌نمایی متن</button><button type="button" data-action="reading">حالت مطالعه</button>';
    main.prepend(tools);
    const headings=[...main.querySelectorAll('h2')].filter(h=>h.closest('.content-block')||h.closest('section'));
    const toc=document.createElement('nav');toc.className='lx-toc';toc.hidden=true;toc.setAttribute('aria-label','فهرست بخش‌های درس');
    headings.forEach((h,i)=>{if(!h.id)h.id='lx-section-'+(i+1);const a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent.trim();toc.appendChild(a);});
    tools.after(toc);
    tools.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.action==='toc'){toc.hidden=!toc.hidden;b.setAttribute('aria-pressed',String(!toc.hidden));}
      if(b.dataset.action==='font-up')document.body.classList.add('lx-reading-large');
      if(b.dataset.action==='font-down')document.body.classList.toggle('lx-reading-compact');
      if(b.dataset.action==='reading')document.body.classList.toggle('lx-reading-large');
    });
    main.querySelectorAll('.content-block p').forEach(p=>{if(/^(نکته|توجه|یادآوری|هشدار|نکته مهم)[:：\s]/.test(p.textContent.trim()))p.classList.add('lx-note');});
    main.querySelectorAll('.content-block').forEach((block,i)=>{
      const heading=[...block.children].find(el=>/^H[23]$/.test(el.tagName));if(!heading||block.dataset.lxEnhanced)return;
      block.dataset.lxEnhanced='true';block.classList.add('lx-lesson-section');
      const body=document.createElement('div');body.className='lx-section-body';
      let node=heading.nextSibling;while(node){const next=node.nextSibling;body.appendChild(node);node=next;}
      const toggle=document.createElement('button');toggle.type='button';toggle.className='lx-section-toggle';toggle.textContent='جمع‌کردن این بخش';toggle.setAttribute('aria-expanded','true');
      toggle.addEventListener('click',()=>{const expanded=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!expanded));body.hidden=expanded;toggle.textContent=expanded?'گشودن محتوای این بخش':'جمع‌کردن این بخش';});
      heading.after(toggle);toggle.after(body);
    });
    const lightbox=document.createElement('div');lightbox.className='lx-lightbox';lightbox.hidden=true;
    lightbox.innerHTML='<button type="button" aria-label="بستن تصویر">×</button><img alt="">';document.body.appendChild(lightbox);
    const closeImage=()=>{lightbox.hidden=true;lightbox.querySelector('img').src='';};
    lightbox.addEventListener('click',e=>{if(e.target===lightbox||e.target.tagName==='BUTTON')closeImage();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeImage();});
    main.querySelectorAll('.content-block img').forEach(img=>{
      img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','نمایش بزرگ تصویر: '+(img.alt||'تصویر آموزشی'));
      const openImage=()=>{lightbox.querySelector('img').src=img.currentSrc||img.src;lightbox.querySelector('img').alt=img.alt||'';lightbox.hidden=false;};
      img.addEventListener('click',openImage);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openImage();}});
    });
  };
  document.addEventListener('DOMContentLoaded',()=>{addStyles();makeSearch();enhanceLessons();});
})();
