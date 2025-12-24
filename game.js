const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const qEl = document.getElementById('question');
const choicesEl = document.getElementById('choices');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const opsCheckboxes = [...document.querySelectorAll('.controls input[type=checkbox]')];
const difficultySel = document.getElementById('difficulty');
const modeSel = document.getElementById('mode');
const examCountInput = document.getElementById('examCount');
const examOptionsEl = document.getElementById('examOptions');
const examReviewEl = document.getElementById('examReview');
const streakEl = document.getElementById('streak');
const multEl = document.getElementById('mult');
const soundToggle = document.getElementById('soundToggle');
const timeBar = document.getElementById('timeBar');

let timer = null;
let timeLeft = 0;
let score = 0;
let best = parseInt(localStorage.getItem('a-math-best')||'0',10);
bestEl.textContent = best;

let mode = 'classic';
let globalTimer = null;
let globalTimeLeft = 0;
let examData = [];
let askedCount = 0;
let streak = 0;
let multiplier = 1;
let questionStart = 0;
let muted = false;

// แบบง่าย: WebAudio oscillator (fallback) และ mute control
let audioCtx = null;
function ensureAudio(){
	if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
	return audioCtx;
}
function playTone(type){
	if(muted) return;
	ensureAudio();
	const now = audioCtx.currentTime;
	const o = audioCtx.createOscillator();
	const g = audioCtx.createGain();
	o.type = (type==='correct') ? 'sine' : 'square';
	o.frequency.value = (type==='correct')?840:160;
	g.gain.value = 0.08;
	o.connect(g); g.connect(audioCtx.destination);
	o.start(now); o.stop(now + 0.14);
}

function getSelectedOps(){
	return opsCheckboxes.filter(c=>c.checked).map(c=>c.value);
}

function randInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }

function generateQuestion(ops, diff){
	let range;
	let timePerQ;
	if(diff==='easy'){range=[1,10];timePerQ=12}
	else if(diff==='medium'){range=[1,20];timePerQ=10}
	else {range=[-50,50];timePerQ=8}

	const op = ops[Math.floor(Math.random()*ops.length)];
	let a,b,ans;
	if(op==='/'){
		b = randInt(Math.max(1,range[0]),range[1]);
		ans = randInt(Math.max(1,range[0]),Math.max(1,range[1]));
		a = b*ans;
	}else{
		a = randInt(range[0],range[1]);
		b = randInt(range[0],range[1]);
		if(op==='-') ans = a - b;
		else if(op==='+') ans = a + b;
		else ans = a * b;
	}

	const text = `${a} ${op} ${b} = ?`;
	return {text,ans,timePerQ};
}

function shuffle(arr){ for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]} return arr }

// show/hide exam options
modeSel.onchange = () => {
	mode = modeSel.value;
	examOptionsEl.style.display = (mode === 'exam') ? 'inline-flex' : 'none';
	// for time-attack we can show different UI later
};

// update multiplier & streak UI
function updateStreak(correct, responseTime){
	if(correct){
		streak++;
		// increase multiplier every 3 in a row, max 5
		multiplier = Math.min(5, 1 + Math.floor(streak / 3));
		// quick bonus when answered fast
		const bonus = responseTime < 1200 ? 5 : 0;
		streakEl.textContent = streak;
		multEl.textContent = multiplier;
		// small pulse animation
		streakEl.classList.add('pulse'); multEl.classList.add('pulse');
		setTimeout(()=>{ streakEl.classList.remove('pulse'); multEl.classList.remove('pulse'); }, 360);
		return bonus;
	}else{
		streak = 0;
		multiplier = 1;
		streakEl.textContent = 0;
		multEl.textContent = 1;
		// small shake to indicate mistake
		qEl.classList.add('shake');
		setTimeout(()=> qEl.classList.remove('shake'), 420);
		return 0;
	}
}

