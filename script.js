/* ================================================================
   CINEMATIC INTRO ANIMATION  — simplified, 3 phases
   Phase 1: Name fades in (black screen)
   Phase 2: Name zooms out + blurs + fades
   Phase 3: Overlay lifts → home reveals with blur-to-clear
   ================================================================ */

(function initIntro() {

    function runIntro() {
        const overlay  = document.getElementById('intro-overlay');
        // New loader: skip GSAP intro if no name-wrap
        if (!document.getElementById('intro-name-wrap')) {
            return;
        }
        const glow     = overlay ? overlay.querySelector('.intro-glow') : null;
        const nameWrap = document.getElementById('intro-name-wrap');

        // ── Page reveal prep ──────────────────────────────────────
        const topBranding = document.querySelector('.top-branding');
        topBranding && topBranding.classList.add('brand-reveal');

        // ── Hero elements to stagger in ───────────────────────────
        const heroH1    = document.querySelector('.hero-center-content h1');
        const heroBadge = document.querySelector('.hero-floating-badge');
        const heroSub1  = document.querySelector('.subtitle-1');
        const heroSub2  = document.querySelector('.subtitle-2');
        const heroBL    = document.querySelector('.bottom-left-info');
        const heroBR    = document.querySelector('.bottom-right-info');
        const heroMob   = document.querySelector('.hero-mobile-socials');

        // Hide hero elements initially
        [heroH1, heroBadge, heroSub1, heroSub2, heroBL, heroBR, heroMob].forEach(el => {
            if (el) gsap.set(el, { opacity: 0, y: 0 });
        });

        // ── Timeline (≤2s total) ──────────────────────────────────
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        const isMobile = window.innerWidth <= 480;

        // Phase 1 — glow + name fade in (no scale, just blur→clear)
        if (glow) {
            tl.to(glow, { opacity: 1, duration: isMobile ? 0.3 : 0.35, ease: 'power2.out' }, 0);
        }
        tl.fromTo(nameWrap,
            { opacity: 0, filter: 'blur(12px)' },
            { opacity: 1, filter: 'blur(0px)', duration: isMobile ? 0.35 : 0.4, ease: 'expo.out' },
            0.05
        );

        // Hold name visible (~3s total intro)
        tl.to({}, { duration: isMobile ? 2.2 : 2.5 }, isMobile ? 0.4 : 0.45);

        // Phase 2 — name zooms OUT (scale 1→0.82) + blurs + fades
        //          — glow shrinks + fades out
        //          — hero heading starts zooming IN (scale 0.92→1 + blur→clear)
        const zoomOutDur = isMobile ? 0.35 : 0.5;
        if (glow) {
            tl.to(glow, {
                opacity: 0,
                scale: 1.4,
                duration: zoomOutDur,
                ease: 'power2.in'
            }, isMobile ? 0.6 : 0.8);
        }
        tl.to(nameWrap, {
            opacity: 0,
            scale: 0.82,
            filter: 'blur(12px)',
            duration: zoomOutDur,
            ease: 'power2.in'
        }, isMobile ? 0.6 : 0.8);

        // Hero heading zooms in while name zooms out (cinematic overlap)
        tl.fromTo(heroH1,
            { opacity: 0, scale: 0.92, filter: 'blur(14px)' },
            { opacity: 1, scale: 1, filter: 'blur(0px)', duration: isMobile ? 0.5 : 0.65, ease: 'expo.out' },
            isMobile ? 0.65 : 0.85
        );

        // Hero badge
        tl.fromTo(heroBadge,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' },
            isMobile ? 0.8 : 1.05
        );

        // Subtitles stagger
        tl.fromTo([heroSub1, heroSub2],
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', stagger: 0.05 },
            isMobile ? 0.9 : 1.2
        );

        // Bottom info panels
        tl.fromTo([heroBL, heroBR],
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', stagger: 0.06 },
            isMobile ? 1.0 : 1.35
        );

        // Mobile socials
        tl.fromTo(heroMob,
            { opacity: 0 },
            { opacity: 1, duration: 0.15, ease: 'power2.out' },
            isMobile ? 1.1 : 1.5
        );

        // Phase 3 — overlay fades (auto-placed at end of timeline)
        tl.to(overlay, {
            backgroundColor: 'transparent',
            duration: isMobile ? 0.25 : 0.3,
            ease: 'power2.inOut',
            onComplete: () => {
                overlay.style.display = 'none';

                // Unlock scroll
                document.body.classList.remove('intro-active');
                document.body.style.overflow = '';

                // Restore visibility
                document.querySelectorAll(
                    '.top-branding, .cursor-glow, .cursor-follower'
                ).forEach(el => {
                    el.style.visibility = '';
                    el.style.opacity    = '';
                });

                // Branding slide in
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        topBranding && topBranding.classList.add('is-visible');
                    }, 120);
                    window.dispatchEvent(new Event('introComplete'));
                });
            }
        });
    }

    // Start as soon as DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function checkGSAP() {
            if (typeof gsap !== 'undefined') {
                document.body.classList.add('intro-active');
                runIntro();
            } else {
                setTimeout(checkGSAP, 50);
            }
        });
    } else {
        document.body.classList.add('intro-active');
        runIntro();
    }
})();

