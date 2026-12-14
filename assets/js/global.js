(() => {
  'use strict';
  const loader = document.querySelector('.ahb-loader');
  if (!loader) return;
  const canvas = loader.querySelector('canvas');
  const TAU = Math.PI * 2;
  const mix = (a,b,t) => a.map((v,i) => v + (b[i]-v)*t);
  const add = (a,b) => a.map((v,i) => v+b[i]);
  const sub = (a,b) => a.map((v,i) => v-b[i]);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => a.map(v => v/(Math.hypot(...a)||1));
  const rgb = hex => [16,8,0].map(s => ((hex>>s)&255)/255);

  // Sample a parametric surface, storing a local normal and material at each vertex.
  function surface(mesh, rows, columns, sample, material) {
    const grid = [];
    for (let i=0;i<=rows;i++) {
      const row=[];
      for (let j=0;j<=columns;j++) {
        const u=i/rows,v=j/columns,d=.0003;
        const du=sub(sample(Math.min(1,u+d),v),sample(Math.max(0,u-d),v));
        const dv=sub(sample(u,v+d),sample(u,v-d));
        row.push([...sample(u,v),...unit(cross(du,dv)),...material(u,v)]);
      }
      grid.push(row);
    }
    for (let i=0;i<rows;i++) for(let j=0;j<columns;j++) {
      const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];
      mesh.push(...a,...b,...c,...a,...c,...d);
    }
  }
  function tube(mesh, path, radius, color, rows=18, sides=10) {
    surface(mesh,rows,sides,(u,v)=>{
      const p=path(u),dir=unit(sub(path(u+.0001),path(u-.0001)));
      const x=unit(cross(dir,Math.abs(dir[2])>.88?[0,1,0]:[0,0,1])),y=cross(dir,x);
      return p.map((n,i)=>n+radius(u)*(x[i]*Math.cos(TAU*v)+y[i]*Math.sin(TAU*v)));
    },()=>rgb(color));
  }
  function pepper() {
    const m=[];
    tube(m,u=>[-.96+1.72*u,-.42+.81*u*u,.22*Math.sin(u*3.1)],u=>.012+.24*Math.pow(Math.sin(Math.PI*u),.66)*(.52+u),0xd93816,36,24);
    tube(m,u=>[.72+.27*u,.35+.26*Math.sin(u*2.1),.014-.09*u],u=>.025+.10*(1-u)**3,0x547834);
    return m;
  }
  function lime() {
    const m=[],r=.78;
    surface(m,12,72,(u,v)=>[(r+.032*Math.sin(Math.PI*u))*Math.cos(TAU*v),(r+.032*Math.sin(Math.PI*u))*Math.sin(TAU*v),.26*(u-.5)],
      (u,v)=>mix(rgb(0x58951b),rgb(0xaec849),.36+.21*Math.sin(v*230+u*17)));
    for (const side of [-1,1]) {
      surface(m,2,90,(u,v)=>[r*u*Math.cos(TAU*v),r*u*Math.sin(TAU*v),side*.131],()=>rgb(0xe1df96));
      for(let k=0;k<10;k++){
        surface(m,7,12,(u,v)=>{
          const a=(k+.035+v*.93)*TAU/10,rad=.073+u*.636;
          return [rad*Math.cos(a),rad*Math.sin(a),side*(.135+.018*Math.sin(Math.PI*u)*Math.sin(Math.PI*v))];
        },(u,v)=>mix(rgb(0xa6b937),rgb(0xf0e783),.38+.26*Math.cos(v*59+u*7)+.13*Math.sin(u*37)));
      }
    }
    return m;
  }
  function mint() {
    const m=[];
    for(const [angle,length] of [[-.98,.94],[.04,1.1],[1.04,.83]]){
      function blade(u,v,side=1){
        const width=Math.sin(Math.PI*u)**.88*(.255+.014*Math.cos(u*TAU*12)),x=width*v,y=length*u;
        return [x*Math.cos(angle)-y*Math.sin(angle),-.5+x*Math.sin(angle)+y*Math.cos(angle),.14*Math.sin(u*3.5)+.12*v*v*Math.sin(Math.PI*u)+.14*u*u+side*.018];
      }
      for(const side of [-1,1])surface(m,24,8,(u,v)=>blade(u,2*v-1,side),(u,v)=>mix(rgb(side>0?0x306039:0x598150),rgb(0x89ae56),.23+.24*Math.cos((v-.5)*6)+.1*Math.sin(u*53)));
      const vein=(u,v)=>add(blade(u,v),[0,0,.01]);
      tube(m,t=>vein(.01+.97*Math.max(0,Math.min(1,t)),0),()=>.012,0xa5bb72,14,5);
      for(let j=2;j<7;j++)for(const side of [-1,1]){
        tube(m,t=>vein(j/9+.12*t,side*.83*t),()=>.005,0x97b168,5,4);
      }
    }
    tube(m,t=>[.05*t,-.48-.3*t,0],()=>.021,0x657e40);
    return m;
  }
  function starAnise() {
    const m=[];
    for(let k=0;k<8;k++){
      const a=k*TAU/8+.04*Math.sin(k*2),L=.73+.11*Math.sin(k*4);
      function turn(x,y,z){return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z];}
      surface(m,15,16,(u,v)=>{
        const width=Math.sin(Math.PI*u)**.72,theta=TAU*v;
        const lip=Math.sin(theta);
        return turn(.025+L*u,.176*width*Math.cos(theta),width*(lip>0?.11-.13*lip*lip:.11+.27*lip)+.06*u*u);
      },(u,v)=>mix(rgb(0x62321e),rgb(0xc07940),.38+.27*Math.cos(v*TAU*2)+.12*Math.cos(u*17)));
      surface(m,10,14,(u,v)=>turn(.40+.19*Math.cos(Math.PI*u),.077*Math.sin(Math.PI*u)*Math.cos(TAU*v),.063+.08*Math.sin(Math.PI*u)*Math.sin(TAU*v)),()=>rgb(0x8b4527));
    }
    return m;
  }
  const vert=`attribute vec3 pos, normal, color;
uniform vec3 angle;uniform vec2 center,scale;varying vec3 n,c;
void main(){
 vec3 s=sin(angle),q=cos(angle);
 mat3 rx=mat3(1.,0.,0.,0.,q.x,s.x,0.,-s.x,q.x);
 mat3 ry=mat3(q.y,0.,-s.y,0.,1.,0.,s.y,0.,q.y);
 mat3 rz=mat3(q.z,s.z,0.,-s.z,q.z,0.,0.,0.,1.);
 mat3 rot=rz*ry*rx;vec3 p=rot*pos;
 gl_Position=vec4(center+scale*p.xy/(1.-p.z*.105),-p.z*.28,1.);n=rot*normal;c=color;
}`;
  const frag=`precision mediump float;varying vec3 n,c;
void main(){vec3 N=normalize(n);if(N.z<0.)N=-N;
 vec3 L=normalize(vec3(-.45,.72,.82));float light=max(dot(N,L),0.);
 float gloss=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),27.);
 gl_FragColor=vec4(c*(.47+.59*light)+vec3(.23,.18,.1)*gloss,1.);}`;

  function makeRenderer(){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
    if (!gl) return null;
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    const attrs=['pos','normal','color'].map(k=>gl.getAttribLocation(program,k));
    const [angle,center,scale]=['angle','center','scale'].map(k=>gl.getUniformLocation(program,k));
    const objects=[pepper,mint,lime,starAnise].map(build=>{
      const data=new Float32Array(build());const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      return {buffer,count:data.length/9};
    });
    const placements=[[0,-.62,.48,.16],[1,.56,.54,.14],[2,.60,-.49,.16],[3,-.58,-.51,.14],[1,.02,-.77,.07],[3,.12,.82,.058]];
    return t=>{
      const width=canvas.clientWidth,height=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,1.65);
      const w=Math.round(width*ratio),h=Math.round(height*ratio);
      if(!w||!h)return;
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      placements.forEach(([id,x,y,size],i)=>{
        const {buffer,count}=objects[id];gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        attrs.forEach((attr,j)=>{gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,36,j*12);});
        const radius=size*Math.min(width,height);
        gl.uniform2f(scale,2*radius/width,2*radius/height);
        gl.uniform2f(center,x+.075*Math.sin(t*1.0+i),y+.065*Math.cos(t*.92+i));
        gl.uniform3f(angle,.27*Math.sin(t+i)+.21,t*(i%2?-1.12:1.18)+i*.21,.22*Math.sin(t+i)+i*.33);
        gl.drawArrays(gl.TRIANGLES,0,count);
      });
    };
  }
  let render,frame,timer;
  function stop(){
    cancelAnimationFrame(frame);clearTimeout(timer);loader.style.display='none';
    if (document.body.inert) {
      document.body.inert = false;
      document.dispatchEvent(new Event('intro-finished'));
    }
  }
  function start(){
    document.body.dataset.introManaged = '';
    document.body.inert = true;
    clearTimeout(timer);cancelAnimationFrame(frame);loader.style.display='';
    timer=setTimeout(stop,3550);
    const begin=performance.now();
    try{render??=makeRenderer();}catch{render=null;}
    function tick(now){
      const t=(now-begin)/1000;
      if(t>=3.48){stop();return;}
      render?.(t);frame=requestAnimationFrame(tick);
    }
    tick(performance.now());
  }
  loader.addEventListener('animationend',e=>{if(e.target===loader)stop();});
  window.addEventListener('pageshow',e=>{if(e.persisted)stop();});
  const replay=document.querySelector('.ahb-replay');
  if(replay){replay.hidden=false;replay.addEventListener('click',start);}
  start();
})();

