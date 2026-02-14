const CONFIG = {
    isMobile: window.innerWidth <= 768,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    colors: ['#ff1493', '#ff69b4', '#ffb6c1', '#ffd700'],
    words: [
        'Hermosa', 'Bonita', 'Bella', 'Preciosa',
        'Corazón', 'Estrellita',
    ],
    noteLines: [
        'Contigo, cualquier momento pequeño se vuelve inolvidable.',
        'Tu sonrisa me reinicia el corazón todos los días.',
        'Gracias por existir y por iluminar mi mundo.',
        'Hoy y siempre: tú eres mi persona favorita.'
    ]
};

const throttle = (func, limit) => {
    let inThrottle = false;
    return (...args) => {
        if (inThrottle) return;
        inThrottle = true;
        func(...args);
        setTimeout(() => {
            inThrottle = false;
        }, limit);
    };
};

class ParticleSystem {
    constructor() {
        this.containerPetals = document.querySelector('.petals-container');
        this.containerSparkles = document.querySelector('.sparkles-container');
        this.isPaused = false;
        this.maxPetals = CONFIG.isMobile ? 40 : 85;
        this.intervalMs = CONFIG.isMobile ? 260 : 120;
        this.intervalRef = null;

        if (!CONFIG.reducedMotion) {
            this.init();
        }
    }

    init() {
        this.spawnBatch(CONFIG.isMobile ? 12 : 18);
        this.intervalRef = setInterval(() => {
            if (!this.isPaused) this.spawnPetal();
        }, this.intervalMs);

        document.addEventListener('click', (e) => this.explode(e.clientX, e.clientY));

        if (!CONFIG.isMobile) {
            document.addEventListener('mousemove', throttle((e) => this.trail(e.clientX, e.clientY), 70));
        }

        document.addEventListener('visibilitychange', () => {
            this.isPaused = document.hidden;
        });
    }

    getPetalCount() {
        return this.containerPetals ? this.containerPetals.childElementCount : 0;
    }

    spawnPetal() {
        if (!this.containerPetals || this.getPetalCount() >= this.maxPetals) return;

        const petal = document.createElement('div');
        petal.classList.add('petal');

        const size = Math.random() * 13 + 8;
        const startLeft = Math.random() * window.innerWidth;
        const duration = `${Math.random() * 4 + 6}s`;

        petal.style.width = `${size}px`;
        petal.style.height = `${size}px`;
        petal.style.left = `${startLeft}px`;
        petal.style.animationDuration = duration;
        petal.style.transform = `rotate(${Math.random() * 360}deg)`;
        petal.style.setProperty('--sway', `${Math.random() * 180 - 90}px`);

        petal.addEventListener('animationend', () => petal.remove(), { once: true });
        this.containerPetals.appendChild(petal);
    }

    spawnBatch(count) {
        for (let i = 0; i < count; i += 1) {
            setTimeout(() => this.spawnPetal(), i * 80);
        }
    }

    explode(x, y) {
        if (!this.containerSparkles || CONFIG.reducedMotion) return;

        const count = CONFIG.isMobile ? 8 : 14;
        for (let i = 0; i < count; i += 1) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');

            const angle = Math.random() * Math.PI * 2;
            const velocity = Math.random() * 60 + 20;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity;

            sparkle.style.left = `${x}px`;
            sparkle.style.top = `${y}px`;
            sparkle.style.transform = `translate(${tx}px, ${ty}px)`;
            sparkle.style.animation = 'sparkleFade 0.8s ease-out forwards';

            this.containerSparkles.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), 900);
        }
    }

    trail(x, y) {
        if (!this.containerSparkles || Math.random() > 0.32 || CONFIG.reducedMotion) return;

        const sparkle = document.createElement('div');
        sparkle.classList.add('sparkle');
        sparkle.style.left = `${x}px`;
        sparkle.style.top = `${y}px`;
        sparkle.style.width = '3px';
        sparkle.style.height = '3px';
        sparkle.style.animation = 'sparkleFade 0.55s ease-out forwards';

        this.containerSparkles.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 650);
    }

    destroy() {
        if (this.intervalRef) clearInterval(this.intervalRef);
    }
}

class CometSystem {
    constructor() {
        this.container = document.querySelector('.flying-star-container');
        this.comet = null;
        this.active = false;
        this.timeoutRef = null;

        if (!this.container || CONFIG.reducedMotion) return;

        this.container.innerHTML = '';
        this.createCometElement();
        this.scheduleNext();

        document.addEventListener('click', () => {
            if (!this.active) this.forceFly();
        });
    }