// === Scroll Progress Bar ===
const progressBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    if (progressBar) {
        progressBar.style.width = scrollPercent + '%';
    }
}, { passive: true });

// === Hero Photo Scroll Blur & Overlay Darken ===
(function initScrollBlur() {
    const heroPhoto = document.querySelector('.hero-photo');
    const pageOverlay = document.getElementById('page-overlay');
    const hero = document.querySelector('.editorial-hero');
    if (!heroPhoto || !pageOverlay || !hero) return;

    const isMobile = window.innerWidth <= 768;
    if (isMobile) return;

    let ticking = false;
    const MAX_BLUR = 16;
    const MAX_OVERLAY = 0.75;

    function updateHeroScroll() {
        const heroBottom = hero.getBoundingClientRect().bottom;
        const bh = Math.max(0, -heroBottom);
        const viewH = window.innerHeight;
        const progress = Math.min(bh / viewH, 1);

        const blur = progress * MAX_BLUR;
        heroPhoto.style.filter = 'blur(' + blur + 'px)';

        const overlay = Math.min(progress, 1) * MAX_OVERLAY;
        pageOverlay.style.background = 'rgba(0,0,0,' + overlay + ')';

        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            requestAnimationFrame(updateHeroScroll);
            ticking = true;
        }
    }, { passive: true });
})();

// === Theme Toggle Logic ===
const themeToggleBtns = [
    document.getElementById('theme-toggle-nav'),
    document.getElementById('theme-toggle-overlay')
].filter(Boolean);
const body = document.body;

const currentTheme = localStorage.getItem('theme');
if (currentTheme) {
    body.classList.remove('dark-mode', 'light-mode');
    body.classList.add(currentTheme);
    updateThemeIcon(currentTheme);
} else {
    body.classList.add('dark-mode');
    updateThemeIcon('dark-mode');
}

themeToggleBtns.forEach(function (btn) {
    btn.addEventListener('click', toggleTheme);
});

function toggleTheme() {
    var next = body.classList.contains('dark-mode') ? 'light-mode' : 'dark-mode';
    body.classList.replace(body.classList.contains('dark-mode') ? 'dark-mode' : 'light-mode', next);
    localStorage.setItem('theme', next);
    updateThemeIcon(next);
}

function updateThemeIcon(theme) {
    var isLight = theme === 'light-mode';
    var cls = isLight ? 'fas fa-moon' : 'fas fa-sun';
    themeToggleBtns.forEach(function (btn) {
        var icon = btn.querySelector('i');
        if (icon) icon.className = cls;
        var span = btn.querySelector('span');
        if (span) span.textContent = isLight ? 'Toggle Theme' : 'Toggle Theme';
    });
}

