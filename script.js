class MathGame {
    constructor() {
        this.score = 0;
        this.problemsSolved = 0;
        this.timeLeft = 60;
        this.initialTime = 60;
        this.gameActive = false;
        this.difficulty = 'medium';
        this.timerInterval = null;
        this.currentProblem = null;
        this.highScores = [];

        this.initializeElements();
        this.attachEventListeners();
        this.createAudioContext();
        this.loadHighScores();
    }

    initializeElements() {
        this.scoreDisplay = document.getElementById('score');
        this.timerDisplay = document.getElementById('timer');
        this.timeSelect = document.getElementById('timeSelect');
        this.difficultySelect = document.getElementById('difficulty');
        this.problemDisplay = document.getElementById('problem');
        this.answerInput = document.getElementById('answer');
        this.submitBtn = document.getElementById('submitBtn');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.feedbackDisplay = document.getElementById('feedback');
        this.gameOverScreen = document.getElementById('gameOver');
        this.finalScoreDisplay = document.getElementById('finalScore');
        this.problemsSolvedDisplay = document.getElementById('problemsSolved');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.fallingStarsContainer = document.getElementById('fallingStars');
        this.animeEffect = document.getElementById('animeEffect');
        this.animeScore = document.getElementById('animeScore');
        this.leaderboardBtn = document.getElementById('leaderboardBtn');
        this.leaderboardModal = document.getElementById('leaderboardModal');
        this.leaderboardList = document.getElementById('leaderboardList');
        this.closeLeaderboard = document.getElementById('closeLeaderboard');
        this.clearLeaderboard = document.getElementById('clearLeaderboard');
    }

    createAudioContext() {
        const audioContext = window.AudioContext || window.webkitAudioContext;
        if (audioContext) {
            this.audioContext = new audioContext();
        }
    }

    playSound(frequency, duration, type = 'sine') {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    attachEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.submitBtn.addEventListener('click', () => this.checkAnswer());
        this.answerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.checkAnswer();
        });
        this.timeSelect.addEventListener('change', (e) => {
            this.initialTime = parseInt(e.target.value);
            this.timeLeft = this.initialTime;
            this.timerDisplay.textContent = this.initialTime;
        });
        this.difficultySelect.addEventListener('change', (e) => {
            this.difficulty = e.target.value;
        });
        this.playAgainBtn.addEventListener('click', () => this.startGame());
        this.leaderboardBtn.addEventListener('click', () => this.showLeaderboard());
        this.closeLeaderboard.addEventListener('click', () => this.hideLeaderboard());
        this.clearLeaderboard.addEventListener('click', () => this.clearAllScores());
        this.leaderboardModal.addEventListener('click', (e) => {
            if (e.target === this.leaderboardModal) this.hideLeaderboard();
        });
    }

    startGame() {
        this.score = 0;
        this.problemsSolved = 0;
        this.initialTime = parseInt(this.timeSelect.value);
        this.timeLeft = this.initialTime;
        this.gameActive = true;
        this.gameOverScreen.style.display = 'none';
        
        this.updateDisplay();
        this.generateProblem();
        this.answerInput.focus();
        this.startTimer();
        this.startBtn.disabled = true;
        this.submitBtn.disabled = false;
        this.timeSelect.disabled = true;
        this.difficultySelect.disabled = true;
        
        this.playSound(523.25, 0.2); // C5
    }

    generateProblem() {
        const ranges = {
            easy: { max: 10, operations: ['+', '-'] },
            medium: { max: 50, operations: ['+', '-', '*'] },
            hard: { max: 100, operations: ['+', '-', '*', '/'] }
        };

        if (this.difficulty === 'hard') {
            this.generateHardProblem();
        } else {
            const config = ranges[this.difficulty];
            const num1 = Math.floor(Math.random() * config.max) + 1;
            const num2 = Math.floor(Math.random() * config.max) + 1;
            const operation = config.operations[Math.floor(Math.random() * config.operations.length)];

            this.currentProblem = {
                num1,
                num2,
                operation,
                answer: this.calculateAnswer(num1, num2, operation)
            };

            this.displayProblem();
        }
    }

    generateHardProblem() {
        const operations = ['+', '-', '*', '/'];
        const num1 = Math.floor(Math.random() * 50) + 1;
        const num2 = Math.floor(Math.random() * 50) + 1;
        const num3 = Math.floor(Math.random() * 50) + 1;
        const num4 = Math.floor(Math.random() * 50) + 1;

        const op1 = operations[Math.floor(Math.random() * operations.length)];
        const op2 = operations[Math.floor(Math.random() * operations.length)];
        const op3 = operations[Math.floor(Math.random() * operations.length)];

        // คำนวณตามลำดับการดำเนินการ (*, / ก่อน แล้วจึง +, -)
        let result = num1;
        let expression = `${num1} ${op1} ${num2} ${op2} ${num3} ${op3} ${num4}`;

        // คำนวณ step by step
        let temp1 = this.calculateAnswer(num1, num2, op1);
        let temp2 = this.calculateAnswer(temp1, num3, op2);
        let answer = this.calculateAnswer(temp2, num4, op3);

        this.currentProblem = {
            expression,
            answer: Math.round(answer * 100) / 100
        };

        this.displayHardProblem();
    }

    displayProblem() {
        const { num1, num2, operation } = this.currentProblem;
        this.problemDisplay.textContent = `${num1} ${operation} ${num2}`;
        this.answerInput.value = '';
        this.feedbackDisplay.textContent = '';
        this.feedbackDisplay.className = 'feedback';
    }

    displayHardProblem() {
        const { expression } = this.currentProblem;
        this.problemDisplay.textContent = expression;
        this.answerInput.value = '';
        this.feedbackDisplay.textContent = '';
        this.feedbackDisplay.className = 'feedback';
    }

    calculateAnswer(num1, num2, operation) {
        switch(operation) {
            case '+': return num1 + num2;
            case '-': return num1 - num2;
            case '*': return num1 * num2;
            case '/': return Math.round((num1 / num2) * 100) / 100;
            default: return 0;
        }
    }

    createFallingStar() {
        const container = this.fallingStarsContainer;
        const starCount = 50;
        const stars = ['⭐', '✨', '💫', '🌟'];

        for (let i = 0; i < starCount; i++) {
            const star = document.createElement('div');
            const randomX = Math.random() * window.innerWidth;
            const randomStar = stars[Math.floor(Math.random() * stars.length)];
            const randomDelay = Math.random() * 0.1;

            // สุ่มเลือกทิศทางตกของดาว
            const direction = Math.random();
            let animationClass = 'falling-star';
            
            if (direction < 0.33) {
                animationClass = 'falling-star-left';
            } else if (direction > 0.66) {
                animationClass = 'falling-star-right';
            }

            star.className = `falling-star ${animationClass}`;
            star.textContent = randomStar;
            star.style.left = randomX + 'px';
            star.style.top = '-50px';
            star.style.animationDelay = randomDelay + 's';

            container.appendChild(star);

            // ลบ element หลังจากแอนิเมชันเสร็จ
            setTimeout(() => {
                star.remove();
            }, 2100);
        }
    }

    createAnimeEffect() {
        this.animeScore.textContent = this.score;
        this.animeEffect.classList.add('show');

        // สร้าง particles
        const particlesContainer = this.animeEffect.querySelector('.anime-particles');
        particlesContainer.innerHTML = '';

        // สร้างดาว
        for (let i = 0; i < 12; i++) {
            const star = document.createElement('div');
            star.className = 'particle star';
            star.textContent = ['⭐', '✨', '💫', '🌟'][Math.floor(Math.random() * 4)];
            
            const angle = (Math.PI * 2 * i) / 12;
            const distance = 200 + Math.random() * 100;
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance;
            
            star.style.left = '50%';
            star.style.top = '50%';
            star.style.setProperty('--tx', tx + 'px');
            star.style.setProperty('--ty', ty + 'px');
            star.style.setProperty('--delay', Math.random() * 0.2 + 's');
            
            particlesContainer.appendChild(star);
        }

        // สร้าง spark
        for (let i = 0; i < 20; i++) {
            const spark = document.createElement('div');
            spark.className = 'particle spark';
            
            const angle = Math.random() * Math.PI * 2;
            const distance = 150 + Math.random() * 150;
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance;
            
            spark.style.left = '50%';
            spark.style.top = '50%';
            spark.style.setProperty('--tx', tx + 'px');
            spark.style.setProperty('--ty', ty + 'px');
            spark.style.animationDelay = Math.random() * 0.3 + 's';
            
            particlesContainer.appendChild(spark);
        }

        // เล่นเสียง
        this.playSound(659.25, 0.2);
        this.playSound(784.00, 0.2);
        this.playSound(880.00, 0.3);

        // ซ่อน anime effect หลังจากเล่น animation
        setTimeout(() => {
            this.animeEffect.classList.remove('show');
        }, 2500);
    }

    checkAnswer() {
        if (!this.gameActive) return;

        const userAnswer = parseFloat(this.answerInput.value);
        const correctAnswer = this.currentProblem.answer;

        if (userAnswer === correctAnswer) {
            this.score += 10;
            this.problemsSolved++;
            this.feedbackDisplay.textContent = '✓ ถูกต้อง!';
            this.feedbackDisplay.className = 'feedback correct';
            this.updateDisplay();
            
            // เสียงสำเร็จ
            this.playSound(523.25, 0.1); // C5
            this.playSound(659.25, 0.1); // E5

            // เอฟเฟคดาวตก
            this.createFallingStar();

            setTimeout(() => {
                this.generateProblem();
                this.answerInput.focus();
            }, 500);
        } else {
            this.feedbackDisplay.textContent = `✗ ผิด! คำตอบคือ ${correctAnswer}`;
            this.feedbackDisplay.className = 'feedback incorrect';
            
            // เสียงผิด
            this.playSound(349.23, 0.2); // F4
        }
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            this.timerDisplay.textContent = this.timeLeft;

            if (this.timeLeft <= 10) {
                this.timerDisplay.style.color = '#e74c3c';
            }

            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
    }

    loadHighScores() {
        const saved = localStorage.getItem('mathGameHighScores');
        if (saved) {
            this.highScores = JSON.parse(saved);
        }
    }

    saveHighScore() {
        const playerName = this.getPlayerName();
        const newScore = {
            name: playerName,
            score: this.score,
            problems: this.problemsSolved,
            difficulty: this.difficulty,
            date: new Date().toLocaleDateString('th-TH')
        };

        this.highScores.push(newScore);
        this.highScores.sort((a, b) => b.score - a.score);
        this.highScores = this.highScores.slice(0, 10); // เก็บแค่ top 10

        localStorage.setItem('mathGameHighScores', JSON.stringify(this.highScores));
    }

    getPlayerName() {
        const saved = localStorage.getItem('mathGamePlayerName');
        if (saved) {
            return saved;
        }
        
        const name = prompt('กรุณาใส่ชื่อของคุณ:', 'ผู้เล่น');
        if (name && name.trim()) {
            localStorage.setItem('mathGamePlayerName', name.trim());
            return name.trim();
        }
        return 'ผู้เล่น';
    }

    showLeaderboard() {
        this.leaderboardModal.classList.add('show');
        this.renderLeaderboard();
    }

    hideLeaderboard() {
        this.leaderboardModal.classList.remove('show');
    }

    renderLeaderboard() {
        if (this.highScores.length === 0) {
            this.leaderboardList.innerHTML = '<p class="no-scores">ยังไม่มีคะแนน</p>';
            return;
        }

        const ranks = ['🥇', '🥈', '🥉'];
        const html = this.highScores.map((score, index) => {
            const rank = index + 1;
            const medal = ranks[index] || rank;
            const rankClass = rank <= 3 ? `rank-${rank}` : 'other';
            
            return `
                <div class="leaderboard-item ${rankClass}">
                    <div class="rank-badge ${rankClass}">${medal}</div>
                    <div class="rank-info">
                        <div>
                            <div class="rank-name">${score.name}</div>
                            <small style="color: #999;">${score.difficulty} • ${score.date}</small>
                        </div>
                        <div class="rank-score">${score.score}</div>
                    </div>
                </div>
            `;
        }).join('');

        this.leaderboardList.innerHTML = html;
    }

    clearAllScores() {
        if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบคะแนนทั้งหมด?')) {
            this.highScores = [];
            localStorage.removeItem('mathGameHighScores');
            this.renderLeaderboard();
        }
    }

    endGame() {
        this.gameActive = false;
        clearInterval(this.timerInterval);
        this.submitBtn.disabled = true;
        this.startBtn.disabled = false;
        this.timeSelect.disabled = false;
        this.difficultySelect.disabled = false;

        this.finalScoreDisplay.textContent = this.score;
        this.problemsSolvedDisplay.textContent = this.problemsSolved;
        
        // บันทึกคะแนน
        this.saveHighScore();

        // แสดง anime effect
        this.createAnimeEffect();

        // แสดง game over screen หลังจาก anime effect จบ
        setTimeout(() => {
            this.gameOverScreen.style.display = 'block';
        }, 1500);
    }

    resetGame() {
        this.gameActive = false;
        clearInterval(this.timerInterval);
        this.score = 0;
        this.problemsSolved = 0;
        this.timeLeft = parseInt(this.timeSelect.value);
        this.submitBtn.disabled = false;
        this.startBtn.disabled = false;
        this.timeSelect.disabled = false;
        this.difficultySelect.disabled = false;
        this.gameOverScreen.style.display = 'none';
        this.timerDisplay.style.color = '';

        this.updateDisplay();
        this.feedbackDisplay.textContent = '';
        this.answerInput.value = '';
        this.problemDisplay.textContent = '0 + 0';
    }

    updateDisplay() {
        this.scoreDisplay.textContent = this.score;
        this.timerDisplay.textContent = this.timeLeft;
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    new MathGame();
});
