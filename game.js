const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
const BLOCK_SIZE = 20;

const TETROMINOS = {
    I: {
        shape: [[1, 1, 1, 1]],
        color: '#00f5ff'
    },
    O: {
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: '#ffd700'
    },
    T: {
        shape: [
            [0, 1, 0],
            [1, 1, 1]
        ],
        color: '#a855f7'
    },
    S: {
        shape: [
            [0, 1, 1],
            [1, 1, 0]
        ],
        color: '#22c55e'
    },
    Z: {
        shape: [
            [1, 1, 0],
            [0, 1, 1]
        ],
        color: '#ef4444'
    },
    J: {
        shape: [
            [1, 0, 0],
            [1, 1, 1]
        ],
        color: '#3b82f6'
    },
    L: {
        shape: [
            [0, 0, 1],
            [1, 1, 1]
        ],
        color: '#f97316'
    }
};

const TETROMINO_TYPES = Object.keys(TETROMINOS);

class TetrisGame {
    constructor() {
        this.gameCanvas = document.getElementById('gameCanvas');
        this.nextCanvas = document.getElementById('nextCanvas');
        this.ctx = this.gameCanvas.getContext('2d');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.board = [];
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameState = 'idle';
        this.dropInterval = 1000;
        this.lastDropTime = 0;
        
        this.init();
        this.bindEvents();
    }
    
    init() {
        this.board = Array.from({ length: BOARD_HEIGHT }, () => 
            Array(BOARD_WIDTH).fill(null)
        );
        this.spawnPiece();
        this.draw();
    }
    
    spawnPiece() {
        const type = this.nextPiece || TETROMINO_TYPES[Math.floor(Math.random() * TETROMINO_TYPES.length)];
        this.nextPiece = TETROMINO_TYPES[Math.floor(Math.random() * TETROMINO_TYPES.length)];
        
        this.currentPiece = {
            type: type,
            shape: TETROMINOS[type].shape.map(row => [...row]),
            color: TETROMINOS[type].color,
            x: Math.floor((BOARD_WIDTH - TETROMINOS[type].shape[0].length) / 2),
            y: 0
        };
        
        if (!this.isValidPosition()) {
            this.gameOver();
        }
    }
    