// === Navbar Scroll Background ===
(function initNavScroll() {
    var topNav = document.getElementById('top-nav');
    if (!topNav) return;
    var ticking = false;
    function updateNavBg() {
        topNav.classList.toggle('scrolled', window.scrollY > 80);
        ticking = false;
    }
    window.addEventListener('scroll', function () {
        if (!ticking) { requestAnimationFrame(updateNavBg); ticking = true; }
    }, { passive: true });
    updateNavBg();
})();

// === Command Palette Logic ===
const cmdOverlay = document.getElementById('cmd-palette');
const cmdInput = document.getElementById('cmd-input');
const cmdListItems = document.querySelectorAll('.cmd-list li');

document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        toggleCmdPalette();
    }
    if (e.key === 'Escape' && cmdOverlay && cmdOverlay.classList.contains('active')) {
        toggleCmdPalette();
    }
});

cmdOverlay.addEventListener('click', (e) => {
    if (e.target === cmdOverlay) toggleCmdPalette();
});

function toggleCmdPalette() {
    cmdOverlay.classList.toggle('active');
    if (cmdOverlay.classList.contains('active')) {
        cmdInput.focus();
        cmdInput.value = '';
    }
}

cmdListItems.forEach(item => {
    item.addEventListener('click', () => {
        if (item.id === 'cmd-theme') {
            toggleTheme();
        } else {
            const target = item.getAttribute('data-target');
            document.querySelector(target).scrollIntoView({ behavior: 'smooth' });
        }
        toggleCmdPalette();
    });
});

// === AI Chatbot Logic ===
const chatbotToggle = document.getElementById('chatbot-toggle');
const chatbotWindow = document.getElementById('chatbot-window');
const chatbotClose = document.getElementById('chatbot-close');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send');
const chatMessages = document.getElementById('chatbot-messages');
const statusText = document.getElementById('status-text');
const suggestionsContainer = document.getElementById('chat-suggestions');

let chatHistory = [];
let chatProcessing = false;

chatbotToggle.addEventListener('click', () => {
    chatbotWindow.classList.toggle('hidden');
    chatbotToggle.classList.toggle('is-open');
    if (!chatbotWindow.classList.contains('hidden')) {
        chatInput.focus();
        scrollToBottom();
        populateSuggestions();
    }
});

chatbotClose.addEventListener('click', () => {
    chatbotWindow.classList.add('hidden');
    chatbotToggle.classList.remove('is-open');
});

chatSendBtn.addEventListener('click', () => handleChatSubmit());
chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleChatSubmit();
    }
});

// Suggested questions
const suggestedQuestions = [
    'Who is Owais?',
    'What skills does he have?',
    'Show me his projects',
    'How to hire him?',
    'What is his experience?',
    'AI tools he uses'
];

function insertSuggestion(text) {
    if (chatProcessing) return;
    chatInput.value = text;
    handleChatSubmit();
}

function populateSuggestions() {
    if (!suggestionsContainer) return;
    suggestionsContainer.innerHTML = '';
    suggestionsContainer.style.display = 'flex';
    suggestedQuestions.forEach(q => {
        const chip = document.createElement('button');
        chip.className = 'suggestion-chip';
        chip.textContent = q;
        chip.addEventListener('click', () => insertSuggestion(q));
        suggestionsContainer.appendChild(chip);
    });
}

