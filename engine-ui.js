'use strict';
const imagePiece=p=>p==='.'?'':`<img class="uploaded-piece" draggable="false" alt="" src="${ENGINE_ASSETS[`pieces/${color(p)}${p.toLowerCase()}.png`]}">`;
const oldGlyph=glyph;glyph=function(p,a=store.appearance){return a.pieces==='classic'?imagePiece(p):oldGlyph(p,a)};
if(store.appearance.arrow==='#2c8864'){store.appearance.arrow='#258bd2';save()}
// Coordinates in the 800-unit board viewBox. The long leg comes first.
function arrowMarkup(move,o,paint=store.appearance.arrow){
 if(!/^([a-h][1-8]){2}[qrbn]?$/.test(move))return ''
 function point(square){
  let i=ix(square)
  if(o==='b')i=63-i
  return [i%8*100+50,(i>>3)*100+50]
 }
 const [x,y]=point(move.slice(0,2)),[X,Y]=point(move.slice(2,4))
 const dx=X-x,dy=Y-y,length=Math.hypot(dx,dy)
 if(!length)return ''
 const bend=Math.abs(dx*dy)===20000&&Math.abs(dx)+Math.abs(dy)===300
 const horizontal=Math.abs(dx)>Math.abs(dy)
 const bx=bend&&horizontal?X:x,by=bend&&!horizontal?Y:y
 const first=Math.hypot(bx-x,by-y),last=Math.hypot(X-bx,Y-by)
 const u=(X-bx)/last,v=(Y-by)/last
 const sx=x+(bend?(bx-x)/first:u)*34,sy=y+(bend?(by-y)/first:v)*34
 const hx=X-36*u,hy=Y-36*v
 const shaft=`M${sx} ${sy} ${bend?'L'+bx+' '+by:''} L${hx+u} ${hy+v}`
 return `<g opacity=".82" fill="${esc(paint)}"><path d="${shaft}" stroke="${esc(paint)}" fill="none" stroke-width="20" stroke-linejoin="miter"/><path d="M${X} ${Y}L${hx-v*26} ${hy+u*26}L${hx+v*26} ${hy-u*26}Z"/></g>`
}