/* Shared site navigation */
// Resolve clean site links when previewing the extracted pages offline.
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[href="about"], a[href="contact"]')) {
    link.href += '.html';
  }
  for (const link of document.querySelectorAll('a[href="/"], a[href^="/#"]')) {
    link.href = 'index.html' + link.hash;
  }
}

(() => {
  const wrap = document.querySelector('.menu-wrap');
  if (!wrap) return;
  const trigger = wrap.querySelector('button');
  const mega = document.querySelector('#mega');
  const menu = document.querySelector('#mobile');
  const opener = document.querySelector('.burger');
  const groups = menu.querySelector('nav');
  const sub = document.querySelector('#sub');
  const subToggle = document.querySelector('#mobile-menu');
  const small = matchMedia('(max-width:860px)');
  const hover = matchMedia('(hover:hover) and (pointer:fine)');
  let closing = false;
  let hovered = false;
  const video = mega.querySelector('video');
  function syncVideo() {
    if (wrap.classList.contains('open') && !document.hidden) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }
  document.addEventListener('visibilitychange', syncVideo);
  function showMega(open) {
    wrap.classList.toggle('open', open);
    trigger.setAttribute('aria-expanded', String(open));
    mega.inert = !open;
    syncVideo();
  }
  wrap.addEventListener('pointerenter', () => {
    if (hover.matches) { hovered = true; showMega(true); }
  });
  wrap.addEventListener('pointerleave', () => {
    hovered = false;
    if (!mega.contains(document.activeElement)) showMega(false);
  });
  trigger.addEventListener('click', () => {
    showMega(hovered || !wrap.classList.contains('open'));
    hovered = false;
  });
  wrap.addEventListener('focusout', event => {
    if (!wrap.contains(event.relatedTarget)) showMega(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!wrap.contains(event.target)) showMega(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && wrap.classList.contains('open')) {
      showMega(false); trigger.focus();
    }
  });
  mega.addEventListener('click', () => showMega(false));
  function showSub(open) {
    subToggle.setAttribute('aria-expanded', String(open));
    sub.classList.toggle('active', open); sub.inert = !open;
  }
  subToggle.addEventListener('click', () => showSub(sub.inert));
  opener.addEventListener('click', () => {
    if (menu.open) return;
    showMega(false); showSub(false); menu.showModal(); menu.scrollTop=0;
    opener.setAttribute('aria-expanded','true');
    document.documentElement.classList.add('nav-open');
    menu.animate([{clipPath:'circle(0% at 93% 5%)'},{clipPath:'circle(155% at 93% 5%)'}],
      {duration:540,easing:'cubic-bezier(.2,.72,.24,1)'});
    [...groups.children].filter(el=>el!==sub).forEach((el,index)=>{
      el.animate([{opacity:0,transform:'translateY(17px) rotate(1.2deg)'},{opacity:1,transform:'none'}],
        {duration:390,delay:95+index*47,fill:'backwards',easing:'cubic-bezier(.18,.9,.24,1)'});
    });
  });
  async function closeMenu(link) {
    if (!menu.open || closing) return;
    closing = true;
    if (small.matches) {
      await menu.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-15px)'}],
        {duration:200,easing:'ease-in'}).finished;
    }
    menu.close(); document.documentElement.classList.remove('nav-open');
    opener.setAttribute('aria-expanded','false'); closing=false;
    if (link) location.assign(link);
  }
  menu.querySelector('.close-mobile').addEventListener('click',()=>closeMenu());
  menu.addEventListener('cancel',event=>{event.preventDefault();closeMenu();});
  groups.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      event.preventDefault();
      closeMenu(link.href);
    }
  });
  small.addEventListener('change',()=>{showMega(false);if(!small.matches)closeMenu();});
})();