// === Knowledge Base about Muhammad Owais ===
const kb = [
    {
        keys: ['hi', 'hello', 'hey', 'sup', 'salaam', 'salam', 'assalam', 'howdy', 'good morning', 'good evening'],
        reply: '👋 Hey there! Great to meet you! I\'m Owais\'s AI assistant. Ask me anything about his skills, projects, experience, education, or how to hire him!'
    },
    {
        keys: ['who', 'owais', 'muhammad', 'about', 'yourself', 'introduce', 'tell me about'],
        reply: '🧑‍💻 <b>Muhammad Owais</b> is an AI Specialist & Full Stack Developer based in Karachi, Pakistan. He builds intelligent, agentic AI systems and modern web applications that solve real-world problems. He\'s passionate about creating software that doesn\'t just respond — it understands.'
    },
    {
        keys: ['skill', 'tech', 'stack', 'know', 'language', 'tools', 'technologies', 'proficient'],
        reply: '⚙️ <b>Owais is proficient in:</b><br><br>• <b>Programming:</b> Python, JavaScript, Node.js, HTML, CSS, SQL, TypeScript, FastAPI<br>• <b>AI Tools:</b> Claude, OpenAI API, Google Gemini, LangChain, LLM frameworks<br>• <b>Design:</b> Adobe Photoshop, Illustrator, Canva, Figma<br>• <b>Platforms:</b> AWS, Docker, Git, Vercel, Firebase, Cloudflare, GraphQL'
    },
    {
        keys: ['project', 'work', 'built', 'build', 'made', 'portfolio', 'chatbot', 'database', 'framework', 'website', 'showcase'],
        reply: '🚀 <b>Owais has built:</b><br><br>1. <b>Brand Website</b> — Clean, responsive website built with vanilla HTML, CSS, and JavaScript. Modern design with smooth animations and mobile-first layout.<br><br>2. <b>Database Management System</b> — Small-scale robust DB using SQL with focus on performance and data integrity.<br><br>3. <b>AI Tracking Dashboard</b> — Interactive data dashboard powered by AI logic for real-time analytics.'
    },
    {
        keys: ['experience', 'year', 'background', 'history', 'how long', 'worked', 'job', 'internship', 'career', 'work'],
        reply: '📅 <b>Owais has experience as:</b><br><br>• <b>Senior Data Analyst</b> at UBL Bank (2025 - Present)<br>• <b>Data Analyst</b> at UBL Bank (2025)<br>• <b>Software Development Intern</b> at Wallsoft Technologies (2023-2024)'
    },
    {
        keys: ['education', 'degree', 'university', 'college', 'school', 'study', 'studied', 'academic', 'graduate'],
        reply: '🎓 <b>Education:</b><br><br>• <b>Bachelor\'s Degree</b> at Virtual University of Pakistan (2026 - Ongoing)<br>• <b>Intermediate (Computer Science)</b> at The PACE College (2023-2024)<br>• <b>Matriculation (Science)</b> at DCTO Kiran Foundation (2021-2022)'
    },
    {
        keys: ['certification', 'certificate', 'certified', 'course', 'courses', 'certifications'],
        reply: '📜 <b>Certifications:</b><br><br>• Python (Basic)<br>• Front End Development<br>• Graphic Designing<br>• MS Office'
    },
    {
        keys: ['hire', 'available', 'freelance', 'opportunity', 'collaborate', 'collab', 'work with', 'job offer', 'remote'],
        reply: '✅ <b>Owais is currently available</b> for freelance projects, full-time roles, and AI collaborations!<br><br>📧 Reach him at <b>muhammadoffical654@gmail.com</b><br>Or use the Contact section below 👇'
    },
    {
        keys: ['contact', 'email', 'reach', 'linkedin', 'github', 'social', 'twitter', 'message'],
        reply: '📬 <b>You can reach Muhammad Owais via:</b><br><br>• 📧 Email: muhammadoffical654@gmail.com<br>• 💼 LinkedIn & GitHub links are in the footer<br>• 📝 Or use the Contact form on this page'
    },
    {
        keys: ['location', 'karachi', 'pakistan', 'where', 'city', 'country', 'timezone', 'based'],
        reply: '📍 Owais is based in <b>Karachi, Pakistan</b> and works with clients globally across all time zones! He\'s adaptable and available for remote collaboration.'
    },
    {
        keys: ['ai', 'machine learning', 'openai', 'langchain', 'gpt', 'llm', 'agent', 'nlp', 'artificial intelligence', 'model', 'tools'],
        reply: '🤖 <b>AI is Owais\'s core speciality!</b><br><br>He works with:<br>• OpenAI API / GPT models<br>• Claude by Anthropic<br>• Google Gemini<br>• LangChain for LLM orchestration<br>• Custom AI agent systems for complex autonomous tasks.'
    },
    {
        keys: ['thanks', 'thank', 'great', 'awesome', 'nice', 'good', 'cool', 'amazing', 'wow', 'perfect', 'helpful'],
        reply: '😊 You\'re welcome! Happy to help. Feel free to ask anything else about Owais — skills, projects, experience, or anything you\'re curious about!'
    },
    {
        keys: ['bye', 'goodbye', 'cya', 'see you', 'later', 'see ya', 'take care'],
        reply: '👋 Goodbye! Don\'t hesitate to come back if you have more questions. Have a great day! 🚀'
    },
    {
        keys: ['age', 'old', 'birthday', 'born', 'how old'],
        reply: '🎂 Owais is a young professional based in Karachi. For specific details, feel free to reach out via email!'
    },
    {
        keys: ['resume', 'cv', 'curriculum vitae', 'download'],
        reply: '📄 You can request Owais\'s resume by emailing him directly at <b>muhammadoffical654@gmail.com</b>'
    },
    {
        keys: ['madeit', 'founder', 'platform', 'product'],
        reply: '🚀 Owais is the <b>Founder of MadeIt</b> — a milestone-driven learning platform that helps students finish real projects and automatically builds proof-of-work portfolios.'
    }
];

