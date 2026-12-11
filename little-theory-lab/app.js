(function(){
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>[...r.querySelectorAll(s)];

  /* ---------- menu ---------- */
  const menu = $('.menu-toggle'), nav = $('.nav-links');
  if(menu && nav){
    menu.addEventListener('click',()=>nav.classList.toggle('open'));
    $$('a',nav).forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
  }

  /* ---------- smooth scroll (Lenis) + GSAP ---------- */
  if(!reduced && window.Lenis){
    const lenis = new Lenis({duration:1.1,smoothWheel:true,wheelMultiplier:.95,touchMultiplier:1.2,anchors:{offset:-92}});
    if(window.gsap && window.ScrollTrigger){
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll',ScrollTrigger.update);
      gsap.ticker.add((t)=>lenis.raf(t*1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf=(t)=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
    }
  }

  /* ---------- scroll progress ---------- */
  const progress = $('#progress');
  const updateProgress=()=>{if(!progress)return;const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?(window.scrollY/max)*100:0)+'%'};
  window.addEventListener('scroll',updateProgress,{passive:true});updateProgress();

  /* ---------- entrance animations ---------- */
  if(window.gsap && window.ScrollTrigger && !reduced){
    gsap.registerPlugin(ScrollTrigger);
    $$('.word-reveal').forEach((heading)=>{
      const walk=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
      nodes.forEach(node=>{
        const text=node.nodeValue;if(!text.trim())return;
        const frag=document.createDocumentFragment();
        text.split(/(\s+)/).forEach(part=>{
          if(!part)return;
          if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(part))}
          else{const span=document.createElement('span');span.className='word';span.style.display='inline-block';span.textContent=part;frag.appendChild(span)}
        });
        node.parentNode.replaceChild(frag,node);
      });
      const words=$$('.word',heading);
      gsap.set(words,{y:26,opacity:0});
      gsap.to(words,{y:0,opacity:1,duration:.7,stagger:.06,ease:'power3.out',scrollTrigger:{trigger:heading,start:'top 90%',once:true}});
    });
    const reveal='.path-card,.chapter-card,.formula-card,.lab-card,.application-card,.example-card,.machine-node,.definition-band,.card,.fact,.exercise,.map-items a,.sim,.table-wrap,.tree-wrap';
    $$(reveal).forEach((el)=>{
      gsap.from(el,{y:30,opacity:0,duration:.65,ease:'power2.out',clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 94%',once:true}});
    });
    $$('.planet,.app-core,.next-orb').forEach((el,i)=>gsap.to(el,{y:i%2?-18:16,ease:'none',scrollTrigger:{trigger:el.closest('section')||el,start:'top bottom',end:'bottom top',scrub:1}}));
    $$('.symbol-strip span').forEach((el,i)=>gsap.from(el,{y:20,opacity:0,delay:i*.04,duration:.6,scrollTrigger:{trigger:'.symbol-strip',start:'top 94%',once:true}}));
  }

  /* ---------- TOC highlight ---------- */
  const tocLinks = $$('.toc a');
  if(tocLinks.length && 'IntersectionObserver' in window){
    const map = new Map(tocLinks.map(a=>[a.getAttribute('href').slice(1),a]));
    const targets = [...map.keys()].map(id=>document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(en=>{
        if(en.isIntersecting){
          tocLinks.forEach(a=>a.classList.remove('on'));
          const a = map.get(en.target.id);
          if(a){a.classList.add('on');if(window.innerWidth<=1180){a.scrollIntoView({inline:'center',block:'nearest'})}}
        }
      });
    },{rootMargin:'-18% 0px -72% 0px'});
    targets.forEach(t=>io.observe(t));
  }

  /* ---------- derivation lab (S → aSb | ε) ---------- */
  const dSteps = $('#derivation-steps');
  if(dSteps){
    const next=$('#next-step'), reset=$('#reset-step'), explain=$('#step-explain'), picks=$$('#n-pick button');
    let n=2, cur=0, rows=[];
    const build=()=>{
      rows=[{lab:'START',str:'S',rule:'start symbol',msg:'Mulai dari start symbol S.'}];
      for(let k=1;k<=n;k++){
        rows.push({lab:'STEP '+String(k).padStart(2,'0'),str:'a'.repeat(k)+'S'+'b'.repeat(k),rule:'S → aSb',
          msg: k===1?'Terapkan S → aSb. Satu a dan satu b mengapit S.':'Terapkan S → aSb lagi: kini '+k+' buah a di kiri dan '+k+' buah b di kanan.'});
      }
      rows.push({lab:'STEP '+String(n+1).padStart(2,'0'),str:n===0?'ε':'a'.repeat(n)+'b'.repeat(n),rule:'S → ε',
        msg:'Ganti S dengan ε. String akhir: '+(n===0?'ε (string kosong)':'a'.repeat(n)+'b'.repeat(n))+', yaitu a'+(n>1?'^'+n:'')+'b'+(n>1?'^'+n:'')+' dengan n = '+n+'.'});
      dSteps.innerHTML=rows.map(r=>`<div class="derivation-step"><span>${r.lab}</span><b>${r.str}</b><em>${r.rule}</em></div>`).join('');
      cur=0;render();
    };
    const render=()=>{
      $$('.derivation-step',dSteps).forEach((el,i)=>{el.classList.toggle('shown',i<=cur);el.classList.toggle('active',i===cur)});
      explain.textContent=rows[cur].msg;
      const done=cur===rows.length-1;
      next.disabled=done;next.innerHTML=done?'Done ✓':'Next step <span>↗</span>';
    };
    picks.forEach(b=>b.addEventListener('click',()=>{n=+b.dataset.n;picks.forEach(x=>x.classList.toggle('on',x===b));build()}));
    next.addEventListener('click',()=>{if(cur<rows.length-1){cur++;render()}});
    reset.addEventListener('click',()=>{cur=0;render()});
    build();
  }

  /* ---------- PDA simulator for { a^n b^n } ---------- */
  const sim = $('#lab');
  if(sim){
    const inp=$('#sim-input'), tape=$('#sim-tape'), states=$('#sim-states'), stackEl=$('#sim-stack'), log=$('#sim-log'), msg=$('#sim-msg');
    const bNext=$('#sim-next'), bBack=$('#sim-back'), bAuto=$('#sim-auto'), bReset=$('#sim-reset'), exBtns=$$('#sim-ex button');
    let trace=[], idx=0, timer=null, word='';
    const show=(s)=>s.length?s:'ε';

    function run(input){
      const T=[]; let q='q0', i=0, st=[];
      const add=(desc,extra)=>T.push(Object.assign({q,i,st:[...st],desc},extra||{}));
      add('Konfigurasi awal: state q0, stack kosong.');
      if(/[^ab]/.test(input)){add('Alfabet hanya {a, b}. Ada karakter lain, jadi string ditolak.',{final:'reject'});return T}
      for(let g=0;g<500;g++){
        if(q==='q0'){st.unshift('$');q='q1';add('(ε, ε → $) : taruh penanda dasar stack, pindah ke q1.');continue}
        const c=input[i];
        if(q==='q1'){
          if(c==='a'){st.unshift('A');i++;add('Baca a → push A. Setiap a dicatat di stack.');continue}
          if(c==='b'&&st[0]==='A'){st.shift();i++;q='q2';add('Baca b pertama → pop A, pindah ke q2.');continue}
          if(c===undefined&&st[0]==='$'){st.shift();q='q3';add('Input habis dan puncak stack = $ → pop $, pindah ke state akhir q3.');continue}
          add('Macet: b muncul tetapi tidak ada A di puncak stack untuk di-pop.',{final:'reject'});return T;
        }
        if(q==='q2'){
          if(c==='b'&&st[0]==='A'){st.shift();i++;add('Baca b → pop A. Satu b mencocokkan satu a.');continue}
          if(c===undefined&&st[0]==='$'){st.shift();q='q3';add('Input habis dan puncak stack = $ → pop $, pindah ke q3 (state akhir).');continue}
          if(c===undefined){add('Input habis tetapi stack masih berisi A (butuh $ di puncak) → tidak bisa ke q3. Jumlah a lebih banyak dari b.',{final:'reject'});return T}
          if(c==='a'){add('Macet: a muncul setelah b, tidak ada transisi untuknya.',{final:'reject'});return T}
          add('Macet: b berlebih, tidak ada lagi A untuk di-pop. Jumlah b lebih banyak dari a.',{final:'reject'});return T;
        }
        if(q==='q3'){
          if(i===input.length){add('Seluruh input terbaca dan mesin berada di state akhir.',{final:'accept'})}
          else{add('Di state akhir tetapi input belum habis.',{final:'reject'})}
          return T;
        }
      }
      return T;
    }

    function render(){
      const t=trace[idx], last=idx===trace.length-1;
      // tape
      let h='';
      for(let k=0;k<word.length;k++){h+=`<div class="cell ${k<t.i?'done':k===t.i?'cur':''}">${word[k]}</div>`}
      h+=`<div class="cell end ${t.i===word.length?'cur':''}" title="akhir input">${word.length?'⊣':'ε'}</div>`;
      tape.innerHTML=h;
      // states
      const fin=last&&t.final;
      states.innerHTML=['q0','q1','q2','q3'].map((q,k)=>{
        let cls='q'+(q==='q3'?' final':'');
        if(q===t.q){cls+=' on';if(fin==='accept')cls+=' accept';if(fin==='reject')cls+=' reject'}
        return (k?'<span class="state-arrow">→</span>':'')+`<div class="${cls}">${q}</div>`;
      }).join('');
      // stack
      stackEl.innerHTML=t.st.length?('<div class="top-tag">▼ TOP</div>'+t.st.map(s=>`<div class="blk ${s==='$'?'dollar':''}">${s}</div>`).join('')):'<div class="empty">empty stack</div>';
      // log
      log.innerHTML=trace.slice(0,idx+1).map((x,k)=>{
        const cfg=`(${x.q}, ${show(word.slice(x.i))}, ${show(x.st.join(''))})`;
        return `<div>${k?'⊢ ':'   '}${cfg} <span class="d"> ${x.desc.split('.')[0]}</span></div>`;
      }).join('');
      log.scrollTop=log.scrollHeight;
      // message
      msg.className='sim-msg'+(fin?' '+fin:'');
      msg.textContent=fin==='accept'?'ACCEPTED ✓  '+t.desc:fin==='reject'?'REJECTED ✗  '+t.desc:'Step '+idx+' / '+(trace.length-1)+' — '+t.desc;
      bNext.disabled=last;bBack.disabled=idx===0;bAuto.disabled=last;
    }
    function stop(){if(timer){clearInterval(timer);timer=null;bAuto.textContent='▶ Auto-play'}}
    function load(s){
      stop();word=s.replace(/\s+/g,'');inp.value=word;
      trace=run(word);idx=0;render();
      exBtns.forEach(b=>b.classList.toggle('on',(b.dataset.s||'')===word));
    }
    bNext.addEventListener('click',()=>{if(idx<trace.length-1){idx++;render()}});
    bBack.addEventListener('click',()=>{stop();if(idx>0){idx--;render()}});
    bReset.addEventListener('click',()=>load(inp.value));
    bAuto.addEventListener('click',()=>{
      if(timer){stop();return}
      if(idx>=trace.length-1){idx=0;render()}
      bAuto.textContent='❚❚ Pause';
      timer=setInterval(()=>{if(idx<trace.length-1){idx++;render()}else stop()},850);
    });
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')load(inp.value)});
    inp.addEventListener('change',()=>load(inp.value));
    exBtns.forEach(b=>b.addEventListener('click',()=>load(b.dataset.s||'')));
    load('aabb');
  }

  /* ---------- exercise keys ---------- */
  const toggleAll=$('#toggle-keys');
  if(toggleAll){
    let open=false;
    toggleAll.addEventListener('click',()=>{
      open=!open;
      $$('.exercise details').forEach(d=>{d.open=open});
      toggleAll.textContent=open?'Hide all answers':'Show all answers';
    });
  }
})();
