// Fallback graphic if an external image fails to load
function setFallbackImage(img, title, color1, color2, genre) {
    img.onerror = null;
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
        <defs>
            <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${color1}"/>
                <stop offset="100%" stop-color="${color2}"/>
            </linearGradient>
        </defs>
        <rect width="800" height="500" fill="url(#bg)"/>
        <circle cx="690" cy="85" r="170" fill="rgba(255,255,255,0.09)"/>
        <circle cx="110" cy="420" r="140" fill="rgba(0,0,0,0.2)"/>
        <text x="50%" y="47%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Inter, Segoe UI, sans-serif" font-size="46" font-weight="800" letter-spacing="2">${title}</text>
        <text x="50%" y="61%" dominant-baseline="middle" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-family="Inter, Segoe UI, sans-serif" font-size="18" font-weight="600" letter-spacing="4">${genre}</text>
    </svg>`;
    img.src = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg.trim());
}

// ================= STATE =================
let cart = [];
let wishlist = [];
let promoApplied = false;
let currentCategory = 'all';

let library = [
    {
        title: 'Fortnite',
        img: 'https://cdn1.epicgames.com/offer/fn/FNBR_43-00_MSEE_KeyArt_FN_Logo_EGS_Launcher_Blade_2560x1440_2560x1440-b575b2bd2d0d4892b520b4262617de93',
        installed: true
    }
];

let communityPosts = [
    { id: 1, author: 'CyberValkyrie', text: 'Just pre-loaded GTA VI on GAME Z! The Vice City trailer still gives me chills.', votes: 42, voted: false },
    { id: 2, author: 'TarnishedKing', text: 'Anyone up for an Elden Ring co-op run tonight? Helping players beat Malenia!', votes: 29, voted: false },
    { id: 3, author: 'PixelDrift', text: 'Applied GAMEZ20 on Forza Horizon 5 — best deal of the year!', votes: 18, voted: false }
];

let pollOptions = [
    { name: 'Grand Theft Auto VI', votes: 148 },
    { name: 'Elden Ring', votes: 92 },
    { name: 'Cyberpunk 2077', votes: 64 },
    { name: 'Fortnite', votes: 51 }
];
let userVotedPoll = false;

// ================= INTERACTIVE CANVAS WELCOME ANIMATION =================
function initWelcomeCanvas() {
    const canvas = document.getElementById('welcomeCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height, particles = [];
    const mouse = { x: null, y: null, radius: 140 };

    function resize() {
        width = canvas.width = canvas.parentElement.offsetWidth;
        height = canvas.height = canvas.parentElement.offsetHeight;
        createParticles();
    }

    function createParticles() {
        particles = [];
        const count = Math.min(85, Math.floor((width * height) / 14000));
        const colors = ['#28a7ff', '#00f2fe', '#a855f7', '#ff2d95'];
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.9,
                vy: (Math.random() - 0.5) * 0.9,
                r: Math.random() * 2.4 + 1.2,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    canvas.parentElement.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    function animate() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            // Mouse interaction
            if (mouse.x !== null && mouse.y !== null) {
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    p.x -= dx * 0.015;
                    p.y -= dy * 0.015;
                }
            }

            // Draw particle
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 12;
            ctx.shadowColor = p.color;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Connect nearby particles
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 135) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(40, 167, 255, ${(1 - dist / 135) * 0.35})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', resize);
    resize();
    animate();
}

// ================= SCROLL REVEAL (INTERSECTION OBSERVER) =================
let revealObserver;
function initScrollReveal() {
    revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, idx) => {
            if (entry.isIntersecting) {
                entry.target.style.transitionDelay = `${(idx % 4) * 70}ms`;
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}

function triggerVisibleReveals(container) {
    container.querySelectorAll('.reveal').forEach((el, idx) => {
        el.style.transitionDelay = `${(idx % 4) * 60}ms`;
        el.classList.add('visible');
    });
}

// ================= NAVIGATION =================
function openPage(pageId) {
    document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-links button').forEach(btn => btn.classList.remove('active'));

    const target = document.getElementById('page-' + pageId);
    const navBtn = document.getElementById('nav-' + pageId);
    if (target) {
        target.classList.add('active');
        triggerVisibleReveals(target);
    }
    if (navBtn) navBtn.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToCatalog() {
    const el = document.getElementById('featuredHero');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ================= TOAST =================
let toastTimer;
function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

// ================= FILTER & LIVE SEARCH =================
function filterCategory(cat, btn) {
    currentCategory = cat;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    applyStoreFilters();
}

document.getElementById('searchInput').addEventListener('input', () => {
    if (!document.getElementById('page-store').classList.contains('active')) {
        openPage('store');
    }
    applyStoreFilters();
});

function applyStoreFilters() {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();
    const cards = document.querySelectorAll('#gameContainer .card');
    cards.forEach(card => {
        const title = card.dataset.game.toLowerCase();
        const cat = card.dataset.category;
        const matchCat = currentCategory === 'all' || cat === currentCategory;
        const matchSearch = title.includes(query);
        card.style.display = (matchCat && matchSearch) ? 'flex' : 'none';
    });
}

// ================= CART LOGIC =================
function addCardToCart(btn) {
    const card = btn.closest('.card');
    const title = card.dataset.game;
    const price = parseFloat(card.dataset.price);
    const img = card.querySelector('img').src;
    addToCart(title, price, img);
}

function addToCart(title, price, img) {
    if (cart.some(item => item.title === title)) {
        showToast(`${title} is already in your cart!`);
        return;
    }
    cart.push({ title, price, img });
    updateCartUI();
    showToast(`Added "${title}" to cart!`);
}

function removeFromCart(index) {
    const removed = cart.splice(index, 1)[0];
    updateCartUI();
    showToast(`Removed "${removed.title}" from cart`);
}

function clearCart() {
    cart = [];
    updateCartUI();
    showToast('Cart cleared');
}

function applyPromoCode() {
    promoApplied = true;
    const btn = document.getElementById('applyPromoBtn');
    btn.textContent = '✓ GAMEZ20 Active';
    btn.style.background = '#4cd137';
    btn.style.color = '#fff';
    updateCartUI();
    showToast('Promo code GAMEZ20 applied! 20% off your cart.');
}

function updateCartUI() {
    document.getElementById('cartCount').textContent = cart.length;
    const list = document.getElementById('cartList');
    const summary = document.getElementById('cartSummary');

    // Sync card buttons
    document.querySelectorAll('[data-cart-game]').forEach(btn => {
        const inCart = cart.some(i => i.title === btn.dataset.cartGame);
        btn.classList.toggle('in-cart', inCart);
        btn.textContent = inCart ? '✓ In Cart' : 'Add to Cart';
    });

    if (cart.length === 0) {
        list.innerHTML = '<div class="empty-msg">Your cart is empty. Explore the store to add games!</div>';
        summary.style.display = 'none';
        return;
    }

    summary.style.display = 'flex';
    list.innerHTML = cart.map((item, idx) => `
        <div class="drawer-item">
            <div class="drawer-item-info">
                <img src="${item.img}" alt="${item.title}">
                <div>
                    <h4>${item.title}</h4>
                    <span>${item.price === 0 ? 'Free' : '$' + item.price.toFixed(2)}</span>
                </div>
            </div>
            <div class="drawer-item-btns">
                <button class="mini-btn remove-btn" onclick="removeFromCart(${idx})">Remove</button>
            </div>
        </div>
    `).join('');

    const subtotal = cart.reduce((sum, i) => sum + i.price, 0);
    const discount = promoApplied ? subtotal * 0.20 : 0;
    const total = Math.max(0, subtotal - discount);

    document.getElementById('cartDiscountRow').style.display = promoApplied ? 'flex' : 'none';
    document.getElementById('cartDiscountAmt').textContent = `-$${discount.toFixed(2)}`;
    document.getElementById('cartTotal').textContent = `$${total.toFixed(2)}`;
}

function checkoutCart() {
    if (cart.length === 0) return;
    cart.forEach(item => {
        const cleanTitle = item.title.replace(' (Deal)', '');
        if (!library.some(g => g.title === cleanTitle)) {
            library.push({ title: cleanTitle, img: item.img, installed: false });
        }
    });
    cart = [];
    updateCartUI();
    renderLibrary();
    closeModal('cartModal');
    showToast('Purchase complete! Games added to your Library.');
    openPage('library');
}

// ================= WISHLIST LOGIC =================
function toggleCardWishlist(btn) {
    const card = btn.closest('.card');
    toggleWishlist(card.dataset.game, parseFloat(card.dataset.price), card.querySelector('img').src);
}

function toggleWishlist(title, price, img) {
    const idx = wishlist.findIndex(i => i.title === title);
    if (idx > -1) {
        wishlist.splice(idx, 1);
        showToast(`Removed "${title}" from wishlist`);
    } else {
        wishlist.push({ title, price, img });
        showToast(`Saved "${title}" to wishlist `);
    }
    updateWishlistUI();
}

function moveWishlistToCart(idx) {
    const item = wishlist.splice(idx, 1)[0];
    addToCart(item.title, item.price, item.img);
    updateWishlistUI();
}

function updateWishlistUI() {
    document.getElementById('wishlistCount').textContent = wishlist.length;
    document.querySelectorAll('[data-wish-game]').forEach(btn => {
        const active = wishlist.some(i => i.title === btn.dataset.wishGame);
        btn.classList.toggle('active', active);
        btn.textContent = active ? '' : '♡';
    });

    const list = document.getElementById('wishlistList');
    if (wishlist.length === 0) {
        list.innerHTML = '<div class="empty-msg">Your wishlist is empty. Tap ♡ on any game to save it!</div>';
        return;
    }

    list.innerHTML = wishlist.map((item, idx) => `
        <div class="drawer-item">
            <div class="drawer-item-info">
                <img src="${item.img}" alt="${item.title}">
                <div>
                    <h4>${item.title}</h4>
                    <span>${item.price === 0 ? 'Free' : '$' + item.price.toFixed(2)}</span>
                </div>
            </div>
            <div class="drawer-item-btns">
                <button class="mini-btn move-btn" onclick="moveWishlistToCart(${idx})">Add to Cart</button>
                <button class="mini-btn remove-btn" onclick="toggleWishlist('${item.title.replace(/'/g, "\\'")}', ${item.price}, '${item.img}')">×</button>
            </div>
        </div>
    `).join('');
}

// ================= LIBRARY LOGIC =================
function renderLibrary() {
    document.getElementById('libraryCount').textContent = library.length;
    const container = document.getElementById('libraryContainer');
    container.innerHTML = library.map((game, idx) => `
        <div class="card reveal visible">
            <div class="card-img-wrap">
                <img src="${game.img}" alt="${game.title}" onerror="setFallbackImage(this, '${game.title.toUpperCase()}', '#28a7ff', '#1e1b4b', 'OWNED')">
            </div>
            <div class="card-body">
                <div>
                    <div class="genre-label">${game.installed ? 'Ready to Play' : 'Owned • Not Installed'}</div>
                    <h3>${game.title}</h3>
                    <div class="install-bar-wrap" id="barWrap-${idx}">
                        <div class="install-bar-fill" id="barFill-${idx}"></div>
                    </div>
                </div>
                <div class="card-footer-btns">
                    ${game.installed
                        ? `<button class="card-play-btn" style="border:none;cursor:pointer;" onclick="showToast('Launching ${game.title}...')">▶ Play Now</button>`
                        : `<button class="cart-btn" id="installBtn-${idx}" onclick="installLibraryGame(${idx})">⬇ Install Game</button>`
                    }
                </div>
            </div>
        </div>
    `).join('');
}

function installLibraryGame(idx) {
    const btn = document.getElementById(`installBtn-${idx}`);
    const wrap = document.getElementById(`barWrap-${idx}`);
    const fill = document.getElementById(`barFill-${idx}`);
    if (!btn || !wrap || !fill) return;

    btn.disabled = true;
    btn.textContent = 'Installing... 0%';
    wrap.style.display = 'block';

    let progress = 0;
    const timer = setInterval(() => {
        progress += Math.floor(Math.random() * 18) + 12;
        if (progress >= 100) {
            progress = 100;
            clearInterval(timer);
            fill.style.width = '100%';
            library[idx].installed = true;
            showToast(`${library[idx].title} installed and ready to play!`);
            setTimeout(renderLibrary, 350);
        } else {
            fill.style.width = progress + '%';
            btn.textContent = `Installing... ${progress}%`;
        }
    }, 240);
}

// ================= COMMUNITY & POLL =================
function renderCommunity() {
    const feed = document.getElementById('communityFeed');
    feed.innerHTML = communityPosts.map(p => `
        <div class="post-item">
            <div>
                <div class="post-author">@${p.author}</div>
                <div class="post-text">${p.text}</div>
            </div>
            <button class="upvote-btn ${p.voted ? 'voted' : ''}" onclick="toggleUpvote(${p.id})">▲ ${p.votes}</button>
        </div>
    `).join('');
}

function addCommunityPost() {
    const author = document.getElementById('postAuthor').value.trim() || 'GuestGamer';
    const text = document.getElementById('postContent').value.trim();
    if (!text) {
        showToast('Write a message before posting!');
        return;
    }
    communityPosts.unshift({ id: Date.now(), author, text, votes: 1, voted: true });
    document.getElementById('postContent').value = '';
    renderCommunity();
    showToast('Post published to the Community Hub!');
}

function toggleUpvote(id) {
    const post = communityPosts.find(p => p.id === id);
    if (!post) return;
    post.voted = !post.voted;
    post.votes += post.voted ? 1 : -1;
    renderCommunity();
}

function renderPoll() {
    const total = pollOptions.reduce((sum, o) => sum + o.votes, 0);
    const container = document.getElementById('pollContainer');
    container.innerHTML = pollOptions.map((opt, idx) => {
        const pct = total ? Math.round((opt.votes / total) * 100) : 0;
        return `
            <div class="poll-option" onclick="votePoll(${idx})">
                <div class="poll-option-header">
                    <span>${opt.name}</span>
                    <span>${pct}% (${opt.votes})</span>
                </div>
                <div class="poll-bar">
                    <div class="poll-fill" style="width:${pct}%"></div>
                </div>
            </div>
        `;
    }).join('');
}

function votePoll(idx) {
    if (userVotedPoll) {
        showToast('You already voted in this week’s poll!');
        return;
    }
    pollOptions[idx].votes += 1;
    userVotedPoll = true;
    renderPoll();
    showToast(`Voted for ${pollOptions[idx].name}!`);
}

// ================= MODALS & FORMS =================
function openSignInModal() { document.getElementById('signInModal').classList.add('open'); }
function openCartModal() { updateCartUI(); document.getElementById('cartModal').classList.add('open'); }
function openWishlistModal() { updateWishlistUI(); document.getElementById('wishlistModal').classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function closeOnBackdrop(e, id) { if (e.target.id === id) closeModal(id); }

function handleSignIn(e) {
    e.preventDefault();
    const user = document.getElementById('usernameInput').value.trim();
    if (user) {
        document.getElementById('signBtn').textContent = ` ${user}`;
        closeModal('signInModal');
        showToast(`Welcome back, ${user}!`);
    }
}

function openArticleModal(title, tag, imgSrc, body) {
    document.getElementById('articleModalTitle').textContent = title;
    document.getElementById('articleModalTag').textContent = tag;
    document.getElementById('articleModalImg').src = imgSrc;
    document.getElementById('articleModalBody').textContent = body;
    document.getElementById('articleModal').classList.add('open');
}

function openLightbox(el) {
    const src = el.querySelector('img').src;
    document.getElementById('lightboxImg').src = src;
    document.getElementById('lightboxModal').classList.add('open');
}

function submitContactForm(e) {
    e.preventDefault();
    e.target.reset();
    showToast('Message sent! Our GAME Z support team will reply soon.');
}

// ================= THEME TOGGLE =================
function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    document.getElementById('themeToggle').textContent = isLight ? '🌙' : '☀';
}

// ================= INIT =================
window.onload = function () {
    initWelcomeCanvas();
    initScrollReveal();
    renderLibrary();
    renderCommunity();
    renderPoll();
    updateCartUI();
    updateWishlistUI();
};