(() => {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference = root.dataset.theme;
  function apply() {
    const dark = (preference || (system.matches ? 'dark' : 'light')) === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    toggle.setAttribute('aria-label', toggle.title);
  }
  apply();
  toggle.hidden = false;
  system.addEventListener('change', apply);
  toggle.addEventListener('click', () => {
    preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('anaya-theme', preference); } catch {}
    apply();
  });
})();

// Footer copyright year.
document.querySelectorAll('[data-kitchen-year]').forEach(label => { label.textContent = new Date().getFullYear(); });

// Initialize Lenis with custom scroll settings
if (typeof Lenis === 'function') {
  const lenis = new Lenis({
    lerp: 0.06, // Lower = smoother and slower
    duration: 1.5, // Scroll animation duration (seconds)
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.8, // Scroll wheel speed
    touchMultiplier: 1,
  });

  // Animation loop
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }

  requestAnimationFrame(raf);
}


// Switching answers updates both panels together, even during a transition.
(() => {
  const questions = document.querySelector('.faq-questions');
  if (!questions) return;
  const buttons = questions.querySelectorAll('.faq-question');
  questions.addEventListener('click', event => {
    const selected = event.target.closest('.faq-question');
    if (!selected) return;
    const expand = selected.getAttribute('aria-expanded') === 'false';
    buttons.forEach(button => {
      const open = button === selected && expand;
      button.setAttribute('aria-expanded', String(open));
      document.getElementById(button.getAttribute('aria-controls')).inert = !open;
    });
  });
})();