// The homepage shuffle is independent of drills and progress.
const museum='https://worldchesshof.org/program/pieces-and-placement/'
const pieceReports={
  knight:{
    name:'Knight',
    moves:'Move two squares in one direction, then one at a right angle. The knight can jump over other pieces.',
    history:'Some early knights showed a rider on horseback. The Staunton design from the 1800s kept just the horse’s head.',
    source:museum
  },
  bishop:{
    name:'Bishop',
    moves:'Slide any distance along a clear diagonal. A bishop stays on the same colour all game.',
    history:'In chaturanga, an ancestor of chess, this piece was an elephant. It jumped exactly two squares diagonally.',
    source:museum
  },
  rook:{
    name:'Rook',
    moves:'Slide any distance along a clear row or column. The rook also moves with the king when castling.',
    history:'The rook began as a war chariot in India and Persia. In Europe it took the shape of a castle tower.',
    source:museum
  },
  queen:{
    name:'Queen',
    moves:'Slide any distance along a clear row, column or diagonal. The queen combines the moves of a rook and a bishop.',
    history:'The queen’s predecessor was a royal adviser who could move just one square diagonally.',
    source:museum
  },
  pawn:{
    name:'Pawn',
    moves:'Move one square forward, or two on the first move if both squares are clear. Capture one square diagonally forward.',
    history:'Pawns represented foot soldiers in the Indian game of chaturanga. The two-square opening move came later.',
    source:'https://www.stalbansmuseums.org.uk/sites/default/files/attachments/large_print_text.pdf#page=33'
  },
  king:{
    name:'King',
    moves:'Move one square in any direction, staying out of check. When castling, the king moves two squares towards a rook.',
    history:'In a 12th-century set at The Met, the king takes the shape of a throne. A smaller throne represents his adviser.',
    source:'https://www.metmuseum.org/art/collection/search/452204'
  }
}
function report(kind){
 const p=pieceReports[kind]
 return `<section class="piece-report" aria-label="${p.name} report">
  <h1 class="tempo-word"><img src="assets/knight-mark.svg" alt="">Tempo</h1>
  <div class="report-title"><h2>${p.name}</h2></div>
  <dl><div><dt>Moves</dt><dd>${p.moves}</dd></div>
  <div><dt><a href="${p.source}" target="_blank" rel="noopener noreferrer" aria-label="${p.name} history source (opens in a new tab)">History</a></dt><dd>${p.history}</dd></div></dl>
 </section>`
}
// Each group of six contains every piece and three of each colour.
// The next group uses the other marble colour for each piece.
let homeDeck
function nextFeaturedPiece(){
 const pieces=Object.keys(pieceReports),key='tempo.hero.marble.v1'
 try{homeDeck=JSON.parse(localStorage.getItem(key))||homeDeck}catch{}
 const valid=a=>Array.isArray(a)&&a.length<=6&&a.every(v=>pieces.includes(v?.kind)&&typeof v.white==='boolean')
 if(!valid(homeDeck?.remaining)||!valid(homeDeck?.next))homeDeck={remaining:[],next:[]}
 const deck=homeDeck
 if(!deck.remaining.length){
  if(deck.next.length){deck.remaining=deck.next;deck.next=[]}
  else{
   const bag=pieces.slice()
   while(bag.length){
    const [kind]=bag.splice(Math.floor(Math.random()*bag.length),1)
    const white=bag.length>=3
    deck.remaining.push({kind,white})
    deck.next.push({kind,white:!white})
   }
  }
 }
 let choices=deck.remaining.filter(x=>x.kind!==deck.last)
 if(deck.run>=2&&choices.some(x=>x.white!==deck.white))choices=choices.filter(x=>x.white!==deck.white)
 const piece=choices[Math.floor(Math.random()*choices.length)]||deck.remaining[0]
 deck.remaining.splice(deck.remaining.indexOf(piece),1)
 deck.last=piece.kind
 deck.run=piece.white===deck.white?(deck.run||0)+1:1
 deck.white=piece.white
 try{localStorage.setItem(key,JSON.stringify(deck))}catch{}
 return piece
}
function renderTrain(){
 const {kind,white}=nextFeaturedPiece()
 const film=(white?'white-':'')+kind

 const pawn='M9 9.6A4.1 4.1 0 1 1 15 9.6Q14.3 10.1 14.75 10.94L16.4 12.4Q16.95 13.5 15.55 13.5H15Q15 16.6 18.5 18.3L19.4 21H4.6L5.5 18.3Q9 16.6 9 13.5H8.45Q7.05 13.5 7.6 12.4L9.25 10.94Q9.7 10.1 9 9.6Z'
 const items=[
  ['white','White openings',`<path d="${pawn}" fill="currentColor"/>`],
  ['black','Black openings',`<path d="${pawn}"/><path d="M6 18.5H18M9 13.5H15"/>`],
  ['learn','Learn','<path d="M12 6Q8.7 3 2.5 4.3V19Q8.7 17.6 12 20.5Q15.3 17.6 21.5 19V4.3Q15.3 3 12 6V20.5"/>'],
  ['freestyle','Freestyle','<path d="M4 4h16v16H4zM4 12h16M12 4v16"/><path d="M4 4h8v8H4zm8 8h8v8h-8z" fill="currentColor"/>'],
  ['favorites','Saved','<path d="M7 3H17Q19 3 19 5V21L12 16L5 21V5Q5 3 7 3Z"/>']
 ]
 return `<section class="choices" aria-label="Choose a practice area">
  <div class="rook-stage full-reel" data-piece="${kind}">
   <video class="rook-film" aria-label="${white?"White":"Black"} ${pieceReports[kind].name} animation" poster="assets/showcase-${film}.jpg" muted playsinline disablepictureinpicture preload="none" src="assets/showcase-${film}.mp4"></video>
   ${report(kind)}
  </div>
  <nav class="destinations" aria-label="Practice">
   ${items.map(([key,title,icon])=>`<button class="destination" type="button" data-nav="${key}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>${title}</button>`).join('')}
  </nav>
 </section>`
}
function playShowcase(video){
 if(!video.isConnected||document.hidden)return
 video.muted=true
 video.play().catch(()=>{
  if(video.isConnected&&video.paused&&!document.hidden)video.closest('.full-reel').classList.add('reveal')
 })
}
function syncRook(){
 const stage=document.querySelector('.full-reel')
 if(!stage)return
 const video=stage.querySelector('video')
 const reveal=()=>stage.classList.add('reveal')
 video.ontimeupdate=video.onseeked=()=>{if(video.currentTime>=2.95)reveal()}
 video.onerror=reveal
 video.onended=()=>{
  if(!video.isConnected||reducedMotion.matches)return
  video.currentTime=4.5
  playShowcase(video)
 }
 playShowcase(video)
}
document.addEventListener('visibilitychange',()=>{
 const video=document.querySelector('.full-reel video')
 if(!video)return
 if(document.hidden)video.pause()
 else if(!video.ended)playShowcase(video)
})
window.addEventListener('pageshow',event=>{
 if(event.persisted&&document.querySelector('.full-reel'))render()
})

// Shared interaction layer. Coordinates come from rendered squares, including flipped boards.
let droppedMove=null
const motionEnabled=()=>store.appearance.animation!==0&&!matchMedia('(prefers-reduced-motion: reduce)').matches
function slidePiece(scope,key,from,to,duration,drop=false){
 const find=name=>document.querySelector(scope+' ['+key+'="'+name+'"]')
 const a=find(from),b=find(to),piece=b?.querySelector('.piece')
 if(!a||!piece)return
 const r=a.getBoundingClientRect(),t=b.getBoundingClientRect()
 b.style.zIndex='6'
 const start=drop?'translateY(-4%) scale(1.09)':`translate(${r.left-t.left}px,${r.top-t.top}px)`
 const anim=piece.animate([{transform:start},{transform:'none'}],{duration:drop?105:duration,easing:'cubic-bezier(.22,.61,.36,1)'})
 anim.onfinish=anim.oncancel=()=>b.style.removeProperty('z-index')
}
function slideRook(scope,key,r,short,duration){
 slidePiece(scope,key,(short?'h':'a')+r,(short?'f':'d')+r,duration)
}
;(()=>{
 let hand=null,blockClick=false
 const ns='http://www.w3.org/2000/svg'
 const square=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.board-wrap .square')
 const name=b=>b?.dataset.square||b?.dataset.lessonSquare||b?.dataset.cell
 const clean=wrap=>{
  wrap.querySelectorAll('.ink').forEach(n=>n.remove())
  wrap.querySelectorAll('.red-mark').forEach(n=>n.classList.remove('red-mark'))
 }
 function draw(h,dest,preview){
  h.wrap.querySelector('.ink.preview')?.remove()
  if(!dest||dest.closest('.board-wrap')!==h.wrap)return
  if(h.from===dest){
   if(!preview)dest.classList.toggle('red-mark')
   return
  }
  const cells=[...h.wrap.querySelectorAll('.square')]
  const code=sq(cells.indexOf(h.from))+sq(cells.indexOf(dest))
  const existing=h.wrap.querySelector('[data-stroke="'+code+'"]')
  if(!preview&&existing){existing.remove();return}
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('viewBox','0 0 800 800')
  svg.setAttribute('aria-hidden','true')
  svg.classList.add('ink')
  if(preview)svg.classList.add('preview')
  else svg.dataset.stroke=code
  svg.innerHTML=arrowMarkup(code,'w','#f4ab26')
  h.wrap.append(svg)
 }
 function release(h){
  h.ghost?.remove()
  h.piece?.classList.remove('lifted','drag-source')
  h.wrap.querySelector('.ink.preview')?.remove()
  h.wrap.querySelector('.hover-drop')?.classList.remove('hover-drop')
 }
 function drop(h,b){
  const from=name(h.from),to=name(b)
  if(!to||!from||b.disabled||h.from===b||b.closest('.board-wrap')!==h.wrap)return
  droppedMove=from+to
  try{
   if(b.dataset.lessonSquare){lessonMoveSelected=from;lessonBoardClick(to)}
   else if(free)freeMove(ix(from),ix(to))
   else tryMove(ix(from),ix(to))
   const landed=document.querySelector('#board [data-square="'+to+'"] .piece,.preview-board [data-lesson-square="'+to+'"] .piece')
   if(landed&&motionEnabled())landed.animate([{transform:'translateY(-5px) scale(1.13)'},{transform:'scale(.96)'},{transform:'none'}],{duration:165})
  }finally{droppedMove=null}
 }
 function cancel(){if(hand)release(hand);hand=null}
 document.addEventListener('contextmenu',e=>{if(e.target.closest('.board-wrap'))e.preventDefault()})
 document.addEventListener('dragstart',e=>{if(e.target.closest('.board-wrap'))e.preventDefault()})
 document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||![0,2].includes(e.button))return
  cancel();blockClick=false
  const from=square(e),wrap=from?.closest('.board-wrap')
  if(!wrap||wrap.classList.contains('small-board'))return
  if(e.button===2){
   e.preventDefault()
   hand={wrap,from,right:true,id:e.pointerId}
   return
  }
  clean(wrap)
  const piece=from.querySelector('.piece')
  if(!piece||from.disabled)return
  if(from.dataset.lessonSquare){
   const d=currentDemo()
   if(!d||d.square||answerState)return
   const g=new Chess(d.fen),p=g.b[ix(name(from))]
   if(p==='.'||color(p)!==g.t)return
  }else if(!piece.draggable)return
  hand={wrap,from,piece,x:e.clientX,y:e.clientY,id:e.pointerId}
  piece.classList.add('lifted')
 },true)
 document.addEventListener('pointermove',e=>{
  const h=hand
  if(!h||h.id!==e.pointerId)return
  if(!h.wrap.isConnected){cancel();return}
  const dest=square(e)
  if(!h.right&&(e.buttons&2)){release(h);h.right=true;h.chord=true;blockClick=true}
  if(h.right){
   if(h.chord&&!(e.buttons&2)){release(h);draw(h,dest,false);hand=null;return}
   draw(h,dest,true);return
  }
  if(!h.ghost&&Math.hypot(e.clientX-h.x,e.clientY-h.y)<4)return
  if(!h.ghost){
   blockClick=true
   const size=h.from.getBoundingClientRect().width
   const ghost=h.piece.cloneNode(true)
   ghost.classList.remove('lifted');ghost.classList.add('held')
   ghost.style.width=ghost.style.height=size+'px'
   ;(h.wrap.closest('dialog')||document.body).append(ghost);h.ghost=ghost
   h.piece.classList.add('drag-source')
   h.wrap.setPointerCapture(e.pointerId)
  }
  h.ghost.style.left=e.clientX+'px';h.ghost.style.top=e.clientY+'px'
  h.wrap.querySelector('.hover-drop')?.classList.remove('hover-drop')
  if(dest?.closest('.board-wrap')===h.wrap)dest.classList.add('hover-drop')
 },true)
 document.addEventListener('pointerup',e=>{
  const h=hand
  if(!h||h.id!==e.pointerId)return
  hand=null
  const dest=square(e)
  release(h)
  if(h.right)draw(h,dest,false)
  else if(h.ghost)drop(h,dest)
 },true)
 document.addEventListener('click',e=>{if(blockClick&&e.detail){blockClick=false;e.preventDefault();e.stopImmediatePropagation()}},true)
 document.addEventListener('pointercancel',cancel)
 window.addEventListener('blur',cancel)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){cancel();document.querySelectorAll('.board-wrap').forEach(clean)}})
})()



// The player is mounted outside the lesson, so switching clips never resets a position.
const studyClips={"21L45Qo6EIY":{"id":"21L45Qo6EIY","title":"Everything You Need To Know About Chess: The Opening!","creator":"Chess.com","seconds":881},"4dLZ5bv2tn8":{"id":"4dLZ5bv2tn8","title":"How Do I Castle in Chess? | Castling | ChessKid","creator":"ChessKid","seconds":514},"4jXQyGaeUV8":{"id":"4jXQyGaeUV8","title":"Learn Chess: How to Castle","creator":"Chess.com","seconds":297},"5sYM5x2Z2VA":{"id":"5sYM5x2Z2VA","title":"How to Calculate in Chess? [Find Tactics in Your Games]","creator":"Remote Chess Academy","seconds":851},"6WD2NOJN4TQ":{"id":"6WD2NOJN4TQ","title":"Chess Lesson # 2: How the Chess pieces move | How to play Chess the right way","creator":"NM Robert Ramirez","seconds":1233},"8m1M1PhdK6E":{"id":"8m1M1PhdK6E","title":"Special Pawns In Chess | ChessKid","creator":"ChessKid","seconds":455},"b6PR885Rgb8":{"id":"b6PR885Rgb8","title":"Learn Chess Notation - The Language of Chess! How to Read & Write Chess Moves! Basics for Beginners","creator":"Chess Talk","seconds":660},"Cx4LV2kxCRY":{"id":"Cx4LV2kxCRY","title":"How to Get Better at CHESS? | Chess Improvement Tips & Training Plan to Increase Your Rating & Win","creator":"Chess Talk","seconds":627},"c_KRIH0wnhE":{"id":"c_KRIH0wnhE","title":"En Passant | How to Play Chess","creator":"Chess.com","seconds":78},"dP4qtaUAhWM":{"id":"dP4qtaUAhWM","title":"Italian Game | Opening Basics and Common Variations","creator":"Hanging Pawns","seconds":1308},"dpuK-ft7yPI":{"id":"dpuK-ft7yPI","title":"Discovered Attacks! | Chess Tactics | ChessKid","creator":"ChessKid","seconds":419},"dr5sA-IzEmM":{"id":"dr5sA-IzEmM","title":"King & Pawn Endgames Crash Course","creator":"Chess Vibes","seconds":1212},"EFODqEcAkxA":{"id":"EFODqEcAkxA","title":"Best Chess Tactics for Beginners","creator":"Duolingo Chess","seconds":228},"ej_fnsdsksA":{"id":"ej_fnsdsksA","title":"How To Play Chess: Learn All The Rules Of The Royal Game","creator":"Chess.com","seconds":1187},"F98JdnLyUXA":{"id":"F98JdnLyUXA","title":"The 10 Best Chess Plans For The Middlegame - Chess Strategy For The Middlegame - Midgame Strategy","creator":"Chess Vibes","seconds":781},"GfmDBpbqMAI":{"id":"GfmDBpbqMAI","title":"4 Simple Steps To BLUNDER LESS  😱❓❓","creator":"Chess Vibes","seconds":795},"jImlW3C73CQ":{"id":"jImlW3C73CQ","title":"Chess Endgames: Checkmating with a Queen","creator":"Chess.com","seconds":685},"kG6-jgDGb8E":{"id":"kG6-jgDGb8E","title":"Basic Chess Tactics Pin and Skewer : How to Play Chess like a PRO? : Chess","creator":"Mr.Animate","seconds":295},"MbMslp2WcI0":{"id":"MbMslp2WcI0","title":"The Chess Tactics Guide For Beginners!  Learn the 3 most common chess tactics: forks, pins, skewers!","creator":"Chess Vibes","seconds":416},"mgAbXPBeVEI":{"id":"mgAbXPBeVEI","title":"The Fork | Chess Tactics | ChessKid","creator":"ChessKid","seconds":426},"mGuYHXfgDxY":{"id":"mGuYHXfgDxY","title":"How to Play Chess: Rules for Beginners: Learn Game Basics, Board Setup, Moves, Castling, En Passant","creator":"Chess Talk","seconds":686},"MTgUJ219JIo":{"id":"MTgUJ219JIo","title":"How to Play Chess - For Beginners!","creator":"Chess Vibes","seconds":680},"N3z5hSdoYCw":{"id":"N3z5hSdoYCw","title":"Introduction to Hanging Pawns | Pawn Structures | Improver Level | IM Alex Astaneh","creator":"Chessfactor","seconds":435},"nZvIy8roVyo":{"id":"nZvIy8roVyo","title":"How to Use The Analysis Tools | Using Chess.com","creator":"Chess.com","seconds":482},"pP4YYY0TnHY":{"id":"pP4YYY0TnHY","title":"3 SECRET TIPS To Stop Blunders in Chess","creator":"Remote Chess Academy","seconds":698},"qUews8fEGkc":{"id":"qUews8fEGkc","title":"Italian Game Chess Opening Explained in 20 Minutes [Crash Course]","creator":"Remote Chess Academy","seconds":1419},"rB6NPoLqITo":{"id":"rB6NPoLqITo","title":"How to spot Knight Forks in chess","creator":"What the Fork","seconds":524},"RbCKgjYh8So":{"id":"RbCKgjYh8So","title":"Learn to Play Chess: Chess Notation!","creator":"Chess.com","seconds":766},"SM2fcenx7KU":{"id":"SM2fcenx7KU","title":"How to play chess (explained by a Master)","creator":"ChessNetwork","seconds":787},"TemLSMDKSMw":{"id":"TemLSMDKSMw","title":"The BEST Beginner Chess Opening","creator":"GothamChess","seconds":1529},"ueVO4VFMRR8":{"id":"ueVO4VFMRR8","title":"Chess Opening Tips For Beginners","creator":"Chess.com","seconds":733},"VOGeEZ7iYSg":{"id":"VOGeEZ7iYSg","title":"Chess Endgames: Checkmating with a Rook","creator":"Chess.com","seconds":554},"WTUtqOAtVfM":{"id":"WTUtqOAtVfM","title":"Opposition in Pawn Endgames | Chess Endgame Basics #4","creator":"GM Huschenbeth","seconds":761},"zvWsk9MKKvQ":{"id":"zvWsk9MKKvQ","title":"What's Underpromotion? | Chess Terms | ChessKid","creator":"ChessKid","seconds":478},"_2CBlNGLwUw":{"id":"_2CBlNGLwUw","title":"Double Attack! | Chess Tactics | ChessKid","creator":"ChessKid","seconds":389}}
function youtubeUrl(id){return 'https://www.youtube.com/watch?v='+encodeURIComponent(id)}
// YouTube playback in Learn, opening lessons, and Watch & play.
// Leave the iframe mounted when changing size, so playback and board state survive.
const youtubeOrigin='https://www.youtube.com'
function lessonPlayer(id,title,autoplay=true,start=0){
 const src=new URL('/embed/'+encodeURIComponent(id),youtubeOrigin)
 src.search=new URLSearchParams({playsinline:1,rel:0,autoplay:+autoplay,start:Math.max(0,Math.floor(start)||0),enablejsapi:1,origin:location.origin})
 return '<iframe title="'+esc(title)+'" src="'+esc(src.href)+'" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share" allowfullscreen></iframe>'
}
function videoThumb(id,lazy=false){
 return '<img loading="'+(lazy?'lazy':'eager')+'" decoding="async" referrerpolicy="strict-origin-when-cross-origin" alt="" data-thumb="'+esc(id)+'" src="https://i.ytimg.com/vi/'+esc(id)+'/mqdefault.jpg">'
}
function thumbFallback(img){
 if(!img.matches?.('img[data-thumb]'))return
 const id=img.dataset.thumb
 if(!img.dataset.tried){
  img.dataset.tried='1'
  img.src='https://img.youtube.com/vi/'+id+'/hqdefault.jpg'
 }else{
  img.parentElement.classList.add('thumb-missing')
  img.remove()
 }
}
document.addEventListener('error',e=>thumbFallback(e.target),true)
document.addEventListener('load',e=>{
 const img=e.target
 if(img.matches?.('img[data-thumb]')&&img.naturalWidth<200)thumbFallback(img)
},true)

const videoSessions=new Map()
function removePlayer(host){
 const shell=host?.querySelector('.yt-shell')
 videoSessions.get(shell)?.dispose()
}
const playerCleanup=new MutationObserver(()=>{
 for(const [shell,s] of videoSessions)if(!shell.isConnected)s.dispose()
})
playerCleanup.observe(document.body,{subtree:true,childList:true})
// Move only the Freestyle nodes. Reparenting an iframe would restart playback.
const theaterBoards=new WeakMap()
function dockBoard(shell){
 if(theaterBoards.has(shell))return
 const dock={moves:[],timer:null}
 theaterBoards.set(shell,dock)
 function attach(){
  if(!shell.isConnected||!shell.classList.contains('yt-wide'))return
  // A lesson opened during the training partner's response needs the settled position.
  if(!free&&busy){dock.timer=setTimeout(attach,80);return}
  if(!free&&shell.closest('.study-dialog')&&page==='training')startFree()
  const board=$('#content #board')?.closest('.board-wrap')
  const tools=$('#content .permanent-tools'),log=$('#content #free-moves')
  if(!free||!board||!tools||!log)return
  const panel=document.createElement('section')
  panel.className='theater-board sandbox-view'
  panel.setAttribute('aria-label','Freestyle')
  panel.innerHTML='<div class="theater-label"><h2>Freestyle</h2></div><div class="theater-split" role="separator" aria-label="Resize board and video" aria-orientation="vertical" aria-valuemin="26" aria-valuemax="48" tabindex="0" title="Drag to resize · Double-click to reset"></div>'
  dock.panel=panel
  function take(node,to){
   const marker=document.createComment('Freestyle')
   node.before(marker)
   dock.moves.push({node,marker})
   to.append(node)
  }
  take(log,panel.querySelector('.theater-label'))
  take(board,panel)
  for(const btn of tools.querySelectorAll('button'))btn.title=btn.textContent.trim()
  take(tools,panel)
  shell.prepend(panel)
  log.scrollLeft=log.scrollWidth
  const split=panel.querySelector('.theater-split')
  let width=Number(shell.dataset.boardWidth)||35
  function size(value){
   width=Math.max(26,Math.min(48,Math.round(value)))
   shell.style.setProperty('--split-width',width+'%')
   shell.dataset.boardWidth=String(width)
   split.setAttribute('aria-valuenow',String(width))
   split.setAttribute('aria-valuetext',width+' percent board')
  }
  size(width)
  split.onpointerdown=e=>{
   if(e.button!==0)return
   split.setPointerCapture(e.pointerId)
   e.preventDefault()
  }
  split.onpointermove=e=>{
   if(!split.hasPointerCapture(e.pointerId))return
   const r=shell.getBoundingClientRect(),pad=parseFloat(getComputedStyle(shell).paddingLeft)
   size(100*(e.clientX-r.left-pad-split.offsetWidth/2)/(r.width-2*pad))
  }
  split.ondblclick=()=>size(35)
  split.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
   e.preventDefault()
   size(e.key==='Home'?26:e.key==='End'?48:width+(e.key==='ArrowRight'?2:-2))
  }
 }
 attach()
}
function undockBoard(shell){
 const dock=theaterBoards.get(shell)
 if(!dock)return
 clearTimeout(dock.timer)
 for(const {node,marker} of dock.moves)if(marker.isConnected)marker.replaceWith(node)
 dock.panel?.remove()
 theaterBoards.delete(shell)
 const log=$('#content #free-moves')
 if(log){log.scrollTop=log.scrollHeight;log.scrollLeft=log.scrollWidth}
}


function theater(shell,on){
 const btn=shell.querySelector('.yt-size')
 shell.classList.toggle('yt-wide',on)
 btn.setAttribute('aria-pressed',String(on))
 btn.querySelector('span').textContent=on?'Exit theater':'Theater'
 const dialog=shell.closest('.study-dialog')
 if(dialog)dialog.classList.toggle('film-wide',on)
 if(on)dockBoard(shell);else undockBoard(shell)
}
document.addEventListener('keydown',e=>{
 const wide=document.querySelector('.yt-shell.yt-wide')
 if(!wide)return
 if(e.key==='Escape'&&!document.fullscreenElement){
  e.preventDefault();e.stopImmediatePropagation()
  theater(wide,false);wide.querySelector('.yt-size').focus({preventScroll:true})
 }
 if(e.key==='Tab'){
  const controls=[...wide.querySelectorAll('button,a,iframe,[tabindex]')].filter(x=>!x.disabled&&x.getClientRects().length)
  const edge=e.shiftKey?0:controls.length-1
  if(document.activeElement===controls[edge]){e.preventDefault();controls[e.shiftKey?controls.length-1:0].focus()}
 }
},true)
function mountVideo(host,video,{autoplay=true,start=0,alternate,onProgress,wide=false}={}){
 removePlayer(host)
 const {id,title}=video
 host.innerHTML=`<section class="yt-shell" aria-label="Video player">
  <div class="yt-bar">
   <span class="yt-title">${esc(title)}</span>
   <button type="button" class="yt-size" aria-pressed="false" title="Toggle theater mode"><svg viewBox="0 0 24 18" aria-hidden="true"><rect x="1" y="2" width="22" height="14" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>Theater</span></button>
   <button type="button" class="yt-retry" title="Reload this video">Retry</button>
   ${filmLink(id,'YouTube')}
  </div>
  <div class="yt-window"></div>
  <div class="yt-note" hidden><span role="status"></span><button type="button" class="yt-other">Try another video</button></div>
 </section>`
 const shell=host.querySelector('.yt-shell'),box=shell.querySelector('.yt-window'),note=shell.querySelector('.yt-note')
 let frame,timer,position=start,started=false,failed=false,answered=false
 const command=(func,args=[])=>frame?.contentWindow?.postMessage(JSON.stringify({event:'command',func,args}),youtubeOrigin)
 function notice(text,blocked=false){
  clearTimeout(timer)
  failed=blocked
  note.hidden=false
  note.querySelector('span').textContent=text
 }
 function error(code){
  const reason={
   2:'The video link is invalid.',
   5:'YouTube could not load this video in your browser.',
   100:'This video is private or no longer available.',
   101:'The creator only allows playback on YouTube.',
   150:'The creator only allows playback on YouTube.',
   153:'YouTube could not identify the player. Open Tempo through Play Tempo.cmd.'
  }[code]||'YouTube could not play this video here.'
  notice(reason+(code?' (Error '+code+')':''),true)
 }
 function message(e){
  if(e.origin!==youtubeOrigin||!frame||e.source!==frame.contentWindow)return
  let d
  try{d=JSON.parse(e.data)}catch{return}
  if(!d)return
  answered=true
  if(d.event==='onError'){error(d.info);return}
  if(d.event==='onAutoplayBlocked'){notice('Press Play in the video to start.');return}
  if(d.event==='onReady'&&!autoplay&&!failed){clearTimeout(timer);note.hidden=true}
  const state=d.event==='onStateChange'?d.info:d.info?.playerState
  if(state===1){
   started=true;failed=false;note.hidden=true;clearTimeout(timer)
  }else if(state===2&&started){clearTimeout(timer)}
  const time=d.info?.currentTime
  if(started&&Number.isFinite(time)&&time>=0&&time<video.seconds+10){
   position=time>=video.seconds-5?0:Math.floor(time)
   onProgress?.(position)
  }
 }
 function load(play,canRetry=true){
  clearTimeout(timer);started=false;failed=false;answered=false;note.hidden=true;autoplay=play
  box.innerHTML=lessonPlayer(id,title,play,position)
  const next=frame=box.querySelector('iframe')
  next.onload=()=>{
   if(frame!==next)return
   frame.contentWindow?.postMessage(JSON.stringify({event:'listening'}),youtubeOrigin)
   for(const name of ['onError','onStateChange','onAutoplayBlocked'])command('addEventListener',[name])
  }
  // Only reconnect a silent player once. Never restart a responsive or paused video.
  const stalled=()=>{
   if(frame!==next||started||failed)return
   if(!answered&&canRetry&&navigator.onLine&&document.activeElement!==next){
    load(play,false)
    return
   }
   notice(!navigator.onLine?'Reconnect to the internet, then retry.':answered?'Press Play in the video, retry, or open YouTube.':'The player did not respond. Retry or open YouTube.',!answered)
  }
  next.onerror=stalled
  timer=setTimeout(stalled,canRetry?9000:7000)
 }
 const api={
  dispose(){
   clearTimeout(timer);window.removeEventListener('message',message)
   undockBoard(shell)
   videoSessions.delete(shell);frame=null
   shell.closest('.study-dialog')?.classList.remove('film-wide')
   shell.remove()
  },
  resume(){if(failed||!note.hidden)load(true);else command('playVideo')}
 }
 window.addEventListener('message',message)
 videoSessions.set(shell,api)
 shell.querySelector('.yt-size').onclick=()=>theater(shell,!shell.classList.contains('yt-wide'))
 shell.querySelector('.yt-retry').onclick=()=>load(true,false)
 const other=shell.querySelector('.yt-other')
 other.hidden=!alternate
 other.onclick=()=>alternate?.(shell.classList.contains('yt-wide'))
 if(wide)theater(shell,true)
 load(autoplay)
 return api
}
function watchOpening(host,items,index,wide=false){
 const v=items[index]
 removePlayer(host)
 host.innerHTML='<div class="watch-video"></div><strong>'+esc(v.title)+'</strong>'
 mountVideo(host.firstElementChild,v,{wide,alternate:expand=>watchOpening(host,items,(index+1)%items.length,expand)})
 if(!wide)host.scrollIntoView({block:'center'})
}


function openStudy(id,opening){
 const items=opening.items
 const dialog=document.createElement('dialog')
 dialog.className='study-dialog'
 dialog.setAttribute('aria-labelledby','study-title')
 dialog.innerHTML='<header><div><small>'+esc(opening.title)+'</small><h2 id="study-title">Video lessons</h2></div><button class="study-close" aria-label="Close videos" autofocus>×</button></header><div class="study-player" hidden></div><div class="study-grid">'+items.map(({id,title,creator,seconds,views,related},i)=>{
  const time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  return '<article><button data-show="'+i+'"><span class="study-thumb">' + videoThumb(id) + '<b>'+time+'</b></span><span class="study-caption"><small>'+esc(creator)+(views?' · '+viewLabel(views):'')+'</small>'+(related?'<em>Related · '+esc(related)+'</em>':'')+'<strong>'+esc(title)+'</strong></span></button>'+filmLink(id,'Open on YouTube')+'</article>'
 }).join('')+'</div>'
 document.body.append(dialog)
 const player=dialog.querySelector('.study-player')
 function clear(){
  removePlayer(player);player.replaceChildren();player.hidden=true;dialog.classList.remove('watching')
 }
 function select(index,wide=false){
  const v=items[index]
  clear();dialog.classList.add('watching');player.hidden=false
  player.innerHTML='<button class="all-clips">← All four</button><section class="modal-video"></section><strong>'+esc(v.title)+'</strong><small>'+esc(v.creator)+'</small>'
  mountVideo(player.querySelector('.modal-video'),v,{wide,alternate:expand=>select((index+1)%items.length,expand)})
  dialog.scrollTop=0
  player.querySelector(wide?'.yt-size':'button').focus({preventScroll:true})
 }
 dialog.onclick=e=>{
  if(e.target.closest('.study-close'))dialog.close()
  if(e.target.closest('.all-clips')){clear();dialog.querySelector('[data-show]').focus()}
  const btn=e.target.closest('[data-show]')
  if(btn)select(+btn.dataset.show)
 }
 dialog.oncancel=e=>{
  const shell=dialog.querySelector('.yt-wide')
  if(shell){e.preventDefault();theater(shell,false)}
 }
 dialog.onclose=()=>{clear();dialog.remove()}
 dialog.showModal()
 if(opening?.index!==undefined)dialog.querySelectorAll('[data-show]')[opening.index]?.click()
}
window.addEventListener('hashchange',()=>document.querySelector('.study-dialog')?.close())



// Learn uses the same Freestyle position, gestures and history as standalone play.
const learnSeries={"steps":[{"id":"dEGogMh9Tzs","title":"NEW SERIES: Chess Steps!","creator":"GothamChess","seconds":3446},{"id":"ScY7qXkmTwA","title":"CHESS STEPS #2 (600-1000)","creator":"GothamChess","seconds":4636},{"id":"ghJRGPXsjfk","title":"CHESS STEPS #3 (1000-1400)","creator":"GothamChess","seconds":3777},{"id":"MfP8odZAu5o","title":"CHESS STEPS #4 (1400-1600)","creator":"GothamChess","seconds":3621}],"hikaru":[{"id":"oDxyc6i0Jgo","title":"MASTER SLOWKARU RAPID EDUCATIONAL SPEEDRUN 1","creator":"GMHikaru","seconds":1587},{"id":"mn41HXNi5uc","title":"MORE SLOWKARU EDUCATIONAL SPEEDRUN 2, BACK BY POPULAR DEMAND!!","creator":"GMHikaru","seconds":1776},{"id":"fdlHCdx6ijk","title":"MASTER SLOWKARU EDUCATIONAL 3!  Learn  with Master Slowkaru!!","creator":"GMHikaru","seconds":892},{"id":"oYxrzgSaidI","title":"MASTER SLOWKARU EDUCATIONAL SPEEDRUN 4! - Why Development is Important!","creator":"GMHikaru","seconds":1013},{"id":"EJCh5pXQJko","title":"MASTER SLOWKARU EDUCATIONAL SPEEDRUN 5! MORE SMARTS, MORE EDUCATION!!","creator":"GMHikaru","seconds":1909},{"id":"b-65_jEphhE","title":"MASTER SLOWKARU EDUCATIONAL SPEEDRUN 6! HE TEACHES YOU MORE CHESS!!","creator":"GMHikaru","seconds":2084},{"id":"BrP9zrrBoog","title":"MASTER SLOWKARU EDUCATIONAL SPEEDRUN 7! PAWN STRUCTURES FOR NOOBS","creator":"GMHikaru","seconds":1709},{"id":"ZgRpO-TsSsA","title":"MASTER SLOWKARU EDUCATIONAL SPEEDRUN 8 PUSHING THROUGH 600S! ARE YOU LEARNING??","creator":"GMHikaru","seconds":1761},{"id":"fsG6VYiphgI","title":"SLOWKARU EDUCATIONAL SPEEDRUN 9 | LEARN TO PIN AND WIN","creator":"GMHikaru","seconds":1816},{"id":"X-57egddiUw","title":"MASTER SLOWKARU TEACHES DEVIOUS OPENING TRICKS IN RAPID EDUCATIONAL SPEEDRUN","creator":"GMHikaru","seconds":1633},{"id":"HNhzMM9yRSU","title":"OPENING PRINCIPLES WITH SLOWKARU | EDUCATIONAL SPEEDRUN","creator":"GMHikaru","seconds":1587},{"id":"rt24CQdJRCc","title":"SLOWKARU STEPS UP TO INTERMEDIATE PRINCIPLES | EDUCATIONAL SPEEDRUN 13","creator":"GMHikaru","seconds":1512},{"id":"qSkggXQxLQk","title":"E4 BEST BY TEST WITH SLOWKARU EDUCATIONAL SPEEDRUN","creator":"GMHikaru","seconds":1655},{"id":"_Jj6uZ1WLHY","title":"800 TOO OP FOR SLOWKARU?? | EDUCATIONAL SPEEDRUN","creator":"GMHikaru","seconds":1894},{"id":"dbov8l9GJrw","title":"SLOWKARU TEACHES YOU HOW TO PUNISH BAD OPENINGS - IN EDUCATIONAL SPEEDRUN!!","creator":"GMHikaru","seconds":1717},{"id":"wsaC7JE2nHQ","title":"SLOWKARU TEACHES BBC - BUILDING THE BIG BLACK CENTER | EDUCATIONAL SPEEDRUN","creator":"GMHikaru","seconds":2036},{"id":"jFVj-D5iJm0","title":"SLOWKARU TEACHES THE LONDON SYSTEM!!","creator":"GMHikaru","seconds":1721},{"id":"AQJ5XuV1iTw","title":"BEAT LEVY'S CARO KANN WITH SLOWKARU!! EDUCATIONAL SPEEDRUN 19","creator":"GMHikaru","seconds":1942},{"id":"hbfxYfKuVWo","title":"LEARN THE SCANDI WITH SLOWKARU! | EDUCATIONAL SPEEDRUN","creator":"GMHikaru","seconds":2180},{"id":"PBXGp_px9m4","title":"SLOWKARU CROSSING 1000 WITH CARO KANN MASTERCLASS","creator":"GMHikaru","seconds":1954},{"id":"Mvcbdk88RKI","title":"SLOWKARU CRUSHES THE 1000S IN RAPID EDUCATIONAL SPEEDRUN","creator":"GMHikaru","seconds":1729},{"id":"B61FrXEIpI0","title":"LEARN THE LONDON WITH SLOWKARU!!","creator":"GMHikaru","seconds":2202},{"id":"XMW2A-u0aF8","title":"ATTACKING BAD OPENINGS AT 1100 RATING WITH SLOWKARU","creator":"GMHikaru","seconds":2137},{"id":"e37HyKH9QEg","title":"OPENING REVIEW AT THE 1100 LEVEL WITH SLOWKARU!!","creator":"GMHikaru","seconds":1944},{"id":"UbogbzyzwdA","title":"BASIC CHESS PRINCIPLES WITH SLOWKARU | Educational Speedrun 26","creator":"GMHikaru","seconds":2019},{"id":"AbRgzmqESKg","title":"HOW TO USE YOUR TWO Bs TO WIN!! Slowkaru Rapid Speedrun","creator":"GMHikaru","seconds":2102},{"id":"RFWV9C14AdQ","title":"CRUSHING THE 1200S AND LEARNING SOMETHING","creator":"GMHikaru","seconds":2316},{"id":"6Qs2I6RPoFg","title":"SLOWKARU TEACHES THE LONDON SYSTEM","creator":"GMHikaru","seconds":2234},{"id":"lhFEpg5q5RA","title":"SLOWKARU IS BACK!!! #30 is Finally Here!!!","creator":"GMHikaru","seconds":1766},{"id":"_33-SZeV8co","title":"SLOWKARU TEACHES 1300 OPENINGS IN SPEEDRUN 31","creator":"GMHikaru","seconds":2220},{"id":"pOQL3yBw1eU","title":"Mastering the Sicilian in the 1300s","creator":"GMHikaru","seconds":1918},{"id":"y7OnA4b8-9M","title":"33!! MASTER SLOWKARU IS BACK WITH THE 33RD VIDEO!!","creator":"GMHikaru","seconds":1976},{"id":"pMuSZohxneE","title":"SLOWKARU #34 | 1400s LEARN OPENINGS WITH BLACK WITH SLOWKARU EDUCATIONAL SPEEDRUN","creator":"GMHikaru","seconds":2018},{"id":"ca9BL4NiuJ0","title":"LEARN OPENINGS AT THE 1500 LEVEL WITH SLOWKARU EDUCATIONAL SPEEDRUN","creator":"GMHikaru","seconds":2656},{"id":"nqB5Vip1Azk","title":"CAN 1500s REACH A MIDDLEGAME? SLOWKARU TEACHES YOU HOW!!","creator":"GMHikaru","seconds":1521},{"id":"gcMLxAnxrdM","title":"SLOWKARU'S FIRST LOSS??? NOOOOOOOOOOO!!!","creator":"GMHikaru","seconds":2338},{"id":"UfWEoBXjS_c","title":"SLOWKARU TEACHES 1600S TO SEIZE THE CENTER","creator":"GMHikaru","seconds":2053},{"id":"YISGS6hpLKg","title":"LEARN TO ATTACK WITH BLACK IN SLOWKARU #39","creator":"GMHikaru","seconds":1877},{"id":"8_0CJplHKuk","title":"CANDIDATE SLOWKARU IS PLAYING THE DRAGON!!!","creator":"GMHikaru","seconds":2206},{"id":"HLypoPQbrOg","title":"A Slowkaru Masterclass For The 1700's","creator":"GMHikaru","seconds":2080},{"id":"oqFx3LWLs5Y","title":"HIKARU FORCEABLY MATES 1700S IN SLOWKARU Educational Speedrun 41","creator":"GMHikaru","seconds":2385},{"id":"J12Ll5cHjIo","title":"PUSHING P VS THE 1800S IN SLOWKARU SPEEDRUN 42","creator":"GMHikaru","seconds":2284},{"id":"6M9fqGiisSk","title":"Is This the Best Game of SLOWKARU so Far??","creator":"GMHikaru","seconds":2240},{"id":"MkpUVNj2Rao","title":"Forceably Mating 1900s. Slowkaru is Gaining Strength!!","creator":"GMHikaru","seconds":2648},{"id":"eIGFAvoaQ6E","title":"BRO IS CRUSHING 1900s AND TEACHING CHESS","creator":"GMHikaru","seconds":2412},{"id":"TW_3wUCx8bE","title":"Educational Speedrun 46 (vs Cheater)","creator":"GMHikaru","seconds":1186},{"id":"B5DxPzUZfZI","title":"SLOWKARU SMASHES THE STAFFORD GAMBIT!!","creator":"GMHikaru","seconds":1652},{"id":"sJIKfmDN0yc","title":"POV: You're A 1900 Rated Player vs Hikaru | Slowkaru Speedrun 48","creator":"GMHikaru","seconds":2812},{"id":"O1e0_0QB1dc","title":"HOW TO PUNISH OPENING MISTAKES!! SLOWKARU 49!","creator":"GMHikaru","seconds":2545},{"id":"8CkN_9jtbm4","title":"Slowkaru advises 2000s on Opening Choices","creator":"GMHikaru","seconds":2559},{"id":"M9iXBldgAHE","title":"BASIC OPENING PRINCIPLES BUT CHECK OUT THE BOTEZ GAMBIT!!! Slowkaru 51","creator":"GMHikaru","seconds":1653},{"id":"TuiOXPJ99oM","title":"SLOWKARU TEACHES ACCELERATED DRAGON!!","creator":"GMHikaru","seconds":2757},{"id":"JXGPeuGkIj0","title":"HIKARU FORCEABLY MATING 2000S!! SLOWKARU 53!","creator":"GMHikaru","seconds":2228},{"id":"i7sA690O8Zw","title":"WHY CAN'T THE 2000'S GET BEYOND MOVE 12??? Slowkaru #54","creator":"GMHikaru","seconds":1848},{"id":"s1JWg2DO6bw","title":"2100s Getting SMASHED By Slowkaru","creator":"GMHikaru","seconds":2407},{"id":"KnMkU_Nix-Y","title":"SLOWKARU 56 | HIKARU SLAYS WITH THE CARO-KANN!!","creator":"GMHikaru","seconds":1922},{"id":"VezIsbNsv1I","title":"THIS 2000 WAS TOO GOOD… EVEN FOR SLOWKARU 57","creator":"GMHikaru","seconds":1100},{"id":"TiFAWZiCYuM","title":"SLOWKARU SCARES 2250s RIGHT OFF THE BOARD!!","creator":"GMHikaru","seconds":2619},{"id":"KEBCIVOUjGU","title":"2500 or 3500? HOW FAR CAN SLOWKARU GO??","creator":"GMHikaru","seconds":1786},{"id":"RbdfNnv51Z4","title":"Slowkaru 60 Annihilating 2200s","creator":"GMHikaru","seconds":3528},{"id":"z8mtCyb2NTU","title":"What's Slowkaru's Peak??","creator":"GMHikaru","seconds":2082},{"id":"nKw4mkPWgtM","title":"THE 2200s ARE NOT SAFE! SLOWKARU ROLLS ON!","creator":"GMHikaru","seconds":1972},{"id":"DDsF2vXjyow","title":"My Toughest 2250 Yet, Ted Lasso Knows Ball","creator":"GMHikaru","seconds":2266},{"id":"C8yCkmJ0iUI","title":"Slowkaru Gives A Sicilian Masterclass While Outclassing the 2200s","creator":"GMHikaru","seconds":2129},{"id":"-6nnW6hLHT4","title":"The MASTER SLOWKARU Moment We All Knew Was Coming","creator":"GMHikaru","seconds":1705},{"id":"YeXr6zQHF-E","title":"Slowkaru Teaches You The Vienna Opening","creator":"GMHikaru","seconds":2215},{"id":"w-YW_AKIHMY","title":"Slowkaru Smashes Through The 2300s","creator":"GMHikaru","seconds":2078}],"slow":[{"id":"ItzuPvGO2Lw","title":"CHESS SLOWRUN EPISODE 1!!!!!!!","creator":"GothamChess","seconds":1644},{"id":"wlnYU3-_QjU","title":"INSANE CHECKMATE (Chess Slowrun)","creator":"GothamChess","seconds":2699},{"id":"Gy1GOYMF-8c","title":"LOSING To 500 Elo (Chess Slowrun)","creator":"GothamChess","seconds":2907},{"id":"1B4fZ64d0F0","title":"HOW TO GAIN ELO FAST (Chess Slowrun)","creator":"GothamChess","seconds":2875},{"id":"V6Ya1B2aOYk","title":"THE BEST BEGINNER OPENING (Chess Slowrun)","creator":"GothamChess","seconds":2314},{"id":"rM-NcDAeLsw","title":"CHESS IS EASY. JUST DO THIS.","creator":"GothamChess","seconds":2474},{"id":"dm1AUToEW7I","title":"Chess.","creator":"GothamChess","seconds":2927},{"id":"Es4aeJYBb_Q","title":"WHY IS EVERYONE DOING THIS GARBAGE","creator":"GothamChess","seconds":2964},{"id":"LzosA5I06SA","title":"600 ELO CHECKMATED ME | Slowrun Episode 9","creator":"GothamChess","seconds":2512},{"id":"l-eMAqzGK2k","title":"GOOFY | Chess Slowrun Episode 10","creator":"GothamChess","seconds":2592},{"id":"qlCqgkdQZbs","title":"For Daniel Naroditsky | Chess Slowrun Episode 11","creator":"GothamChess","seconds":2895},{"id":"1H_J5JVqduY","title":"You Lose Because Of This | Chess Slowrun Episode 12","creator":"GothamChess","seconds":2481},{"id":"Vxt8AVg6e8g","title":"Win At Chess In 1 Move | Slowrun Episode 13","creator":"GothamChess","seconds":3469},{"id":"N9FMaFAJZFA","title":"800 ELO BEAT ME | Chess Slowrun Episode 14","creator":"GothamChess","seconds":3518},{"id":"pLKk7o8vQXs","title":"900s Are Insane | Chess Slowrun Episode 15","creator":"GothamChess","seconds":3267},{"id":"bGufT_WWcS8","title":"BEAT EVERYONE WITH THIS GAMBIT | Slowrun Episode 16","creator":"GothamChess","seconds":2880},{"id":"KXovtVmywPg","title":"UNHINGED 900 Elo Chess | Slowrun Episode 17","creator":"GothamChess","seconds":3123},{"id":"FB-vLSg4ixo","title":"The Idiot's Guide To 1000 Chess Elo | Slowrun Episode 18","creator":"GothamChess","seconds":2331},{"id":"nOVvpW9Ws7c","title":"HOW TO GET YOUR CHESS ELO OVER 9000","creator":"GothamChess","seconds":2689},{"id":"hoNl5MDiGzE","title":"HOW TO SMASH 1000 Elos in Chess","creator":"GothamChess","seconds":2905},{"id":"8n1TKwVoGqc","title":"DESTROY EVERYONE At Chess With This","creator":"GothamChess","seconds":2664},{"id":"28GZJyeDvnY","title":"Chess is a joke. This is why.","creator":"GothamChess","seconds":3463},{"id":"ZzFbYGI3cf0","title":"Chess SLOWRUN To 1200 Elo","creator":"GothamChess","seconds":2720},{"id":"bPN0ss9-Q8c","title":"The EASY METHOD To Reach 1200 Chess Elo","creator":"GothamChess","seconds":3225},{"id":"QVTuWo4u5qo","title":"MAGNUS CARLSEN IN THE SLOWRUN?!","creator":"GothamChess","seconds":3329},{"id":"J1XhBzD0nmE","title":"EDUCATIONAL 1200 ELO CHESS","creator":"GothamChess","seconds":2382},{"id":"ALOqRjmbp4g","title":"1200 Elos Are Ruining My Life.","creator":"GothamChess","seconds":2588},{"id":"3mBg8QlSGTQ","title":"CHESS SLOWRUN IS BACK!!!!!!!!!","creator":"GothamChess","seconds":3098},{"id":"55jOzUWduiw","title":"This is the BEST Chess Opening.","creator":"GothamChess","seconds":2440},{"id":"F1gM7N-WXdU","title":"Intermediate Chess Masterclass: 1300 to 2000 Elo","creator":"GothamChess","seconds":2392},{"id":"8NoYT5bpGOI","title":"The Secret To Mastering Chess","creator":"GothamChess","seconds":3079},{"id":"qF6EEeZx4vA","title":"Want To Reach 1500 In Chess?","creator":"GothamChess","seconds":2602},{"id":"7QMvdOzPEEg","title":"\"You Are A Cheater\"","creator":"GothamChess","seconds":2371},{"id":"bO8ZZH5YNpA","title":"I think I'm done.","creator":"GothamChess","seconds":2214},{"id":"dQzd0tAvt84","title":"LEVY LOSING TO A 1500","creator":"GothamChess","seconds":2251},{"id":"0q7szH4tTNM","title":"This is 15000 Elo Chess.","creator":"GothamChess","seconds":2321},{"id":"2mNqZywbsSw","title":"Punching 1500 Elos In The Face","creator":"GothamChess","seconds":2846},{"id":"tbm3kItIGXc","title":"CHESS SPEEDRUN TO 2200 ELO","creator":"GothamChess","seconds":2123},{"id":"subfGapXqPo","title":"EDUCATIONAL CHESS SPEEDRUN","creator":"GothamChess","seconds":2608},{"id":"N6WrU6HiewU","title":"From 400 to 2200: Chess Speedrun","creator":"GothamChess","seconds":2868},{"id":"KLX6zwJuloA","title":"CRUSHING 1600s in the Gotham Speedrun","creator":"GothamChess","seconds":2199},{"id":"kob9FrQdmV4","title":"I LOST TO A 1600 ELO?!","creator":"GothamChess","seconds":2590},{"id":"AxOisUoNCBQ","title":"POV: You're A 1700 Elo vs Gotham","creator":"GothamChess","seconds":2082},{"id":"eEkSDdudv58","title":"POV: GothamChess Takes Your Soul","creator":"GothamChess","seconds":2546},{"id":"g0W1X63EgKQ","title":"Sensei Gotham Teaches You How To Be 1800 Chess Elo","creator":"GothamChess","seconds":2833},{"id":"VTGzwQEP-Fs","title":"1800 Elo disrespected me. I destroyed him.","creator":"GothamChess","seconds":2880},{"id":"VmVHonTgOJ0","title":"Give me 30 minutes and I'll improve your chess (it's not hard)","creator":"GothamChess","seconds":2228},{"id":"fGXyAXcXkpg","title":"This Chess Opening is FREE ELO","creator":"GothamChess","seconds":2455},{"id":"cHZr-Lp8Sa8","title":"Want to be 1800 in Chess?","creator":"GothamChess","seconds":2834},{"id":"AP_9TjQUy_M","title":"Chess Masterclass. Watch this.","creator":"GothamChess","seconds":2307},{"id":"B9nOHjdtJG8","title":"CHESS SPEEDRUN IS BACK","creator":"GothamChess","seconds":2508},{"id":"zgCufRpSVV8","title":"Gotham Shows You How To Become 2000 At Chess","creator":"GothamChess","seconds":2540},{"id":"ilHK_p6_KWA","title":"If you're under 2000 chess elo, watch this","creator":"GothamChess","seconds":2559},{"id":"DuldllYHBec","title":"How To Win At Chess In 18 Seconds","creator":"GothamChess","seconds":1646},{"id":"i6DakAMhHPA","title":"Chess Slowrun Is Finished?","creator":"GothamChess","seconds":2530}]}
function learnView(){
 return `<section class="learn-room">
 <header class="lr-head"><button type="button" class="ghost" data-free="exit">← Home</button><h1>Learn</h1></header>
 <div class="lr-layout">
 <section class="sandbox-view lr-board"><div class="lr-line"><h2>Freestyle</h2><div id="free-moves" role="log" aria-label="Moves" tabindex="0"></div></div>
 ${boardSurface()}${freeTools()}
 <details><summary>Common moves</summary>${commonPanel()}</details></section>
 <section class="lr-media" aria-label="Video lessons">
 <div class="lr-line"><h2 id="lr-title"></h2></div>
 <div id="lr-screen"></div>
 <div class="lr-now"><div aria-live="polite" id="lr-caption"></div><button aria-label="Previous video" id="lr-prev">‹</button><button aria-label="Next video" id="lr-next">›</button></div>
 <div class="lr-nav"><nav aria-label="Video collections"></nav><button type="button" id="lr-find" aria-label="Search all videos" aria-expanded="false"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button></div>
 <input id="lr-query" type="search" aria-label="Search all videos" placeholder="Search all videos by opening, title or creator" hidden>
 <div id="lr-list" tabindex="0" aria-label="Videos"></div>
 </section></div></section>`
}
function learnClock(t){
 const pad=n=>String(n).padStart(2,'0')
 return (t>=3600?Math.floor(t/3600)+':':'')+(t>=3600?pad(Math.floor(t/60)%60):Math.floor(t/60))+':'+pad(t%60)
}
function learnCollections(){
 const group=(key,name,items,series=false)=>({key,name,items:items.map((v,i)=>({...v,group:key,label:name,no:series?i+1:null}))})
 const topics=new Map()
 function tag(ids,title){
   for(const id of ids){if(!topics.has(id))topics.set(id,[]);topics.get(id).push(title)}
 }
 for(const [name,ids] of Object.entries(openingLibrary.families))tag(ids,name)
 for(const l of annotatedLines)tag(openingLibrary.lessons[l.id]||[],openingTitle(l))
 const openings=Object.values(openingLibrary.films).map(v=>({...v,topics:topics.get(v.id)?.join(' ')})).sort((a,b)=>b.views-a.views)
 return [group('steps','Chess Steps',learnSeries.steps,true),group('hikaru','Slowkaru',learnSeries.hikaru,true),
 group('slow','Chess Slowrun',learnSeries.slow,true),group('study','Skills',Object.values(studyClips)),group('openings','Openings',openings)]
}
function mountLearn(){
 const root=$('.learn-room'),groups=learnCollections()
 const pool=[...new Map(groups.flatMap(g=>g.items).map(v=>[v.id,v])).values()]
 const find=id=>groups.find(g=>g.key===id)
 const screen=$('#lr-screen'),list=$('#lr-list'),tabs=$('.lr-nav nav'),query=$('#lr-query'),search=$('#lr-find')
 const prev=$('#lr-prev'),next=$('#lr-next')
 let prefs={}
 try{prefs=JSON.parse(localStorage.getItem('tempo.learn.v1'))||{}}catch{}
 const persist=()=>{try{localStorage.setItem('tempo.learn.v1',JSON.stringify(prefs))}catch{}}
 const savedGroup=find(prefs.group)||groups[0]
 let current=savedGroup.items.find(v=>v.id===prefs.id)||savedGroup.items[0],collection=savedGroup
 let player,visible,limit
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'')
 const title=v=>v.group==='steps'?['0–500 Elo','600–1000 Elo','1000–1400 Elo','1400–1600 Elo'][v.no-1]:v.title
 tabs.innerHTML=groups.map(g=>`<button type="button" data-group="${g.key}">${g.name}</button>`).join('')
 function mark(reveal){
   for(const btn of list.querySelectorAll('[data-video]')){
     if(btn.dataset.video===current.id){
       btn.setAttribute('aria-current','true')
       if(reveal)list.scrollTop=btn.offsetTop>list.clientHeight-btn.offsetHeight?btn.offsetTop:0
     }else btn.removeAttribute('aria-current')
   }
 }
 function rows(reveal=false){
   const words=clean(query.value.trim()).split(/\s+/)
   visible=query.hidden?collection.items:pool.filter(v=>{
     const value=clean([v.label,v.title,v.creator,v.topics,title(v),v.no].join(' '))
     return words.every(w=>value.includes(w))
   })
   limit=Math.max(24,reveal?visible.indexOf(current)+1:0)
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(query.hidden&&b.dataset.group===collection.key))
   list.innerHTML=visible.length?'':'<p>No matching videos. Try a creator or opening name.</p>'
   list.scrollTop=0
   append(0);mark(reveal)
 }
 function append(start){
   list.querySelector('[data-more]')?.remove()
   list.insertAdjacentHTML('beforeend',visible.slice(start,limit).map(v=>`<button type="button" data-video="${v.id}">
     <span class="lr-img">${videoThumb(v.id,true)}<small>${learnClock(v.seconds)}</small></span>
     <span><strong>${v.no?'Ep. '+v.no+' · ':''}${esc(title(v))}</strong><small>${esc(v.creator)}${v.views?' · '+viewLabel(v.views):''}${v.related?' · Related to '+esc(v.related):''}</small></span></button>`).join('')+(visible.length>limit?'<button data-more>Show more videos</button>':''))
 }
 function play(v,autoplay,reveal=false,wide=false){
   current=v
   const group=find(v.group),index=group.items.indexOf(v)
   const saved=Number(prefs[v.id])
   const start=saved>0&&saved<v.seconds-5?saved:0
   prefs.group=v.group;prefs.id=v.id;persist()
   $('#lr-title').textContent=v.label+(v.no?' · Episode '+v.no:'')
   $('#lr-caption').innerHTML='<strong>'+esc(title(v))+'</strong><small>'+esc(v.creator)+' · '+learnClock(v.seconds)+(v.related?' · Related to '+esc(v.related):'')+'</small>'
   player=mountVideo(screen,v,{autoplay,start,wide,onProgress(t){
     const seconds=Math.floor(t/5)*5
     if(prefs[v.id]!==seconds){prefs[v.id]=seconds;persist()}
   },alternate:expand=>{
     let options=group.items
     if(v.group==='openings'){
       const sets=[...Object.values(openingLibrary.lessons),...Object.values(openingLibrary.families)]
       const set=sets.find(ids=>ids.includes(v.id))
       if(set)options=set.map(id=>group.items.find(x=>x.id===id)).filter(Boolean)
     }
     const idx=options.findIndex(x=>x.id===v.id)
     const alt=options[(idx+1)%options.length]
     if(query.hidden&&collection!==group)collection=group
     play(alt,true,true,expand)
   }})
   prev.disabled=index===0;next.disabled=index===group.items.length-1
   const step=dir=>{collection=group;closeSearch();play(group.items[index+dir],true,true)}
   prev.onclick=()=>step(-1);next.onclick=()=>step(1)
   if(reveal)rows(true);else mark(false)
 }
 function closeSearch(){query.hidden=true;query.value='';search.setAttribute('aria-expanded','false')}
 tabs.onclick=e=>{
   const key=e.target.closest('[data-group]')?.dataset.group
   if(key){collection=find(key);closeSearch();rows(true)}
 }
 search.onclick=()=>{
   if(query.hidden){query.hidden=false;search.setAttribute('aria-expanded','true');query.focus()}
   else closeSearch()
   rows()
 }
 query.oninput=()=>rows()
 query.onkeydown=e=>{if(e.key==='Escape'){closeSearch();rows(true);search.focus()}}
 list.onclick=e=>{
   if(e.target.closest('[data-more]')){limit+=24;append(limit-24);mark(false);return}
   const id=e.target.closest('[data-video]')?.dataset.video
   if(!id)return
   const chosen=visible.find(v=>v.id===id)
   if(chosen!==current)play(chosen,true)
   else player.resume()
   if(matchMedia('(max-width: 760px)').matches)screen.scrollIntoView({block:'start'})
 }

 play(current,false,true)
}




window.addEventListener('hashchange',route);route();