// updated start handler to support modes
startBtn.onclick = ()=>{
	score = 0; scoreEl.textContent = 0;
	streak = 0; multiplier = 1; streakEl.textContent = 0; multEl.textContent = 1;
	examData = []; askedCount = 0;
	examReviewEl.style.display = 'none'; examReviewEl.innerHTML = '';
	clearInterval(globalTimer);
	// mode-specific setup
	if(mode === 'time-attack'){
		// total time depends on difficulty
		const d = difficultySel.value;
		globalTimeLeft = (d === 'easy' ? 90 : d === 'medium' ? 60 : 45);
		timerEl.textContent = globalTimeLeft;
		globalTimer = setInterval(()=>{
			globalTimeLeft--;
			timerEl.textContent = globalTimeLeft;
			if(globalTimeLeft <= 0){
				clearInterval(globalTimer);
				endTimeAttack();
			}
		},1000);
		// start questions as usual
		nextQuestion();
	} else if(mode === 'exam'){
		// exam: limit number of questions
		askedCount = 0;
		nextQuestion();
	} else {
		// classic
		nextQuestion();
	}
};

// when reset, clear global timers and UI
resetBtn.onclick = ()=>{
	clearInterval(timer);
	clearInterval(globalTimer);
	score = 0; scoreEl.textContent = 0;
	streak = 0; multiplier = 1; streakEl.textContent = 0; multEl.textContent = 1;
	qEl.textContent = 'กดเริ่มเพื่อเล่น';
	choicesEl.innerHTML = '';
	timerEl.textContent = '0';
	timeBar.style.width = '0%';
	examReviewEl.style.display = 'none'; examReviewEl.innerHTML = '';
};

// update nextQuestion to account for exam/question limits
function nextQuestion(){
	const ops = getSelectedOps();
	if(ops.length===0){ alert('กรุณาเลือกอย่างน้อย 1 ประเภท'); return; }
	const diff = difficultySel.value;
	const q = generateQuestion(ops,diff);
	// if exam mode, stop when reached count
	if(mode === 'exam'){
		const maxQ = parseInt(examCountInput.value||'10',10);
		if(askedCount >= maxQ){ finishExam(); return; }
		askedCount++;
		// store meta for review
		examData.push({ text: q.text, ans: q.ans, chosen: null });
	}
	qEl.textContent = q.text;
	choicesEl.innerHTML = '';
	const opts = new Set([q.ans]);
	while(opts.size<4){
		const delta = randInt(-10,10);
		opts.add(q.ans + delta || q.ans+1);
	}
	const arr = shuffle(Array.from(opts));
	arr.forEach(v=>{
		const btn = document.createElement('button');
		btn.className='choice';
		btn.textContent = v;
		btn.onclick = ()=>handleChoice(btn, v===q.ans);
		choicesEl.appendChild(btn);
	});
	// record start time for quick-bonus
	questionStart = Date.now();
	// time per question only when NOT in time-attack (time-attack uses global time)
	if(mode !== 'time-attack') resetTimer(q.timePerQ);
}

// update resetTimer to animate timeBar
function resetTimer(seconds){
	clearInterval(timer);
	timeLeft = seconds;
	timerEl.textContent = timeLeft;
	// set initial width 100%
	timeBar.style.width = '100%';
	const start = Date.now();
	timer = setInterval(()=>{
		const elapsed = Math.floor((Date.now() - start) / 1000);
		timeLeft = seconds - elapsed;
		timerEl.textContent = Math.max(0, timeLeft);
		// update width
		const pct = Math.max(0, (timeLeft / seconds) * 100);
		timeBar.style.width = pct + '%';
		if(timeLeft<=0){
			clearInterval(timer);
			// time out -> penalize and next question
			Array.from(choicesEl.children).forEach(b=>b.onclick=null);
			score = Math.max(0, score - 3);
			scoreEl.textContent = score;
			setTimeout(nextQuestion, 600);
		}
	},200);
}

