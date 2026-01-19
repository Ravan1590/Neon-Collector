  const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');

        let player = {
            x: canvas.width / 2,
            y: canvas.height / 2,
            radius: 20,
            color: '#ff0000',
            speed: 5
        };

        let collectibles = [];
        let score = 0;
        let highScore = 0;
        let timeLeft = 30;
        let gameActive = true;
        let keys = {};

        const colors = ['#00ffff', '#ff00ff', '#ffff00', '#00ff00', '#ff6600'];

        function createCollectible() {
            const size = Math.random() * 15 + 10;
            return {
                x: Math.random() * (canvas.width - 40) + 20,
                y: Math.random() * (canvas.height - 40) + 20,
                radius: size,
                color: colors[Math.floor(Math.random() * colors.length)],
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2
            };
        }

        for (let i = 0; i < 8; i++) {
            collectibles.push(createCollectible());
        }

        document.addEventListener('keydown', (e) => {
            keys[e.key] = true;
        });

        document.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            keys[e.key] = false;
        });

        function updatePlayer() {
            if (keys['ArrowUp'] || keys['w']) player.y -= player.speed;
            if (keys['ArrowDown'] || keys['s']) player.y += player.speed;
            if (keys['ArrowLeft'] || keys['a']) player.x -= player.speed;
            if (keys['ArrowRight'] || keys['d']) player.x += player.speed;

            player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
            player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));
        }

        function updateCollectibles() {
            collectibles.forEach(c => {
                c.x += c.vx;
                c.y += c.vy;

                if (c.x - c.radius < 0 || c.x + c.radius > canvas.width) c.vx *= -1;
                if (c.y - c.radius < 0 || c.y + c.radius > canvas.height) c.vy *= -1;

                c.x = Math.max(c.radius, Math.min(canvas.width - c.radius, c.x));
                c.y = Math.max(c.radius, Math.min(canvas.height - c.radius, c.y));
            });
        }

        function checkCollisions() {
            for (let i = collectibles.length - 1; i >= 0; i--) {
                const c = collectibles[i];
                const dx = player.x - c.x;
                const dy = player.y - c.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < player.radius + c.radius) {
                    score++;
                    player.radius += 1.5;
                    
                    if (score > highScore) {
                        highScore = score;
                        document.getElementById('highScoreDisplay').textContent = highScore;
                    }
                    
                    document.getElementById('scoreDisplay').textContent = score;
                    collectibles.splice(i, 1);
                    collectibles.push(createCollectible());
                }
            }
        }

        function drawPlayer() {
            const gradient = ctx.createRadialGradient(player.x, player.y, 0, player.x, player.y, player.radius);
            gradient.addColorStop(0, '#ff6666');
            gradient.addColorStop(0.7, '#ff0000');
            gradient.addColorStop(1, '#990000');
            
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#ff0000';
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        function drawCollectibles() {
            collectibles.forEach(c => {
                const gradient = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.radius);
                gradient.addColorStop(0, '#ffffff');
                gradient.addColorStop(0.4, c.color);
                gradient.addColorStop(1, c.color + '88');
                
                ctx.shadowBlur = 15;
                ctx.shadowColor = c.color;
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            });
        }

        function drawBackground() {
            ctx.fillStyle = 'rgba(15, 15, 30, 0.3)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        let lastTime = Date.now();
        let timerAccumulator = 0;

        function gameLoop() {
            if (!gameActive) return;

            const now = Date.now();
            const dt = (now - lastTime) / 1000;
            lastTime = now;

            timerAccumulator += dt;
            if (timerAccumulator >= 1) {
                timerAccumulator -= 1;
                timeLeft--;
                document.getElementById('timerDisplay').textContent = timeLeft;

                if (timeLeft <= 10) {
                    document.getElementById('timerStat').classList.add('timer-warning');
                }

                if (timeLeft <= 0) {
                    endGame();
                    return;
                }
            }

            drawBackground();
            updatePlayer();
            updateCollectibles();
            checkCollisions();
            drawCollectibles();
            drawPlayer();

            requestAnimationFrame(gameLoop);
        }

        function endGame() {
            gameActive = false;
            document.getElementById('finalScore').textContent = score;
            document.getElementById('finalHighScore').textContent = highScore;
            document.getElementById('gameOver').style.display = 'block';
        }

        function restartGame() {
            player.x = canvas.width / 2;
            player.y = canvas.height / 2;
            player.radius = 20;
            score = 0;
            timeLeft = 30;
            collectibles = [];
            
            for (let i = 0; i < 8; i++) {
                collectibles.push(createCollectible());
            }
            
            document.getElementById('scoreDisplay').textContent = '0';
            document.getElementById('timerDisplay').textContent = '30';
            document.getElementById('gameOver').style.display = 'none';
            document.getElementById('timerStat').classList.remove('timer-warning');
            
            gameActive = true;
            lastTime = Date.now();
            timerAccumulator = 0;
            gameLoop();
        }

        gameLoop();
    