let min, max, mid;
let levelSelected = false;
let colors = ['#ff00ff', '#00ffff', '#ff0080', '#8000ff', '#00ff80', '#ffff00'];

function startGame() {
    const levels = document.querySelectorAll('input[name="level"]');
    let selectedLevel = null;
    levels.forEach(level => {
        if (level.checked) {
            selectedLevel = level;
        }
    });

    if (!selectedLevel) {
        alert('Please select a level first!');
        return;
    }

    levelSelected = true;
    const levelText = selectedLevel.nextSibling.textContent.trim();
    if (levelText.includes('1 to 10')) {
        min = 1;
        max = 10;
    } else if (levelText.includes('1 to 25')) {
        min = 1;
        max = 25;
    } else if (levelText.includes('1 to 50')) {
        min = 1;
        max = 50;
    }

    // Hide level selection and instructions
    document.querySelector('table[width="350"]').style.display = 'none';
    document.querySelector('table[width="500"]').style.display = 'none';

    // Show game area
    document.getElementById('gameArea').style.display = 'block';

    askQuestion();
}

function askQuestion() {
    if (min >= max) {
        // Guessed the number
        document.getElementById('question').innerText = `Your number is ${min} 🎉`;
        document.getElementById('yesBtn').style.display = 'none';
        document.getElementById('noBtn').style.display = 'none';
        document.getElementById('playAgainBtn').style.display = 'inline';
        // Start real fireworks
        startFireworks();
        return;
    }

    // Show possible numbers
    let possible = [];
    for (let i = min; i <= max; i++) {
        possible.push(i);
    }
    document.getElementById('possibleNumbers').innerText = 'Possible numbers: ' + possible.join(' ');

    mid = Math.floor((min + max) / 2);
    let group = [];
    for (let i = min; i <= mid; i++) {
        group.push(i);
    }
    document.getElementById('question').innerText = 'Is your number in: ' + group.join(', ') + ' ?';
    // Bounce buttons
    document.getElementById('yesBtn').classList.add('bounce');
    document.getElementById('noBtn').classList.add('bounce');
    setTimeout(() => {
        document.getElementById('yesBtn').classList.remove('bounce');
        document.getElementById('noBtn').classList.remove('bounce');
    }, 600);
}

function answer(isIn) {
    if (isIn) {
        max = mid;
    } else {
        min = mid + 1;
    }
    askQuestion();
}

function resetGame() {
    // Reset variables
    min = 1;
    max = 10;
    levelSelected = false;
    document.getElementById('possibleNumbers').innerText = '';
    document.getElementById('fireworksCanvas').style.display = 'none';

    // Hide game area
    document.getElementById('gameArea').style.display = 'none';

    // Show level selection and instructions
    document.querySelector('table[width="350"]').style.display = 'table';
    document.querySelector('table[width="500"]').style.display = 'table';

    // Reset buttons
    document.getElementById('yesBtn').style.display = 'inline';
    document.getElementById('noBtn').style.display = 'inline';
    document.getElementById('playAgainBtn').style.display = 'none';

    // Uncheck radio buttons
    const levels = document.querySelectorAll('input[name="level"]');
    levels.forEach(level => level.checked = false);
}

// Attach startGame to the button
document.querySelector('button').addEventListener('click', startGame);

// Fireworks particle system
let canvas = document.getElementById('fireworksCanvas');
let ctx = canvas.getContext('2d');
let particles = [];
let animationId;

function createParticle(x, y, vx, vy, color, type = 'particle') {
    return {
        x: x,
        y: y,
        vx: vx,
        vy: vy,
        color: color,
        life: type === 'rocket' ? 400 : 200,
        type: type,
        exploded: false
    };
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        if (p.type === 'rocket') {
            p.y += p.vy;
            p.life--;
            if (p.life < 300 && !p.exploded) {
                p.exploded = true;
                // Create explosion particles
                for (let j = 0; j < 50; j++) {
                    let angle = (Math.PI * 2 * j) / 30;
                    let speed = Math.random() * 4 + 2;
                    particles.push(createParticle(p.x, p.y, Math.cos(angle) * speed, Math.sin(angle) * speed, colors[Math.floor(Math.random() * colors.length)]));
                }
            }
            if (p.life <= 0) {
                particles.splice(i, 1);
            }
        } else {
            // Normal particle
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.05; // gravity
            p.life--;
            if (p.life <= 0) {
                particles.splice(i, 1);
            }
        }
    }
}

function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        ctx.beginPath();
        if (p.type === 'rocket') {
            ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); // Rockets are larger
            ctx.fillStyle = p.color;
        } else {
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); // Explosion particles smaller
            ctx.fillStyle = p.color;
        }
        ctx.fill();
    });
}

function animateFireworks() {
    updateParticles();
    drawParticles();
    if (particles.length > 0) {
        animationId = requestAnimationFrame(animateFireworks);
    } else {
        cancelAnimationFrame(animationId);
        document.getElementById('fireworksCanvas').style.display = 'none';
    }
}

function startFireworks() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.getElementById('fireworksCanvas').style.display = 'block';
    particles = [];
    // Create rockets
    for (let i = 0; i < 5; i++) {
        let x = Math.random() * canvas.width;
        let y = canvas.height;
        particles.push(createParticle(x, y, 0, -4, '#ff00ff', 'rocket'));
    }
    animateFireworks();
    // After 10 seconds, show thank you
    setTimeout(showThankYou, 10000);
}

function showThankYou() {
    // Hide fireworks if still there
    document.getElementById('fireworksCanvas').style.display = 'none';
    // Show thank you sliding in
    const thankYou = document.getElementById('thankYou');
    thankYou.style.display = 'block';
    thankYou.classList.add('slideIn');
    // After 3 seconds, go back to start
    setTimeout(() => {
        thankYou.style.display = 'none';
        thankYou.classList.remove('slideIn');
        resetGame();
    }, 3000);
}