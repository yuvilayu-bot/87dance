const expected=['8','7','d','a','n','c','e'];
const letters=[...document.querySelectorAll('.letter')];
const slots=[...document.querySelectorAll('.slot')];
const lockScreen=document.getElementById('lockScreen');
const characterScreen=document.getElementById('characterScreen');
const gameScreen=document.getElementById('gameScreen');
let placed=Array(7).fill(null),selectedLetter=null,dragged=null,offset={x:0,y:0};
let selectedCharacter='',step=0;

function showScreen(target){
  [lockScreen,characterScreen,gameScreen].forEach(x=>x.classList.remove('active'));
  target.classList.add('active');
}
function homePosition(letter){
  letter.style.left='';letter.style.top='';letter.style.right='';letter.style.bottom='';
  letter.style.display='grid';letter.classList.remove('selected','dragging');
}
function removeFromSlot(index){
  const value=placed[index];
  if(!value)return;
  placed[index]=null;slots[index].textContent='';slots[index].classList.remove('filled');
  const letter=letters.find(x=>x.dataset.letter===value);
  if(letter)homePosition(letter);
}
function place(letter,index){
  const value=letter.dataset.letter;
  const old=placed.indexOf(value);
  if(old>=0)removeFromSlot(old);
  if(placed[index])removeFromSlot(index);
  placed[index]=value;slots[index].textContent=value;slots[index].classList.add('filled');
  letter.style.display='none';letter.classList.remove('selected');
  selectedLetter=null;
  if(placed.every((v,i)=>v===expected[i]))setTimeout(()=>showScreen(characterScreen),300);
}
letters.forEach(letter=>{
  letter.addEventListener('click',e=>{
    if(dragged)return;
    letters.forEach(x=>x.classList.remove('selected'));
    selectedLetter=letter;letter.classList.add('selected');
  });
  letter.addEventListener('pointerdown',e=>{
    dragged=letter;letter.setPointerCapture(e.pointerId);
    const r=letter.getBoundingClientRect(),p=lockScreen.getBoundingClientRect();
    offset={x:e.clientX-r.left,y:e.clientY-r.top};
    letter.classList.add('dragging');letter.style.right='auto';letter.style.bottom='auto';
    letter.style.left=(r.left-p.left)+'px';letter.style.top=(r.top-p.top)+'px';
  });
  letter.addEventListener('pointermove',e=>{
    if(dragged!==letter)return;
    const p=lockScreen.getBoundingClientRect();
    letter.style.left=(e.clientX-p.left-offset.x)+'px';
    letter.style.top=(e.clientY-p.top-offset.y)+'px';
    slots.forEach(s=>{const r=s.getBoundingClientRect();s.classList.toggle('over',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)});
  });
  letter.addEventListener('pointerup',e=>{
    if(dragged!==letter)return;
    let target=null;
    slots.forEach(s=>{const r=s.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)target=Number(s.dataset.index);s.classList.remove('over')});
    letter.classList.remove('dragging');
    if(target!==null)place(letter,target);else homePosition(letter);
    setTimeout(()=>dragged=null,0);
  });
});
slots.forEach(slot=>{
  slot.addEventListener('click',()=>{
    const i=Number(slot.dataset.index);
    if(placed[i])removeFromSlot(i);
    else if(selectedLetter)place(selectedLetter,i);
  });
});

const questions=[
 {q:'게임 시작할 준비되셨나요?',run:true,yesNext:true},
 {q:'✨ 오늘 웃으셨나요?',yes:'잘했어요! 다른 사람에게 웃음을 주는 만큼 많이 웃어 주세요!',no:'왜요? 걱정되는 일이 있나요?'},
 {q:'🍚 오늘 식사는 잘하셨나요?',yes:'잘했어요! 많이 드세요.',no:'밥을 꼭 챙겨 드세요.'},
 {q:'😴 푹 쉬셨나요?',yes:'잘했어요! 열심히 일한 만큼 많이 주무세요.',no:'지금 바로 주무세요!'},
 {q:'💙 오늘도 {name}님을 보고 싶어 하는 팬이 있다는 걸 알고 계셨나요?',yesNext:true,no:'아니에요.'},
 {q:'👀 누군지 궁금하신가요?',run:true,yesNext:true},
 {q:'🥹 바로 저예요.',single:true},
 {q:'🌷 오늘도 행복한 하루 보내세요.',single:true},
 {q:'💙 또 만나요!',end:true}
];
const questionEl=document.getElementById('question');
const answersEl=document.getElementById('answers');
const replyEl=document.getElementById('reply');
const nextBtn=document.getElementById('nextBtn');
const progressBar=document.getElementById('progressBar');

document.querySelectorAll('.character').forEach(card=>card.onclick=()=>{
  selectedCharacter=card.dataset.character;step=0;showScreen(gameScreen);render();
});
function moveAway(btn){
  const a=answersEl.getBoundingClientRect();
  btn.style.left=Math.random()*Math.max(0,a.width-btn.offsetWidth)+'px';
  btn.style.top=(Math.random()*85-18)+'px';
}
function answer(message,nextImmediately=false){
  if(nextImmediately){step++;render();return}
  replyEl.textContent=message;replyEl.classList.add('show');nextBtn.classList.add('show');
}
function render(){
  const item=questions[step];
  questionEl.textContent=item.q.replace('{name}',selectedCharacter);
  answersEl.innerHTML='';replyEl.textContent='';replyEl.classList.remove('show');nextBtn.classList.remove('show');
  progressBar.style.width=((step+1)/questions.length*100)+'%';

  if(item.end){
    const b=document.createElement('button');b.className='answer yes';b.textContent='다시 하기';
    b.onclick=()=>showScreen(characterScreen);answersEl.appendChild(b);return;
  }
  if(item.single){
    const b=document.createElement('button');b.className='answer yes';b.textContent='다음';
    b.onclick=()=>{step++;render()};answersEl.appendChild(b);return;
  }
  const yes=document.createElement('button');yes.className='answer yes';yes.textContent='네';
  yes.onclick=()=>answer(item.yes||'',!!item.yesNext);answersEl.appendChild(yes);

  const no=document.createElement('button');no.className='answer';no.textContent='아니요';
  if(item.run){
    no.classList.add('runaway');no.style.left='58%';no.style.top='0';
    ['mouseenter','pointerdown','touchstart'].forEach(ev=>no.addEventListener(ev,e=>{e.preventDefault();moveAway(no)},{passive:false}));
  }else no.onclick=()=>answer(item.no||'');
  answersEl.appendChild(no);
}
nextBtn.onclick=()=>{step++;render()};

document.querySelectorAll('.tab').forEach(tab=>tab.onclick=()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));
  tab.classList.add('active');document.getElementById(tab.dataset.panel).classList.add('active');
});
