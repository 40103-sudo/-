class SudokuGame {
    constructor() {
        this.grid = [];
        this.initialGrid = [];
        this.solvedGrid = [];
        this.difficulty = 'medium';
        this.startTime = null;
        this.timerInterval = null;
        this.currentScore = 0;
        this.totalScore = 0;
        this.completedLevels = 0;
        this.levelSequence = ['easy', 'medium', 'hard'];
        this.currentLevelIndex = 0;
        this.gameTime = 0;
        this.difficultySettings = {
            easy: { removed: 30, name: 'ง่าย 🟢', basePoints: 100 },
            medium: { removed: 50, name: 'ปานกลาง 🟡', basePoints: 250 },
            hard: { removed: 60, name: 'ยาก 🔴', basePoints: 500 }
        };
        this.loadStats();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Level selection buttons
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const level = e.currentTarget.dataset.level;
                this.startGame(level);
            });
        });

        // Game screen buttons
        document.getElementById('solveBtn')?.addEventListener('click', () => this.showSolution());
        document.getElementById('resetBtn')?.addEventListener('click', () => this.reset());
        document.getElementById('backBtn')?.addEventListener('click', () => this.backToMenu());

        // Result screen buttons
        document.getElementById('nextBtn')?.addEventListener('click', () => this.nextLevel());
        document.getElementById('menuBtn')?.addEventListener('click', () => this.backToMenu());
    }

    loadStats() {
        const stats = localStorage.getItem('sudokuStats');
        if (stats) {
            const data = JSON.parse(stats);
            this.totalScore = data.totalScore || 0;
            this.completedLevels = data.completedLevels || 0;
        }
        this.updateStatsDisplay();
    }

    saveStats() {
        localStorage.setItem('sudokuStats', JSON.stringify({
            totalScore: this.totalScore,
            completedLevels: this.completedLevels
        }));
    }

    updateStatsDisplay() {
        document.getElementById('totalScore').textContent = this.totalScore;
        document.getElementById('completedLevels').textContent = this.completedLevels;
    }

    startGame(level) {
        this.difficulty = level;
        this.currentLevelIndex = this.levelSequence.indexOf(level);
        this.generatePuzzle();
        this.showGameScreen();
        this.startShipAnimation();
        this.startTimer();
        this.renderGrid();
    }

    showGameScreen() {
        document.getElementById('menuScreen').classList.remove('active');
        document.getElementById('gameScreen').classList.add('active');
        document.getElementById('resultScreen').classList.remove('active');
        
        document.getElementById('levelDisplay').textContent = this.difficultySettings[this.difficulty].name;
    }

    startShipAnimation() {
        const ship = document.getElementById('ship');
        ship.className = 'ship';
        
        if (this.difficulty === 'easy') {
            ship.classList.add('easy-ship');
        } else if (this.difficulty === 'medium') {
            ship.classList.add('medium-ship');
        } else if (this.difficulty === 'hard') {
            ship.classList.add('hard-ship');
        }
    }

    startTimer() {
        this.startTime = Date.now();
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            this.gameTime = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(this.gameTime / 60);
            const seconds = this.gameTime % 60;
            document.getElementById('timer').textContent = 
                `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }, 1000);
    }

    generatePuzzle() {
        this.grid = Array(9).fill().map(() => Array(9).fill(0));
        this.fillDiagonal();
        this.solve(this.grid);
        this.solvedGrid = this.grid.map(row => [...row]);
        this.removeNumbers();
        this.initialGrid = this.grid.map(row => [...row]);
    }

    fillDiagonal() {
        for (let i = 0; i < 9; i += 3) {
            this.fillBox(i, i);
        }
    }

    fillBox(row, col) {
        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
        let idx = 0;
        for (let i = row; i < row + 3; i++) {
            for (let j = col; j < col + 3; j++) {
                this.grid[i][j] = nums[idx++];
            }
        }
    }

    solve(grid) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] === 0) {
                    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
                    for (let num of nums) {
                        if (this.isValid(grid, row, col, num)) {
                            grid[row][col] = num;
                            if (this.solve(grid)) return true;
                            grid[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    isValid(grid, row, col, num) {
        for (let i = 0; i < 9; i++) {
            if (grid[row][i] === num || grid[i][col] === num) return false;
        }
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if (grid[i][j] === num) return false;
            }
        }
        return true;
    }

    removeNumbers() {
        const removed = this.difficultySettings[this.difficulty].removed;
        let count = removed;
        while (count > 0) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);
            if (this.grid[row][col] !== 0) {
                this.grid[row][col] = 0;
                count--;
            }
        }
    }

    renderGrid() {
        const gridElement = document.getElementById('sudokuGrid');
        gridElement.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                const cell = document.createElement('input');
                cell.type = 'text';
                cell.className = 'sudoku-cell';
                cell.maxLength = '1';
                cell.dataset.row = i;
                cell.dataset.col = j;

                if (this.initialGrid[i][j] !== 0) {
                    cell.value = this.initialGrid[i][j];
                    cell.className += ' initial';
                    cell.disabled = true;
                } else if (this.grid[i][j] !== 0) {
                    cell.value = this.grid[i][j];
                    cell.className += ' user-input';
                }

                cell.addEventListener('input', (e) => this.handleInput(e, i, j));
                gridElement.appendChild(cell);
            }
        }
    }

    handleInput(e, row, col) {
        const value = e.target.value;
        if (value === '') {
            this.grid[row][col] = 0;
            e.target.classList.remove('error');
        } else if (/^[1-9]$/.test(value)) {
            this.grid[row][col] = parseInt(value);
            e.target.classList.remove('error');
            this.checkValid();
        } else {
            e.target.value = '';
        }
    }

    checkValid() {
        const cells = document.querySelectorAll('.sudoku-cell');
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const value = this.grid[row][col];

            if (value !== 0 && !this.isValidPosition(row, col, value)) {
                cell.classList.add('error');
            } else {
                cell.classList.remove('error');
            }
        });

        if (this.isComplete()) {
            clearInterval(this.timerInterval);
            this.calculateScore();
            this.showResult();
        }
    }

    calculateScore() {
        const basePoints = this.difficultySettings[this.difficulty].basePoints;
        const timeBonus = Math.max(0, 300 - this.gameTime);
        const bonusMultiplier = timeBonus > 0 ? 1 + (timeBonus / 300) * 0.5 : 1;
        this.currentScore = Math.round(basePoints * bonusMultiplier);
        this.totalScore += this.currentScore;
        this.completedLevels++;
        this.saveStats();
    }

    showResult() {
        const minutes = Math.floor(this.gameTime / 60);
        const seconds = this.gameTime % 60;
        
        document.getElementById('resultLevel').textContent = this.difficultySettings[this.difficulty].name;
        document.getElementById('resultTime').textContent = 
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        document.getElementById('resultPoints').textContent = `+${this.currentScore} คะแนน`;
        document.getElementById('currentLevel').textContent = 
            `${this.currentLevelIndex + 1}/3`;
        
        const progressWidth = ((this.currentLevelIndex + 1) / 3) * 100;
        document.getElementById('progressFill').style.width = progressWidth + '%';

        document.getElementById('gameScreen').classList.remove('active');
        document.getElementById('resultScreen').classList.add('active');
        
        this.updateStatsDisplay();
    }

    nextLevel() {
        if (this.currentLevelIndex < 2) {
            const nextLevel = this.levelSequence[this.currentLevelIndex + 1];
            this.startGame(nextLevel);
        } else {
            this.backToMenu();
        }
    }

    backToMenu() {
        clearInterval(this.timerInterval);
        document.getElementById('menuScreen').classList.add('active');
        document.getElementById('gameScreen').classList.remove('active');
        document.getElementById('resultScreen').classList.remove('active');
        document.getElementById('message').textContent = '';
    }

    isValidPosition(row, col, num) {
        for (let i = 0; i < 9; i++) {
            if (i !== col && this.grid[row][i] === num) return false;
            if (i !== row && this.grid[i][col] === num) return false;
        }
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if ((i !== row || j !== col) && this.grid[i][j] === num) return false;
            }
        }
        return true;
    }

    isComplete() {
        return this.grid.every((row, i) =>
            row.every((cell, j) => cell === this.solvedGrid[i][j])
        );
    }

    showSolution() {
        this.grid = this.solvedGrid.map(row => [...row]);
        this.renderGrid();
        document.getElementById('message').textContent = 'นี่คือคำตอบ';
        clearInterval(this.timerInterval);
    }

    reset() {
        this.grid = this.initialGrid.map(row => [...row]);
        this.renderGrid();
        document.getElementById('message').textContent = '';
        clearInterval(this.timerInterval);
        this.startTimer();
    }
}

const game = new SudokuGame();
