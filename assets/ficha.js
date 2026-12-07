/* Render das fichas de NPC. Cada página define const FICHA antes de carregar este arquivo. */
const $=id=>document.getElementById(id);
const GRAUS=['Destreinado','Treinado','Expert','Mestre','Lendário'];
const att=Object.fromEntries(FICHA.atributos.map(a=>[a.id,a]));
const mod=v=>Math.floor(v/10);
const sg=n=>(n>=0?'+':'')+n;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

document.title=FICHA.nome+' · Ficha de Avalon';
$('banner').textContent=FICHA.titulo;
$('nome').textContent=FICHA.nome;
$('epiteto').textContent=[FICHA.raca,FICHA.origem,'Nível '+FICHA.nivel].filter(Boolean).join(' · ');
if(FICHA.imagem){ const pt=$('portrait'); pt.src=FICHA.imagem; pt.alt='Retrato de '+FICHA.nome; if(FICHA.imagemCorpoInteiro) pt.classList.add('full'); if(FICHA.imagemFundoBranco) pt.classList.add('multiply'); } else $('portrait').style.display='none';
$('chips').innerHTML=(FICHA.vidaBase?'<span class="chip">Vida Base '+FICHA.vidaBase+'</span>':'')+'<span class="chip">'+FICHA.atributos.reduce((a,x)=>a+x.base,0)+' pts de atributo</span>';

const V=FICHA.vitais;
const vit=(cls,lab,o)=>{const pct=Math.max(0,Math.min(100,o.max?o.atual/o.max*100:0));
  return `<div class="vital v-${cls}"><div class="lab">${lab}</div><div class="val">${o.atual}${o.atual!==o.max?` <small>/ ${o.max}</small>`:''}</div><div class="meter" role="img" aria-label="${lab}: ${o.atual} de ${o.max}"><i style="width:${pct}%"></i></div></div>`};
$('vitals').innerHTML=vit('hp','HP',V.hp)+vit('mana','Mana',V.mana)+vit('est','Estamina',V.est);

const D=FICHA.defesa;
$('defs').innerHTML=[['Def. Física',D.fisica,'2 × Constituição'],['Def. Mágica',D.magica,'5 × Magia'],['CA',D.ca,'10 + nível + perícias']]
  .map(([l,v,s])=>`<div class="def"><div class="lab">${l}</div><div class="val">${v}</div><small>${s}</small></div>`).join('');

$('attrs').innerHTML=FICHA.atributos.map(a=>`<tr><th scope="row">${esc(a.nome)}</th><td>${a.base}</td><td class="pc">${a.pct?sg(a.pct)+'%':'—'}</td><td class="fin">${a.final}</td><td class="mod">${sg(mod(a.final))}</td></tr>`).join('');
const tot=FICHA.atributos.reduce((s,a)=>s+a.base,0), allowed=30+10*(FICHA.nivel-1);
$('totBase').textContent=tot;
$('totNote').textContent='';
$('pts').textContent='Pontos: '+tot+' de '+allowed+' (30 iniciais + 10 por nível a partir do 2)';

$('habs').innerHTML=FICHA.habilidades.map(a=>`<article class="hab"><h3>${esc(a.nome)}</h3><div class="lv">${esc(a.tipo||('Habilidade '+a.nivel))}</div><div class="tr">${a.tracos.map(t=>'<span>'+esc(t)+'</span>').join('')}</div>${a.requisitos?'<div class="st"><b>Requisitos</b> '+esc(a.requisitos)+'</div>':''}${a.custo?'<div class="st"><b>Custo</b> '+esc(a.custo)+'</div>':''}${a.alcance?'<div class="st"><b>Alcance</b> '+esc(a.alcance)+'</div>':''}<p>${a.desc}</p></article>`).join('');
const groups={};
FICHA.pericias.forEach(p=>{(groups[p.grupo||'Outras']=groups[p.grupo||'Outras']||[]).push(p)});
$('pericias').innerHTML=Object.entries(groups).map(([g,list])=>{
  if(list.every(p=>p.grau===undefined)) return `<h3 class="grp">${esc(g)}</h3><div class="plist">${list.map(p=>'<span>'+esc(p.nome)+'</span>').join('')}</div>`;
  const rows=list.map(p=>{
    if(p.attr===undefined) return `<tr><td class="skill-n">${esc(p.nome)}</td><td class="skill-a">—</td><td><span class="grade g${p.grau} ${p.grau?'':'gd0'}">${GRAUS[p.grau]}</span></td><td class="fin" title="bônus do grau + mod. do atributo">${sg(p.grau*2)}<small style="font:500 11px Inter"> + mod.</small></td></tr>`;
    const ids=[].concat(p.attr); let best=ids[0];
    ids.forEach(i=>{ if(att[i].final>att[best].final) best=i; });
    const total=p.grau*2+mod(att[best].final);
    return `<tr><td class="skill-n">${esc(p.nome)}</td><td class="skill-a">${ids.map(i=>att[i].nome.slice(0,3)).join(' / ')} <span aria-hidden="true">→</span> ${att[best].nome}</td><td><span class="grade g${p.grau} ${p.grau?'':'gd0'}">${GRAUS[p.grau]}</span></td><td class="fin">${sg(total)}</td></tr>`;
  }).join('');
  return `<h3 class="grp">${esc(g)}</h3><div class="scroll"><table><thead><tr><th style="text-align:left">Perícia</th><th>Atributo</th><th>Grau</th><th>Bônus</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}).join('');