    isValidPosition(offsetX = 0, offsetY = 0, shape = null) {
        const piece = shape || this.currentPiece.shape;
        
        for (let row = 0; row < piece.length; row++) {
            for (let col = 0; col < piece[row].length; col++) {
                if (piece[row][col]) {
                    const newX = this.currentPiece.x + col + offsetX;
                    const newY = this.currentPiece.y + row + offsetY;
                    
                    if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
                        return false;
                    }
                    
                    if (newY >= 0 && this.board[newY][newX]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
    
    rotatePiece() {
        const shape = this.currentPiece.shape;
        const rotated = shape[0].map((_, colIndex) => 
            shape.map(row => row[colIndex]).reverse()
        );
        
        if (this.isValidPosition(0, 0, rotated)) {
            this.currentPiece.shape = rotated;
        } else {
            const kicks = [-1, 1, -2, 2];
            for (const kick of kicks) {
                if (this.isValidPosition(kick, 0, rotated)) {
                    this.currentPiece.x += kick;
                    this.currentPiece.shape = rotated;
                    break;
                }
            }
        }
    }
    
    movePiece(dx, dy) {
        if (this.isValidPosition(dx, dy)) {
            this.currentPiece.x += dx;
            this.currentPiece.y += dy;
            return true;
        }
        return false;
    }
    
    hardDrop() {
        while (this.movePiece(0, 1)) {
            this.score += 2;
        }
        this.lockPiece();
    }
    
    lockPiece() {
        for (let row = 0; row < this.currentPiece.shape.length; row++) {
            for (let col = 0; col < this.currentPiece.shape[row].length; col++) {
                if (this.currentPiece.shape[row][col]) {
                    const boardY = this.currentPiece.y + row;
                    const boardX = this.currentPiece.x + col;
                    if (boardY >= 0) {
                        this.board[boardY][boardX] = this.currentPiece.color;
                    }
                }
            }
        }
        this.clearLines();
        this.spawnPiece();
    }
    
    clearLines() {
        let clearedLines = 0;
        
        for (let row = BOARD_HEIGHT - 1; row >= 0; row--) {
            if (this.board[row].every(cell => cell !== null)) {
                this.board.splice(row, 1);
                this.board.unshift(Array(BOARD_WIDTH).fill(null));
                clearedLines++;
                row++;
            }
        }
        
        if (clearedLines > 0) {
            const lineScores = [0, 100, 300, 500, 800];
            this.score += lineScores[clearedLines] * this.level;
            this.lines += clearedLines;
            
            const newLevel = Math.floor(this.lines / 10) + 1;
            if (newLevel > this.level) {
                this.level = newLevel;
                this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            }
        }
    }
    
    drawBlock(ctx, x, y, color, size = BLOCK_SIZE) {
        ctx.fillStyle = color;
        ctx.fillRect(x * size, y * size, size, size);
        
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(x * size + 1, y * size + 1, size - 2, size - 2);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(x * size + 2, y * size + 2, size / 3, size / 3);
    }
    
    draw() {
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);
        
        for (let row = 0; row < BOARD_HEIGHT; row++) {
            for (let col = 0; col < BOARD_WIDTH; col++) {
                if (this.board[row][col]) {
                    this.drawBlock(this.ctx, col, row, this.board[row][col]);
                }
            }
        }
        
        if (this.currentPiece) {
            for (let row = 0; row < this.currentPiece.shape.length; row++) {
                for (let col = 0; col < this.currentPiece.shape[row].length; col++) {
                    if (this.currentPiece.shape[row][col]) {
                        const x = this.currentPiece.x + col;
                        const y = this.currentPiece.y + row;
                        if (y >= 0) {
                            this.drawBlock(this.ctx, x, y, this.currentPiece.color);
                        }
                    }
                }
            }
        }
        
        this.drawNextPiece();
        this.updateUI();
    }
    
    drawNextPiece() {
        this.nextCtx.fillStyle = '#111';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (this.nextPiece) {
            const piece = TETROMINOS[this.nextPiece];
            const offsetX = (this.nextCanvas.width / BLOCK_SIZE - piece.shape[0].length) / 2;
            const offsetY = (this.nextCanvas.height / BLOCK_SIZE - piece.shape.length) / 2;
            
            for (let row = 0; row < piece.shape.length; row++) {
                for (let col = 0; col < piece.shape[row].length; col++) {
                    if (piece.shape[row][col]) {
                        this.drawBlock(this.nextCtx, offsetX + col, offsetY + row, piece.color, BLOCK_SIZE);
                    }
                }
            }
        }
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lines').textContent = this.lines;
    }
    
    gameOver() {
        this.gameState = 'gameover';
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOverOverlay').classList.remove('hidden');
    }
    
    start() {
        this.gameState = 'playing';
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropInterval = 1000;
        this.board = Array.from({ length: BOARD_HEIGHT }, () => 
            Array(BOARD_WIDTH).fill(null)
        );
        this.spawnPiece();
        document.getElementById('gameOverOverlay').classList.add('hidden');
        this.gameLoop();
    }
    
    pause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.lastDropTime = performance.now();
            this.gameLoop();
        }
    }
    
    gameLoop(currentTime = performance.now()) {
        if (this.gameState !== 'playing') return;
        
        if (currentTime - this.lastDropTime > this.dropInterval) {
            if (!this.movePiece(0, 1)) {
                this.lockPiece();
            }
            this.lastDropTime = currentTime;
        }
        
        this.draw();
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    bindEvents() {
        document.addEventListener('keydown', (e) => {
            if (this.gameState !== 'playing') return;
            
            switch (e.key) {
                case 'ArrowLeft':
                    this.movePiece(-1, 0);
                    break;
                case 'ArrowRight':
                    this.movePiece(1, 0);
                    break;
                case 'ArrowDown':
                    if (this.movePiece(0, 1)) {
                        this.score += 1;
                    }
                    break;
                case 'ArrowUp':
                    this.rotatePiece();
                    break;
                case ' ':
                    this.hardDrop();
                    break;
                case 'p':
                case 'P':
                    this.pause();
                    break;
            }
            this.draw();
        });
        
        document.getElementById('startBtn').addEventListener('click', () => {
            this.start();
        });
        
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.pause();
        });
        
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.start();
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TetrisGame();
});