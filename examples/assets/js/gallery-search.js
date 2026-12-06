/* Local question search. No external service, tracking or account is needed. */
(() => {
  'use strict';
  const init=()=>{
    const form=document.getElementById('gallery-search');if(!form)return;
    const search=document.getElementById('experiment-query'),topic=document.getElementById('experiment-topic');
    const count=document.getElementById('gallery-results'),empty=document.getElementById('gallery-empty');
    const cards=[...document.querySelectorAll('.discovery-card')],topics=['all','shapes','fields','maps','surfaces'];
    if(!cards.length||cards.some(card=>!topics.includes(card.dataset.topic)))return;
    const es=document.documentElement.lang==='es';
    const aliases={
      'group-p':'reflection reflexion orientation orientacion matrices rotation rotacion dilation dilatacion',
      'conformal-angle':'tangent tangente derivative derivada critical critico angulo angle',
      'square-map':'z2 z² cuadratica quadratic angle angulo derivative derivada',
      'object-reveal':'log logaritmo logarithm casa house inverse inversa',
      'disk-to-halfplane':'cayley disco disk pole polo frontera boundary semiplano halfplane',
      'mobius-lab':'mobius moebius bilineal bilinear three tres inverse inversa razon doble cross ratio',
      'exponential-map':'exponencial exponential periodic periodico periodicidad',
      'schwarz-christoffel-square':'sc schwarz christoffel polygon poligono electrostatica electrostatics',
      'schwarz-christoffel-heat':'calor heat temperatura temperature laplace harmonic armonico',
      'coplanar-waveguide':'cpw rf 50ohm 50ω impedancia impedance circuito circuit',
      'coplanar-sensor':'sensor capacitor capacitancia capacitance dielectric dielectrico electrodos electrodes',
      'sensor-sensitivity':'sensor sensitivity sensibilidad capacitancia capacitance barrido sweep dielectric dielectrico',
      'peirce-atlas':'peirce luna moon projection proyeccion mapa map distortion distorsion escala scale',
      'lunar-thesis-interactive':'luna moon mercator tesis thesis contorno outline mapa map',
      'catenoid':'soap jabon aros rings pelicula film minimal minima estabilidad stability',
      'surface-texture':'texture textura uv esfera sphere cilindro cylinder seam costura',
      'cortical-flattening':'brain cerebro cortical pliegues folds lscm flatten desplegar sintetico synthetic',
      'riemann-torus':'riemann toro torus elliptic eliptica superficie surface ramificacion branch'
    };
    const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
    const topicWords={shapes:'shape shapes forma formas angle angles angulo angulos',fields:'field fields campo campos circuit circuits circuito circuitos',maps:'map maps mapa mapas projection proyeccion cartografia',surfaces:'surface surfaces superficie superficies riemann'};
    const entries=cards.map(card=>{
      const slug=card.querySelector('a').getAttribute('href').split('/').pop().replace('.html','');
      return {card,index:normalize(card.textContent+' '+slug+' '+(aliases[slug]||'')+' '+topicWords[card.dataset.topic])};
    });
    const groups=[...document.querySelectorAll('.discovery-grid')].map(grid=>{
      let heading=grid.parentElement.id==='surfaces'?grid.parentElement.querySelector('h2'):grid.previousElementSibling;
      while(heading&&heading.tagName!=='H2')heading=heading.previousElementSibling;
      const summary=heading?.nextElementSibling?.classList.contains('section-purpose')?heading.nextElementSibling:null;
      return {grid,heading,summary};
    });
    function syncLinks() {
      for(const link of document.querySelectorAll('.language-picker a')){
        const url=new URL(link.href);
        if(search.value.trim())url.searchParams.set('q',search.value.trim());else url.searchParams.delete('q');
        if(topic.value!=='all')url.searchParams.set('topic',topic.value);else url.searchParams.delete('topic');
        link.setAttribute('href',url.pathname+url.search+url.hash);
      }
    }
    function apply(writeURL=true) {
      const tokens=normalize(search.value).split(' ').filter(Boolean);let shown=0;
      for(const {card,index} of entries){const match=(topic.value==='all'||card.dataset.topic===topic.value)&&tokens.every(word=>index.includes(word));card.hidden=!match;shown+=Number(match);}
      for(const {grid,heading,summary} of groups){const hidden=![...grid.querySelectorAll('.discovery-card')].some(card=>!card.hidden);grid.hidden=hidden;if(heading)heading.hidden=hidden;if(summary)summary.hidden=hidden;}
      count.textContent=es?`Mostrando ${shown} de ${cards.length} casos interactivos`:`Showing ${shown} of ${cards.length} interactive cases`;
      empty.hidden=shown!==0;
      if(writeURL){const url=new URL(location.href);if(search.value.trim())url.searchParams.set('q',search.value.trim());else url.searchParams.delete('q');if(topic.value!=='all')url.searchParams.set('topic',topic.value);else url.searchParams.delete('topic');try{history.replaceState(null,'',url);}catch{/* Filtering still works if history is unavailable. */}}
      syncLinks();
    }
    function readURL(){const url=new URL(location.href);search.value=(url.searchParams.get('q')||'').slice(0,120);const selected=url.searchParams.get('topic');topic.value=topics.includes(selected)?selected:'all';apply();}
    search.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();apply();}});search.addEventListener('input',()=>apply());search.addEventListener('search',()=>apply());topic.addEventListener('change',()=>apply());
    document.getElementById('gallery-clear').addEventListener('click',()=>{search.value='';topic.value='all';apply();search.focus({preventScroll:true});});
    const routes={'#learn-route':'shapes','#model-route':'fields','#map-route':'maps','#surfaces':'surfaces'};
    for(const link of document.querySelectorAll('a[href^="#"]'))if(routes[link.getAttribute('href')])link.addEventListener('click',()=>{search.value='';topic.value=routes[link.getAttribute('href')];apply();});
    window.addEventListener('popstate',readURL);form.hidden=false;readURL();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
