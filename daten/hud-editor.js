/* Anzeigeeinstellungen. Spielstand, Konto und Vorschau-Daten gehören dem Spiel. */
(() => {
  'use strict';
  const key = 'klingensturm_hud_layout_v1';
  const testTrial = document.querySelector('meta[name="ks-channel"][content="TEST"]') !== null &&
    new URLSearchParams(location.search).has('abnahme');
  const components = {
    player:['Charakter · Leben und XP'], effects:['Buffs und Flüche',true],
    clock:['Zeit und Kills'], map:['Minimap'], mainQuest:['Hauptziele',true],
    sideQuests:['Nebenquests',true], actions:['Klassenaktionen und Dash'],
    belt:['Gürtel'], relics:['Relikte und Schätze',true], ritual:['Ritual'],
    dungeon:['Dungeon-Fortschritt'], boss:['Boss-Leben'], events:['Aktive Events',true],
    notifications:['Benachrichtigungen'],
    menu:['Spielmenü'], controls:['Steuerung',true], cursor:['Spielcursor'],
    actionUlt:['Ulti'], actionSpec:['Spezial'], actionDash:['Dash'], actionAuto:['Auto-Angriff']
  };
  const defaults = Object.freeze({x:null,y:null,scale:1,opacity:1,hidden:false,collapsed:false,color:'#ffffff'});
  const profiles = ['desktop','mobile'];
  const scenes = ['overview','dungeon','boss','ritual'];
  const touch = matchMedia('(pointer:coarse)');
  const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
  const validNumber = (n,min,max,fallback) => typeof n==='number'&&Number.isFinite(n)?clamp(n,min,max):fallback;
  const known = id => Object.hasOwn(components,id);
  const mobileAction = id => id.startsWith('action')&&id!=='actions';
  const available = (id,p) => known(id)&&(!mobileAction(id)||p==='mobile');
  const minimum = (id,p) => p==='mobile'&&id==='belt' ? .45 : .65;
  const edgeComponents = new Set(['player','effects','clock','map','mainQuest','sideQuests','relics',
    'ritual','dungeon','boss','events','notifications','controls']);
  const canExpand = (id,p) => p==='mobile'&&edgeComponents.has(id);
  const customized = entry => entry.edge===true||Object.keys(defaults).some(k=>entry[k]!==defaults[k]);
  const profile = () => draft?.profile||(touch.matches?'mobile':'desktop');
  const empty = () => ({v:1,desktop:{},mobile:{}});
  let hooks={};
  const isolated = () => testTrial||hooks.isolated?.()===true;

  function component(raw,id,p) {
    if (!raw||typeof raw!=='object'||Array.isArray(raw)) return defaults;
    return {
      x:validNumber(raw.x,0,1,null), y:validNumber(raw.y,0,1,null),
      scale:validNumber(raw.scale,minimum(id,p),1.8,1), opacity:validNumber(raw.opacity,0,1,1),
      hidden:raw.hidden===true, collapsed:components[id][1]===true&&raw.collapsed===true,
      color:id==='cursor'&&typeof raw.color==='string'&&/^#[a-f0-9]{6}$/i.test(raw.color)?raw.color.toLowerCase():'#ffffff',
      ...(canExpand(id,p)&&raw.edge===true?{edge:true}:{})
    };
  }
  function normalize(raw) {
    const result=empty();
    if (typeof raw!=='string'||raw.length>32000) return result;
    let data;
    try {data=JSON.parse(raw)} catch (_) {return result}
    if (data?.v!==1) return result;
    for (const p of profiles) for (const id of Object.keys(components)) {
      if (available(id,p)&&data[p]&&Object.hasOwn(data[p],id)) {
        const entry=component(data[p][id],id,p);
        if (customized(entry)) result[p][id]=entry;
      }
    }
    return result;
  }
  function read() {
    if(isolated())return null;
    try {return localStorage.getItem(key)} catch (_) {return null}
  }
  let saved=normalize(read()), draft=null, editor=null, targets=null, recovery=null;
  let frame=0, area=null, expandedArea=null, gesture=null, resizeObserver;
  const nodes=new Set(), measured=new Map(), canvas=new Map(), buttons=new Map();
  const value = id => available(id,profile())?(draft?.layout||(!isolated()&&saved))?.[profile()]?.[id]||defaults:defaults;
  const shown = id => !!draft||!value(id).hidden;
  const opacity = id => draft?Math.max(.22,value(id).hidden ? .22 : value(id).opacity):value(id).opacity;

  function bounds(expanded=false) {
    const style=getComputedStyle(targets);
    const padding=side=>parseFloat(style['padding'+side])||0;
    const view=window.visualViewport;
    const x=view?.offsetLeft||0,y=view?.offsetTop||0;
    const r=Math.min(innerWidth-(expanded?0:padding('Right')),x+(view?.width||innerWidth));
    const b=Math.min(innerHeight-padding('Bottom'),y+(view?.height||innerHeight));
    const l=Math.max(expanded?0:padding('Left'),x),t=Math.max(padding('Top'),y);
    return {x:l,y:t,w:Math.max(1,r-l),h:Math.max(1,b-t)};
  }
  const placementArea = id => value(id).edge===true ? expandedArea : area;
  function minimumHitScale(node,id,box) {
    if(profile()!=='mobile')return 0;
    if(id==='map'||mobileAction(id))return Math.min(1,44/Math.min(box.width,box.height));
    if(id!=='actions'&&id!=='menu')return 0;
    const sizes=[...node.querySelectorAll('button,[role="button"]')]
      .map(el=>Math.min(el.offsetWidth,el.offsetHeight)).filter(Boolean);
    return sizes.length?Math.min(1,44/Math.min(...sizes)):0;
  }
  function placement(id,base) {
    const active=value(id), limit=placementArea(id);
    if(!limit||!base.w||!base.h) return {...base,scale:1};
    const scale=Math.min(Math.max(active.scale,base.minScale||0),limit.w/base.w,limit.h/base.h);
    const w=base.w*scale,h=base.h*scale;
    const cx=active.x===null?base.x+base.w/2:limit.x+limit.w*active.x;
    const cy=active.y===null?base.y+base.h/2:limit.y+limit.h*active.y;
    return {x:clamp(cx-w/2,limit.x,limit.x+limit.w-w),y:clamp(cy-h/2,limit.y,limit.y+limit.h-h),w,h,scale};
  }
  function rect(id,base) {
    const config=value(id);
    const customized=config.x!==null||config.y!==null||config.scale!==1;
    const box=customized||id==='belt'&&profile()==='mobile' ? placement(id,base) : {...base,scale:1};
    if(draft) {
      const old=canvas.get(id);
      if(!old||['x','y','w','h'].some(k=>Math.abs(old[k]-box[k])>.75)) {
        canvas.set(id,box);
        schedule();
      }
    }
    return box;
  }
  function schedule() {
    if(editor&&!frame)frame=requestAnimationFrame(refresh);
  }
  function refresh() {
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    if(!editor)return;
    area=bounds();
    expandedArea=profile()==='mobile'?bounds(true):area;
    editor.style.inset=[area.y,innerWidth-area.x-area.w,innerHeight-area.y-area.h,area.x].map(n=>n+'px').join(' ');
    measured.clear();
    const current=new Set(document.querySelectorAll('[data-hud-component]'));
    for(const node of nodes) if(!current.has(node)){resizeObserver.unobserve(node);nodes.delete(node)}
    for(const node of current){
      const id=node.dataset.hudComponent;
      if(!known(id))continue;
      if(!nodes.has(node)){nodes.add(node);resizeObserver.observe(node)}
      const config=value(id);
      const active=available(id,profile());
      const styled=active&&(config!==defaults||draft)||node.hasAttribute('data-hud-custom');
      if(!styled)continue;
      node.style.removeProperty('translate');
      node.style.removeProperty('scale');
      node.style.removeProperty('transform-origin');
      node.style.removeProperty('opacity');
      if(mobileAction(id))node.style.removeProperty('--touch-action-opacity');
      node.style.removeProperty('visibility');
      const quest=id==='mainQuest'||id==='sideQuests';
      if(quest)for(const property of ['position','top','left','width','max-height'])node.style.removeProperty(property);
      node.toggleAttribute('data-hud-custom',active&&(config!==defaults||!!draft));
      node.toggleAttribute('data-hud-positioned',active&&(config.x!==null||config.y!==null||config.scale!==1));
      node.toggleAttribute('data-hud-collapsed',config.collapsed);
      if(config.collapsed)node.dataset.hudSummary=components[id][0];
      node.classList.toggle('ks-hud-hidden',!shown(id));
      if(!shown(id))node.style.visibility='hidden';
      if(opacity(id)!==1){
        if(mobileAction(id))node.style.setProperty('--touch-action-opacity',opacity(id));
        else node.style.opacity=opacity(id);
      }
      if(!active||!node.getClientRects().length)continue;
      if(config.x!==null||config.y!==null||config.scale!==1){
        const b=node.getBoundingClientRect();
        const minScale=minimumHitScale(node,id,b);
        const box=placement(id,{x:b.x,y:b.y,w:b.width,h:b.height,minScale});
        if(quest){
          Object.assign(node.style,{position:'fixed',left:box.x+'px',top:box.y+'px',width:b.width+'px',maxHeight:b.height+'px',transformOrigin:'top left',scale:box.scale});
        }else{
          node.style.transformOrigin='center';
          node.style.scale=box.scale;
          const actual=node.getBoundingClientRect();
          const parent=node.parentElement;
          const ancestorScale=mobileAction(id)?(parent.getBoundingClientRect().width/parent.offsetWidth||1):1;
          node.style.translate=((box.x-actual.x)/ancestorScale)+'px '+((box.y-actual.y)/ancestorScale)+'px';
        }
      }
      if(draft) {
        const b=node.getBoundingClientRect();
        if(b.width&&b.height)measured.set(id,{x:b.x,y:b.y,w:b.width,h:b.height});
      }
    }
    const menu=value('menu');
    recovery.hidden=!!draft||(!menu.hidden&&menu.opacity>0);
    if(draft)drawTargets();
  }
  const field = name => editor.querySelector('[data-hud-edit="'+name+'"]');
  const control = name => targets.querySelector('[data-hud-handle="'+name+'"]');
  const info = text => {editor.querySelector('.he-status').textContent=text};
  const boxFor = id => measured.get(id)||canvas.get(id);
  function position(el,box) {
    if(!box){el.hidden=true;return}
    el.hidden=false;
    for(const [prop,n] of [['left',box.x],['top',box.y],['width',box.w],['height',box.h]])el.style[prop]=Math.round(n)+'px';
  }
  function drawTargets() {
    const selected=draft.id;
    for(const [id,button] of buttons) {
      const box=boxFor(id);
      position(button,box);
      button.classList.toggle('he-selected',id===selected);
      button.setAttribute('aria-pressed',String(id===selected));
      button.tabIndex=id===selected?0:-1;
    }
    const box=boxFor(selected),size=44;
    if(box){
      targets.style.setProperty('--he-guide-x',Math.round(box.x+box.w/2)+'px');
      targets.style.setProperty('--he-guide-y',Math.round(box.y+box.h/2)+'px');
    }
    const obstacles=[...editor.querySelectorAll('.he-toolbar,.he-inspector,.he-status,.he-visibility')].filter(el=>el.getClientRects().length).map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      return {x,y,w:width,h:height};
    });
    let scaleBox=null;
    for(const type of ['scale','move']) {
      const button=control(type);
      if(!box){position(button,null);continue}
      const corner=type==='scale'?[box.x+box.w,box.y+box.h]:[box.x,box.y];
      const alternatives=[corner,[box.x+box.w,box.y],[box.x,box.y+box.h],
        [box.x+box.w+size/2,box.y+box.h/2],[box.x-size/2,box.y+box.h/2],
        [box.x+box.w/2,box.y+box.h+size/2],[box.x+box.w/2,box.y-size/2]];
      if(type==='move'&&touch.matches&&scaleBox){
        const x=scaleBox.x+size/2,y=scaleBox.y+size/2,step=size+4;
        alternatives.unshift([x-step,y],[x,y-step],[x+step,y],[x,y+step]);
      }
      const handleAt=(x,y)=>({x:clamp(x,area.x,area.x+area.w-size),
        y:clamp(y,area.y,area.y+area.h-size),w:size,h:size});
      const options=alternatives.map(([x,y])=>handleAt(x-size/2,y-size/2));
      const fits=p=>obstacles.every(o=>Math.round(p.x)+p.w<=o.x||Math.round(p.x)>=o.x+o.w||
        Math.round(p.y)+p.h<=o.y||Math.round(p.y)>=o.y+o.h);
      let chosen=options.find(fits);
      if(!chosen&&touch.matches){
        const xs=[area.x,area.x+area.w-size,...obstacles.flatMap(o=>[o.x-size-2,o.x+o.w+2])];
        const ys=[area.y,area.y+area.h-size,...obstacles.flatMap(o=>[o.y-size-2,o.y+o.h+2])];
        const distance=p=>Math.hypot(p.x+size/2-corner[0],p.y+size/2-corner[1]);
        chosen=xs.flatMap(x=>ys.map(y=>handleAt(x,y))).filter(fits).sort((a,b)=>distance(a)-distance(b))[0];
      }
      chosen??=options[0];
      if(type==='scale')scaleBox=chosen;
      obstacles.push(chosen);
      position(button,chosen);
    }
  }
  function syncFields() {
    const id=draft.id, current=value(id);
    const picker=field('component');
    if(picker.dataset.profile!==draft.profile){
      picker.replaceChildren(...Object.entries(components).filter(([id])=>available(id,draft.profile))
        .map(([id,[label]])=>Object.assign(document.createElement('option'),{value:id,textContent:label})));
      picker.dataset.profile=draft.profile;
    }
    picker.value=id;
    field('profile').value=draft.profile;
    field('preview').value=draft.scene;
    field('scale').min=Math.round(minimum(id,draft.profile)*100);
    field('scale').value=Math.round(current.scale*100);
    field('opacity').value=Math.round(current.opacity*100);
    field('hidden').checked=current.hidden;
    field('collapsed').checked=current.collapsed;
    field('collapsed').disabled=components[id][1]!==true;
    field('color').value=current.color;
    field('color').closest('label').hidden=id!=='cursor';
    field('edge').checked=current.edge===true;
    field('edge').closest('label').hidden=!canExpand(id,draft.profile);
    field('undo').disabled=!draft.undo.length;
    field('resetAll').textContent=draft.profile==='mobile'?'Mobilprofil zurücksetzen':'Alles zurücksetzen';
    field('apply').textContent=draft.readOnly?'Vorschau schließen':'Übernehmen';
    updateOutputs();
  }
  function select(id) {
    if(!available(id,draft.profile))return;
    draft.id=id;
    syncFields();
    schedule();
  }
  function remember() {
    draft.undo.push(JSON.stringify(draft.layout));
    if(draft.undo.length>60)draft.undo.shift();
    field('undo').disabled=false;
  }
  function patch(changes) {
    const id=draft.id;
    const next=component({...value(id),...changes},id,draft.profile);
    const settings=draft.layout[draft.profile];
    if(!customized(next))delete settings[id];
    else settings[id]=next;
    schedule();
  }
  function undo() {
    if(!draft.undo.length)return;
    draft.layout=normalize(draft.undo.pop());
    syncFields();
    schedule();
  }
  const percent = name => Number(field(name).value)/100;
  function moveTo(box,cx,cy,snap=false) {
    const limit=placementArea(draft.id);
    if(snap){
      const closest=(n,points)=>points.reduce((best,p)=>Math.abs(n-p)<Math.abs(n-best)?p:best,Infinity);
      const other=[...buttons.keys()].filter(id=>id!==draft.id).map(boxFor).filter(Boolean);
      const x=closest(cx,[limit.x+box.w/2,limit.x+limit.w-box.w/2,...other.map(b=>b.x+b.w/2)]);
      const y=closest(cy,[limit.y+box.h/2,limit.y+limit.h-box.h/2,...other.map(b=>b.y+b.h/2)]);
      if(Math.abs(x-cx)<=8)cx=x;
      if(Math.abs(y-cy)<=8)cy=y;
    }
    patch({x:(cx-limit.x)/limit.w,y:(cy-limit.y)/limit.h});
  }
  function nudge(dx,dy) {
    const box=boxFor(draft.id);
    if(!box)return;
    remember();
    moveTo(box,box.x+box.w/2+dx,box.y+box.h/2+dy);
  }
  function startDrag(event,type,id) {
    if(!draft||gesture||hooks.suspended?.()||event.button!==0)return;
    select(id);
    const box=boxFor(id);
    if(!box)return;
    const current=value(id);
    const start={x:event.clientX,y:event.clientY};
    const anchor={x:box.x+box.w/2,y:box.y+box.h/2};
    gesture={type,pointer:event.pointerId,start,anchor,box,scale:current.scale,moved:false};
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
  function drag(event) {
    if(!gesture||gesture.pointer!==event.pointerId)return;
    const {start,anchor,type,box}=gesture;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    if(!gesture.moved){if(Math.hypot(dx,dy)<3)return;remember();gesture.moved=true}
    if(type==='scale'){
      const before=Math.hypot(start.x-anchor.x,start.y-anchor.y)||1;
      patch({scale:gesture.scale*Math.hypot(event.clientX-anchor.x,event.clientY-anchor.y)/before});
      field('scale').value=Math.round(value(draft.id).scale*100);
      updateOutputs();
    }else{
      let x=anchor.x+dx,y=anchor.y+dy;
      if(draft.profile==='mobile'&&event.pointerType==='touch'){
        const limit=placementArea(draft.id), edge=12;
        if(event.clientX<=limit.x+edge)x=limit.x+box.w/2;
        else if(event.clientX>=limit.x+limit.w-edge)x=limit.x+limit.w-box.w/2;
        if(event.clientY<=limit.y+edge)y=limit.y+box.h/2;
        else if(event.clientY>=limit.y+limit.h-edge)y=limit.y+limit.h-box.h/2;
      }
      moveTo(box,x,y,field('snap').checked);
    }
  }
  function finishDrag(event) {
    if(gesture?.pointer===event.pointerId)gesture=null;
  }
  function close() {
    if(!draft)return;
    const focus=draft.focus;
    draft=null;
    gesture=null;
    editor.hidden=targets.hidden=true;
    canvas.clear();
    document.body.classList.remove('hud-editor-open');
    delete document.body.dataset.hudEditorProfile;
    if(!isolated())saved=normalize(read());
    hooks.leave?.();
    refresh();
    if(focus?.isConnected)focus.focus({preventScroll:true});
  }
  function apply() {
    if(draft.readOnly){close();return}
    try{
      if(!hooks.canSave?.()){info('Schreibzugriff fehlt. Dein Entwurf bleibt offen.');return}
      if(localStorage.getItem(key)!==draft.base){info('Das Layout wurde in einem anderen Fenster geändert. Verwirf den Entwurf und öffne den Editor erneut.');return}
      localStorage.setItem(key,JSON.stringify(normalize(JSON.stringify(draft.layout))));
      close();
    }catch(_){info('Das Layout konnte nicht gespeichert werden. Dein Entwurf bleibt offen.')}
  }
  function open(desired,options={}) {
    if(!editor||draft||hooks.allowOpen?.()===false)return false;
    const base=read(), p=profiles.includes(desired)?desired:profile(), readOnly=isolated()||options.readOnly===true;
    draft={base,profile:p,scene:'overview',id:'player',layout:readOnly?empty():normalize(base),undo:[],readOnly,focus:document.activeElement};
    try {if(hooks.enter?.(draft.readOnly)===false){draft=null;return false}}
    catch(error){draft=null;console.error(error);return false}
    document.body.classList.add('hud-editor-open');
    document.body.dataset.hudEditorProfile=p;
    editor.hidden=targets.hidden=false;
    editor.classList.toggle('he-touch',touch.matches);
    setView(touch.matches?'folded':'tools');
    editor.querySelector('.he-inspector').open=!touch.matches;
    field('guides').checked=field('snap').checked=false;
    targets.querySelector('.he-guides').hidden=true;
    info(draft.readOnly?'Sichtprüfung · Änderungen bleiben in dieser Vorschau.':'');
    syncFields();
    field(touch.matches?'tools':'component').focus({preventScroll:true});
    schedule();
    return true;
  }
  function setView(view) {
    editor.dataset.view=view;
    targets.classList.toggle('he-clean',view==='preview');
    field('tools').hidden=view==='tools';
    const label=view==='preview'?'Vorschau beenden':'HUD-Werkzeuge';
    field('tools').textContent=touch.matches?(view==='preview'?'Fertig':'HUD'):label;
    field('tools').setAttribute('aria-label',label);
    if(view!=='tools')field('tools').focus({preventScroll:true});
    schedule();
  }

  function build() {
    editor=document.createElement('section');
    editor.id='hudEditor';
    editor.hidden=true;
    editor.setAttribute('role','dialog');
    editor.setAttribute('aria-modal','true');
    editor.setAttribute('aria-owns','hudEditTargets');
    editor.setAttribute('aria-labelledby','hudEditorTitle');
    editor.innerHTML=`
      <button type="button" class="he-visibility" data-hud-edit="tools">HUD-Werkzeuge</button>
      <header class="he-toolbar"><div class="he-topline"><h2 class="he-title" id="hudEditorTitle">HUD anpassen</h2>
        <div class="he-buttons"><button type="button" data-hud-edit="undo" title="Rückgängig (Strg+Z)">↶ Rückgängig</button>
        <button type="button" data-hud-edit="apply">Übernehmen</button><button type="button" data-hud-edit="cancel">Verwerfen</button>
        <button type="button" data-hud-edit="previewClean">Nur HUD</button><button type="button" data-hud-edit="fold" aria-label="Werkzeuge einklappen">▴</button></div></div>
        <div class="he-row"><label>Profil <select data-hud-edit="profile"><option value="desktop">PC</option><option value="mobile">Mobil</option></select></label>
        <label>Vorschau <select data-hud-edit="preview"><option value="overview">Übersicht</option><option value="dungeon">Dungeon</option><option value="boss">Bosskampf</option><option value="ritual">Ritual</option></select></label>
        <label>Anzeige <select data-hud-edit="component"></select></label>
        <button type="button" data-hud-edit="dock" aria-label="Werkzeuge auf die andere Seite verschieben">⇆ Werkzeuge</button></div>
      </header>
      <details class="he-inspector" open><summary>Werkzeuge</summary>
        <div class="he-fields">
          <label>Größe <span><input type="range" min="65" max="180" value="100" data-hud-edit="scale" aria-label="Größe"><output data-hud-output="scale">100 %</output></span></label>
          <label>Deckkraft <span><input type="range" min="0" max="100" value="100" data-hud-edit="opacity" aria-label="Deckkraft"><output data-hud-output="opacity">100 %</output></span></label>
          <label hidden>Cursorfarbe <input type="color" data-hud-edit="color" value="#ffffff"></label>
          <div class="he-row"><label><input type="checkbox" data-hud-edit="hidden"> Ausblenden</label>
          <label><input type="checkbox" data-hud-edit="collapsed"> Einklappen</label></div>
          <div class="he-row"><label><input type="checkbox" data-hud-edit="snap"> Einrasten</label>
          <label><input type="checkbox" data-hud-edit="guides"> Hilfslinien</label></div>
          <label hidden><input type="checkbox" data-hud-edit="edge"> Seitlichen Bildschirmrand nutzen (Aussparung möglich)</label>
          <div class="he-row he-nudge" aria-label="Anzeige fein verschieben">
            <button type="button" data-hud-edit="left" aria-label="Nach links">←</button><button type="button" data-hud-edit="up" aria-label="Nach oben">↑</button>
            <button type="button" data-hud-edit="down" aria-label="Nach unten">↓</button><button type="button" data-hud-edit="right" aria-label="Nach rechts">→</button>
          </div>
          <footer class="he-footer"><button type="button" data-hud-edit="reset">Anzeige zurücksetzen</button><button type="button" data-hud-edit="resetAll">Alles zurücksetzen</button></footer>
        </div></details><p class="he-status" role="status"></p>`;
    targets=document.createElement('div');
    targets.id='hudEditTargets';
    targets.hidden=true;
    targets.innerHTML='<div class="he-guides" hidden></div><button type="button" data-hud-handle="move" aria-label="Ausgewählte Anzeige verschieben" title="Ziehen zum Verschieben"><span aria-hidden="true">✥</span></button><button type="button" data-hud-handle="scale" aria-label="Ausgewählte Anzeige skalieren" title="Ecke ziehen zum Skalieren"><span aria-hidden="true">⤡</span></button>';
    for(const [id,[label]] of Object.entries(components)){
      const button=document.createElement('button');
      button.type='button';
      button.dataset.hudTarget=id;
      button.setAttribute('aria-label',label);
      button.title=label;
      button.innerHTML='<span></span>';
      button.firstChild.textContent=label;
      button.addEventListener('pointerdown',event=>startDrag(event,'move',id));
      button.addEventListener('click',()=>select(id));
      targets.insertBefore(button,control('move'));
      buttons.set(id,button);
    }
    for(const type of ['move','scale'])control(type).addEventListener('pointerdown',event=>startDrag(event,type,draft.id));
    targets.addEventListener('pointermove',drag);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])targets.addEventListener(type,finishDrag);
    for(const element of [editor,targets]){
      for(const type of ['keydown','keyup','keypress'])element.addEventListener(type,event=>event.stopPropagation());
    }
    recovery=document.createElement('button');
    recovery.id='hudMenuRecovery';
    recovery.type='button';
    recovery.textContent='Menü';
    recovery.hidden=true;
    recovery.onclick=()=>hooks.recover?hooks.recover():open();
    document.body.append(targets,editor,recovery);
    field('component').onchange=event=>select(event.target.value);
    field('preview').onchange=event=>{if(scenes.includes(event.target.value))draft.scene=event.target.value;schedule()};
    field('profile').onchange=event=>{
      if(!profiles.includes(event.target.value))return;
      draft.profile=event.target.value;
      if(!available(draft.id,draft.profile))draft.id='actions';
      document.body.dataset.hudEditorProfile=draft.profile;
      syncFields();schedule();
    };
    field('undo').onclick=undo;
    field('cancel').onclick=close;
    field('apply').onclick=apply;
    field('dock').onclick=()=>{editor.classList.toggle('he-dock-right');schedule()};
    field('tools').onclick=()=>{
      setView('tools');
      field('component').focus({preventScroll:true});
      // Showing the toolbar immediately changes the safe positions of both touch handles.
      refresh();
    };
    field('fold').onclick=()=>setView('folded');
    field('previewClean').onclick=()=>setView('preview');
    field('left').onclick=()=>nudge(-4,0);
    field('up').onclick=()=>nudge(0,-4);
    field('down').onclick=()=>nudge(0,4);
    field('right').onclick=()=>nudge(4,0);
    field('reset').onclick=()=>{remember();delete draft.layout[draft.profile][draft.id];syncFields();schedule()};
    field('resetAll').onclick=()=>{
      remember();
      if(draft.profile==='mobile')draft.layout.mobile={};
      else draft.layout=empty();
      syncFields();schedule();
    };
    field('guides').onchange=event=>{targets.querySelector('.he-guides').hidden=!event.target.checked};
    field('edge').onchange=event=>{
      if(!canExpand(draft.id,draft.profile))return;
      const current=value(draft.id), edge=event.target.checked, box=boxFor(draft.id);
      const previous=bounds(current.edge===true), limit=bounds(edge);
      const center=box?box.x+box.w/2:previous.x+previous.w*current.x;
      const x=current.x===null?null:(center-limit.x)/limit.w;
      remember();patch({edge,x});
    };
    for(const name of ['hidden','collapsed'])field(name).onchange=event=>{remember();patch({[name]:event.target.checked})};
    field('color').onchange=event=>{remember();patch({color:event.target.value})};
    for(const name of ['scale','opacity']){
      const slider=field(name);
      let before=null;
      slider.addEventListener('input',()=>{
        if(before===null){before=JSON.stringify(draft.layout);remember()}
        patch({[name]:percent(name)});
        updateOutputs();
      });
      slider.addEventListener('change',()=>{before=null});
      slider.addEventListener('blur',()=>{before=null});
    }
  }
  function updateOutputs() {
    for(const name of ['scale','opacity'])editor.querySelector('[data-hud-output="'+name+'"]').textContent=field(name).value+' %';
  }
  function init(options={}) {
    if(editor)return;
    hooks=options;
    resizeObserver=new ResizeObserver(schedule);
    build();
    for(const element of editor.querySelectorAll('.he-toolbar,.he-inspector'))resizeObserver.observe(element);
    const viewportChanged=()=>{gesture=null;schedule()};
    addEventListener('resize',viewportChanged);
    window.visualViewport?.addEventListener('resize',viewportChanged);
    window.visualViewport?.addEventListener('scroll',viewportChanged);
    touch.addEventListener('change',schedule);
    addEventListener('storage',event=>{
      if(!draft&&!isolated()&&(event.key===key||event.key===null)){saved=normalize(read());schedule()}
    });
    schedule();
  }
  addEventListener('keydown',event=>{
    if(!draft||hooks.suspended?.())return;
    const notice=document.getElementById('saveWriterNotice');
    if(notice&&notice.getClientRects().length){
      if(event.key==='Tab'){
        const items=[...notice.querySelectorAll('button,textarea')].filter(el=>el.getClientRects().length&&!el.disabled);
        const i=items.indexOf(document.activeElement);
        items[i<0?0:(i+(event.shiftKey?-1:1)+items.length)%items.length]?.focus();
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }
    if(event.key==='Escape'){
      event.preventDefault();
      if(editor.dataset.view==='preview')setView('folded');
      else close();
    }
    else if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();undo()}
    else if(event.key==='Tab'){
      const candidates=[...editor.querySelectorAll('button,select,input,summary'),control('move'),control('scale')]
        .filter(el=>!el.disabled&&el.getClientRects().length);
      const index=candidates.indexOf(document.activeElement);
      const next=index<0?0:(index+(event.shiftKey?-1:1)+candidates.length)%candidates.length;
      candidates[next]?.focus();
      event.preventDefault();
    }
    else if(!editor.contains(event.target)&&event.key.startsWith('Arrow')){
      const step=event.shiftKey?16:4;
      nudge(event.key==='ArrowRight'?step:event.key==='ArrowLeft'?-step:0,
        event.key==='ArrowDown'?step:event.key==='ArrowUp'?-step:0);
      event.preventDefault();
    }else if(editor.contains(event.target)||targets.contains(event.target))return;
    else event.preventDefault();
    event.stopImmediatePropagation();
  },true);
  addEventListener('keyup',event=>{
    if(draft&&!editor.contains(event.target)&&!targets.contains(event.target)&&!document.getElementById('saveWriterNotice')?.contains(event.target))event.stopImmediatePropagation();
  },true);

  window.KSHudEditor=Object.freeze({
    init,open,close,rect,value,shown,opacity,refresh:schedule,
    get active(){return !!draft},get profile(){return profile()},
    get preview(){return draft?.scene??null},get readOnly(){return draft?.readOnly??false}
  });
})();