function getRelevance(input, keys) {
    const lower = input.toLowerCase();
    let score = 0;
    for (const k of keys) {
        const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // Use trailing \b for short keywords to avoid false matches (e.g. "hi" in "history")
        const suffix = k.length <= 3 ? '\\b' : '';
        const regex = new RegExp('\\b' + escaped + suffix, 'i');
        if (regex.test(lower)) {
            score += k.length;
        }
    }
    return score;
}

function getAIResponse(input) {
    const lower = input.toLowerCase().trim();
    
    let bestMatch = null;
    let bestScore = 0;
    
    for (const item of kb) {
        const score = getRelevance(lower, item.keys);
        if (score > bestScore) {
            bestScore = score;
            bestMatch = item.reply;
        }
    }
    
    if (bestScore > 0) {
        return bestMatch;
    }
    
    const suggestions = suggestedQuestions.slice(0, 3).map(q => `"${q}"`).join(', ');
    return "🤔 I'm not sure about that. Try asking: " + suggestions;
}

function handleChatSubmit(text) {
    const userText = text || chatInput.value.trim();
    if (!userText || chatProcessing) return;

    chatProcessing = true;

    appendMessage(userText, 'user-message');
    chatInput.value = '';
    chatInput.disabled = true;
    chatSendBtn.disabled = true;
    if (suggestionsContainer) suggestionsContainer.style.display = 'none';

    const typingBubble = showTypingIndicator();
    if (statusText) statusText.textContent = 'typing...';

    const delay = 800 + Math.random() * 700;
    setTimeout(() => {
        typingBubble.remove();
        if (statusText) statusText.textContent = 'Online';

        const reply = getAIResponse(userText);
        appendMessage(reply, 'bot-message');
        saveChatToHistory(userText, reply);

        chatInput.disabled = false;
        chatSendBtn.disabled = false;
        chatProcessing = false;
        chatInput.focus();
    }, delay);
}

function showTypingIndicator() {
    const bubble = document.createElement('div');
    bubble.className = 'typing-indicator';
    bubble.innerHTML = '<span></span><span></span><span></span>';
    chatMessages.appendChild(bubble);
    scrollToBottom();
    return bubble;
}

