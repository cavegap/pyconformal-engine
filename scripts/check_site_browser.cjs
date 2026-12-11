/* Built-in-only smoke checks: local static server, Chromium DevTools and CSP probes. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {spawn}=require('node:child_process');
const root=process.cwd(),site=path.join(root,'site');
const candidates=[process.env.CHROME_PATH,'/usr/bin/google-chrome','/usr/bin/chromium','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].filter(Boolean);
const browser=candidates.find(p=>fs.existsSync(p));
if(!browser)throw Error('Set CHROME_PATH to a Chromium or Edge executable.');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'pyconformal-check-'));
const flags=['--headless','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'];
if(process.env.CI==='true'&&process.platform==='linux')flags.unshift('--no-sandbox');
const child=spawn(browser,flags,{windowsHide:true});let stderr='',ws;
child.stderr.on('data',b=>stderr+=b.toString());
child.on('error',error=>{stderr+=error.message;});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost'),relative=decodeURIComponent(url.pathname),file=path.resolve(site,'.'+relative+(relative.endsWith('/')?'index.html':''));if(!file.startsWith(site+path.sep))throw Error('Forbidden path');if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}const body=fs.readFileSync(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(req.method==='HEAD'?undefined:body);}catch{res.writeHead(404);res.end();}});
const routeMap={landing:'index.html','landing-reduced':'index.html',gallery:'examples/index.html','catenoid':`
check(typeof SurfaceModels==='object','surface kernel loaded');
check(document.querySelectorAll('.surface-views canvas').length===2,'paired surface views');
check(document.querySelectorAll('.surface-results dd').length>=5,'live mathematical diagnostics');
check(document.querySelectorAll('.sources a[href^="https://"]').length>=5,'scientific credit links');
const initial=document.getElementById('surface-results').textContent;
const control=document.getElementById('u');control.value='.76';control.dispatchEvent(new Event('input',{bubbles:true}));
check(document.getElementById('surface-results').textContent!==initial,'parameter updates paired point');
document.getElementById('camera').value='43';document.getElementById('camera').dispatchEvent(new Event('input',{bubbles:true}));
check(document.querySelector('.math math'),'native mathematical notation');
`,
'surface-texture':`
check(typeof SurfaceModels==='object','surface kernel loaded');
check(document.querySelectorAll('.surface-views canvas').length===2,'paired surface views');
check(document.querySelectorAll('.surface-results dd').length>=5,'live mathematical diagnostics');
check(document.querySelectorAll('.sources a[href^="https://"]').length>=5,'scientific credit links');
const initial=document.getElementById('surface-results').textContent;
const control=document.getElementById('u');control.value='.76';control.dispatchEvent(new Event('input',{bubbles:true}));
check(document.getElementById('surface-results').textContent!==initial,'parameter updates paired point');
document.getElementById('camera').value='43';document.getElementById('camera').dispatchEvent(new Event('input',{bubbles:true}));
check(document.querySelector('.math math'),'native mathematical notation');
`,
'cortical-flattening':`
check(typeof SurfaceModels==='object','surface kernel loaded');
check(document.querySelectorAll('.surface-views canvas').length===2,'paired surface views');
check(document.querySelectorAll('.surface-results dd').length>=5,'live mathematical diagnostics');
check(document.querySelectorAll('.sources a[href^="https://"]').length>=5,'scientific credit links');
const initial=document.getElementById('surface-results').textContent;
const control=document.getElementById('u');control.value='.76';control.dispatchEvent(new Event('input',{bubbles:true}));
check(document.getElementById('surface-results').textContent!==initial,'parameter updates paired point');
document.getElementById('camera').value='43';document.getElementById('camera').dispatchEvent(new Event('input',{bubbles:true}));
check(document.querySelector('.math math'),'native mathematical notation');
`,
'gallery-reduced':'examples/index.html','learn-doc':'docs/explore.html','applications-doc':'docs/applications.html','sensor-pilot-doc':'docs/sensor-pilot.html','reproduction-doc':'docs/reproducibility.html','sources-doc':'docs/sources-and-scope.html','exercise-doc':'docs/exercises.html',notation:'docs/notation.html'};
const notationCases=Object.keys(JSON.parse(fs.readFileSync(path.join(root,'web/landing/studies.json'),'utf8')));
const tests={

'applications-doc':`check(document.querySelectorAll('.application-route').length===5,'five application routes');
check(document.querySelectorAll('.application-preview[data-model]').length===5&&window.GalleryPreviews,'shared model-driven application miniatures');
for(const preview of document.querySelectorAll('.application-preview')){const main=preview.closest('.application-card-main'),link=main.querySelector('a.application-card-link');check(link&&link.getAttribute('href')==='../examples/'+preview.dataset.model+'.html','miniature opens the experiment it depicts');check(main.querySelector('h2')&&main.querySelector('.application-action'),'one clear case entry');check(!link.querySelector('a'),'no nested interactive links');}

for(const miniature of document.querySelectorAll('.application-preview')){const r=miniature.getBoundingClientRect();check(r.height<=110&&r.width<=innerWidth,'bounded miniature size');check(miniature.dataset.frame!==undefined,'miniature initialized with a model frame');}

for(const card of document.querySelectorAll('.application-route')){check(card.querySelector('svg'),'route schematic');check(card.querySelector('.application-card-link[href*="examples/"]'),'working experiment link');check(card.querySelector('.application-limits summary'),'model details accessible');}
check(document.querySelector('a[href="sensor-pilot.html"]'),'executable pilot route');
check(document.querySelector('main table').textContent.includes('1.210915'),'sensor reference values with units');
check(document.querySelector('header nav a[href$="applications.html"]'),'shared applications navigation');
const menu=[...document.querySelector('header nav[aria-label=Main],header nav[aria-label=Principal]').querySelectorAll('a')].map(a=>new URL(a.href).pathname.split('/').pop());
check(menu.slice(0,5).join(',')==='index.html,applications.html,explore.html,reproducibility.html,sources-and-scope.html','discovery to reproduction navigation order');
check(document.querySelectorAll('.application-pilot').length===1,'pilot shares the compact panel grid');
for(const card of document.querySelectorAll('.application-route'))check([...card.querySelectorAll('a')].filter(a=>!a.closest('details')).length===1,'one primary link outside model details');
if(innerWidth>1000){for(const card of document.querySelectorAll('.application-route'))check(card.getBoundingClientRect().height<460,'compact application panel');}

`,
'sensor-pilot-doc':`check(document.querySelector('math'),'native sensor equation');
const commands=[...document.querySelectorAll('pre code')].map(n=>n.textContent).join(' ');
check(commands.includes('capacitive_sensor_pilot.py')&&commands.includes('verify_coplanar_sensor.py'),'pilot and independent verification commands');
check(document.querySelector('a[href="applications.html"]'),'return to applications');
check(document.querySelector('main').textContent.includes('measurements-template.csv'),'measurement template described');
`,
'reproduction-doc':`const dependencyTable=[...document.querySelectorAll('main table')].find(table=>table.textContent.includes(L('Direct local scripts','Scripts locales directos')));
check(dependencyTable&&dependencyTable.querySelectorAll('tbody tr').length===18,'all eighteen source script inventories are readable');
check(dependencyTable.textContent.includes('square-heat.js')&&dependencyTable.textContent.includes('plot-panel.js'),'recent shared scripts are documented');
check(document.querySelectorAll('.repro-entry>a').length===3,'three reproduction tasks');
check(document.querySelectorAll('.repro-models .repro-asset').length===3,'sensor torus and surface reproduction routes');
for(const command of ['capacitive_sensor_pilot.py','riemann_torus.py','surface_models.py','verify_surface_browser_math.py','verify_coplanar_sensor.py'])check(document.querySelector('main').textContent.includes(command),'documented executable '+command);
check(document.querySelector('a[href="sensor-pilot.html"]'),'sensor units and measurement protocol');

check(document.querySelectorAll('.repro-assets .repro-asset').length===10,'traditional figure commands retain their generated paths');
check(document.querySelectorAll('.command-block').length>15,'commands have copy controls');
const commands=[...document.querySelectorAll('pre code')].map(code=>code.textContent).join(String.fromCharCode(10));
for(const required of ['python -m venv .venv','python -m pip install -e .','python examples/reader_checks.py --exercise E6','5/5 numerical checkpoints passed.','--directory site','http://127.0.0.1:8000','git rev-parse HEAD','environment.txt'])check(commands.includes(required),'reproduction instructions include '+required);
const block=document.querySelector('.command-block'),button=block.querySelector('button'),clipboard=navigator.clipboard;
let copied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{copied=value;}}});
button.click();await new Promise(resolve=>setTimeout(resolve,0));
check(copied===block.querySelector('code').textContent,'copy preserves exact command text');
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked clipboard')}}});
button.click();await new Promise(resolve=>setTimeout(resolve,0));
check(window.getSelection().toString().trimEnd()===block.querySelector('code').textContent.trimEnd(),'blocked clipboard selects code for manual copying: '+JSON.stringify({selected:window.getSelection().toString(),source:block.querySelector('code').textContent}));
Object.defineProperty(navigator,'clipboard',{configurable:true,value:clipboard});window.getSelection().removeAllRanges();button.blur();block.querySelector('.command-status').textContent='';
if(innerWidth<650){check(getComputedStyle(dependencyTable.querySelector('tbody tr')).display==='block','mobile script inventory uses readable stacked entries');for(const row of dependencyTable.querySelectorAll('tbody tr'))check(row.getBoundingClientRect().right<=innerWidth,'inventory entry fits mobile width');}
`,

'learn-doc':`check(!document.querySelector('main pre,main code'),'exploration starts without installation commands');
for(const slug of ['group-p','schwarz-christoffel-heat','peirce-atlas'])check(document.querySelector('main a[href="../examples/'+slug+'.html"]'),'browser route links to a working experiment '+slug);
check(document.querySelector('main a[href="thesis-guide.html"]'),'original thesis route remains available');
check(document.querySelector('main a[href="reproducibility.html"]'),'Python reproduction remains an explicit next step');
check(document.querySelectorAll('.learn-path').length===3,'three question-based learning routes');
for(const route of document.querySelectorAll('.learn-path')){
 const entry=route.querySelector('.learn-card-main .route-entry'),detail=route.querySelector('.route-card-details');
 check(entry&&detail,'one experiment entry with separate practice');
 check([...route.querySelectorAll('a')].filter(a=>!a.closest('details')).length===1,'no competing learning-card links');
 detail.querySelector('summary').click();check(detail.open,'practice can be expanded');

 check(route.querySelector('img')?.naturalWidth>0,'schematic preview loads');
 check(route.querySelectorAll('ol>li').length===3&&route.querySelector('.learn-check'),'route has practical steps and visible conclusion');
 check(route.querySelector('a[href^="exercises.html#"]')&&route.querySelector('a[href^="exercise-solutions.html#"]'),'exercise and worked checkpoint are linked');
 detail.querySelector('summary').click();check(!detail.open,'practice can be collapsed');
}
check(document.querySelector('main a[href="../examples/mobius-lab.html"]')&&document.querySelector('main a[href="../examples/riemann-torus.html"]'),'advanced questions connect Mobius and torus');
check(document.querySelector('main').textContent.includes(L('reloading the page clears it','se borra al recargar la página')),'temporary A storage is explained');
`,

'mobius-lab':`
const get=id=>document.getElementById(id);
check(get('mapped').textContent.includes('0.392')&&get('mapped').textContent.includes('0.569'),'default reproduces Cayley');
check(Number(get('inverse-error').textContent)<1e-12&&Number(get('anchor-error').textContent)<1e-12,'spherical residuals');
get('pole').click();check(get('mapped').textContent==='∞'&&get('scale').textContent==='—','finite chart pole explained');
document.querySelector('[data-lab=reset]').click();
get('target').value='circle';get('target').dispatchEvent(new Event('change',{bubbles:true}));
check(get('mapped').textContent.includes('0.200')&&get('mapped').textContent.includes('0.300'),'circle target gives identity');
check(get('pole').disabled&&get('pole-value').textContent==='∞','affine pole is infinity');
get('target').value='line';get('target').dispatchEvent(new Event('change',{bubbles:true}));
const output=get('image'),r=output.getBoundingClientRect(),cw=output.clientWidth,ch=output.clientHeight,unit=Math.min((cw-50)/8.4,(ch-50)/8.4),requested=[.5,.7];
const imageClick=new MouseEvent('click',{clientX:r.left+(cw/2+requested[0]*unit)*r.width/cw,clientY:r.top+(ch/2-requested[1]*unit)*r.height/ch,bubbles:true});output.dispatchEvent(imageClick);
const selectedImage=[((imageClick.clientX-r.left)*cw/r.width-cw/2)/unit,(ch/2-(imageClick.clientY-r.top)*ch/r.height)/unit];
const M=MobiusModel.Mobius.fromThreePoints([[1,0],[0,1],[-1,0]],[[0,0],[1,0],null]);
check(MobiusModel.distance(M.apply([Number(get('p-x').value),Number(get('p-y').value)]),selectedImage)<1e-12,'image click applies inverse at the selected pixel');
const before=Number(get('p-x').value);get('source').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
check(Math.abs(Number(get('p-x').value)-before-.05)<1e-12,'source keyboard moves P');
get('z1-x').value=0;get('z1-y').value=1;get('z1-x').dispatchEvent(new Event('input',{bubbles:true}));
check(get('mapped').textContent==='—'&&get('status').textContent.length>0,'coincident anchors rejected');
document.querySelector('[data-lab=reset]').click();
await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
check(document.querySelector('.lab-python code').textContent.includes('Mobius.from_three_points'),'actual Python API reproduction');
`,

'sensor-sensitivity':`
const sensitivityGrid=document.querySelector('.sensitivity-controls'),gridToggle=document.querySelector('.mobile-controls-toggle');
if(innerWidth<=760)gridToggle.click();
const fieldBoxes=[...sensitivityGrid.querySelectorAll('input')].map(input=>input.getBoundingClientRect()),columnCount=innerWidth<=760?2:3;
check(fieldBoxes.length===6,'all six sensitivity inputs retained');
for(let row=0;row<6;row+=columnCount){
 for(let j=1;j<columnCount;j++)check(Math.abs(fieldBoxes[row+j].top-fieldBoxes[row].top)<1,'sensitivity inputs align within their row');
 if(row)check(fieldBoxes[row].top>fieldBoxes[row-columnCount].bottom,'sensitivity fields form balanced rows');
}
if(innerWidth<=760)gridToggle.click();
const result=SensorSensitivity.study(1,.1,2,20,3,.25);check(result.rows.length===81,'81 sweep samples');check(Math.abs(result.C-1.2109151283)<1e-9,'reference capacitance');check(result.slope<0&&result.elasticity<0,'negative gap sensitivity');
const chart=document.getElementById('sweep'),gap=document.getElementById('gap');
check(chart.getAttribute('role')==='slider'&&chart.tabIndex===0,'curve is keyboard accessible');
for(const [key,expected] of [['End',2],['Home',.1],['ArrowRight',.12375]]){chart.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));check(Math.abs(Number(gap.value)-expected)<1e-10,'curve keyboard '+key);}
const rect=chart.getBoundingClientRect(),capture=chart.setPointerCapture;chart.setPointerCapture=()=>{};
chart.dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerId:42,clientX:rect.left+60+(rect.width-78)*.5,bubbles:true}));chart.setPointerCapture=capture;
check(Math.abs(Number(gap.value)-1.05)<1e-10,'curve pointer selects a gap');
const record=PyConformalLab.capture(),exportRows=PyConformalCase.csv(record,PyConformalLab.caseURL(record));
check(exportRows.length===82&&exportRows.every(row=>row.length===8),'rectangular CSV has header and 81 samples');
check(exportRows[0][0]==='gap_mm'&&exportRows[1][7].includes('case='),'CSV columns and reproducible case link');
const plotContext=chart.getContext('2d'),originalFill=plotContext.fillText,tickTexts=[];
plotContext.fillText=function(label,...args){tickTexts.push(String(label));return originalFill.call(this,label,...args);};
try {
 for(const [id,value] of Object.entries({width:'.001',length:'.001',permittivity:'1','gap-min':'.001','gap-max':'.002',gap:'.0015'}))document.getElementById(id).value=value;
 gap.dispatchEvent(new Event('input',{bubbles:true}));
 check(document.getElementById('total').textContent.includes('e-')&&Number.parseFloat(document.getElementById('total').textContent)>0,'small positive capacitance is not displayed as zero');
 const smallTickLabels=tickTexts.filter(label=>label.includes('e-3'));check(new Set(smallTickLabels).size>=5,'small gap axis has distinct labeled ticks');
 const exported=PyConformalLab.report();check(exported.includes(document.getElementById('total').textContent),'small-value report agrees with readout');
 tickTexts.length=0;
 for(const [id,value] of Object.entries({'gap-min':'999.99','gap-max':'1000',gap:'999.995'}))document.getElementById(id).value=value;
 gap.dispatchEvent(new Event('input',{bubbles:true}));
 const narrowTicks=tickTexts.filter(label=>Number(label)>999);check(narrowTicks.length>=2&&new Set(narrowTicks).size===narrowTicks.length,'narrow gap interval retains distinct axis values');

} finally {plotContext.fillText=originalFill;}

document.querySelector('[data-lab=reset]').click();`,
'riemann-torus':`const D=RiemannTorusDemo,T=RiemannTorus,byId=id=>document.getElementById(id);const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));check(document.querySelectorAll('math').length>=3,'elliptic formulas rendered');let s=D.state();check(dist(s.result.sphere,s.paired.sphere)<1e-12,'paired torus points have one image');const before=s.result.sphere.slice(),lift=byId('lift').textContent;byId('period-real').click();byId('period-imag').click();s=D.state();check(s.periods[0]===1&&s.periods[1]===1&&lift!==byId('lift').textContent,'periods change representative');check(dist(before,s.result.sphere)<1e-14,'periods keep same image');for(const button of document.querySelectorAll('[data-branch]')){button.click();s=D.state();check(s.ramified,'half-period is ramified');check(dist(s.result.sphere,s.paired.sphere)<1e-12,'branch image agrees');check(button.getAttribute('aria-pressed')==='true','branch preset selected');}byId('reset').click();const cv=byId('chart'),r=cv.getBoundingClientRect(),capture=cv.setPointerCapture,{margin,size}=D.state().chart;cv.setPointerCapture=()=>{};cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+margin+size*.4,clientY:r.top+margin+size*.8,pointerId:42,button:0,bubbles:true}));cv.dispatchEvent(new PointerEvent('pointerup',{pointerId:42,bubbles:true}));cv.setPointerCapture=capture;s=D.state();check(Math.abs(s.p[0]-.4)<.002&&Math.abs(s.p[1]-.2)<.002,'drag selects complex coordinate');const mapped=s.result.sphere.slice();byId('camera').value=90;byId('camera').dispatchEvent(new Event('input'));check(dist(mapped,D.state().result.sphere)<1e-14,'camera does not change map');check(byId('status').textContent.includes(L('locally conformal','localmente conforme')),'status follows page language');byId('reset').click();`,

'notation':`check(document.querySelectorAll('math').length>40,'expanded native mathematics');check(document.querySelector('mfrac'),'native fractions');
for(const slug of ${JSON.stringify(notationCases)})check(document.querySelector('main a[href="../examples/'+slug+'.html"]'),'notation connects every implemented example '+slug);
for(let n=1;n<=10;n++)check(document.querySelector('main a[href^="exercises.html#e'+n+'-"]'),'notation connects exercise E'+n);
const sourceTex=[...document.querySelectorAll('annotation')].map(node=>node.textContent);
check(sourceTex.some(tex=>tex.includes('operatorname{sn}')&&tex.includes('2Kz')),'elliptic function notation retains reusable TeX');
check(sourceTex.some(tex=>tex.includes('10^{-4}g')),'sensitivity difference step retains its actual model convention');
check(document.querySelectorAll('main .math-inline math').length>120,'prose and glossary use mathematical typesetting');
for(const name of ['arcsin','arccos','arctan'])check([...document.querySelectorAll('math mo, math mi')].some(node=>node.textContent===name),'inverse trigonometric operator '+name);
const angleFormula=[...document.querySelectorAll('math')].find(node=>node.querySelector('annotation')?.textContent.includes('atan2'));
check(angleFormula&&[...angleFormula.querySelectorAll('mi[mathvariant="normal"]')].map(node=>node.textContent).join('').includes('atan'),'atan2 function letters stay upright');
`,
'schwarz-christoffel-square':`check(Math.hypot(...squareMap([0,1]))<1e-12,'SC center');check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');document.querySelector('[data-prevertex="inf"]').click();check(byId('point').textContent==='∞','infinite prevertex');byId('electrostatics').click();check(!byId('field-legend').hidden&&!byId('voltage-readout').hidden,'field view explains legend and voltage');check(Math.abs(Number.parseFloat(byId('voltage').textContent)-1)<1e-12,'top corner potential');byId('geometry').click();byId('reset').click();`,
'square-map':`check(document.querySelector('math'),'square formula');check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');byId('origin').click();check(byId('scale').textContent==='0.000','critical point scale');check(byId('angles').textContent==='40° → 80°','outgoing opening doubles');byId('reset').click();check(byId('angles').textContent==='40° → 40°','ordinary opening preserved');const c=image.getContext('2d'),fill=c.fillText;let labels=[];c.fillText=function(t,...args){labels.push(t);return fill.call(this,t,...args);};render();c.fillText=fill;check(labels.includes('θ′')&&labels.includes('P′'),'image angle and point labels');const cv=source,r=cv.getBoundingClientRect(),capture=cv.setPointerCapture;cv.setPointerCapture=()=>{};cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:42,isPrimary:true,button:0,bubbles:true}));cv.setPointerCapture=capture;check(Number(real.value)===0&&Number(imag.value)===0,'source pointer moves P');byId('reset').click();`,
'disk-to-halfplane':`check(document.querySelector('mfrac'),'Cayley fraction');check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');byId('pole').click();check(byId('mapped').textContent==='∞','pole displayed as infinity');radius.value=1;angle.value=90;render();check(byId('location').textContent.includes(L('real axis','eje real')),'boundary maps to real axis');check(Math.abs(cayley(1,90)[0]-1)<1e-12,'i maps to 1');byId('reset').click();const cv=disk,r=cv.getBoundingClientRect(),capture=cv.setPointerCapture;cv.setPointerCapture=()=>{};cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:42,isPrimary:true,button:0,bubbles:true}));cv.setPointerCapture=capture;check(Number(radius.value)===0&&Math.abs(cayley(0,0)[1]-1)<1e-12,'disk pointer selects center mapping to i');byId('reset').click();`,
'exponential-map':`check(document.querySelector('math'),'exponential formula');check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');byId('wrap').click();const first=byId('mapped').textContent;byId('wrap').click();check(byId('mapped').textContent===first,'opposite strip edges have same image');check(Math.abs(Number(byId('radius').textContent)-Math.exp(Number(real.value)))<.001,'exponential radius');byId('reset').click();const cv=source,r=cv.getBoundingClientRect(),capture=cv.setPointerCapture;cv.setPointerCapture=()=>{};cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:42,isPrimary:true,button:0,bubbles:true}));cv.setPointerCapture=capture;check(Number(real.value)===0&&Number(angle.value)===0,'exponential source pointer');byId('reset').click();`,
'object-reveal':`check(document.querySelector('math'),'logarithm formula');check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');const before=$('readout').textContent;$('position').value=150;render();check($('readout').textContent!==before,'contour selection updates');for(const j of [0,100,200,300,400]){const q=log(warped[j]);check(Math.hypot(q[0]-house[j][0],q[1]-house[j][1])<1e-12,'principal log recovers designed vertex');}const c=$('image').getContext('2d'),fill=c.fillText;let labels=[];c.fillText=function(t,...args){labels.push(t);return fill.call(this,t,...args);};render();c.fillText=fill;check(labels.includes('P′'),'recovered contour selection labeled P prime');$('position').value=0;render();const cv=$('image'),r=cv.getBoundingClientRect(),q=views[1](house[250]);cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+q[0],clientY:r.top+q[1],pointerId:42,button:0,bubbles:true}));check(Number($('position').value)===250,'click recovered contour selects matching sample');$('position').value=0;render();`,
'coplanar-waveguide':`check(document.querySelectorAll('math').length>=3,'elliptic model formulas');check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');byId('design').click();check(Math.abs(Number.parseFloat(byId('impedance').textContent)-50)<.01,'50 ohm design');const values=[widthInput.value,gapInput.value,permittivityInput.value];widthInput.value=0;render();check(byId('impedance').textContent==='—'&&byId('status').textContent.length>0,'invalid geometry explained');[widthInput.value,gapInput.value,permittivityInput.value]=values;render();byId('show-field').checked=false;byId('show-field').dispatchEvent(new Event('change'));byId('show-field').checked=true;byId('show-field').dispatchEvent(new Event('change'));`,
'coplanar-sensor':`check(document.querySelector('mfrac'),'sensor formula');check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');const values=controls.map(i=>i.value),base=Number.parseFloat(byId('total').textContent);byId('permittivity').value=Number(values[3])*2;render();check(Math.abs(Number.parseFloat(byId('total').textContent)-2*base)<.005,'uniform dielectric capacitance scales linearly');byId('width').value=0;render();check(byId('total').textContent==='—'&&byId('status').textContent.length>0,'invalid sensor geometry explained');controls.forEach((input,i)=>input.value=values[i]);render();check(Number.parseFloat(byId('double-gap').textContent)<Number.parseFloat(byId('total').textContent),'double gap lowers capacitance');`,
'lunar-thesis-interactive':`document.querySelector('[data-map="log"]').click();check(document.querySelector('[data-formula-map="log"]').hidden===false,'log formula follows selection');document.querySelector('[data-map="cube"]').click();check(document.querySelector('[data-formula-map="log"]').hidden,'old formula hidden');check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');const selected=slider.value;for(const b of maps){b.click();check(slider.value===selected,'map change preserves contour sample');}const c=image.getContext('2d'),fill=c.fillText;let labels=[];c.fillText=function(t,...args){labels.push(t);return fill.call(this,t,...args);};render();c.fillText=fill;check(labels.includes('P′'),'lunar transformed selection labeled');document.querySelector('[data-map="square"]').click();const chosen=data.markers[1],r=source.getBoundingClientRect(),q=sourceView.project(sourceView.boundary[chosen]);source.dispatchEvent(new MouseEvent('click',{clientX:r.left+q[0],clientY:r.top+q[1],bubbles:true}));check(Number(slider.value)===chosen,'lunar click selects reference vertex');marks[0].click();`,
'gallery-reduced':`check(document.querySelectorAll('.discovery-card svg').length===18,'reduced-motion previews retain all figures');check(!document.querySelector('.preview-motion'),'no pause button');const box=document.querySelector('.card-preview');box.scrollIntoView({block:'center'});const frame=box.dataset.frame;await new Promise(resolve=>setTimeout(resolve,150));check(box.dataset.frame===frame&&document.body.classList.contains('gallery-paused'),'reduced motion keeps a still preview');`,
'gallery':`
check(!document.querySelector('.preview-motion,.preview-toolbar'),'automatic miniature previews without a pause button');
check(document.querySelector('footer .project-credit').textContent.includes('Cesar A. Vega Penagos'),'project author explicit');
check(!document.querySelector('footer').textContent.includes('Olivero'),'thesis coauthor not presented as project author');
check(!document.querySelector('.purpose-card'),'duplicated landing-purpose blocks removed');
check(document.querySelector('.gallery-learning a[href="../docs/explore.html"]'),'guided learning remains available');
check(document.querySelectorAll('.discovery-card').length===18,'eighteen individual cases');
check(document.querySelectorAll('.discovery-card svg').length===18,'model preview for every case');
check(document.querySelectorAll('.figure-preview svg').length===5,'five dedicated companion thumbnails');
check(document.querySelectorAll('.discovery-card h3').length===18,'a question for every case');
if(innerWidth>1000){check(getComputedStyle(document.querySelector('.discovery-grid')).gridTemplateColumns.split(' ').length===3,'compact three-column gallery');for(const card of document.querySelectorAll('.discovery-card'))check(card.getBoundingClientRect().width<450&&card.getBoundingClientRect().height<430,'compact card dimensions '+JSON.stringify({title:card.querySelector('h3').textContent,width:card.getBoundingClientRect().width,height:card.getBoundingClientRect().height}));}
const first=document.querySelector('.card-preview');first.scrollIntoView({block:'center'});await new Promise(resolve=>setTimeout(resolve,80));const before=Number(first.dataset.frame);await new Promise(resolve=>setTimeout(resolve,120));check(Number(first.dataset.frame)>before,'visible previews animate without hover');
const square=GalleryPreviews.sample('square-map',2);check(Math.hypot(square.q[0]-(square.p[0]**2-square.p[1]**2),square.q[1]-2*square.p[0]*square.p[1])<1e-12,'quadratic preview uses the mapped point');
const heat=GalleryPreviews.sample('schwarz-christoffel-heat',2);check(Math.abs(heat.temperature-(60+40*heat.q[0]*heat.q[1]))<1e-12,'thermal preview follows the same scalar value');
const torus=GalleryPreviews.sample('riemann-torus',2);check(Math.hypot(...torus.q.map((v,i)=>v-torus.paired[i]))<1e-12,'paired torus points have one image');
const small=GalleryPreviews.sample('sensor-sensitivity',0),large=GalleryPreviews.sample('sensor-sensitivity',3);check(large.gap>small.gap&&large.study.C<small.study.C,'sensitivity preview follows the sensor model');
check(GalleryPreviews.scene('coplanar-sensor',0).nodes.length!==GalleryPreviews.scene('sensor-sensitivity',0).nodes.length,'sensor and sensitivity previews are distinct');
const cpwScene=GalleryPreviews.scene('coplanar-waveguide',0).nodes,slopeScene=GalleryPreviews.scene('sensor-sensitivity',0).nodes;
check(cpwScene.some(node=>node.tag==='path'&&node.attrs['stroke-dasharray']==='3 4'&&node.attrs.d.includes('L')),'50 ohm reference line is drawn');
check(slopeScene.some(node=>node.tag==='path'&&node.attrs['stroke-dasharray']==='5 4'&&node.attrs.d.includes('L')),'local slope tangent is drawn');
for(const slug of ['coplanar-waveguide','coplanar-sensor','sensor-sensitivity']){
 const nodes=GalleryPreviews.scene(slug,0,document.documentElement.lang).nodes;
 check(nodes.filter(node=>node.tag==='path'&&node.attrs.stroke==='#c4cbb7').length>=5,'response chart has a reference grid '+slug);
 check(nodes.some(node=>node.tag==='text'&&node.text==='0.8'),'numeric gap ticks are visible '+slug);
 if(slug!=='sensor-sensitivity')check(nodes.filter(node=>node.tag==='path'&&node.attrs.stroke==='#377e6d'&&node.attrs.d.includes('L')).length>=3,'cross-section shows computed electric field directions '+slug);
}
check(GalleryPreviews.scene('sensor-sensitivity',0,'es').nodes.some(node=>node.tag==='text'&&node.text==='Tangente local'),'slope legend is localized');

const lang=document.documentElement.lang;
for(const slug of ['coplanar-waveguide','coplanar-sensor','peirce-atlas','lunar-thesis-interactive','riemann-torus']){
 const texts=GalleryPreviews.scene(slug,0,lang).nodes.filter(node=>node.tag==='text').map(node=>node.text).join(' ');
 check(texts.length>30,'preview has explanatory context '+slug);
 if(lang==='es')check(!/Ground|Signal|Lunar coordinates|Three anchors|Sphere/.test(texts),'preview labels follow Spanish');
}
const lunar=GalleryPreviews.sample('peirce-atlas',2),mapped=PeirceMap.project(lunar.lon,lunar.lat);
check(Math.hypot(mapped[0]-lunar.q[0],mapped[1]-lunar.q[1])<1e-13,'lunar previews preserve geographic correspondence');

check(document.querySelector('.site-header a[href="../index.html"]'),'gallery home');
check(document.querySelector('a[href="../docs/reproducibility.html"]'),'reproduction route');
const query=document.getElementById('experiment-query'),topic=document.getElementById('experiment-topic'),clear=document.getElementById('gallery-clear');
const visible=()=>[...document.querySelectorAll('.discovery-card')].filter(c=>!c.hidden);
check(query&&topic&&!document.getElementById('gallery-search').hidden,'local search available');
query.value='50ohm';query.dispatchEvent(new Event('input',{bubbles:true}));
check(visible().length===1&&visible()[0].querySelector('a').getAttribute('href')==='coplanar-waveguide.html','search uses mathematical aliases');
topic.value='maps';topic.dispatchEvent(new Event('change',{bubbles:true}));
check(visible().length===0&&!document.getElementById('gallery-empty').hidden,'empty intersection explained');
clear.click();query.value='Mobius';query.dispatchEvent(new Event('input',{bubbles:true}));
check(visible().length===1&&visible()[0].querySelector('a').getAttribute('href')==='mobius-lab.html','accent-insensitive question search');
clear.click();topic.value='maps';topic.dispatchEvent(new Event('change',{bubbles:true}));
check(visible().length===2,'map topic has two cases');
check(new URL(location.href).searchParams.get('topic')==='maps','topic retained in shareable URL');
const languageLink=document.querySelector('.language-picker a[lang="en"]');
check(new URL(languageLink.href).searchParams.get('topic')==='maps','language selector retains topic');
query.value='<img src=x>';query.dispatchEvent(new Event('input',{bubbles:true}));
check(!document.querySelector('img[src="x"]')&&visible().length===0,'search query stays inert text');
clear.click();check(visible().length===18&&!new URL(location.href).searchParams.has('topic'),'show all resets filters');
`,
'sources-doc':`
check(document.querySelectorAll('.evidence-card').length===3,'numerical physical and research evidence distinguished');
check(document.querySelector('a[href="sensor-pilot.html"]'),'source scope links the sensor pilot');
check(document.querySelector('a[href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.sparse.linalg.lsqr.html"]'),'Python solver attribution');
check(document.querySelector('main').textContent.includes('LSQR')&&document.querySelector('main').textContent.includes('PCG'),'cross-language implementations identified');

check(document.querySelector('a[href="https://doi.org/10.18273/revint.v34n1-2016002"]'),'Peirce antecedent');
check(document.querySelector('.scope-table tbody').rows.length===8,'all eight model families covered');
check(document.querySelectorAll('.source-group').length===6,'references grouped by scientific subject');
check(document.querySelectorAll('main math').length>=4,'mathematical claims use native notation');
for(const suffix of ['10.1145/3132705','10.1016/j.neuroimage.2008.10.045','10.1049/el:19840120'])check(document.querySelector('a[href="https://doi.org/'+suffix+'"]'),'source-specific credit '+suffix);
check(document.querySelector('a[href="home-preview-models.html"]'),'detailed derivation available');
check(document.querySelector('nav.sources-shortcuts a[href="#what-the-demonstrations-support"]'),'task shortcut');
if(innerWidth>=800){
 const links=[...document.querySelectorAll('.sources-shortcuts a')].map(link=>link.getBoundingClientRect());
 check(links.length===3&&Math.max(...links.map(box=>box.top))-Math.min(...links.map(box=>box.top))<1,'three source shortcuts align in one row');
}

if(innerWidth<800){
 check(getComputedStyle(document.querySelector('.scope-table tbody tr')).display==='block','scope rows become readable mobile cards');
 check(document.documentElement.scrollWidth<=innerWidth,'no horizontal document overflow');
 check(document.querySelector('.scope-cell-label').getBoundingClientRect().height>0,'mobile cards retain column meanings');
}
`,
'landing':`

check(document.querySelector('[data-scene=maps]').getAttribute('aria-pressed')==='true','lunar map is the first preview');
document.querySelector('[data-scene=shapes]').click();
const shapeResult=document.getElementById('hero-image'),shapeSource=document.getElementById('hero-source'),shapeAngle=document.getElementById('hero-angle'),shapeMotion=document.getElementById('hero-shape-motion');
shapeSource.scrollIntoView({block:'center'});
for(let i=0;i<80&&shapeResult.dataset.texture!=='true';i++)await new Promise(r=>setTimeout(r,50));
check(shapeResult.dataset.texture==='true','ceramic texture loaded and mapped');
const angleBefore=shapeAngle.value;await new Promise(r=>setTimeout(r,400));check(shapeAngle.value!==angleBefore,'shape preview animates');
shapeMotion.click();const stoppedAngle=shapeAngle.value;await new Promise(r=>setTimeout(r,240));check(shapeAngle.value===stoppedAngle,'shape preview pauses');
const fixedSource=shapeSource.toDataURL(),gridContext=shapeResult.getContext('2d'),originalGridLine=gridContext.lineTo,gridVertices=[];
gridContext.lineTo=function(x,y){gridVertices.push([x,y]);return originalGridLine.call(this,x,y);};
for(const [amount,x,y] of [[0,.65,.22],[50,.51205,.253],[100,.3741,.286]]){
 gridVertices.length=0;shapeAngle.value=String(amount);shapeAngle.dispatchEvent(new Event('input',{bubbles:true}));
 check(Math.abs(Number(shapeResult.dataset.x)-x)<1e-12&&Math.abs(Number(shapeResult.dataset.y)-y)<1e-12,'morph endpoint and intermediate point correspond');
 check(shapeSource.toDataURL()===fixedSource,'original texture remains fixed throughout the morph');
 const t=amount/100,gx=(1-t)*.35+t*.0325,gy=(1-t)*.3+t*.21,scale=340/2.6;
 check(gridVertices.some(p=>Math.hypot(p[0]-(200+(gx-.65)*scale),p[1]-(200-gy*scale))<1e-8),'drawn grid follows the same map at intermediate and final states');
}
gridContext.lineTo=originalGridLine;
check(Number(shapeResult.dataset.progress)===1,'full square transformation reached');
check(document.querySelectorAll('.hero-point-details dd').length===3,'A B and P have live coordinate descriptions');
document.querySelector('[data-scene=fields]').click();
const heatPreview=document.getElementById('hero-heat'),fieldU=document.getElementById('hero-field-u'),fieldMotion=document.getElementById('hero-field-motion');heatPreview.scrollIntoView({block:'center'});
for(let i=0;i<80&&heatPreview.dataset.material!=='true';i++)await new Promise(r=>setTimeout(r,50));
check(heatPreview.dataset.material==='true','realistic plate illustration loaded');
const initialQ=heatPreview.dataset.qy;
const flowBefore=heatPreview.dataset.flowPhase;await new Promise(r=>setTimeout(r,400));check(heatPreview.dataset.flowPhase!==flowBefore,'thermal flow direction animates');
check(heatPreview.dataset.qy!==initialQ,'Q moves independently along an isotherm');
check(Math.abs(Number(heatPreview.dataset.qTemperature)-50)<1e-8,'Q remains at 50 degrees');
check(Math.abs(Number(heatPreview.dataset.temperature)-(60-40*Number(heatPreview.dataset.u)))<1e-12,'animated temperature agrees with the model');
fieldMotion.click();const stoppedFlow=heatPreview.dataset.flowPhase;await new Promise(r=>setTimeout(r,240));check(heatPreview.dataset.flowPhase===stoppedFlow,'thermal preview pauses');
let lastTemperature=Infinity;
for(const progress of [0,25,50,75,100]){
 fieldU.value=String(progress);fieldU.dispatchEvent(new Event('input',{bubbles:true}));
 const u=Number(heatPreview.dataset.u),v=Number(heatPreview.dataset.v),T=Number(heatPreview.dataset.temperature),sourceField=document.getElementById('hero-heat-source');
 const z=[Number(sourceField.dataset.x),Number(sourceField.dataset.y)],mapped=SCSquare.map(z);
 check(Math.hypot(mapped[0]-u,mapped[1]-v)<1e-10,'source P maps to the displayed plate point P prime');
 check(Math.abs(Number(sourceField.dataset.temperature)-T)<1e-8,'the two domains retain the same selected temperature');
 const qImage=SCSquare.map([Number(sourceField.dataset.qx),Number(sourceField.dataset.qy)]);
 check(Math.hypot(qImage[0]-Number(heatPreview.dataset.qx),qImage[1]-Number(heatPreview.dataset.qy))<1e-10,'Q maps to Q prime');
 check(Math.abs(Number(sourceField.dataset.qTemperature)-50)<1e-8&&Math.abs(Number(heatPreview.dataset.qTemperature)-50)<1e-8,'Q pair has constant matching temperature');
 check(Math.abs(v)<1e-12&&Math.abs(u-(-1+2*progress/100))<1e-12,'probe follows the heater-to-sink streamline');
 check(T<lastTemperature,'probe temperature decreases in the flow direction');lastTemperature=T;
 if(progress===0)check(T===100,'heater boundary is 100 degrees');if(progress===50)check(T===60,'streamline midpoint is 60 degrees');if(progress===100)check(T===20,'heat sink boundary is 20 degrees');
}
check(document.querySelector('.hero-heat-key'),'heat-flow and isotherm legend visible');
const thermalCenter=HeroThermalSource.locate(.5);check(Math.hypot(thermalCenter.z[0],thermalCenter.z[1]-1)<1e-10,'SC reference i corresponds to the plate center');
check(document.querySelector('.hero-field-equation').textContent.includes('T(S(z))'),'temperature pullback stated');
check(document.querySelector('#hero-fields .hero-material-credit'),'illustrative model distinguished from measurements');
document.querySelector('[data-scene=maps]').click();check(!document.getElementById('hero-maps').hidden&&!document.getElementById('experiment-caption').hidden,'return to the lunar scene');scrollTo(0,0);
if(innerWidth>=1200){const fitTitle=document.getElementById('about-title'),fitRange=document.createRange();fitRange.selectNodeContents(fitTitle);check(fitRange.getClientRects().length===1,'About heading fits its wide panel on one line');}
check(document.querySelectorAll('.purpose-card .route-art').length===4,'four illustrated routes');
check(document.querySelector('.about-credit').textContent.includes('Cesar A. Vega Penagos'),'preferred author name');
check(!document.querySelector('footer .project-credit').textContent.includes('Engine'),'web credit uses public brand');
const sliderRow=document.querySelector('.point-controls'),rowButton=sliderRow.querySelector('#motion').getBoundingClientRect(),rowSlider=sliderRow.querySelector('.scrubber').getBoundingClientRect();
check(Math.abs((rowButton.top+rowButton.bottom-rowSlider.top-rowSlider.bottom)/2)<1,'pause and slider share one row');
check(document.querySelector('.brand-logo').naturalWidth>0,'brand mark loaded');
check(document.querySelector('link[rel="icon"]').href.endsWith('pyconformal-mark.svg'),'site favicon');
check(document.querySelector('footer .footer-local-links a[href="#about"]'),'About navigation');
check(document.querySelectorAll('#about .about-steps li').length===3,'About explains how to use the lab');
check(document.querySelector('.actions .primary').getAttribute('href')==='examples/index.html','main action explores all experiments');
for(const link of document.querySelectorAll('header nav:not(.language-picker) a'))check(link.getBoundingClientRect().height>=44,'comfortable navigation targets');
const globe=document.getElementById('globe'),square=document.getElementById('square'),button=document.getElementById('motion');
await new Promise(r=>setTimeout(r,350));
check(globe.dataset.longitude,'globe rendered');
check(Number(square.dataset.gridPaths)===55,'projected graticule rendered');
check(document.querySelector('.meridian-key')&&document.querySelector('.parallel-key'),'grid legend');check(document.querySelector('.animation-console .grid-key')&&document.querySelector('.animation-console #longitude')&&document.querySelector('.animation-console #motion'),'landing controls and legend in one block');check(document.querySelector('.views').nextElementSibling.classList.contains('animation-console'),'landing controls directly below the views');
for(const view of document.querySelectorAll('.views .view')){
 const title=view.querySelector('.view-title').getBoundingClientRect(),surface=view.querySelector('.surface').getBoundingClientRect(),legend=view.querySelector('.view-legend').getBoundingClientRect();
 check(title.bottom<=surface.top+1,'title above each animation');
 check(Math.abs((title.left+title.right-surface.left-surface.right)/2)<1,'title centered on its animation');
 check(legend.top>=surface.bottom-1,'legend below each animation');
}
const note=[...document.querySelectorAll('.scale-note-full,.scale-note-compact')].find(e=>getComputedStyle(e).display!=='none'),noteRect=note.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(note);
check(range.getClientRects().length===1,'angle and scale explanation occupies one line');
check(note.scrollWidth<=note.clientWidth+1,'one-line explanation fits without clipping');
check(getComputedStyle(document.querySelector('.grid-key')).borderTopWidth==='0px','legend has no competing frame');check(parseFloat(getComputedStyle(document.getElementById('experiment-caption')).fontSize)>parseFloat(getComputedStyle(document.querySelector('.grid-key')).fontSize),'explanation has typographic priority');
check(document.querySelectorAll('.timeline li').length===3,'historical sequence');
check(document.querySelector('a[href="https://doi.org/10.2307/2369491"]'),'Peirce primary source');
check(document.querySelectorAll('footer .footer-local-links a[href="#cite"]').length===1,'exactly one citation navigation link');
check(document.querySelectorAll('.history-portraits img').length===3,'three historical portraits');
check(parseFloat(getComputedStyle(document.querySelector('.view p')).fontSize)>=14,'readable view captions');
check(document.querySelector('.point-key').textContent.includes('P′'),'point image legend');
check(document.querySelectorAll('.citation-card').length===2,'thesis and software citations');
let copied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{copied=value;}}});
document.querySelector('[data-copy="cite-thesis"]').click();await new Promise(r=>setTimeout(r,20));
check(copied.includes('Olivero Zapata')&&copied.includes('63225bdb-dfc7-43f3-b22d-156d01277ef2'),'copy thesis and institutional URL');
check(copied.includes(L('Thesis director: Juan Pablo Yáñez Puentes.','Director de tesis: Juan Pablo Yáñez Puentes.')),'copy includes supervision credit');
document.querySelector('[data-copy="cite-software"]').click();await new Promise(r=>setTimeout(r,20));
check(copied.includes(L('Version 0.1.0a1','Versión 0.1.0a1')),'copy versioned software citation');
Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('unavailable');}}});
document.querySelector('[data-copy="cite-thesis"]').click();await new Promise(r=>setTimeout(r,20));
check(getSelection().toString().includes('Olivero Zapata'),'selectable clipboard fallback');getSelection().removeAllRanges();
document.getElementById('copy-status').textContent='';
globe.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,150));
const before=globe.dataset.longitude;
await new Promise(r=>setTimeout(r,300));check(globe.dataset.longitude!==before,'automatic movement');
button.click();const frozen=globe.dataset.longitude;
await new Promise(r=>setTimeout(r,300));check(globe.dataset.longitude===frozen,'pause freezes point');
const slider=document.getElementById('longitude');slider.value=-35;slider.dispatchEvent(new Event('input'));
const context=square.getContext('2d'),originalLabel=context.fillText;let labels=[];
context.fillText=function(text,...args){labels.push(text);return originalLabel.call(this,text,...args);};
slider.dispatchEvent(new Event('input'));context.fillText=originalLabel;
check(labels.includes('P′'),'projected canvas draws P prime');
check(Number(globe.dataset.longitude)===-35,'manual longitude');
const expected=PeirceMap.project(-35,Number(globe.dataset.latitude));
check(Math.abs(Number(square.dataset.x)-expected[0])<1e-12&&Math.abs(Number(square.dataset.y)-expected[1])<1e-12,'true Peirce correspondence');
check(button.getAttribute('aria-pressed')==='true','manual input pauses');

const globeContext=globe.getContext('2d'),globeArc=globeContext.arc,squareArc=context.arc;
const globeMarks=[],squareMarks=[];
globeContext.arc=function(x,y,r,...args){if(r===7)globeMarks.push([x,y,Number(globe.dataset.cameraLongitude)]);return globeArc.call(this,x,y,r,...args);};
context.arc=function(x,y,r,...args){if(r===7)squareMarks.push([x,y]);return squareArc.call(this,x,y,r,...args);};
for(const longitude of [-179,-90,-35,0,45,90,179]){
 slider.value=longitude;slider.dispatchEvent(new Event('input'));
 const [x,y,camera]=globeMarks.at(-1),radius=globe.width/2-5,nx=(x-globe.width/2)/radius,ny=(globe.height/2-y)/radius;
 const recoveredLongitude=camera+Math.atan2(nx,Math.sqrt(1-nx*nx-ny*ny))*180/Math.PI;
 check(Math.abs(recoveredLongitude-longitude)<1e-10,'drawn globe point recovers selected longitude');
}
const equatorPixels=globeContext.getImageData(0,globe.height/2,globe.width,1).data;
let goldenPixels=0;
for(let i=0;i<equatorPixels.length;i+=4)if(equatorPixels[i]>245&&equatorPixels[i+1]>195&&equatorPixels[i+1]<225&&equatorPixels[i+2]<150)goldenPixels++;
check(goldenPixels>globe.width*.75,'equator is visibly highlighted across the actual globe raster');
button.click();check(button.getAttribute('aria-pressed')==='false','resume control');
await new Promise(r=>setTimeout(r,420));
check(globeMarks.length>=9&&globeMarks.length===squareMarks.length,'manual and animated marker pairs captured');
let correspondenceError=0;
for(let i=0;i<globeMarks.length;i++){
 const [x,y,camera]=globeMarks[i],radius=globe.width/2-5,nx=(x-globe.width/2)/radius,ny=(globe.height/2-y)/radius;
 const lat=Math.asin(ny)*180/Math.PI,lon=camera+Math.atan2(nx,Math.sqrt(Math.max(0,1-nx*nx-ny*ny)))*180/Math.PI;
 const projected=PeirceMap.project(lon,lat),actual=[2*squareMarks[i][0]/square.width-1,1-2*squareMarks[i][1]/square.height];
 correspondenceError=Math.max(correspondenceError,Math.abs(projected[0]-actual[0]),Math.abs(projected[1]-actual[1]));
}
check(correspondenceError<1e-10,'inverse of actual globe marker projects onto actual Peirce marker');
globeContext.arc=globeArc;context.arc=squareArc;
console.log('Drawn globe-to-Peirce marker error:',correspondenceError);


for(const item of document.querySelectorAll('.grid-key span')){check(item.getBoundingClientRect().right<=document.querySelector('.grid-key').getBoundingClientRect().right+1,'legend fits translated labels');}
check(!document.querySelector('a[href*="127.0.0.1"]'),"no preview links");check(document.querySelectorAll("a[download]").length===6,"six citation downloads");scrollTo(0,0);`,
'landing-reduced':`
for(const [name,inputId,buttonId] of [['shapes','hero-angle','hero-shape-motion'],['fields','hero-field-u','hero-field-motion']]){
 document.querySelector('[data-scene='+name+']').click();
 const input=document.getElementById(inputId),motion=document.getElementById(buttonId);input.scrollIntoView({block:'center'});
 check(motion.getAttribute('aria-pressed')==='true','material preview respects reduced motion');
 const before=input.value;await new Promise(r=>setTimeout(r,300));check(input.value===before,'reduced motion prevents material autoplay');
 motion.click();await new Promise(r=>setTimeout(r,400));check(input.value!==before,'material preview plays after explicit input');motion.click();
}
document.querySelector('[data-scene=maps]').click();scrollTo(0,0);
check([...document.querySelectorAll('.route-art *')].every(e=>getComputedStyle(e).animationName==='none'),'route previews respect reduced motion');
const globe=document.getElementById('globe'),button=document.getElementById('motion');
await new Promise(r=>setTimeout(r,300));check(globe.dataset.longitude,'static globe rendered');
check(button.getAttribute('aria-pressed')==='true','reduced motion initially paused');
globe.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,150));
const before=globe.dataset.longitude;await new Promise(r=>setTimeout(r,300));
check(globe.dataset.longitude===before,'reduced motion prevents autoplay');
button.click();await new Promise(r=>setTimeout(r,350));
check(globe.dataset.longitude!==before,'explicit play works with reduced motion');button.click();scrollTo(0,0);
`,
'exercise-doc':`check(document.getElementById('e1-vector-angles-and-orientation'),'E1 anchor');check(document.getElementById('e10-audit-the-historical-figure'),'E10 anchor');check(document.querySelector('a[href="exercise-solutions.html"]'),'rendered solutions link');`,
'group-p':`document.querySelector('[data-thesis="reflection"]').click();check(document.getElementById('axis').value==='30','reflection axis preset');const original=stats(points);document.getElementById('negative').checked=true;render();check(document.getElementById('m3').textContent.includes(original.angle.toFixed(2)),'negative dilation angle');check(document.getElementById('thesis-note').textContent.includes('2\u03b1'),'matrix convention: '+document.getElementById('thesis-note').textContent);document.querySelector('[data-thesis="definition"]').click();check(stats(points).angle!==90,'oblique definition');document.getElementById('reset').click();
check(document.querySelector('.source-panel'),'distinct interactive source');
check(document.querySelectorAll('[data-point]').length===3,'explicit point selectors');
const source=$('source'),size=source.getBoundingClientRect();
const ctx=source.getContext('2d'),originalText=ctx.fillText;let marks=[];
ctx.fillText=function(text,x,y,...args){marks.push({text,x,y});return originalText.call(this,text,x,y,...args);};
for(const preset of document.querySelectorAll('[data-thesis]')){
 marks=[];preset.click();const O=marks.find(p=>p.text==='O'),theta=marks.find(p=>p.text==='θ');
 check(O&&theta&&Math.hypot(O.x-theta.x,O.y-theta.y)>45,'vertex O separated from angle theta');
 check(preset.textContent.includes(L('Example:','Ejemplo:')),'clear preset name');
}
ctx.fillText=originalText;$('reset').click();

check(innerWidth<700||size.width>400,'larger desktop panels');
const originalPoints=points.map(p=>p.slice());
document.querySelector('[data-point="2"]').click();
source.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
check(Math.abs(points[2][0]-originalPoints[2][0]-.02)<1e-12,'selected handle moves by keyboard');
check(document.querySelector('[data-point="2"]').getAttribute('aria-pressed')==='true','selected handle identified');
check($('selected-point').textContent.includes(L('Selected: B','Selección: B')),'point selection readout');
const first=points.map(p=>p.slice()),before=sourceProjection.project(points[1]),rect=source.getBoundingClientRect();
const simulate=(type,x,y)=>source.dispatchEvent(new PointerEvent(type,{clientX:rect.left+x,clientY:rect.top+y,pointerId:42,button:0,bubbles:true,pointerType:'mouse'}));
const capture=source.setPointerCapture;source.setPointerCapture=()=>{};
simulate('pointerdown',before[0],before[1]);check(dragging&&active===1,'drag begins on handle');
const originalExtent=viewExtent,unit=sourceProjection.unit,shift=unit*.04;
simulate('pointermove',before[0]+shift,before[1]);
check(Math.abs(points[1][0]-first[1][0]-shift/unit)<1e-12,'drag follows pointer without view feedback');
check(viewExtent===originalExtent,'scale remains fixed during drag');
simulate('pointerup',before[0]+shift,before[1]);check(!dragging&&dragExtent===null,'drag ends and refits');
const frozen=JSON.stringify(points);simulate('pointerdown',2,2);check(!dragging&&JSON.stringify(points)===frozen,'empty canvas does not teleport a point');
source.setPointerCapture=capture;$('reset').click();
`,
'conformal-angle':`
const hName=L('Neighborhood h','Entorno h');
byId('neighborhood').value=.35;render();
check(PyConformalLab.rows().some(([name,value])=>name===hName&&value==='0.35'),'neighborhood record has one stable label and one current value');
check(PyConformalLab.report().includes(hName+': 0.35'),'report explains h without duplicating its live value in the label');
byId('neighborhood').value=.2;render();
check(PyConformalLab.rows().some(([name,value])=>name===hName&&value==='0.2'),'changing h preserves the parameter key for comparison');
check(document.querySelector('.study-question p').textContent.includes('z₀'),'question names the intersection actually shown');
byId('opening').value=60;byId('real').value=.5;byId('imag').value=.5;render();
check(Math.abs(lastState.scale-Math.sqrt(2))<1e-12,'derivative scale');
check(Math.abs(lastState.imageOpening-60)<1e-10,'opening preserved');
const gridPanel=window.plotPanel,gridPaths={source:[],image:[]},axisNames={source:[],image:[]};
window.plotPanel=(canvas,bounds)=>{
 const panel=gridPanel(canvas,bounds),line=panel.line,fill=panel.ctx.fillText;
 panel.line=(points,...args)=>{if(points.length===121)gridPaths[canvas.id].push(points);return line(points,...args);};
 panel.ctx.fillText=function(text,...args){axisNames[canvas.id].push(String(text));return fill.call(this,text,...args);};return panel;
};
for(const [name,point] of [['square',[.45,.3]],['exp',[.45,.3]],['rotation',[.45,.3]],['square',[0,0]]]){
 gridPaths.source=[];gridPaths.image=[];axisNames.source=[];axisNames.image=[];
 byId('map').value=name;byId('real').value=point[0];byId('imag').value=point[1];render();
 check(gridPaths.source.length>=4&&gridPaths.source.length===gridPaths.image.length,'both panels show the same sampled source grid '+JSON.stringify({name,source:gridPaths.source.length,image:gridPaths.image.length}));
 let curved=false;
 for(let j=0;j<gridPaths.source.length;j++){
  const source=gridPaths.source[j],image=gridPaths.image[j];
  for(let k=0;k<source.length;k++){
   const [x,y]=source[k],expected=name==='square'?[x*x-y*y,2*x*y]:name==='exp'?[Math.exp(x)*Math.cos(y),Math.exp(x)*Math.sin(y)]:[.5*x-Math.sqrt(3)/2*y,Math.sqrt(3)/2*x+.5*y];
   check(Math.hypot(image[k][0]-expected[0],image[k][1]-expected[1])<1e-12,'drawn image grid obeys the selected map');
  }
  const [a,m,b]=[image[0],image[60],image[120]],cross=(b[0]-a[0])*(m[1]-a[1])-(b[1]-a[1])*(m[0]-a[0]);
  if(Math.abs(cross)>1e-8)curved=true;
 }
 check(curved===(name!=='rotation'),'nonlinear grids bend and rotation grid remains straight');
 check(axisNames.source.includes('x')&&axisNames.source.includes('y')&&axisNames.image.includes('u')&&axisNames.image.includes('v'),'coordinate names distinguish z and w planes');
 for(const id of ['source','image'])check(axisNames[id].filter(value=>Number.isFinite(Number(value))).length>=3,'coordinate frame has numeric ticks');
}
window.plotPanel=gridPanel;byId('map').value='square';byId('real').value=.5;byId('imag').value=.5;render();
const originalPanel=window.plotPanel,arrows=[];
window.plotPanel=(canvas,bounds)=>{const panel=originalPanel(canvas,bounds),arrow=panel.arrow;panel.arrow=(a,b,color)=>{arrows.push({id:canvas.id,a,b});arrow(a,b,color);};return panel;};
render();check(arrows.length===4,'four tangent arrows');
for(const [j,arrow] of arrows.filter(a=>a.id==='image').entries()){
 const v=lastState.imageTangents[j],d=arrow.b.map((x,k)=>x-arrow.a[k]);
 check(Math.abs(d[0]*v[1]-d[1]*v[0])<1e-12&&d[0]*v[0]+d[1]*v[1]>0,'drawn image arrow follows analytic tangent');
}
arrows.length=0;byId('critical').click();
check(lastState.scale===0&&lastState.imageOpening===null,'critical tangent undefined');
check(arrows.length===2&&arrows.every(a=>a.id==='source'),'no misleading image arrows at critical point');
window.plotPanel=originalPanel;
let maxError=0;
for(const name of ['square','exp','rotation'])for(const z of [[.45,.3],[-.6,.2],[.01,-.02]]){
 byId('map').value=name;byId('real').value=z[0];byId('imag').value=z[1];render();
 for(let j=0;j<2;j++){
  const e=1e-6,T=lastState.tangents[j],a=maps[name].f(curvePoint(z,T,j,-e)),b=maps[name].f(curvePoint(z,T,j,e));
  const numeric=b.map((x,k)=>(x-a[k])/(2*e)),actual=lastState.imageTangents[j];
  maxError=Math.max(maxError,Math.hypot(numeric[0]-actual[0],numeric[1]-actual[1]));
 }
 check(Math.abs(lastState.imageOpening-lastState.opening)<1e-10,'ordinary tangent opening');
}
check(maxError<1e-8,'chain rule agrees with derivatives of actual mapped curves');
byId('map').value='exp';byId('critical').click();
check(lastState.scale===1&&Math.abs(lastState.imageOpening-60)<1e-10,'exp ordinary at zero');
byId('neighborhood').value=.03;render();
check(lastState.h===.03,'local neighborhood control');
check(Math.abs((lastState.extents[1][0]+lastState.extents[1][1])/2-lastState.w[0])<1e-12,'local view centered at image point');

const basePanel=window.plotPanel,drawn={source:[],image:[]},arcs={source:[],image:[]};
window.plotPanel=(canvas,bounds)=>{const panel=basePanel(canvas,bounds),fill=panel.ctx.fillText,arc=panel.ctx.arc;panel.ctx.fillText=function(text,...args){drawn[canvas.id].push(text);return fill.call(this,text,...args);};panel.ctx.arc=function(...args){arcs[canvas.id].push(args);return arc.apply(this,args);};return panel;};
for(const sign of [65,-65,0,150,-150]){
 drawn.source=[];drawn.image=[];arcs.source=[];arcs.image=[];
 byId('opening').value=sign;byId('map').value='square';byId('real').value=.45;byId('imag').value=.3;render();
 check(Math.abs(lastState.imageOpening-sign)<1e-10,'signed image opening');
 check(drawn.source.includes('θ')&&!drawn.source.includes('θ′'),'source theta label');
 check(drawn.image.includes('θ′')&&!drawn.image.includes('θ'),'image theta prime label');
 for(const id of ['source','image']){
  const sector=arcs[id].find(args=>args[2]>20);check(sector,'visible angle arc');
  check(sector[5]===(sign>=0),'arc follows signed direction');
 }
 check(byId('image-angle').textContent.includes(sign<0?L('clockwise (−)','horario (−)'):sign>0?L('counterclockwise (+)','antihorario (+)'):L('zero opening','apertura cero')),'signed image caption');
}
window.plotPanel=basePanel;byId('reset').click();
`,
'schwarz-christoffel-heat':`
const thermal=document.getElementById('thermal-workspace');
for(const id of ['source','image']){
 const plot=document.getElementById(id),scale=document.getElementById(id+'-scale');
 check(thermal.contains(scale)&&scale.closest('figure')===plot.closest('figure'),'scale belongs to its own thermal plot');
 const gap=scale.getBoundingClientRect().top-plot.getBoundingClientRect().bottom;
 check(gap>=0&&gap<=12,'scale immediately follows plot');
 const ctx=scale.getContext('2d'),density=scale.width/scale.clientWidth,left=32,right=scale.clientWidth-32;
 for(const [fraction,expected] of [[0,[36,83,166]],[.5,[238,243,223]],[1,[196,62,36]]]){
  const x=fraction===0?left+1:fraction===1?right-2:(left+right)/2,actual=[...ctx.getImageData(Math.round(x*density),36*density,1,1).data].slice(0,3);
  check(actual.every((v,i)=>Math.abs(v-expected[i])<4),'thermal scale keeps fixed physical colors '+JSON.stringify({actual,expected,fraction,width:scale.clientWidth,density}));
 }
}
for(const [button,value] of [['center',60],['corner',100]]){
 document.getElementById(button).click();
 check(document.getElementById('temperature-value').textContent===value.toFixed(3)+' °C','temperature readout follows reference case');
 check(['source-scale','image-scale'].every(id=>Number(document.getElementById(id).dataset.temperature)===value),'both scale markers follow the same temperature');
}
const originalScale=paintTemperatureScale,scalePaints=[];
let thermalExport;
try{paintTemperatureScale=(ctx,w,T,top)=>{scalePaints.push({canvas:ctx.canvas,T});return originalScale(ctx,w,T,top);};thermalExport=PyConformalCase.figure();}finally{paintTemperatureScale=originalScale;}
check(thermalExport.length===1&&thermalExport[0].width>thermalExport[0].height,'paired thermal figure exports as one undistorted composition');
check(scalePaints.filter(p=>p.canvas===thermalExport[0]&&p.T===100).length===2,'PNG composition contains both temperature scales');
check(PyConformalLab.report().includes('20–100 °C'),'study report retains the fixed scale');
if(innerWidth<=760){const panel=document.querySelector('.parameter-controls');check(panel.scrollHeight<=panel.clientHeight+1,'thermal controls avoid nested scrolling');}
document.querySelector('[data-lab=reset]').click();
$('center').click();check(Math.abs(state.T-60)<1e-10,'center temperature');$('corner').click();check(state.T===100,'hot corner');set(-1,0);check(state.T===20,'cold corner');$('reset').click();check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');const c=$('image').getContext('2d'),fill=c.fillText;let labels=[];c.fillText=function(t,x,y,...args){labels.push({t,x,y});return fill.call(this,t,x,y,...args);};$('corner').click();c.fillText=fill;const P=labels.find(p=>p.t==='P′'),hot=labels.find(p=>p.t==='100 °C');check(P&&hot&&Math.hypot(P.x-hot.x,P.y-hot.y)>20,'corner temperature and selected point separated');$('reset').click();`,
'peirce-atlas':`let err=0;for(const [lon,lat,x,y] of data.references){const q=PeirceMap.project(lon,lat);err=Math.max(err,Math.abs(q[0]-x),Math.abs(q[1]-y));}check(err<1e-9,'generated reference coordinates');const selected=lastState.point.slice();for(const button of document.querySelectorAll('[data-view]')){button.click();check(lastState.point.every((v,i)=>v===selected[i]),'view preserves P');}check(lastState.copies===9,'nine tile copies');$('south').click();check(lastState.relative===1&&lastState.point[0]===1&&lastState.point[1]===-1,'south pole');$('north').click();check(lastState.point.every(v=>v===0),'north pole');$('cut').click();check(!Number.isFinite(lastState.relative),'singular cut');select(-11.22,-43.30);document.querySelector('[data-view="mosaic"]').click();$('grid').checked=false;render();check(document.querySelector('.example-guide ol').children.length===3,'three practical reading steps');check(document.querySelector('.example-route'),'model and reproduction route');for(const input of document.querySelectorAll('input[type="range"]'))check(input.closest('label').querySelector('.control-live'),'visible slider value');$('longitude').value='';render();check($('status').textContent.includes(L('Enter longitude','Introduce longitud')),'empty geographic input explained');$('north').click();check(lastState.lon===0&&lastState.lat===90,'geographic selection recovers');document.querySelector('[data-view="scale"]').click();check(!$('scale-key').hidden,'scale legend shown in scale mode');document.querySelector('[data-view="mosaic"]').click();check($('scale-key').hidden,'scale legend hidden in imagery mode');select(-20.08,9.62);$('grid').checked=true;render();`,

};
(async()=>{try{
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port+'/';
let endpoint;for(let i=0;i<300;i++){const match=stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(match){endpoint=match[1];break;}if(child.exitCode!==null)break;await sleep(100);}if(!endpoint)throw Error('Chromium did not expose DevTools: '+stderr.slice(-4000));
const url=new URL(endpoint),pages=await(await fetch('http://'+url.host+'/json/list')).json();ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
let id=0,pending=new Map(),errors=[],remote=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''));else if(m.method==='Network.requestWillBeSent'){const u=m.params.request.url;if(/^https?:/.test(u)&&new URL(u).origin!==new URL(base).origin)remote.push(u);}};
function call(method,params={}){return new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(Error('CDP timeout '+method));},25000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}));});}
await call('Page.enable');await call('Runtime.enable');await call('Network.enable');
await call('Page.addScriptToEvaluateOnNewDocument',{source:"window.__policyEvents=[];addEventListener('securitypolicyviolation',e=>window.__policyEvents.push(e.violatedDirective));"});
for(const language of ['es','en'])for(const name of (process.env.SITE_LANGUAGE_NAV_ONLY?[]:Object.keys(tests).filter(name=>!process.env.SITE_BROWSER_CASES||process.env.SITE_BROWSER_CASES.split(',').includes(name))))for(const width of [1440,430]){
await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:['landing-reduced','gallery-reduced'].includes(name)?'reduce':'no-preference'}]});errors=[];remote=[];await call('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false});await call('Page.navigate',{url:new URL((language==='es'?'es/':'')+(routeMap[name]||'examples/'+name+'.html')+'?lang='+language,base).href});
let ready=false;for(let i=0;i<100;i++){const r=await call('Runtime.evaluate',{expression:"document.readyState==='complete' && [...document.images].filter(i=>i.loading!=='lazy').every(i=>i.complete&&i.naturalWidth>0)",returnByValue:true});if(r.result.value){ready=true;break;}await sleep(100);}if(!ready)throw Error(name+' did not load');await sleep(100);
const expression=`(async()=>{const L=(en,es)=>document.documentElement.lang==='es'?es:en;const check=(b,m)=>{if(!b)throw Error(m)};try{${tests[name]}check(document.body.classList.contains('page-example')||[...document.querySelectorAll('header nav a')].some(a=>new URL(a.href).pathname.endsWith('/docs/explore.html')),'Learn opens the browser-first route');check(document.querySelector('.language-picker a:first-child').lang==='en','English first');const pageFooter=document.querySelector('body>.site-footer'),pageMain=document.querySelector('body>main');check(pageFooter&&pageMain&&!pageMain.contains(pageFooter),'page footer is outside and after main content');check(Boolean(pageMain.compareDocumentPosition(pageFooter)&Node.DOCUMENT_POSITION_FOLLOWING),'footer follows every main section');const sharedHeader=document.querySelector('body>.site-header,body.page-landing>header');if(sharedHeader){const box=sharedHeader.getBoundingClientRect();check(Math.abs(box.left)<1&&Math.abs(box.right-document.documentElement.clientWidth)<2,'header fills the viewport width');}if(document.body.classList.contains('page-document')){check(document.querySelector('main>.page-intro h1'),'shared introduction');check(document.querySelector('.page-intro .gallery-intro-art'),'schematic introduction preview');}const picker=document.querySelector('.language-picker').getBoundingClientRect(),heading=document.querySelector('h1').getBoundingClientRect();check(picker.bottom<=heading.top+1,'language selector above the page title');check(picker.right>innerWidth*.7,'language selector aligned to the right');if(document.body.classList.contains('page-example')){check(document.querySelector('.case-purpose strong'),'concrete purpose for this case');check(!document.querySelector('.case-audience'),'case introduction open to the general public');check(document.querySelector('.case-kicker'),'highlighted introduction retained');
const workspace=document.querySelector('.interactive-workspace'),parameters=workspace.querySelector('.parameter-controls'),visual=workspace.querySelector('.visual-stage');
check(workspace&&parameters&&visual,'controls beside their visual result');
check(window.PyConformalLab,'portable case tools initialized');
check(document.querySelectorAll('.related-experiments .related-grid a').length===2,'two connected next questions');
for(const [w,h] of [[1,1],[3,2],[2,3],[1,20]]){const size=PyConformalLab.figureLayout(w,h);check(Math.abs(size.width/size.height-w/h)<1e-12&&size.width<=1028+1e-9&&size.height<=680+1e-9,'export preserves plot proportions');}

const lab=PyConformalLab,record=lab.capture();lab.validate(record);
const breadcrumb=document.querySelector('.example-breadcrumb');
check(breadcrumb&&breadcrumb.querySelector('a[href="../index.html"]')&&breadcrumb.querySelector('a[href="index.html"]'),'consistent Home and Gallery routes in every example');
check(breadcrumb.querySelector('[aria-current=page]')&&document.querySelector('.case-purpose'),'current case and purpose stay explicit');
check(document.querySelector('.study-question p').textContent.length<150,'first question stays concise');

const axesByCase={
 'group-p':{source:['x','y'],'rotation-view':['u','v'],'reflection-view':['u','v'],'dilation-view':['u','v']},
 'conformal-angle':{source:['x','y'],image:['u','v']},'square-map':{source:['x','y'],image:['u','v']},
 'object-reveal':{source:['x','y'],image:['u','v']},'disk-to-halfplane':{disk:['x','y'],'half-plane':['u','v']},
 'exponential-map':{source:['x','y'],image:['u','v']},'schwarz-christoffel-square':{source:['x','y'],image:['u','v']},
 'schwarz-christoffel-heat':{source:['x','y'],image:['u','v']},'mobius-lab':{source:['x','y'],image:['u','v']},
 'lunar-thesis-interactive':{source:['x','y'],image:['u','v']},'riemann-torus':{chart:['u','v']},
 'coplanar-waveguide':{section:['x/a','y/a']},'coplanar-sensor':{section:['x/b','y/b']},
 'sensor-sensitivity':{sweep:['C (pF)',L('Gap g (mm)','Separación g (mm)')]}
};
const caseName=record.case,axisText={},trace={},restoreDrawing=[];
for(const canvas of visual.querySelectorAll('canvas')){
 const ctx=canvas.getContext('2d');
 for(const method of ['fillText','lineTo']){
  const descriptor=Object.getOwnPropertyDescriptor(ctx,method),original=ctx[method];
  ctx[method]=function(...args){if(method==='fillText')(axisText[canvas.id]??=[]).push(String(args[0]));else(trace[canvas.id]??=[]).push(args.slice(0,2));return original.apply(this,args);};
  restoreDrawing.push(()=>descriptor?Object.defineProperty(ctx,method,descriptor):delete ctx[method]);
 }
}
try{
 for(const event of ['input','change'])workspace.querySelector('input,select').dispatchEvent(new Event(event,{bubbles:true}));
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
}finally{restoreDrawing.forEach(restore=>restore());}
for(const [id,names] of Object.entries(axesByCase[caseName]||{}))for(const label of names)check(axisText[id]?.includes(label),'drawn coordinate label '+label+' on '+id);
if(caseName==='object-reveal'){
 const q=[1.25,-.8],w=[Math.log(Math.hypot(...q)),Math.atan2(q[1],q[0])];
 for(const [id,point,index] of [['source',q,0],['image',w,1]]){
  const expected=views[index](point);check(trace[id].some(p=>Math.hypot(p[0]-expected[0],p[1]-expected[1])<1e-8),'drawn grid sample follows the principal logarithm in '+id);
 }
}
if(caseName==='peirce-atlas')check(document.getElementById('readout').textContent.includes('°'),'map coordinates remain geographic with angular units');

const rowNames=lab.rows(record).map(([name])=>name);
check(new Set(rowNames).size===rowNames.length,'record fields have distinct names for reliable A/B comparison');
check(!rowNames.some(name=>['readout','status','tangent-values','source-angle','image-angle','dimensions','location','explanation','lift','period-note','pair','image-value','m0','m1','m2','m3'].includes(name)),'exported readings use explanatory labels rather than element identifiers');

const visiblePlots=[...visual.querySelectorAll('canvas')].filter(c=>c.width&&c.height&&!c.closest('[hidden]')&&c.getClientRects().length);
const paintedSources=[],paintedText=[],proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fillText;
let exported;
try{
 proto.drawImage=function(source,...args){paintedSources.push(source);return draw.call(this,source,...args);};
 proto.fillText=function(value,x,y,...args){paintedText.push({text:String(value),x,y,canvas:this.canvas});return fill.call(this,value,x,y,...args);};
 exported=lab.composeFigure();
}finally{proto.drawImage=draw;proto.fillText=fill;}
if(location.pathname.includes('sensor-sensitivity'))check(paintedSources.some(canvas=>canvas instanceof HTMLCanvasElement&&!canvas.isConnected&&canvas.width>=2000),'sensitivity PNG retains its high-resolution curve adapter');else check(visiblePlots.filter(canvas=>!canvas.classList.contains('temperature-scale')).every(canvas=>paintedSources.includes(canvas)),'PNG contains every visible plot, including custom thermal composition');
const outputText=paintedText.filter(item=>item.canvas===exported),joined=outputText.map(item=>item.text).join(' ');
check(exported.width===2200&&exported.height>0,'printable PNG resolution');
if(location.pathname.includes('schwarz-christoffel-heat'))check(paintedText.filter(item=>item.text==='20 °C').length>=2&&paintedText.filter(item=>item.text==='100 °C').length>=2,'thermal PNG preserves both complete temperature scales');
check(outputText.every(item=>item.y*2<exported.height-10),'PNG captions and legends are not clipped');
for(const node of document.querySelectorAll('.tangent-key span,.visual-stage>.legend span,.diagram-key span,.guide-limit')){
 if(node.closest('[hidden]')||!node.getClientRects().length)continue;
 const words=node.textContent.replace(/\\s+/g,' ').trim();
 check(joined.includes(words),'visible explanatory legend retained in PNG: '+words);
}
if(document.getElementById('scale-key')){
 const oldView=document.querySelector('[data-view][aria-pressed=true]');document.querySelector('[data-view=scale]').click();
 const scaleImage=lab.composeFigure(),pixels=scaleImage.getContext('2d');
 let purple=false,yellow=false;
 for(let y=0;y<scaleImage.height;y+=4){const left=pixels.getImageData(76,y,1,1).data,right=pixels.getImageData(1068,y,1,1).data;
  if(left[0]>50&&left[0]<90&&left[1]<20&&left[2]>60)purple=true;
  if(right[0]>240&&right[1]>210&&right[2]<70)yellow=true;
 }
 check(purple&&yellow,'logarithmic scale color bar survives PNG export');
 oldView.click();
}

check(JSON.parse(new URL(lab.caseURL(record)).searchParams.get('case')).case===record.case,'share link encodes case');
const invalid=JSON.parse(JSON.stringify(record));invalid.case='unrelated';let rejected=false;try{lab.validate(invalid)}catch{rejected=true}check(rejected,'wrong case rejected');
if(document.querySelector('.example-guide'))check(document.querySelector('.example-guide').getBoundingClientRect().top>workspace.getBoundingClientRect().top,'experiment precedes detailed guide');
const swatch=document.getElementById('design');if(swatch)check(getComputedStyle(swatch).color!=='rgb(255, 255, 255)','design action text is legible');
const onlyB=lab.report();check(onlyB.includes(document.querySelector('.study-question p').textContent.trim())&&onlyB.includes(lab.caseURL(lab.capture())),'report includes question and reproducible current case');
check(!onlyB.includes(document.documentElement.lang==='es'?'Caso A guardado':'Kept case A'),'report does not invent a saved A');
check(document.querySelector('[data-lab=report]'),'report download action available');
document.querySelector('[data-lab=save]').click();document.querySelector('[data-lab=compare]').click();check(document.querySelector('.lab-comparison table'),'A/B comparison appears');
const edited=workspace.querySelector('input[type=number],input[type=range]'),beforeEdit=edited.value;
const step=Number(edited.step)||1,up=Number(beforeEdit)+step;
edited.value=up<=Number(edited.max)?up:Number(beforeEdit)-step;edited.dispatchEvent(new Event('input',{bubbles:true}));
await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
const labelCopy=edited.closest('label').cloneNode(true);labelCopy.querySelectorAll('input,select,output,.control-value').forEach(e=>e.remove());
const row=[...document.querySelectorAll('.lab-comparison tbody tr')].find(r=>r.firstChild.textContent===labelCopy.textContent.replace(/\\s+/g,' ').trim());
check(row&&row.children[2].textContent===edited.value&&row.dataset.changed==='true','B updates without another comparison click');
check(row.children[3].textContent!=='—','numeric change is shown');
const report=lab.report(),savedURL=lab.caseURL(record),currentURL=lab.caseURL(lab.capture());
check(report.includes(savedURL)&&report.includes(currentURL)&&savedURL!==currentURL,'report preserves both reproducible A and current B');
check(report.includes(document.documentElement.lang==='es'?'Cambios B − A':'Changes B − A'),'report includes scalar comparison');
const code=document.querySelector('.lab-python code').textContent.trim();if(code)check(report.includes(code),'report Python agrees with current B');
const expectedCheck=document.querySelector('.study-evidence p').textContent.trim();check(report.includes(expectedCheck),'report retains model checkpoint');
if(edited.type==='number'){const temporary=edited.value;edited.value='';let badReport=false;try{lab.report()}catch{badReport=true}check(badReport,'invalid inputs cannot produce a stale report');let badFigure=false;try{lab.composeFigure()}catch{badFigure=true}check(badFigure,'invalid inputs cannot export a stale PNG');edited.value=temporary;}

const otherLanguage=[...document.querySelectorAll('.language-picker a')].find(a=>a.lang!==document.documentElement.lang);
const linked=JSON.parse(new URL(otherLanguage.href).searchParams.get('case'));
check(linked.inputs[edited.id]===edited.value,'language link retains current edits');
const malformed=JSON.parse(JSON.stringify(lab.capture()));malformed.inputs[edited.id]='0x1';let badNumericRejected=false;try{lab.validate(malformed)}catch{badNumericRejected=true}check(badNumericRejected,'non-native numeric strings rejected');
document.querySelector('[data-lab=restore]').click();check(edited.value===beforeEdit,'saved A restored after live comparison');

check(getComputedStyle(document.querySelector('.case-purpose p:last-child')).maxWidth==='none','case introduction uses the available panel width');
if(innerWidth>760){
 scrollTo(0,0);
 const first=visual.querySelector('figure').getBoundingClientRect(),toolbar=parameters.getBoundingClientRect(),frame=workspace.getBoundingClientRect();
 check(toolbar.bottom<=first.top&&first.top-toolbar.bottom<=20,'controls immediately precede the full-width plots');
 check(visual.getBoundingClientRect().width>=frame.width-2,'plots use the full workspace width');
 check(parameters.scrollHeight<=parameters.clientHeight+1,'desktop controls have no internal scrolling');
}
for(const key of document.querySelectorAll('.tangent-key,.legend,.diagram-key,.temperature-scale'))check(visual.contains(key),'figure legend belongs to the visual stage');

check(!document.querySelector('details,summary'),'explanations are visible subtitles');
for(const element of document.querySelectorAll('input,select,button'))check(workspace.contains(element)||element.closest('.lab-tools'),'parameter control belongs to the visual workspace');
check(innerWidth>760?getComputedStyle(parameters).position==='static':getComputedStyle(parameters).position==='sticky','controls follow the intended workspace layout');
if(innerWidth<=760){
 const toggle=parameters.querySelector('.mobile-controls-toggle');
 check(toggle.getAttribute('aria-expanded')==='false','mobile opens with compact controls');
 toggle.click();check(toggle.getAttribute('aria-expanded')==='true'&&parameters.scrollHeight<=parameters.clientHeight+1,'expanded mobile controls have no internal scrolling');
 toggle.click();
 const height=parameters.getBoundingClientRect().height;for(const canvas of [visual.querySelector('canvas'),[...visual.querySelectorAll('canvas')].at(-1)]){
 scrollTo(0,canvas.getBoundingClientRect().top+scrollY-height-12);
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const r=parameters.getBoundingClientRect(),c=canvas.getBoundingClientRect();
 check(r.top>=-1&&r.bottom<innerHeight,'controls visible while inspecting the canvas '+JSON.stringify({top:r.top,bottom:r.bottom,canvas:c.top,scrollY}));
 check(c.top>=r.bottom-2&&c.top<innerHeight,'canvas visible beside the pinned controls');
 }scrollTo(0,0);
}
}check(document.documentElement.scrollWidth<=innerWidth+1,'horizontal page overflow');check(window.__policyEvents.length===0,'unexpected CSP violation '+window.__policyEvents);for(const m of document.querySelectorAll('math')){if(m.closest('[hidden]'))continue;check(m.getBoundingClientRect().height>0,'invisible mathematics');}return 'passed';}catch(e){return e.stack;}})()`;
const result=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.result.value!=='passed'||errors.length||remote.length)throw Error(name+' '+width+': '+result.result.value+' '+errors.join(';')+' remote resources '+remote.join(';'));
if(process.env.SITE_SCREENSHOTS&&name==='gallery'){await call('Runtime.evaluate',{expression:"Promise.all([...document.images].map(i=>{i.loading='eager';return i.complete?Promise.resolve():new Promise((r,j)=>{i.onload=r;i.onerror=()=>j(Error('gallery image failed'));});}))",awaitPromise:true});}
if(process.env.SITE_SCREENSHOTS){const dir=path.resolve(process.env.SITE_SCREENSHOTS);fs.mkdirSync(dir,{recursive:true});const metrics=await call('Page.getLayoutMetrics'),height=Math.min(Math.ceil(metrics.cssContentSize.height),5000),shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});fs.writeFileSync(path.join(dir,language+'-'+name+'-'+width+'.png'),Buffer.from(shot.data,'base64'));}
if(process.env.SITE_SCREENSHOTS){const focus=await call('Runtime.evaluate',{expression:"(()=>{const g=document.querySelector('.interactive-workspace')||document.querySelector('.example-guide');if(!g)return null;const r=g.getBoundingClientRect();return {y:Math.max(0,r.top+scrollY-8),height:Math.min(1500,document.documentElement.scrollHeight-r.top-scrollY)};})()",returnByValue:true});if(focus.result.value){const {y,height}=focus.result.value,shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y,width,height,scale:1}});fs.writeFileSync(path.join(path.resolve(process.env.SITE_SCREENSHOTS),language+'-'+name+'-'+width+'-focus.png'),Buffer.from(shot.data,'base64'));}}
if(process.env.SITE_SCREENSHOTS){const region=await call('Runtime.evaluate',{expression:"(()=>{const e=document.querySelector('.project-credit')?.closest('footer');if(!e)return null;const r=e.getBoundingClientRect();return {x:0,y:Math.max(0,r.top+scrollY-12),width:innerWidth,height:Math.min(280,r.height+24)};})()",returnByValue:true});if(region.result.value){const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{...region.result.value,scale:1}});fs.writeFileSync(path.join(path.resolve(process.env.SITE_SCREENSHOTS),language+'-'+name+'-'+width+'-footer.png'),Buffer.from(shot.data,'base64'));}}
console.log(language,name,width,'passed');
}

async function navigateLanguage(relative, language, suffix) {
  await call('Page.navigate',{url:new URL(relative,base).href});
  for(let i=0;i<150;i++){
    try {
      const r=await call('Runtime.evaluate',{expression:`document.readyState==='complete' && document.documentElement.lang===${JSON.stringify(language)} && location.pathname.endsWith(${JSON.stringify(suffix)})`,returnByValue:true});
      if(r.result.value)return;
    } catch(error) {
      // The old document can disappear between Page.navigate and this read.
      // Retry only that transient context loss; assertions still run on the destination.
      if(!/Inspected target navigated or closed|Execution context was destroyed|Cannot find context with specified id/.test(String(error)))throw error;
    }
    await sleep(80);
  }
  throw Error('Language navigation did not settle: '+relative);
}
async function assertLanguage(expression, message){
  const result=await call('Runtime.evaluate',{expression,returnByValue:true});
  if(!result.result.value)throw Error(message);
}

// A breakpoint transition must preserve the experiment while adapting its controls.
await call('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
await navigateLanguage('es/examples/schwarz-christoffel-square.html?lang=es','es','/es/examples/schwarz-christoffel-square.html');
await assertLanguage("Boolean(window.PyConformalLab)",'SC study initialized for resize');
const resizeRecord=await call('Runtime.evaluate',{expression:"JSON.stringify(PyConformalLab.capture())",returnByValue:true});
for(const width of [430,1280]){
 await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
 const expanded=width>760;
 let settled=false;
 for(let i=0;i<50;i++){
  const result=await call('Runtime.evaluate',{expression:`document.querySelector('.mobile-controls-toggle').getAttribute('aria-expanded')===${JSON.stringify(String(expanded))}`,returnByValue:true});
  if(result.result.value){settled=true;break;}await sleep(40);
 }
 if(!settled)throw Error('Controls did not adapt at '+width);
 const actual=await call('Runtime.evaluate',{expression:"JSON.stringify(PyConformalLab.capture())",returnByValue:true});
 if(actual.result.value!==resizeRecord.result.value)throw Error('Resizing changed the selected SC case');
}
console.log('Responsive controls preserve the selected case across breakpoints');

for(const language of ['en','es'])for(const name of ['group-p','riemann-torus','schwarz-christoffel-square','peirce-atlas','lunar-thesis-interactive','sensor-sensitivity','mobius-lab','schwarz-christoffel-heat']){
 const route=(language==='es'?'es/':'')+'examples/'+name+'.html?lang='+language;
 await call('Page.navigate',{url:base+route});
 for(let i=0;i<100;i++){const r=await call('Runtime.evaluate',{expression:`document.readyState==='complete' && Boolean(window.PyConformalLab) && PyConformalLab.capture().case===${JSON.stringify(name)} && document.documentElement.lang===${JSON.stringify(language)}`,returnByValue:true});if(r.result.value)break;await sleep(60);}
 const prepared=await call('Runtime.evaluate',{expression:`(()=>{
  const slug=PyConformalLab.capture().case;
  if(slug==='group-p')document.querySelector('.visual-stage canvas').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  if(slug==='riemann-torus'){document.getElementById('period-real').click();document.getElementById('period-imag').click();}
  if(slug==='schwarz-christoffel-square'){document.getElementById('electrostatics').click();document.querySelector('[data-prevertex="inf"]').click();}
  if(slug==='peirce-atlas')document.querySelector('[data-view="scale"]').click();
  if(slug==='lunar-thesis-interactive')document.querySelector('[data-map="log"]').click();
  if(slug==='schwarz-christoffel-heat')document.getElementById('corner').click();
  if(slug==='sensor-sensitivity'){document.getElementById('width').value=2;document.getElementById('width').dispatchEvent(new Event('input',{bubbles:true}));}
  const record=PyConformalLab.capture();return {record,url:PyConformalLab.caseURL(record)};
 })()`,returnByValue:true});
 const expected=prepared.result.value;await call('Page.navigate',{url:expected.url});
 for(let i=0;i<100;i++){const r=await call('Runtime.evaluate',{expression:`document.readyState==='complete' && location.href===${JSON.stringify(expected.url)} && Boolean(window.PyConformalLab)`,returnByValue:true});if(r.result.value)break;await sleep(60);}
 const restored=await call('Runtime.evaluate',{expression:"PyConformalLab.capture()",returnByValue:true});
 if(JSON.stringify(restored.result.value)!==JSON.stringify(expected.record))throw Error(name+' shared case did not round-trip');
 console.log(language+' '+name+' shared state restored');
 const switched=await call('Runtime.evaluate',{expression:`(()=>{
 const input=document.querySelector('.parameter-controls input[type=number],.parameter-controls input[type=range]');
 const step=Number(input.step)||1,up=Number(input.value)+step;
 input.value=up<=Number(input.max)?up:Number(input.value)-step;input.dispatchEvent(new Event('input',{bubbles:true}));
 const record=PyConformalLab.capture();[...document.querySelectorAll('.language-picker a')].find(a=>a.lang!==document.documentElement.lang).click();return record;
 })()`,returnByValue:true});
 const other=language==='en'?'es':'en';
 for(let i=0;i<100;i++){const r=await call('Runtime.evaluate',{expression:`document.readyState==='complete' && document.documentElement.lang===${JSON.stringify(other)} && Boolean(window.PyConformalLab)`,returnByValue:true});if(r.result.value)break;await sleep(60);}
 const languageRecord=await call('Runtime.evaluate',{expression:"PyConformalLab.capture()",returnByValue:true});
 if(JSON.stringify(languageRecord.result.value)!==JSON.stringify(switched.result.value))throw Error(name+' language switch lost current inputs');
 console.log(language+' '+name+' current state retained across language switch');

}


await navigateLanguage('es/examples/index.html?lang=es&q=Mobius&topic=shapes','es','/es/examples/index.html');
await assertLanguage("document.querySelectorAll('.discovery-card:not([hidden])').length===1 && document.getElementById('experiment-query').value==='Mobius'",'search restored from URL');
await call('Runtime.evaluate',{expression:"document.querySelector('.language-picker a[lang=en]').click()"});
for(let i=0;i<100;i++){const r=await call('Runtime.evaluate',{expression:"document.readyState==='complete' && document.documentElement.lang==='en'",returnByValue:true});if(r.result.value)break;await sleep(60);}
await assertLanguage("document.getElementById('experiment-query').value==='Mobius' && document.getElementById('experiment-topic').value==='shapes' && document.querySelectorAll('.discovery-card:not([hidden])').length===1",'language switch retains gallery filters');
console.log('Gallery search and topic retained across language switch');
await call('Runtime.evaluate',{expression:"localStorage.removeItem('pyconformal-language')"});
await navigateLanguage('index.html#cite','en','/index.html');
await assertLanguage("document.querySelector('.language-picker a:first-child').lang==='en'",'English first in the selector');
await assertLanguage("document.querySelector('.language-picker a[lang=es]').getAttribute('href').endsWith('?lang=es#cite')",'language switch preserves fragment');
await call('Runtime.evaluate',{expression:"document.querySelector('.language-picker a[lang=es]').click()"});
for(let i=0;i<100;i++){const r=await call('Runtime.evaluate',{expression:"document.readyState==='complete'&&document.documentElement.lang==='es'&&location.pathname.endsWith('/es/index.html')",returnByValue:true});if(r.result.value)break;await sleep(80);}
await assertLanguage("document.documentElement.lang==='es' && localStorage.getItem('pyconformal-language')==='es' && location.hash==='#cite'",'native switch to Spanish stores preference and fragment');
await navigateLanguage('es/examples/index.html','es','/es/examples/index.html');
await assertLanguage("document.querySelectorAll('.discovery-card').length===18",'preference survives navigating to another page');
await navigateLanguage('examples/index.html?lang=en','en','/examples/index.html');
await assertLanguage("localStorage.getItem('pyconformal-language')==='en'",'explicit English choice overrides saved Spanish');
await call('Emulation.setScriptExecutionDisabled',{value:true});
await navigateLanguage('es/docs/notation.html','es','/es/docs/notation.html');
await assertLanguage("document.querySelector('math') && document.querySelector('.language-picker a[lang=en]').getAttribute('href').includes('docs/notation.html')",'Spanish content, mathematics and native selector work without JavaScript');
await navigateLanguage('examples/index.html','en','/examples/index.html');
await assertLanguage("document.querySelectorAll('.discovery-card svg').length===18 && document.querySelector('h1').textContent.includes('discover')",'English gallery and previews work without JavaScript');
await assertLanguage("document.getElementById('gallery-search').hidden && [...document.querySelectorAll('.discovery-card')].every(c=>!c.hidden)",'all cases remain available without JavaScript');
await call('Emulation.setScriptExecutionDisabled',{value:false});
const storageBlock=await call('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(window,'localStorage',{get(){throw Error('storage blocked for test')}});"});
errors=[];
await navigateLanguage('examples/index.html','en','/examples/index.html');
await assertLanguage("document.querySelector('.language-picker a[lang=es]')!==null",'selector works with storage denied');
await navigateLanguage('examples/index.html?lang=es','es','/es/examples/index.html');
if(errors.length)throw Error('Storage fallback failed: '+errors.join(';'));
await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:storageBlock.identifier});
console.log('Language navigation: default, native paths, fragment, explicit override, no JavaScript and blocked storage passed');
await call('Runtime.evaluate',{expression:"const blocked=document.createElement('script');blocked.textContent='window.__injected=true';document.body.append(blocked);"});await sleep(100);
let result=await call('Runtime.evaluate',{expression:"window.__injected!==true && window.__policyEvents.some(d=>d.startsWith('script-src'))",returnByValue:true});if(!result.result.value)throw Error('Inline script policy did not block execution.');
await call('Runtime.evaluate',{expression:"fetch('https://example.invalid/should-not-be-sent').catch(()=>{});"});await sleep(100);result=await call('Runtime.evaluate',{expression:"window.__policyEvents.includes('connect-src')",returnByValue:true});if(!result.result.value)throw Error('Connection policy did not block the request.');
console.log('CSP probes: inline execution and outbound connections blocked');
try{await call('Browser.close');}catch{}
}catch(e){console.error(e.stack);process.exitCode=1;}finally{ws?.close();child.kill();server.close();await sleep(300);if(path.dirname(path.resolve(profile))===path.resolve(os.tmpdir())&&path.basename(profile).startsWith('pyconformal-check-')){try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3});}catch{}}}})();
