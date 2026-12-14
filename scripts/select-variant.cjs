/* Keep the static HTML fallback consistent with the deployment's data selection. */
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {JSDOM}=require('jsdom');
const root=path.join(__dirname,'..');
const mode=process.argv[2];
if(!['groom','bride','common'].includes(mode))throw new Error('Use: node scripts/select-variant.cjs groom|bride|common');
const scope={window:{WEDDING_VARIANT:mode}};
vm.runInNewContext(fs.readFileSync(path.join(root,'content.js'),'utf8'),scope);
const config=scope.window.WEDDING;
const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{runScripts:'outside-only'});
const d=dom.window.document,$=selector=>d.querySelector(selector);
const escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const [first,second]=config.nameOrder.map(role=>config.couple[role]),label=`${first} संग ${second}`;
d.title=`${label} · शुभ विवाह का स्नेहिल आमंत्रण`;
$('meta[name="description"]').content=`${label} के शुभ विवाह में आपका स्नेहिल आमंत्रण। 10 फ़रवरी 2027, शिवप्रिया फार्म्स, देहरादून।`;
$('.initial-names').innerHTML=`${first} <span>संग</span> ${second}`;
$('.intro-welcome h1').innerHTML=`<span>${first}</span><em>संग</em><span>${second}</span>`;
$('#formal-heading').textContent=label;
$('.closing-section h2').innerHTML=`${first} <em>संग</em> ${second}`;
const people=config.nameOrder.map(side=>$(`[data-person="${side}"]`)),join=$('.formal-join');
$('.formal-couple').replaceChildren(people[0],join,people[1]);
$('#water-tap').setAttribute('aria-label',`${label} का निमंत्रण खोलने के लिए जल पर स्पर्श करें`);
$('.brand').setAttribute('aria-label',`${label}, आरंभ पर लौटें`);
for(const img of d.querySelectorAll('.couple-logo,.compact-logo'))img.alt=`${first} और ${second} का लोगो`;
$('.formal-blessing').textContent=config.invitationText.blessing;
$('.closing-host').textContent=config.invitationText.closingHost;
$('.family-devotion').textContent=config.invitationText.devotion||'';
$('.family-devotion').hidden=!config.invitationText.devotion;
for(const side of ['groom','bride']){
  const family=config.families[side],grandparents=family.grandparents||[];
  $(`[data-family-extra="${side}"]`).innerHTML=
    (grandparents.length?`<p class="formal-grandparents" id="formal-${side}-grandparents">${side==='groom'?'सुपौत्र':'सुपौत्री'} — ${grandparents.map(p=>`${p.deceased?'स्व. ':''}${escape(p.name)}`).join(' एवं ')}</p>`:'')+
    (family.ancestralHome?`<p class="formal-roots" id="formal-${side}-roots">${escape(family.ancestralHome)}</p>`:'')+
    (family.residenceAddress?`<p class="formal-residence" id="formal-${side}-residence">${escape(family.residenceAddress)}</p>`:'');
}
let slot=$('#family-selector-slot');
if(!slot){slot=d.createElement('div');slot.id='family-selector-slot';$('#celebration-timeline').before(slot);}
slot.innerHTML=mode==='common'?'<div class="side-selector" role="group" aria-label="परिवार के समारोह चुनें"><button type="button" data-side="bride" aria-pressed="true">हिमांशी के समारोह</button><button type="button" data-side="groom" aria-pressed="false">शुभम के समारोह</button></div>':'';
fs.writeFileSync(path.join(root,'variant.js'),`/* Deployment variant: ${mode}. */\nwindow.WEDDING_VARIANT = '${mode}';\n`);
fs.writeFileSync(path.join(root,'index.html'),dom.serialize()+'\n');
dom.window.close();
console.log(`Prepared ${mode} invitation: ${label}`);