function appendMessage(text, className) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${className}`;
    if (className === 'user-message') {
        msgDiv.textContent = text;
    } else {
        msgDiv.innerHTML = text.replace(/\n/g, '<br>');
    }
    
    const time = document.createElement('div');
    time.className = 'msg-time';
    const now = new Date();
    time.textContent = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    msgDiv.appendChild(time);
    
    chatMessages.appendChild(msgDiv);
    scrollToBottom();
}

function scrollToBottom() {
    requestAnimationFrame(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    });
}

function saveChatToHistory(userMsg, botMsg) {
    chatHistory.push({ user: userMsg, bot: botMsg, time: new Date().toISOString() });
    try {
        localStorage.setItem('owais-chat-history', JSON.stringify(chatHistory.slice(-20)));
    } catch (e) {}
}

function loadChatHistory() {
    try {
        const saved = localStorage.getItem('owais-chat-history');
        if (saved) {
            chatHistory = JSON.parse(saved);
            // Restore messages into the DOM
            chatHistory.forEach(entry => {
                appendMessage(entry.user, 'user-message');
                appendMessage(entry.bot, 'bot-message');
            });
        }
    } catch (e) {}
}


// === Clock Logic ===
function updateClock() {
    const now = new Date();

    // Digital Real Time Text
    let hours = now.getHours();
    let ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    let mins = now.getMinutes().toString().padStart(2, '0');
    const timeText = document.getElementById('real-time-text');
    if (timeText) {
        timeText.textContent = `${hours}:${mins} ${ampm}`;
    }

    // Analog Clock Hands
    const hHand = document.getElementById('hour-hand');
    const mHand = document.getElementById('min-hand');
    const sHand = document.getElementById('sec-hand');

    if (hHand && mHand && sHand) {
        const sDeg = now.getSeconds() * 6;
        const mDeg = now.getMinutes() * 6 + now.getSeconds() * 0.1;
        const hDeg = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5;

        sHand.style.transform = `rotate(${sDeg}deg)`;
        mHand.style.transform = `rotate(${mDeg}deg)`;
        hHand.style.transform = `rotate(${hDeg}deg)`;
    }
}

setInterval(updateClock, 1000);
updateClock();

// === Scroll Reveal Logic ===
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const scrollObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in-scroll, .slide-in-left, .slide-in-right').forEach((el) => {
    scrollObserver.observe(el);
});

// === Timeline Scroll Filling Logic ===
const projectContainers = document.querySelectorAll('.project-container');
window.addEventListener('scroll', () => {
    const windowHeight = window.innerHeight;

    projectContainers.forEach(container => {
        const rect = container.getBoundingClientRect();
        const progress = container.querySelector('.timeline-progress');

        if (progress) {
            // When top of container is exactly in the middle of the screen -> 0%
            // When bottom of container is exactly in the middle of the screen -> 100%
            let percentage = ((windowHeight / 2 - rect.top) / rect.height) * 100;
            percentage = Math.max(0, Math.min(100, percentage));
            progress.style.height = `${percentage}%`;
        }
    });
});

// === Custom Cursor Follower Logic ===
const cursor = document.getElementById('cursor-follower');
const cursorGlow = document.getElementById('cursor-glow');

// Skip custom cursor on touch devices
const isTouchDevice = matchMedia('(pointer: coarse)').matches;
if (isTouchDevice) {
    if (cursor) cursor.style.display = 'none';
    if (cursorGlow) cursorGlow.style.display = 'none';
} else {
let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;
let glowX = 0, glowY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// Smooth lerp (Linear Interpolation) for that "premium" lag
function animateCursor() {
    let lerpFactor = 0.15;
    cursorX += (mouseX - cursorX) * lerpFactor;
    cursorY += (mouseY - cursorY) * lerpFactor;

    // Slower lerp for the background glow
    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;

    if (cursor) {
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
    }

    if (cursorGlow) {
        cursorGlow.style.left = `${glowX}px`;
        cursorGlow.style.top = `${glowY}px`;
    }

    requestAnimationFrame(animateCursor);
}
animateCursor();

// Grow cursor on interactive elements
const interactables = document.querySelectorAll('a, button, .bento-card, .tech-pill');
interactables.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('active'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
});
}

// === Typewriter Animation for "Muhammad" (looping type + backspace, ~5s cycles) ===
function runTypewriter() {
    const nameEl = document.querySelector('.first-name-title');
    if (!nameEl) return;

    const text = 'Muhammad';

    function typeCycle() {
        let index = 1;
        nameEl.textContent = 'M';

        function typeNext() {
            if (index < text.length) {
                nameEl.textContent += text[index];
                index++;
                const delay = 60 + Math.random() * 40;
                setTimeout(typeNext, delay);
            } else {
                const hold = 2000 + Math.random() * 2000;
                setTimeout(erase, hold);
            }
        }

        function erase() {
            const current = nameEl.textContent;
            if (current.length > 0) {
                nameEl.textContent = current.slice(0, -1);
                setTimeout(erase, 35 + Math.random() * 20);
            } else {
                const pause = 500 + Math.random() * 1000;
                setTimeout(typeCycle, pause);
            }
        }

        setTimeout(typeNext, 300);
    }

    typeCycle();
}

window.startTypewriterAfterIntro = runTypewriter;

window.addEventListener('introComplete', () => {
    loadChatHistory();
    runTypewriter();
});

// === Email Copy to Clipboard ===
const copyEmailBtn = document.getElementById('copy-email-btn');
const copyEmailBtnCta = document.getElementById('copy-email-btn-cta');
const emailDisplay = document.getElementById('email-display');
const copyFeedback = document.getElementById('copy-feedback');

function copyEmailToClipboard(btnElement) {
    const email = 'muhammadoffical654@gmail.com';
    navigator.clipboard.writeText(email).then(() => {
        const originalText = btnElement.innerHTML;
        btnElement.innerHTML = '<i class="fas fa-check"></i> Copied!';
        setTimeout(() => {
            btnElement.innerHTML = originalText;
        }, 2000);
    }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        const originalText = btnElement.innerHTML;
        btnElement.innerHTML = '<i class="fas fa-check"></i> Copied!';
        setTimeout(() => {
            btnElement.innerHTML = originalText;
        }, 2000);
    });
}

if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
        const email = emailDisplay ? emailDisplay.textContent : 'muhammadoffical654@gmail.com';
        navigator.clipboard.writeText(email).then(() => {
            if (copyFeedback) {
                copyFeedback.textContent = '✓ COPIED!';
                copyFeedback.classList.add('copy-success');
                setTimeout(() => {
                    copyFeedback.textContent = 'TAP TO COPY EMAIL';
                    copyFeedback.classList.remove('copy-success');
                }, 2000);
            }
        }).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = email;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            if (copyFeedback) {
                copyFeedback.textContent = '✓ COPIED!';
                setTimeout(() => { copyFeedback.textContent = 'TAP TO COPY EMAIL'; }, 2000);
            }
        });
    });
}

if (copyEmailBtnCta) {
    copyEmailBtnCta.addEventListener('click', () => copyEmailToClipboard(copyEmailBtnCta));
}

// === Mobile Fullscreen Overlay ===
(function initMobileOverlay() {
    var hamburger = document.getElementById('nav-hamburger');
    var overlay = document.getElementById('mobile-overlay');
    var closeBtn = document.getElementById('mobile-close');
    if (!hamburger || !overlay) return;

    function openOverlay() { overlay.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function closeOverlay() { overlay.classList.remove('open'); document.body.style.overflow = ''; }

    hamburger.addEventListener('click', openOverlay);
    if (closeBtn) closeBtn.addEventListener('click', closeOverlay);

    overlay.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', closeOverlay);
    });

    overlay.addEventListener('click', function (e) {
        if (e.target === overlay) closeOverlay();
    });
})();

// === Active Nav Link Highlight on Scroll ===
(function initActiveNav() {
    var sections = document.querySelectorAll('section[id]');
    var desktopLinks = document.querySelectorAll('.top-nav .nav-links a');
    var mobileLinks = document.querySelectorAll('.mobile-links a');
    if (!sections.length) return;

    function updateActive() {
        var scrollY = window.scrollY + 100;
        var current = '';
        sections.forEach(function (s) {
            var top = s.offsetTop;
            var h = s.offsetHeight;
            if (scrollY >= top && scrollY < top + h) {
                current = s.getAttribute('id');
            }
        });
        if (!current) return;

        desktopLinks.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + current);
        });
        mobileLinks.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + current);
        });
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
})();

// === Scroll-to-Top Button ===
const scrollTopBtn = document.getElementById('scroll-top-btn');
if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > window.innerHeight) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    }, { passive: true });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// === Sticky Stacking Project Parallax Effect ===
// === Sticky Scroll Overlay Animation (desktop only) ===
if (!isTouchDevice) {
  (function () {
    'use strict';

    const SCALE_MIN   = 0.94;
    const OPACITY_MIN = 0.55;
    const BLUR_MAX    = 4;

    function setup() {
      const projects = document.querySelectorAll('.sticky-project');
      if (!projects.length) return;

      projects.forEach((card, i) => {
        const bar = document.createElement('div');
        bar.className = 'card-progress-bar';
        bar.id = 'prog-' + i;
        card.prepend(bar);

        const obs = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              card.classList.add('animate-in');
              obs.disconnect();
            }
          });
        }, { threshold: 0.1 });
        obs.observe(card);
      });

      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    function onScroll() {
      const projects = document.querySelectorAll('.sticky-project');
      const wh = window.innerHeight;

      projects.forEach((card, i) => {
        const rect  = card.getBoundingClientRect();
        const cardH = card.offsetHeight;

        const stickyTop    = parseFloat(card.style.top) || (15 + i * 3);
        const stickyTopPx  = (stickyTop / 100) * wh;
        const distFromTop  = stickyTopPx - rect.top;
        const nextCard     = projects[i + 1];
        const zone         = nextCard ? nextCard.offsetHeight * 1.2 : cardH;

        const progress = nextCard
          ? Math.max(0, Math.min(1, distFromTop / zone))
          : 0;

        const bar = card.querySelector('.card-progress-bar');
        if (bar) bar.style.width = (progress * 100) + '%';

        if (nextCard) {
          const nextRect = nextCard.getBoundingClientRect();
          const overlap = Math.max(0, rect.top - nextRect.top);
          const overlapRatio = Math.min(1, overlap / (cardH * 0.6));

          if (overlapRatio > 0) {
            const scale   = 1 - (1 - SCALE_MIN)   * overlapRatio;
            const opacity = 1 - (1 - OPACITY_MIN)  * overlapRatio;
            const blur    = BLUR_MAX * overlapRatio;

            card.style.transform = `scale(${scale.toFixed(4)})`;
            card.style.opacity   = opacity.toFixed(4);
            card.style.filter    = `blur(${blur.toFixed(2)}px)`;
            card.classList.add('is-buried');
            nextCard.classList.add('is-covering');
          } else {
            card.style.transform = '';
            card.style.opacity   = '';
            card.style.filter    = '';
            card.classList.remove('is-buried');
            nextCard.classList.remove('is-covering');
          }
        }

        if (i === projects.length - 1) {
          card.style.transform = '';
          card.style.opacity   = '';
          card.style.filter    = '';
        }
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', setup);
    } else {
      setup();
    }
  })();
}

// === 3D Tilt Effect + Mouse Glow (skip on touch) ===
const tiltElements = document.querySelectorAll('.bento-card');

if (!isTouchDevice) {
tiltElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;

        el.style.transform = `perspective(1000px) translateY(-8px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        el.style.transition = 'transform 0.1s ease-out';
        
        // Track mouse for CSS custom property glow
        el.style.setProperty('--mouse-x', x + 'px');
        el.style.setProperty('--mouse-y', y + 'px');
    });

    el.addEventListener('mouseleave', () => {
        el.style.transform = '';
        el.style.transition = 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    });
});
}

// === Magnetic UI Elements (skip on touch) ===
if (!isTouchDevice) {
const magneticElements = document.querySelectorAll('.icon-btn, .book-call-btn, .social-circles a, .tz-btn');

magneticElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        el.style.transition = 'transform 0.1s ease-out';
    });

    el.addEventListener('mouseleave', () => {
        el.style.transform = '';
        el.style.transition = 'transform 0.5s ease-out';
    });
});
}