// adapt handleChoice to use multiplier, bonus, sound and animations
function handleChoice(btn, correct){
	Array.from(choicesEl.children).forEach(b=>b.onclick=null);
	const responseTime = Date.now() - questionStart;
	let quickBonus = 0;
	if(correct){
		btn.classList.add('correct');
		quickBonus = updateStreak(true, responseTime);
		const base = 10 * multiplier;
		const gained = base + quickBonus;
		score += gained;
		scoreEl.textContent = score;
		playTone('correct');
		burstConfetti(26);
		// spawn sparkles near the button/question
		const rect = qEl.getBoundingClientRect();
		const parentRect = document.querySelector('.container').getBoundingClientRect();
		const xPct = ((rect.left + rect.width/2) - parentRect.left) / parentRect.width * 100;
		const yPct = ((rect.top + rect.height/2) - parentRect.top) / parentRect.height * 100;
		spawnSparkles(xPct, yPct, 10);
		qEl.classList.add('glow');
		setTimeout(()=> qEl.classList.remove('glow'), 700);
	}else{
		btn.classList.add('wrong');
		updateStreak(false);
		score = Math.max(0, score - 5);
		scoreEl.textContent = score;
		playTone('wrong');
	}
	if(score>best){ best = score; localStorage.setItem('a-math-best',best); bestEl.textContent = best; }

	// if exam mode and asked enough -> finish, else continue
	if(mode === 'exam'){
		const maxQ = parseInt(examCountInput.value||'10',10);
		if(askedCount >= maxQ){ setTimeout(finishExam, 400); return; }
	}
	setTimeout(nextQuestion, 700);
}

function spawnSparkles(xPct = 50, yPct = 40, count = 14){
	const container = document.querySelector('.sparkles');
	if(!container) return;
	for(let i=0;i<count;i++){
		const s = document.createElement('span');
		s.className = 'sparkle';
		s.style.left = `calc(${xPct}% + ${Math.random()*60-30}px)`;
		s.style.top = `calc(${yPct}% + ${Math.random()*60-30}px)`;
		const colors = ['#fff','#ffd166','#ff6b6b','#7afcff','#b78bff','#ffd6a5'];
		s.style.background = colors[Math.floor(Math.random()*colors.length)];
		container.appendChild(s);
		setTimeout(()=> s.remove(), 1100 + Math.random()*500);
	}
}

function burstConfetti(count = 36){
	const container = document.getElementById('confetti');
	if(!container) return;
	const colors = ['#ff6b6b','#ffd166','#7afcff','#55e6c1','#8b5cf6','#4de0ff','#ff6bd6','#ffd6a5'];
	for(let i=0;i<count;i++){
		const el = document.createElement('span');
		el.className = 'confetti-piece';
		el.style.left = (5 + Math.random()*90) + '%';
		el.style.background = colors[Math.floor(Math.random()*colors.length)];
		el.style.top = (Math.random()*12 - 6) + '%';
		el.style.transform = `rotate(${Math.random()*720 - 360}deg)`;
		el.style.animationDelay = (Math.random()*260) + 'ms';
		// occasional larger pieces
		if(Math.random() < 0.12){ el.style.width = '20px'; el.style.height = '26px'; el.style.borderRadius = '4px' }
		container.appendChild(el);
		setTimeout(()=> el.remove(), 1600 + Math.random()*900);
	}
}

function endTimeAttack(){
	// stop question timer as well
	clearInterval(timer);
	choicesEl.innerHTML = '';
	qEl.textContent = 'หมดเวลา! คะแนนสุดท้าย: ' + score;
	// could show a restart / share UI here
}

function finishExam(){
	// stop any timers
	clearInterval(timer);
	choicesEl.innerHTML = '';
	qEl.textContent = 'สอบเสร็จแล้ว คะแนน: ' + score;
	// show review
	examReviewEl.innerHTML = '';
	examData.forEach((it, idx)=>{
		const div = document.createElement('div');
		div.className = 'exam-item';
		div.innerHTML = `<div class="meta">ข้อที่ ${idx+1}</div>
			<div>${it.text.replace('= ?','')}</div>
			<div>เฉลย: <span class="correct">${it.ans}</span></div>
			<div>คำตอบคุณ: ${ (it.chosen===null) ? '<span class="wrong">ไม่ได้ตอบ</span>' : (it.chosen===it.ans ? '<span class="correct">'+it.chosen+'</span>' : '<span class="wrong">'+it.chosen+'</span>') }</div>`;
		examReviewEl.appendChild(div);
	});
	examReviewEl.style.display = 'block';
}

// load persisted sounds on startup
loadStoredSounds();