    createCometElement() {
        this.comet = document.createElement('div');
        this.comet.classList.add('comet');
        this.comet.innerHTML = '<span class="comet-star"></span><div class="comet-trail"></div>';
        this.container.appendChild(this.comet);
    }

    fly() {
        if (this.active || !this.comet || document.hidden) return;
        this.active = true;

        this.comet.style.animation = 'none';
        void this.comet.offsetWidth;

        const durationMs = CONFIG.isMobile ? 4800 : 7600;
        this.comet.style.animation = `cometFly ${durationMs}ms linear forwards`;

        setTimeout(() => {
            this.spawnWord();
        }, Math.round(durationMs * 0.5));

        this.comet.addEventListener('animationend', () => {
            this.active = false;
            this.scheduleNext();
        }, { once: true });
    }

    spawnWord() {
        if (!this.container) return;

        const el = document.createElement('div');
        el.classList.add('trail-word');
        el.textContent = CONFIG.words[Math.floor(Math.random() * CONFIG.words.length)];

        this.container.appendChild(el);
        setTimeout(() => el.remove(), 2600);
    }

    scheduleNext() {
        if (this.timeoutRef) clearTimeout(this.timeoutRef);
        const delay = Math.random() * 6000 + 4500;
        this.timeoutRef = setTimeout(() => this.fly(), delay);
    }

    forceFly() {
        if (this.timeoutRef) clearTimeout(this.timeoutRef);
        this.fly();
    }
}

class LoveNote {
    constructor() {
        this.root = document.querySelector('.love-note');
        this.textEl = document.querySelector('#loveNoteText');
        this.nextBtn = document.querySelector('.love-note-next');
        this.closeBtn = document.querySelector('.love-note-close');
        this.heartBtn = document.querySelector('.heart-trigger');
        this.index = -1;
        this.isOpen = false;

        if (!this.root || !this.textEl || !this.nextBtn || !this.closeBtn || !this.heartBtn) return;

        this.bindEvents();
        this.setMessage();
    }

    bindEvents() {
        this.heartBtn.addEventListener('click', () => this.toggle());
        this.nextBtn.addEventListener('click', () => this.setMessage());
        this.closeBtn.addEventListener('click', () => this.toggle(false));

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.toggle(false);
            }
        });
    }

    setMessage() {
        this.index = (this.index + 1) % CONFIG.noteLines.length;
        this.textEl.classList.remove('is-refreshing');
        void this.textEl.offsetWidth;
        this.textEl.classList.add('is-refreshing');
        this.textEl.textContent = CONFIG.noteLines[this.index];
    }

    toggle(forceValue) {
        this.isOpen = typeof forceValue === 'boolean' ? forceValue : !this.isOpen;

        this.root.classList.toggle('is-open', this.isOpen);
        this.root.setAttribute('aria-hidden', String(!this.isOpen));
        document.body.classList.toggle('heart-mode', this.isOpen);

        if (this.isOpen) {
            this.setMessage();
            this.nextBtn.focus({ preventScroll: true });
        }
    }
}

class ValentineApp {
    constructor() {
        this.particles = null;
        this.comet = null;
        this.note = null;
        this.init();
    }

    init() {
        this.particles = new ParticleSystem();
        this.comet = new CometSystem();
        this.note = new LoveNote();

        if (!CONFIG.isMobile && !CONFIG.reducedMotion) {
            this.initParallax();
        }

        window.addEventListener('resize', throttle(() => {
            CONFIG.isMobile = window.innerWidth <= 768;
        }, 250));
    }

    initParallax() {
        const container = document.querySelector('.glow-container');
        const heart = document.querySelector('.heart-section');
        if (!container || !heart) return;

        document.addEventListener('mousemove', (e) => {
            if (CONFIG.isMobile || CONFIG.reducedMotion) return;

            const xAxis = (window.innerWidth / 2 - e.pageX) / 35;
            const yAxis = (window.innerHeight / 2 - e.pageY) / 35;

            container.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
            heart.style.transform = `rotateY(${xAxis * 1.4}deg) rotateX(${yAxis * 1.4}deg)`;
        });

        document.addEventListener('mouseleave', () => {
            container.style.transform = 'rotateY(0deg) rotateX(0deg)';
            heart.style.transform = 'rotateY(0deg) rotateX(0deg)';
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new ValentineApp();
});
