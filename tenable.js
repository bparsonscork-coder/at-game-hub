// Tenable: categories are generated from the official database on each game.
const tenHuman=new Set(['Humpledinkus Figglebottom','Joseph Mengel','Pedro Lopez','John F Kenidy','Big Meat','Steven Bunting','Oliver Mercer','Damien Clarke','Arthur Birling','Neegy Neegy']);
function tenBank(){
 const all=()=>true, group=(p,g)=>Object.keys(p.pos).some(k=>posGroup(k)===g), english=p=>p.c==='England', euro=p=>continent(p.c)==='Europe';
 const bank=[]; const add=(id,k,desc,filter=all,bottom=false)=>{
 const mixed=[1,2,3,4,5,6,7,8,9,17,18,19,28,29,33,35].includes(id);
 const value=p=>k==='balance'?p.a-p.g:val(p,k), word=k==='balance'?'assists minus goals':labels[k].toLowerCase();
 for(const mode of mixed?['mixed','ai']:['ai']){
 let pool=P.filter(p=>filter(p)&&(mode==='mixed'||tenHuman.has(p.n)===(mode==='human'))).sort((a,b)=>(bottom?1:-1)*(value(a)-value(b)));
 let n=mode==='human'?Math.min(10,pool.length):10;if(pool.length<n||n<5)continue;
 let title=`${bottom?'Bottom':'Top'} ${n} ${mode==='ai'?'AI ':mode==='human'?'non-AI ':''}players by ${word}${desc?' '+desc:''}`;
 bank.push({id,mode,pool,n,value,title});
 }};
 for(let i=0;i<3;i++){let k=S[i];add(1+i,k,'');add(4+i,k,'from England',english);add(7+i,k,'excluding England',p=>!english(p));}
 add(10,'g','who are attackers',p=>group(p,'attack'));add(11,'a','who are attackers',p=>group(p,'attack'));add(12,'g','who are midfielders',p=>group(p,'midfield'));add(13,'a','who are midfielders',p=>group(p,'midfield'));add(14,'g','who are defenders',p=>group(p,'defence'));add(15,'a','who are defenders',p=>group(p,'defence'));add(16,'ga','who are defenders',p=>group(p,'defence'));
 add(17,'g','(minimum 1 goal)',p=>p.g>=1,true);add(18,'a','(minimum 1 assist)',p=>p.a>=1,true);add(19,'ga','(minimum 5 contributions)',p=>val(p,'ga')>=5,true);add(21,'balance','');add(24,'g','excluding strikers',p=>!('ST' in p.pos));add(25,'a','excluding central midfielders (CM)',p=>!('CM' in p.pos));add(26,'ga','who are midfielders',p=>group(p,'midfield'));add(27,'ga','who are attackers',p=>group(p,'attack'));add(28,'g','from Europe',euro);add(29,'ga','from outside Europe',p=>!euro(p));add(30,'a','excluding attackers',p=>!group(p,'attack'));
 const topFive=new Set([...P].sort((a,b)=>b.g-a.g).slice(0,5));add(33,'g','excluding the five highest all-time goalscorers',p=>!topFive.has(p));add(34,'ga','excluding midfielders',p=>!group(p,'midfield'));add(35,'g','with fewer than 100 goals',p=>p.g<100);// Human boards use all ten non-AI players, with no additional filters.
 for(const [k,bottom] of [['g',false],['a',false],['ga',false],['g',true],['a',true],['ga',true],['balance',false]]){
 const value=p=>k==='balance'?p.a-p.g:val(p,k), word=k==='balance'?'assists minus goals':labels[k].toLowerCase();
 const pool=P.filter(p=>tenHuman.has(p.n)).sort((a,b)=>(bottom?1:-1)*(value(a)-value(b)));
 if(pool.length===10)bank.push({id:'human-'+k+'-'+bottom,mode:'human',pool,n:10,value,title:`${bottom?'Bottom':'Top'} 10 non-AI players by ${word}`});
 }return bank;
}
let ten;
function tenStart(){stop();document.body.dataset.game='g11';let q=pick(tenBank());ten={q,lives:3,slots:Array(q.n).fill(null),choices:shuffle(q.pool),done:false};tenRender();}
function tenBoard(reveal=false){let {q,slots}=ten;let used=new Set(slots.filter(Boolean));return `<div class="ten-board">${slots.map((p,i)=>{let found=!!p;if(!p&&reveal){p=q.pool.find(x=>!used.has(x)&&q.value(x)===q.value(q.pool[i]));used.add(p)}return `<div class="ten-slot ${found?'good':p?'bad':''}"><b>${i+1}</b><span>${p?esc(p.n):'?'}</span><strong>${p?q.value(p):''}</strong></div>`}).join('')}</div>`;}
function tenRender(msg=''){let {q,lives,slots,choices}=ten;show(head('Tenable',q.mode==='human'?'Non-AI ranking · Select in order from first to last.':'Type the players in any order.')+`<div class="panel"><h2>${esc(q.title)}</h2><p class="ten-lives" aria-label="${lives} lives remaining">${'♥ '.repeat(lives)}${'♡ '.repeat(3-lives)} <small>${lives} lives remaining</small></p>${tenBoard()}<p id="msg" aria-live="polite">${esc(msg)}</p>${q.mode==='human'?`<div class="ten-choices">${choices.map((p,i)=>`<button ${slots.includes(p)?'disabled':''} onclick="tenClick(${i})">${esc(p.n)}</button>`).join('')}</div>`:input('tenSubmit')}${btn('Give up','tenEnd(false)')}</div>`);}
function tenSubmit(s){if(ten.done)return;let p=match(s);if(!p||p==='ambiguous')return message(p?'Please enter a fuller name.':'Player not recognised. Try again.');tenAnswer(p);}
function tenClick(i){if(!ten.done)tenAnswer(ten.choices[i]);}
function tenAnswer(p){let {q,slots}=ten;if(!p||ten.done)return;if(slots.includes(p))return message('Already found.');let i=q.mode==='human'?slots.indexOf(null):slots.findIndex((x,i)=>!x&&q.value(q.pool[i])===q.value(p));if(q.pool.includes(p)&&i>=0&&q.value(q.pool[i])===q.value(p)){slots[i]=p;if(slots.every(Boolean))return tenEnd(true);tenRender('Correct!');}else{ten.lives--;if(!ten.lives)return tenEnd(false);tenRender('Incorrect — one life lost.');}}
function tenEnd(win){if(ten.done)return;ten.done=true;let {q}=ten;let cutoff=q.value(q.pool[q.n-1]), extras=q.pool.slice(q.n).filter(p=>q.value(p)===cutoff);end(win?'Tenable complete!':'Game over',`<h2>${esc(q.title)}</h2>${tenBoard(true)}${extras.length?`<p>Other players tied at the cutoff: ${extras.map(p=>esc(p.n)).join(', ')}. Any tied player could fill an available slot.</p>`:''}${btn('Play again','tenStart()')}`);}
