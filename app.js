const tg = window.Telegram ? window.Telegram.WebApp : null;
if (tg) tg.expand();

const DEV_PIN = "7777";
const SECRET_SALT = "DOLGYM_SECRET_2026";

function initTelegramUser() {
    const user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (user) {
        const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ');
        document.getElementById('prof-name').innerText = `•${fullName}•`;
        if (user.photo_url) {
            document.getElementById('header-avatar').src = user.photo_url;
            document.getElementById('prof-avatar').src = user.photo_url;
        }
    }
}
initTelegramUser();

const GIFTS = [
    { id: 1, name: "Мишка", icon: "🧸", price: 17 },
    { id: 2, name: "Сердце", icon: "💝", price: 24 },
    { id: 3, name: "Сердце+", icon: "💖", price: 26 },
    { id: 4, name: "Роза", icon: "🌹", price: 45 },
    { id: 5, name: "Торт", icon: "🎂", price: 90 },
    { id: 6, name: "Пальма VI", icon: "🌴", price: 250 },
    { id: 7, name: "Аллигатор", icon: "🐊", price: 550 },
    { id: 8, name: "Виски", icon: "🥃", price: 900 },
    { id: 9, name: "Спорткар VI", icon: "🏎", price: 1800 },
    { id: 10, name: "Шампанское", icon: "🍾", price: 3200 },
    { id: 11, name: "Особняк VI", icon: "🏝", price: 6500 },
    { id: 12, name: "Бочка 100 лет", icon: "🏺", price: 15000 }
];

const CASES_DATA = [
    { id: 'c_free', cat: 'free', title: 'Подарок дня', icon: '🎁', price: 0, pool: [1, 2, 3, 4] },
    { id: 'c_dev1', cat: 'dev', title: 'На развитие', icon: '🎒', price: 10, pool: [1, 2, 3, 4] },
    { id: 'c_dev2', cat: 'dev', title: 'Школьный буст', icon: '⚡', price: 50, pool: [2, 3, 4, 5] },
    { id: 'c_gta1', cat: 'gta', title: 'Вайс-Сити', icon: '🌴', price: 300, pool: [5, 6, 7] },
    { id: 'c_gta2', cat: 'gta', title: 'Ограбление GTA VI', icon: '🏎', price: 1500, pool: [7, 9, 11] },
    { id: 'c_bar1', cat: 'bar', title: 'Барная стойка', icon: '🥃', price: 600, pool: [5, 7, 8] },
    { id: 'c_bar2', cat: 'bar', title: 'Ящик алкоголя VIP', icon: '🍾', price: 10000, pool: [8, 10, 12] }
];

const RATES = {
    DOLG: { mult: 1, dec: 0 },
    STARS: { mult: 0.55, dec: 0 },
    USD: { mult: 0.011, dec: 2 },
    TON: { mult: 0.0018, dec: 3 }
};

let balance = parseFloat(localStorage.getItem('dy_bal'));
if (isNaN(balance)) balance = 500;
let turnover = parseFloat(localStorage.getItem('dy_turn')) || 0;
let winsCount = parseInt(localStorage.getItem('dy_wins')) || 0;
let gamesCount = parseInt(localStorage.getItem('dy_games')) || 0;
let inventory = JSON.parse(localStorage.getItem('dy_inv') || '[]');

function saveStats() {
    localStorage.setItem('dy_bal', balance);
    localStorage.setItem('dy_turn', turnover);
    localStorage.setItem('dy_wins', winsCount);
    localStorage.setItem('dy_games', gamesCount);
    localStorage.setItem('dy_inv', JSON.stringify(inventory));
    renderBalance();
}

function addTurnover(bet, isWin) {
    turnover += bet;
    gamesCount++;
    if (isWin) winsCount++;
    saveStats();
}

function renderBalance() {
    const cur = document.getElementById('currency-select').value;
    const r = RATES[cur];
    document.getElementById('balance').innerText = (balance * r.mult).toFixed(r.dec);
    document.getElementById('prof-balance').innerText = Math.floor(balance);
    document.getElementById('stat-turnover').innerText = Math.floor(turnover) + ' Д.';
    document.getElementById('stat-wins').innerText = winsCount;
    const wr = gamesCount > 0 ? Math.round((winsCount / gamesCount) * 100) : 0;
    document.getElementById('stat-winrate').innerText = wr + '%';

    const pct = Math.min(100, (turnover / 10000) * 100);
    document.getElementById('rank-fill').style.width = pct + '%';
    document.getElementById('rank-left').innerText = turnover >= 10000 ? 'Макс. ранг!' : `ещё ${Math.floor(10000 - turnover)} Д.`;
}
renderBalance();

function claimQuickBonus() {
    if (balance < 50) { balance += 100; saveStats(); alert('+100 Д. начислено!'); }
    else alert('Бонус доступен, когда баланс меньше 50 Д.');
}

function switchTab(tabId, btn) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    if (btn) {
        document.querySelectorAll('.floating-nav button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }
    document.getElementById('tab-' + tabId).classList.add('active');
    if (tabId === 'cases') { closeCaseScreen(); renderCases('all'); }
    if (tabId === 'bonuses') renderCalendar();
}
function openGame(g) { switchTab(g, null); if (g === 'upgrade') renderUpgradeUI(); }
function openProfile() { switchTab('profile', null); renderProfileInv(); }

const FAKE_NAMES = ["мишаня", "Mell_163", "Директор", "Саня_VI", "Кот_777", "Артём"];
function pushLive(user, gift) {
    const track = document.getElementById('live-track');
    const el = document.createElement('div');
    el.className = 'live-item';
    el.innerHTML = `${gift.icon} <b>${user}</b> • <span style="color:#22c55e">${gift.price} Д.</span>`;
    track.prepend(el);
    if (track.children.length > 10) track.lastChild.remove();
}
for (let i = 0; i < 5; i++) pushLive(FAKE_NAMES[i], GIFTS[i]);
setInterval(() => {
    const u = FAKE_NAMES[Math.floor(Math.random() * FAKE_NAMES.length)];
    const g = GIFTS[Math.floor(Math.random() * GIFTS.length)];
    pushLive(u, g);
}, 4500);

let activeCase = null, caseMult = 1, isTurbo = false, isSpinning = false, lastWonBatch = [];

function filterCases(cat, btn) {
    document.querySelectorAll('.filter-pills .pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    renderCases(cat);
}

function renderCases(cat) {
    const cont = document.getElementById('cases-container');
    const filtered = cat === 'all' ? CASES_DATA : CASES_DATA.filter(c => c.cat === cat);
    cont.innerHTML = `<div class="cases-grid">` + filtered.map(c => `
        <div class="case-card" onclick="selectCase('${c.id}')">
            <div class="case-art">${c.icon}</div>
            <div class="case-title">${c.title}</div>
            <button class="btn btn-purple">${c.price === 0 ? 'Бесплатно' : c.price + ' Д.'}</button>
        </div>
    `).join('') + `</div>`;
}
renderCases('all');

function selectCase(id) {
    activeCase = CASES_DATA.find(c => c.id === id);
    document.getElementById('cases-container').style.display = 'none';
    document.querySelector('.filter-pills').style.display = 'none';
    document.getElementById('case-open-screen').style.display = 'block';
    document.getElementById('multi-drop-result').style.display = 'none';
    document.getElementById('open-case-icon').innerText = activeCase.icon;
    document.getElementById('open-case-title').innerText = activeCase.title;
    setCaseMult(1, document.querySelector('.x-btn'));
}

function closeCaseScreen() {
    document.getElementById('case-open-screen').style.display = 'none';
    document.getElementById('cases-container').style.display = 'block';
    document.querySelector('.filter-pills').style.display = 'flex';
}

function setCaseMult(m, btn) {
    if (isSpinning) return;
    caseMult = activeCase.price === 0 ? 1 : m;
    document.querySelectorAll('.x-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const total = activeCase.price * caseMult;
    document.getElementById('spin-case-btn').innerText = total === 0 ? 'Открыть бесплатно' : `Открыть за ${total} Д.`;
    buildRouletteRows();
}

function toggleTurbo() {
    isTurbo = !isTurbo;
    document.getElementById('turbo-btn').classList.toggle('active', isTurbo);
}

function buildRouletteRows() {
    const wrap = document.getElementById('roulettes-wrapper');
    wrap.innerHTML = '';
    for (let r = 0; r < caseMult; r++) {
        let stripHtml = '';
        for (let i = 0; i < 30; i++) {
            const gId = activeCase.pool[Math.floor(Math.random() * activeCase.pool.length)];
            const g = GIFTS.find(x => x.id === gId);
            stripHtml += `<div class="r-item" id="r-${r}-${i}"><span>${g.icon}</span><small style="font-size:10px;color:#94a3b8">${g.price} Д.</small></div>`;
        }
        wrap.innerHTML += `
            <div class="roulette-row">
                <div class="roulette-pointer-top">▼</div>
                <div class="roulette-strip" id="strip-${r}">${stripHtml}</div>
                <div class="roulette-pointer-bot">▲</div>
            </div>`;
    }
}
function spinCase() {
    if (isSpinning) return;
    if (activeCase.price === 0) {
        const lastFree = localStorage.getItem('dy_last_free');
        const today = new Date().toDateString();
        if (lastFree === today) return alert('Бесплатный кейс дня уже открыт! Приходи завтра.');
        localStorage.setItem('dy_last_free', today);
    }

    const totalCost = activeCase.price * caseMult;
    if (balance < totalCost) return alert('Не хватает Долгов (Д.)!');
    balance -= totalCost;
    isSpinning = true;
    document.getElementById('multi-drop-result').style.display = 'none';
    buildRouletteRows();

    lastWonBatch = [];
    const dur = isTurbo ? 350 : 2800;

    setTimeout(() => {
        for (let r = 0; r < caseMult; r++) {
            const winId = activeCase.pool[Math.floor(Math.random() * activeCase.pool.length)];
            const winGift = GIFTS.find(x => x.id === winId);
            lastWonBatch.push(winGift);

            const winSlot = document.getElementById(`r-${r}-24`);
            winSlot.innerHTML = `<span>${winGift.icon}</span><small style="font-size:10px;color:#fff">${winGift.price} Д.</small>`;
            winSlot.classList.add('win-slot');

            const strip = document.getElementById(`strip-${r}`);
            strip.style.transition = `transform ${dur}ms cubic-bezier(0.1, 0.85, 0.2, 1)`;
            strip.style.transform = `translateX(-${24 * 76 + 34}px)`;
        }
    }, 30);

    setTimeout(() => {
        isSpinning = false;
        const totalWinVal = lastWonBatch.reduce((s, g) => s + g.price, 0);
        addTurnover(totalCost, totalWinVal >= totalCost);
        lastWonBatch.forEach(g => pushLive("Ты", g));

        document.getElementById('won-items-list').innerHTML = lastWonBatch.map(g =>
            `<div class="mini-item"><div style="font-size:24px">${g.icon}</div><b>${g.name}</b><div>${g.price} Д.</div></div>`
        ).join('');

        document.getElementById('sell-all-dolg').innerText = `Продать (${totalWinVal} Д.)`;
        document.getElementById('sell-all-stars').innerText = `В ⭐️ (${Math.max(1, Math.round(totalWinVal * RATES.STARS.mult))})`;
        document.getElementById('sell-all-usd').innerText = `В $ (${(totalWinVal * RATES.USD.mult).toFixed(2)})`;
        document.getElementById('sell-all-ton').innerText = `В 💎 (${(totalWinVal * RATES.TON.mult).toFixed(3)})`;
        document.getElementById('multi-drop-result').style.display = 'block';
    }, dur + 150);
}

function sellAllWon(cur) {
    const sum = lastWonBatch.reduce((s, g) => s + g.price, 0);
    balance += sum;
    lastWonBatch = [];
    document.getElementById('currency-select').value = cur;
    saveStats();
    document.getElementById('multi-drop-result').style.display = 'none';
}

function keepAllWon() {
    inventory.push(...lastWonBatch);
    lastWonBatch = [];
    saveStats();
    document.getElementById('multi-drop-result').style.display = 'none';
    alert('Все подарки отправлены в инвентарь!');
}

let upgFrom = null, upgTo = null, upgMode = 'from', wheelRot = 0;

function renderUpgradeUI() {
    const grid = document.getElementById('upg-items-grid');
    if (upgMode === 'from') {
        document.getElementById('picker-title').innerText = 'Выбери свой подарок из инвентаря:';
        grid.innerHTML = inventory.length === 0
            ? '<div class="sub" style="grid-column:1/4">Инвентарь пуст — введи сумму с баланса выше!</div>'
            : inventory.map((g, i) => `<div class="mini-item" onclick="pickUpgFrom(${i})"><div style="font-size:22px">${g.icon}</div><b>${g.name}</b><div>${g.price} Д.</div></div>`).join('');
    } else {
        document.getElementById('picker-title').innerText = 'Выбери цель улучшения:';
        grid.innerHTML = GIFTS.map(g => `<div class="mini-item" onclick="pickUpgTo(${g.id})"><div style="font-size:22px">${g.icon}</div><b>${g.name}</b><div>${g.price} Д.</div></div>`).join('');
    }
    updateUpgWheel();
}

function toggleUpgMode(m) { upgMode = m; renderUpgradeUI(); }
function pickUpgFrom(idx) {
    upgFrom = { type: 'item', idx, price: inventory[idx].price, name: inventory[idx].name, icon: inventory[idx].icon };
    document.getElementById('slot-from-val').innerText = `${upgFrom.icon} ${upgFrom.price} Д.`;
    upgMode = 'to'; renderUpgradeUI();
}
function setUpgBetAmount() {
    const val = parseFloat(document.getElementById('upg-bet-input').value);
    if (val > 0) {
        upgFrom = { type: 'bal', price: val, name: val + ' Д.', icon: '💰' };
        document.getElementById('slot-from-val').innerText = `💰 ${val} Д.`;
    } else { upgFrom = null; document.getElementById('slot-from-val').innerText = 'Выбрать'; }
    updateUpgWheel();
}
function pickUpgTo(id) {
    const g = GIFTS.find(x => x.id === id);
    upgTo = { type: 'gift', gift: g, price: g.price, name: g.name, icon: g.icon };
    document.getElementById('slot-to-val').innerText = `${g.icon} ${g.price} Д.`;
    document.getElementById('wheel-center-icon').innerText = g.icon;
    document.getElementById('wheel-center-text').innerText = `${g.name} (${g.price} Д.)`;
    updateUpgWheel();
}
function setUpgMult(m) {
    if (!upgFrom) return alert('Сначала выбери ставку или подарок слева!');
    const targetPrice = Math.round(upgFrom.price * m);
    upgTo = { type: 'cash', price: targetPrice, name: `${targetPrice} Д.`, icon: '💎' };
    document.getElementById('slot-to-val').innerText = `💎 ${targetPrice} Д.`;
    document.getElementById('wheel-center-icon').innerText = '💎';
    document.getElementById('wheel-center-text').innerText = `${targetPrice} Д. (×${m})`;
    updateUpgWheel();
}

function updateUpgWheel() {
    const wheel = document.getElementById('wheel-circle');
    if (!upgFrom || !upgTo || upgTo.price <= upgFrom.price) {
        document.getElementById('upg-chance').innerText = '0 %';
        wheel.style.background = `conic-gradient(var(--purple) 0deg, var(--card2) 0deg)`;
        return 0;
    }
    const chance = Math.min(94, Math.max(1, Math.round((upgFrom.price / upgTo.price) * 95)));
    document.getElementById('upg-chance').innerText = chance + ' %';
    const deg = (chance / 100) * 360;
    wheel.style.background = `conic-gradient(var(--purple) ${deg}deg, var(--card2) ${deg}deg)`;
    return chance;
}

function runUpgrade() {
    const chance = updateUpgWheel();
    if (chance <= 0) return alert('Выбери ставку и цель дороже ставки!');
    if (upgFrom.type === 'bal' && balance < upgFrom.price) return alert('Не хватает Д. на балансе!');

    if (upgFrom.type === 'bal') balance -= upgFrom.price;
    else inventory.splice(upgFrom.idx, 1);

    const godLuck = document.getElementById('god-luck') && document.getElementById('god-luck').checked;
    const win = godLuck ? (Math.random() * 100 < 95) : (Math.random() * 100 < chance);

    const winDeg = (chance / 100) * 360;
    const stopAngle = win ? Math.random() * (winDeg - 4) + 2 : winDeg + Math.random() * (356 - winDeg) + 2;
    wheelRot += 1440 + (360 - stopAngle);
    document.getElementById('wheel-circle').style.transform = `rotate(${wheelRot}deg)`;

    setTimeout(() => {
        addTurnover(upgFrom.price, win);
        if (win) {
            if (upgTo.type === 'gift') { inventory.push(upgTo.gift); pushLive("Ты", upgTo.gift); }
            else { balance += upgTo.price; }
            document.getElementById('upg-status').innerText = `🎉 УСПЕХ! Получено: ${upgTo.name}`;
        } else {
            document.getElementById('upg-status').innerText = `💥 Не повезло в ${(100 - chance)}%...`;
        }
        upgFrom = null;
        document.getElementById('slot-from-val').innerText = 'Выбрать';
        document.getElementById('upg-bet-input').value = '';
        saveStats();
        renderUpgradeUI();
    }, 1250);
}

let cowDiff = 'easy', cowActive = false, cowBet = 0, cowStep = 0, cowChance = 95, cowWin = 0;

function setCowDiff(d, btn) {
    if (cowActive) return;
    cowDiff = d;
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    cowChance = d === 'easy' ? 95 : d === 'med' ? 75 : 40;
    document.getElementById('cow-chance').innerText = cowChance + '%';
}

function startCow() {
    cowBet = parseFloat(document.getElementById('cow-bet').value);
    if (isNaN(cowBet) || cowBet <= 0 || cowBet > balance) return alert('Неверная ставка!');
    balance -= cowBet; saveStats();

    cowActive = true; cowStep = 0; cowWin = cowBet;
    cowChance = cowDiff === 'easy' ? 95 : cowDiff === 'med' ? 75 : 40;
    updateCowUI('Коровка на старте! Жми «Сделать шаг» или «Собрать».');
    document.getElementById('cow-start-controls').style.display = 'none';
    document.getElementById('cow-play-controls').style.display = 'grid';
}

function stepCow() {
    if (!cowActive) return;
    const win = Math.random() * 100 < cowChance;
    if (!win) {
        cowActive = false;
        addTurnover(cowBet, false);
        document.getElementById('cow-msg').innerText = `💥 Провалилась в люк на шаге ${cowStep + 1}!`;
        document.getElementById('cow-start-controls').style.display = 'block';
        document.getElementById('cow-play-controls').style.display = 'none';
        return;
    }

    cowStep++;
    if (cowDiff === 'easy') {
        cowWin = +(cowWin * 1.19).toFixed(2);
        cowChance = +(cowChance * 0.98).toFixed(1);
    } else if (cowDiff === 'med') {
        cowWin = +(cowWin * 1.45).toFixed(2);
        cowChance = +(cowChance * 0.95).toFixed(1);
    } else {
        const mult = cowStep === 1 ? 1.5 : (1.5 + (cowStep - 1) * 1.5);
        cowWin = +(cowWin * mult).toFixed(2);
        cowChance = +(cowChance * 0.92).toFixed(1);
    }
    updateCowUI(`✅ Шаг ${cowStep} пройден!`);
}

function collectCow() {
    if (!cowActive) return;
    cowActive = false;
    balance += cowWin;
    addTurnover(cowBet, cowWin > cowBet);
    document.getElementById('cow-msg').innerText = `💰 Забрано ${cowWin.toFixed(2)} Д.!`;
    document.getElementById('cow-start-controls').style.display = 'block';
    document.getElementById('cow-play-controls').style.display = 'none';
}

function updateCowUI(msg) {
    document.getElementById('cow-step').innerText = cowStep;
    document.getElementById('cow-chance').innerText = cowChance + '%';
    document.getElementById('cow-mult').innerText = (cowWin / cowBet).toFixed(2) + 'x';
    document.getElementById('cow-collect-btn').innerText = `Собрать (${cowWin.toFixed(2)} Д.)`;
    document.getElementById('cow-msg').innerText = msg;

    const track = document.getElementById('hatches-track');
    track.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const active = (cowStep % 5) === i;
        track.innerHTML += `<div class="hatch ${active ? 'active-cow' : ''}">${active ? '🐮' : '🕳️'}</div>`;
    }
}

let rocketTimer = null, rMult = 1.00, rCrash = 1.00, rBet = 0, rFlying = false;

function toggleRocket() {
    const btn = document.getElementById('rocket-btn'), multEl = document.getElementById('rocket-mult'), status = document.getElementById('rocket-status'), flyer = document.getElementById('rocket-flyer');
    if (!rFlying) {
        rBet = parseFloat(document.getElementById('rocket-bet').value);
        if (isNaN(rBet) || rBet <= 0 || rBet > balance) return alert('Неверная ставка!');
        balance -= rBet; saveStats();

        rFlying = true; rMult = 1.00;
        rCrash = Math.random() < 0.12 ? 1.02 : parseFloat((1 / (1 - Math.random())).toFixed(2));
        if (rCrash > 25) rCrash = 25.00;

        multEl.style.color = 'var(--green)';
        btn.innerText = 'Забрать'; btn.className = 'btn btn-green';
        status.innerText = 'Корова летит! Жми «Забрать» по чутью...';

        rocketTimer = setInterval(() => {
            rMult = +(rMult + 0.015 * rMult).toFixed(2);
            multEl.innerText = rMult.toFixed(2) + 'x';
            flyer.style.transform = `translateY(-${Math.min(35, (rMult - 1) * 8)}px)`;
            btn.innerText = `Забрать (${(rBet * rMult).toFixed(1)} Д.)`;

            if (rMult >= rCrash) {
                clearInterval(rocketTimer); rFlying = false;
                addTurnover(rBet, false);
                multEl.style.color = 'var(--red)';
                multEl.innerText = `Сломалась на ${rCrash}x`;
                flyer.style.transform = 'translateY(0)';
                status.innerText = '💥 Ракета развалилась!';
                btn.innerText = 'Запустить ракету'; btn.className = 'btn btn-purple';
            }
        }, 120);
    } else {
        clearInterval(rocketTimer); rFlying = false;
        const win = +(rBet * rMult).toFixed(2);
        balance += win; addTurnover(rBet, true);
        flyer.style.transform = 'translateY(0)';
        status.innerText = `🎉 Успел спрыгнуть! Выигрыш: +${win} Д.`;
        btn.innerText = 'Запустить ракету'; btn.className = 'btn btn-purple';
    }
}

function renderCalendar() {
    const grid = document.getElementById('calendar-grid');
    const today = new Date().getDate();
    document.getElementById('today-date-label').innerText = `${today} декабря`;
    const claimed = JSON.parse(localStorage.getItem('dy_advent') || '[]');
    grid.innerHTML = '';
    for (let d = 1; d <= 28; d++) {
        const isToday = d === today;
        const isDone = claimed.includes(d);
        grid.innerHTML += `
            <div class="cal-day ${isToday ? 'today' : ''} ${isDone ? 'claimed' : ''}" onclick="claimAdventDay(${d})">
                <div class="cal-num">${d} ${isDone ? '✓' : ''}</div>
                <div class="cal-icon">${d % 3 === 0 ? '🎁' : d % 2 === 0 ? '🧸' : '💰'}</div>
                <div class="cal-prize">+${d * 15} Д.</div>
            </div>`;
    }
}

function claimTodayAdvent() { claimAdventDay(new Date().getDate()); }

function claimAdventDay(d) {
    const today = new Date().getDate();
    if (d !== today) return alert(`Этот подарок откроется ${d} числа!`);
    let claimed = JSON.parse(localStorage.getItem('dy_advent') || '[]');
    if (claimed.includes(d)) return alert('Сегодняшний подарок уже забран!');
    claimed.push(d); localStorage.setItem('dy_advent', JSON.stringify(claimed));
    const prize = d * 15;
    balance += prize; saveStats(); renderCalendar();
    alert(`🎉 Адвент-подарок за ${d} число: +${prize} Д.!`);
}

function renderProfileInv() {
    const list = document.getElementById('profile-inv-grid');
    list.innerHTML = inventory.length === 0
        ? '<div class="sub" style="grid-column:1/3">Пока пусто. Открой кейс!</div>'
        : inventory.map((g, i) => `
            <div class="case-card">
                <div style="font-size:36px">${g.icon}</div>
                <b>${g.name}</b>
                <div style="color:var(--gold);font-size:12px;margin:4px 0">${g.price} Д.</div>
                <button class="btn btn-purple" style="padding:6px;font-size:12px" onclick="sellFromProfile(${i})">Продать</button>
            </div>`).join('');
}

function sellFromProfile(i) {
    balance += inventory[i].price;
    inventory.splice(i, 1);
    saveStats(); renderProfileInv();
}

let tapCount = 0, tapTimer = null;

function secretTap() {
    tapCount++; clearTimeout(tapTimer);
    tapTimer = setTimeout(() => { tapCount = 0; }, 1500);
    if (tapCount >= 5) {
        tapCount = 0;
        if (prompt("PIN разработчика DOLG YM:") === DEV_PIN) switchTab('dev', null);
    }
}

function devAddSelf() {
    const amt = parseFloat(document.getElementById('dev-self-amount').value);
    if (!isNaN(amt)) { balance += amt; saveStats(); alert(`Начислено ${amt} Д.`); }
}

function makeHash(s) {
    let h = 0; const f = s + SECRET_SALT;
    for (let i = 0; i < f.length; i++) { h = ((h << 5) - h) + f.charCodeAt(i); h |= 0; }
    return Math.abs(h).toString(36).toUpperCase().slice(0, 4);
}

function devGeneratePromo() {
    const amt = parseInt(document.getElementById('dev-promo-amount').value);
    if (isNaN(amt) || amt <= 0) return;
    const rnd = Math.random().toString(36).substring(2, 5).toUpperCase();
    const out = document.getElementById('dev-promo-result');
    out.style.display = 'block';
    out.innerText = `DOLG-${amt}-${rnd}-${makeHash(`${amt}-${rnd}`)}`;
}

function redeemPromo() {
    const inp = document.getElementById('promo-input').value.trim().toUpperCase();
    const p = inp.split('-');
    if (p.length !== 4 || p[0] !== 'DOLG' || makeHash(`${p[1]}-${p[2]}`) !== p[3]) return alert('Неверный код!');
    let used = JSON.parse(localStorage.getItem('dy_used') || '[]');
    if (used.includes(inp)) return alert('Код уже активирован!');
    used.push(inp); localStorage.setItem('dy_used', JSON.stringify(used));
    balance += parseInt(p[1]); saveStats();
    alert(`🎉 Активировано +${p[1]} Д.!`);
}
// ==========================================
// КИРПИЧИК 1: ТОЧНАЯ СТРЕЛКА АПГРЕЙДЕРА (6 ОБОРОТОВ)
// ==========================================
let isUpgrading = false;
runUpgrade = function() {
    if (isUpgrading) return;
    const chance = updateUpgWheel();
    if (chance <= 0) return alert('Выбери ставку и цель дороже ставки!');
    if (upgFrom.type === 'bal' && balance < upgFrom.price) return alert('Не хватает Д.!');

    isUpgrading = true;
    if (upgFrom.type === 'bal') balance -= upgFrom.price;
    else { inventory.splice(upgFrom.idx, 1); }
    saveStats();

    const godLuck = document.getElementById('god-luck') && document.getElementById('god-luck').checked;
    const win = godLuck ? (Math.random() * 100 < 95) : (Math.random() * 100 < chance);

    const winDeg = (chance / 100) * 360;
    const targetPoint = win
        ? (Math.random() * (winDeg - 8) + 4)
        : (winDeg + Math.random() * (352 - winDeg) + 4);

    wheelRot = (Math.floor(wheelRot / 360) + 6) * 360 + (180 - targetPoint);
    document.getElementById('wheel-circle').style.transform = 'rotate(' + wheelRot + 'deg)';

    setTimeout(() => {
        isUpgrading = false;
        addTurnover(upgFrom.price, win);
        if (win) {
            if (upgTo.type === 'gift') { inventory.push(upgTo.gift); saveStats(); pushLive("Ты", upgTo.gift); }
            else { balance += upgTo.price; saveStats(); }
            document.getElementById('upg-status').innerText = '🎉 УСПЕХ! Получено: ' + upgTo.name;
        } else {
            document.getElementById('upg-status').innerText = '💥 Не повезло в ' + (100 - chance) + '%...';
        }
        upgFrom = null;
        document.getElementById('slot-from-val').innerText = 'Выбрать';
        document.getElementById('upg-bet-input').value = '';
        renderUpgradeUI();
    }, 1250);
};
// ==========================================
// КИРПИЧИК 2: ВЫИГРЫШ В Д. (₽) И КНОПКА «В АПГРЕЙД»
// ==========================================
(function initBrick2() {
    const betInp = document.getElementById('upg-bet-input');
    if (betInp && !document.getElementById('upg-target-cash')) {
        const targetInp = document.createElement('input');
        targetInp.type = 'number';
        targetInp.id = 'upg-target-cash';
        targetInp.placeholder = 'Или желаемый выигрыш в Д. (₽) на баланс';
        targetInp.oninput = function() {
            const val = parseFloat(targetInp.value);
            if (val > 0) {
                upgTo = { type: 'cash', price: val, name: val + ' Д. (₽)', icon: '💎' };
                document.getElementById('slot-to-val').innerText = '💎 ' + val + ' Д.';
                document.getElementById('wheel-center-icon').innerText = '💎';
                document.getElementById('wheel-center-text').innerText = val + ' Д. на баланс';
            } else {
                upgTo = null;
                document.getElementById('slot-to-val').innerText = 'Выбрать';
            }
            updateUpgWheel();
        };
        betInp.insertAdjacentElement('afterend', targetInp);
    }

    const dropBox = document.getElementById('multi-drop-result');
    const sellGrid = dropBox ? dropBox.querySelector('.sell-grid') : null;
    if (sellGrid && !document.getElementById('fast-upg-btn')) {
        const fastBtn = document.createElement('button');
        fastBtn.id = 'fast-upg-btn';
        fastBtn.className = 'btn btn-gold';
        fastBtn.style.marginBottom = '8px';
        fastBtn.innerText = '⚙️ Сразу в Апгрейд';
        fastBtn.onclick = sendDropToUpgrade;
        dropBox.insertBefore(fastBtn, sellGrid);
    }
})();

setUpgMult = function(m) {
    if (!upgFrom) return alert('Сначала выбери ставку или подарок слева!');
    const targetPrice = Math.round(upgFrom.price * m);
    const targetInp = document.getElementById('upg-target-cash');
    if (targetInp) {
        targetInp.value = targetPrice;
        targetInp.oninput();
    }
};

const origPickUpgTo = pickUpgTo;
pickUpgTo = function(id) {
    const targetInp = document.getElementById('upg-target-cash');
    if (targetInp) targetInp.value = '';
    origPickUpgTo(id);
};

function sendDropToUpgrade() {
    if (!lastWonBatch || lastWonBatch.length === 0) return;
    lastWonBatch.sort((a, b) => b.price - a.price);
    inventory.push(...lastWonBatch);
    const targetIdx = inventory.length - lastWonBatch.length;
    lastWonBatch = [];
    saveStats();
    document.getElementById('multi-drop-result').style.display = 'none';
    openGame('upgrade');
    pickUpgFrom(targetIdx);
}
// ==========================================
// КИРПИЧИК 3: ВКЛАДКА «БАНК», СТАРТ 0 Д. И PIN 2013
// ==========================================
(function initBrick3() {
    if (!localStorage.getItem('dy_v3_init')) {
        balance = 0;
        localStorage.setItem('dy_v3_init', '1');
        saveStats();
    }
    const bonusBtn = document.querySelector('.bonus-mini-btn');
    if (bonusBtn) bonusBtn.style.display = 'none';

        const nav = document.querySelector('.bottom-nav, .floating-nav, nav');
    if (nav && !document.getElementById('nav-bank')) {
        const bankBtn = document.createElement('button');
        bankBtn.id = 'nav-bank';
        bankBtn.innerText = 'Банк';
        bankBtn.onclick = function() { switchTab('bank', this); };
        nav.appendChild(bankBtn);
    }

    if (nav && !document.getElementById('tab-bank')) {
        const bankTab = document.createElement('div');
        bankTab.id = 'tab-bank';
        bankTab.className = 'tab';
        bankTab.innerHTML =
            '<h2 class="section-title">Банк</h2>' +
            '<div class="card">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                    '<h3 style="margin:0;">💸 Микрозайм</h3>' +
                    '<span style="background:rgba(239,68,68,0.2);color:#fca5a5;border:1px solid rgba(239,68,68,0.4);padding:3px 8px;border-radius:10px;font-size:11px;font-weight:700;">×1.3 в день</span>' +
                '</div>' +
                '<p class="sub">Возьми любую сумму в долг. Каждый день сумма долга умножается на 1.3!</p>' +
                '<div id="loan-active-box" style="display:none;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.35);padding:12px;border-radius:16px;margin-bottom:10px;">' +
                    '<div style="font-size:12px;color:#fca5a5;">Текущий долг (прошло дней: <b id="loan-days">0</b>):</div>' +
                    '<div style="font-size:26px;font-weight:900;color:#f87171;margin:4px 0;"><span id="loan-current-debt">0</span> Д.</div>' +
                    '<button class="btn btn-green" onclick="repayLoan()">Оплатить с баланса</button>' +
                '</div>' +
                '<div id="loan-take-box">' +
                    '<input type="number" id="loan-amount-input" value="100" min="10" max="5000" placeholder="Сколько взять (от 10 до 5000 Д.)">' +
                    '<button class="btn btn-red" style="background:#ef4444;color:#fff;" onclick="takeLoan()">Взять микрозайм</button>' +
                '</div>' +
            '</div>' +
            '<div class="card">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                    '<h3 style="margin:0;">🏦 Накопительный вклад</h3>' +
                    '<span style="background:rgba(34,197,94,0.2);color:#86efac;border:1px solid rgba(34,197,94,0.4);padding:3px 8px;border-radius:10px;font-size:11px;font-weight:700;">+1.3% в день</span>' +
                '</div>' +
                '<p class="sub">Минимальный вклад — 100 Д. (≈ 1.3–2 Д. в день со сотни, с 10 000 Д. — 130 Д./день).</p>' +
                '<div id="deposit-active-box" style="display:none;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.35);padding:12px;border-radius:16px;margin-bottom:10px;">' +
                    '<div style="font-size:12px;color:#86efac;">На вкладе сейчас (дней: <b id="dep-days">0</b>):</div>' +
                    '<div style="font-size:26px;font-weight:900;color:#4ade80;margin:4px 0;"><span id="dep-current-val">0</span> Д.</div>' +
                    '<button class="btn btn-gold" onclick="withdrawDeposit()">Снять вклад с процентами</button>' +
                '</div>' +
                '<div id="deposit-open-box">' +
                    '<input type="number" id="dep-amount-input" value="100" min="100" placeholder="Сумма вклада (от 100 Д.)">' +
                    '<button class="btn btn-green" onclick="openDeposit()">Открыть вклад</button>' +
                '</div>' +
            '</div>';
        nav.parentNode.insertBefore(bankTab, nav);
    }
})();

const origSwitchTab3 = switchTab;
switchTab = function(tabId, btn) {
    origSwitchTab3(tabId, btn);
    if (tabId === 'bank') renderBank();
};

function renderBank() {
    const loan = JSON.parse(localStorage.getItem('dy_loan') || 'null');
    if (loan) {
        const days = Math.floor((Date.now() - loan.time) / 86400000);
        const currentDebt = Math.ceil(loan.amount * Math.pow(1.3, days));
        document.getElementById('loan-days').innerText = days;
        document.getElementById('loan-current-debt').innerText = currentDebt;
        document.getElementById('loan-active-box').style.display = 'block';
        document.getElementById('loan-take-box').style.display = 'none';
    } else {
        document.getElementById('loan-active-box').style.display = 'none';
        document.getElementById('loan-take-box').style.display = 'block';
    }

    const dep = JSON.parse(localStorage.getItem('dy_dep') || 'null');
    if (dep) {
        const days = Math.floor((Date.now() - dep.time) / 86400000);
        const currentVal = +(dep.amount * Math.pow(1.013, days)).toFixed(2);
        document.getElementById('dep-days').innerText = days;
        document.getElementById('dep-current-val').innerText = currentVal;
        document.getElementById('deposit-active-box').style.display = 'block';
        document.getElementById('deposit-open-box').style.display = 'none';
    } else {
        document.getElementById('deposit-active-box').style.display = 'none';
        document.getElementById('deposit-open-box').style.display = 'block';
    }
}

function takeLoan() {
    const amt = parseInt(document.getElementById('loan-amount-input').value);
    if (isNaN(amt) || amt < 10 || amt > 5000) return alert('Введи сумму от 10 до 5000 Д.');
    localStorage.setItem('dy_loan', JSON.stringify({ amount: amt, time: Date.now() }));
    balance += amt; saveStats(); renderBank();
    alert('Выдан микрозайм +' + amt + ' Д.! Каждый день долг умножается на ×1.3.');
}

function repayLoan() {
    const loan = JSON.parse(localStorage.getItem('dy_loan') || 'null');
    if (!loan) return;
    const days = Math.floor((Date.now() - loan.time) / 86400000);
    const currentDebt = Math.ceil(loan.amount * Math.pow(1.3, days));
    if (balance < currentDebt) return alert('Не хватает средств! Нужно ' + currentDebt + ' Д.');
    balance -= currentDebt;
    localStorage.removeItem('dy_loan');
    saveStats(); renderBank();
    alert('Долг полностью погашен!');
}

function openDeposit() {
    const amt = parseFloat(document.getElementById('dep-amount-input').value);
    if (isNaN(amt) || amt < 100) return alert('Минимальный вклад — 100 Д.');
    if (balance < amt) return alert('Не хватает Д. на балансе!');
    balance -= amt;
    localStorage.setItem('dy_dep', JSON.stringify({ amount: amt, time: Date.now() }));
    saveStats(); renderBank();
}

function withdrawDeposit() {
    const dep = JSON.parse(localStorage.getItem('dy_dep') || 'null');
    if (!dep) return;
    const days = Math.floor((Date.now() - dep.time) / 86400000);
    const currentVal = +(dep.amount * Math.pow(1.013, days)).toFixed(2);
    balance += currentVal;
    localStorage.removeItem('dy_dep');
    saveStats(); renderBank();
    alert('Вклад снят! На баланс зачислено ' + currentVal + ' Д.');
}

secretTap = function() {
    tapCount++; clearTimeout(tapTimer);
    tapTimer = setTimeout(() => { tapCount = 0; }, 1500);
    if (tapCount >= 5) {
        tapCount = 0;
        if (prompt("PIN разработчика:") === "2013") switchTab('dev', null);
    }
};

devGeneratePromo = function() {
    const amt = parseInt(document.getElementById('dev-promo-amount').value);
    if (isNaN(amt) || amt <= 0) return;
    const rnd = Math.random().toString(36).substring(2, 5).toUpperCase();
    const code = 'DOLG-' + amt + '-' + rnd + '-' + makeHash(amt + '-' + rnd);
    const out = document.getElementById('dev-promo-result');
    out.style.display = 'block';
    out.style.cursor = 'pointer';
    out.innerText = code + ' (нажми чтобы скопировать)';
    out.onclick = () => {
        if (navigator.clipboard) navigator.clipboard.writeText(code);
        alert('Код ' + code + ' скопирован!');
    };
};
// ==========================================
// КИРПИЧИК 4: КРЕДИТ (ОТ 10 ДО БЕСКОНЕЧНОСТИ)
// ==========================================
(function initCreditBrick() {
    const bankTab = document.getElementById('tab-bank');
    if (bankTab && !document.getElementById('credit-card-box')) {
        const card = document.createElement('div');
        card.id = 'credit-card-box';
        card.className = 'card';
        card.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                '<h3 style="margin:0;">🏛 Кредит (без лимита)</h3>' +
                '<span style="background:rgba(168,85,247,0.2);color:#d8b4fe;border:1px solid rgba(168,85,247,0.4);padding:3px 8px;border-radius:10px;font-size:11px;font-weight:700;">×1.15 в день</span>' +
            '</div>' +
            '<p class="sub">Любая сумма от 10 Д. до бесконечности. Каждый день долг по кредиту умножается на 1.15.</p>' +
            '<div id="credit-active-box" style="display:none;background:rgba(168,85,247,0.12);border:1px solid rgba(168,85,247,0.35);padding:12px;border-radius:16px;margin-bottom:10px;">' +
                '<div style="font-size:12px;color:#d8b4fe;">Долг по кредиту (прошло дней: <b id="credit-days">0</b>):</div>' +
                '<div style="font-size:26px;font-weight:900;color:#c084fc;margin:4px 0;"><span id="credit-current-debt">0</span> Д.</div>' +
                '<button class="btn btn-green" onclick="repayCredit()">Погасить кредит с баланса</button>' +
            '</div>' +
            '<div id="credit-take-box">' +
                '<input type="number" id="credit-amount-input" value="10000" min="10" placeholder="Любая сумма (от 10 Д. до ∞)">' +
                '<button class="btn btn-purple" onclick="takeCredit()">Оформить кредит</button>' +
            '</div>';
        bankTab.appendChild(card);
    }
})();

const origRenderBank4 = renderBank;
renderBank = function() {
    origRenderBank4();
    const cred = JSON.parse(localStorage.getItem('dy_credit') || 'null');
    if (cred) {
        const days = Math.floor((Date.now() - cred.time) / 86400000);
        const currentDebt = Math.ceil(cred.amount * Math.pow(1.15, days));
        document.getElementById('credit-days').innerText = days;
        document.getElementById('credit-current-debt').innerText = currentDebt;
        document.getElementById('credit-active-box').style.display = 'block';
        document.getElementById('credit-take-box').style.display = 'none';
    } else {
        document.getElementById('credit-active-box').style.display = 'none';
        document.getElementById('credit-take-box').style.display = 'block';
    }
};

function takeCredit() {
    const amt = parseFloat(document.getElementById('credit-amount-input').value);
    if (isNaN(amt) || amt < 10 || !isFinite(amt)) return alert('Введи сумму от 10 Д. и выше!');
    localStorage.setItem('dy_credit', JSON.stringify({ amount: amt, time: Date.now() }));
    balance += amt;
    saveStats();
    renderBank();
    alert('Кредит на ' + amt + ' Д. одобрен! Ставка: ×1.15 в день.');
}

function repayCredit() {
    const cred = JSON.parse(localStorage.getItem('dy_credit') || 'null');
    if (!cred) return;
    const days = Math.floor((Date.now() - cred.time) / 86400000);
    const currentDebt = Math.ceil(cred.amount * Math.pow(1.15, days));
    if (balance < currentDebt) return alert('Не хватает средств! Для закрытия кредита нужно ' + currentDebt + ' Д.');
    balance -= currentDebt;
    localStorage.removeItem('dy_credit');
    saveStats();
    renderBank();
    alert('Кредит полностью закрыт!');
}
// ==========================================
// КИРПИЧИК 5: КОЛЛЕКТОРЫ И ОГРАНИЧЕНИЯ ЗА НЕУПЛАТУ
// ==========================================
function getTotalDebt() {
    let total = 0;
    const loan = JSON.parse(localStorage.getItem('dy_loan') || 'null');
    if (loan) {
        const d1 = Math.floor((Date.now() - loan.time) / 86400000);
        total += Math.ceil(loan.amount * Math.pow(1.3, d1));
    }
    const cred = JSON.parse(localStorage.getItem('dy_credit') || 'null');
    if (cred) {
        const d2 = Math.floor((Date.now() - cred.time) / 86400000);
        total += Math.ceil(cred.amount * Math.pow(1.15, d2));
    }
    return total;
}

function applyCollectorTax(winAmount) {
    const debt = getTotalDebt();
    if (debt <= 0 || winAmount <= 0) return winAmount;

    const halfWin = +(winAmount * 0.5).toFixed(2);
    let toTake = Math.min(debt, halfWin);
    const leftForPlayer = +(winAmount - toTake).toFixed(2);
    const takenTotal = toTake;

    // 1. Сначала списываем в счёт Микрозайма
    const loan = JSON.parse(localStorage.getItem('dy_loan') || 'null');
    if (loan && toTake > 0) {
        const d1 = Math.floor((Date.now() - loan.time) / 86400000);
        const loanDebt = Math.ceil(loan.amount * Math.pow(1.3, d1));
        if (toTake >= loanDebt) {
            toTake -= loanDebt;
            localStorage.removeItem('dy_loan');
        } else {
            loan.amount = +((loanDebt - toTake) / Math.pow(1.3, d1)).toFixed(2);
            localStorage.setItem('dy_loan', JSON.stringify(loan));
            toTake = 0;
        }
    }

    // 2. Если остались удержанные средства — гасим Кредит
    const cred = JSON.parse(localStorage.getItem('dy_credit') || 'null');
    if (cred && toTake > 0) {
        const d2 = Math.floor((Date.now() - cred.time) / 86400000);
        const credDebt = Math.ceil(cred.amount * Math.pow(1.15, d2));
        if (toTake >= credDebt) {
            toTake -= credDebt;
            localStorage.removeItem('dy_credit');
        } else {
            cred.amount = +((credDebt - toTake) / Math.pow(1.15, d2)).toFixed(2);
            localStorage.setItem('dy_credit', JSON.stringify(cred));
            toTake = 0;
        }
    }

    const rem = getTotalDebt();
    if (rem <= 0) {
        setTimeout(() => alert('🎉 Коллекторы удержали ' + takenTotal + ' Д. — и всё, ты свободен! Можешь снова сливать баланс без ограничений.'), 200);
    } else {
        setTimeout(() => alert('🚨 Тук-тук! Коллекторы забрали половину выигрыша (' + takenTotal + ' Д.) в счёт долга. Остаток: ' + rem + ' Д. — крути дальше, мы следим!'), 200);
    }
    return leftForPlayer;
}

// Запрет на кейсы дороже 500 Д. при долге
const origSpinCase5 = spinCase;
spinCase = function() {
    const debt = getTotalDebt();
    if (debt > 0 && activeCase && activeCase.price > 500) {
        return alert('⛔️ Куда на VIP-кейсы с голым задом и долгом в ' + debt + ' Д.? Для должников лимит строго до 500 Д.!');
    }
    origSpinCase5();
};

// Запрет на Апгрейдер дороже 500 Д. при долге
const origRunUpgrade5 = runUpgrade;
runUpgrade = function() {
    const debt = getTotalDebt();
    if (debt > 0 && upgFrom && upgFrom.price > 500) {
        return alert('👮‍♂️ Руки прочь от тяжёлого люкса! Пока висит долг (' + debt + ' Д.), в Апгрейдере крутим только мелочь до 500 Д.');
    }
    if (debt > 0 && upgTo && upgTo.price > 500) {
        return alert('👮‍♂️ Куда замахнулся с долгом (' + debt + ' Д.)? Цель в Апгрейдере строго до 500 Д.!');
    }
    origRunUpgrade5();
};

// Удержание 50% при продаже дропа из кейсов, профиля и в Коровке
const origSellAllWon5 = sellAllWon;
sellAllWon = function(cur) {
    if (getTotalDebt() > 0 && lastWonBatch && lastWonBatch.length > 0) {
        const sum = lastWonBatch.reduce((s, g) => s + g.price, 0);
        balance += applyCollectorTax(sum);
        lastWonBatch = []; saveStats();
        document.getElementById('currency-select').value = cur; renderBalance();
        document.getElementById('multi-drop-result').style.display = 'none';
        return;
    }
    origSellAllWon5(cur);
};

const origSellFromProfile5 = sellFromProfile;
sellFromProfile = function(i) {
    if (getTotalDebt() > 0 && inventory[i]) {
        balance += applyCollectorTax(inventory[i].price);
        inventory.splice(i, 1); saveStats(); renderProfileInv();
        return;
    }
    origSellFromProfile5(i);
};

const origCollectCow5 = collectCow;
collectCow = function() {
    if (!cowActive) return;
    if (getTotalDebt() > 0) {
        cowActive = false;
        const net = applyCollectorTax(cowWin);
        balance += net; saveStats(); addTurnover(cowBet, cowWin > cowBet);
        document.getElementById('cow-msg').innerText = '💰 Забрано ' + net.toFixed(2) + ' Д. (после удержания 50% коллекторами)!';
        document.getElementById('cow-start-controls').style.display = 'block';
        document.getElementById('cow-play-controls').style.display = 'none';
        return;
    }
    origCollectCow5();
};
// ==========================================
// КИРПИЧИК 6: УДАЛЯЕМ КНОПКУ +100 ИЗ ШАПКИ
// ==========================================
(function removeHeaderBonusBtn() {
    document.querySelectorAll('header button, .bonus-mini-btn').forEach(btn => {
        if ((btn.getAttribute('onclick') || '').includes('quickBonus') || btn.classList.contains('bonus-mini-btn')) {
            btn.remove();
        }
    });
    quickBonus = function() {};
})();
// ==========================================
// КИРПИЧИК 7: БАЗА ВСЕХ 35 NFT + КЕЙС «ТОРТ ИЛИ ПИРОГ»
// ==========================================
(function initAllNftsBrick() {
    const ALL_NFTS = [
        { id: 101, name: "Homemade Cake", icon: "🎂", img: "cake.png", price: 60, bg: "#b45309", nft: false },
        { id: 102, name: "Easter Cake NFT", icon: "🥧", img: "easter_cake.png", price: 470, bg: "#9a3412", nft: true },
        { id: 103, name: "Xmas Stocking", icon: "🧦", img: "xmas_stocking.png", price: 130, bg: "#991b1b", nft: true },
        { id: 104, name: "Snow Mittens", icon: "🧤", img: "snow_mittens.png", price: 210, bg: "#0369a1", nft: true },
        { id: 105, name: "Desk Calendar", icon: "📅", img: "desk_calendar.png", price: 260, bg: "#1e40af", nft: true },
        { id: 106, name: "Winter Wreath", icon: "🌿", img: "winter_wreath.png", price: 300, bg: "#15803d", nft: true },
        { id: 107, name: "Jingle Bells", icon: "🔔", img: "jingle_bells.png", price: 400, bg: "#a16207", nft: true },
        { id: 108, name: "Hanging Star", icon: "🌟", img: "hanging_star.png", price: 410, bg: "#ca8a04", nft: true },
        { id: 109, name: "Spiced Wine", icon: "🍷", img: "spiced_wine.png", price: 450, bg: "#881337", nft: true },
        { id: 110, name: "Bow Tie", icon: "🎀", img: "bow_tie.png", price: 450, bg: "#991b1b", nft: true },
        { id: 111, name: "Santa Hat", icon: "🎅", img: "santa_hat.png", price: 500, bg: "#b91c1c", nft: true },
        { id: 112, name: "Snow Globe", icon: "🔮", img: "snow_globe.png", price: 560, bg: "#0284c7", nft: true },
        { id: 113, name: "Top Hat", icon: "🎩", img: "top_hat.png", price: 700, bg: "#334155", nft: true },
        { id: 114, name: "Sleigh Bell", icon: "🛷", img: "sleigh_bell.png", price: 720, bg: "#b91c1c", nft: true },
        { id: 115, name: "Big Year", icon: "🎆", img: "big_year.png", price: 860, bg: "#6b21a8", nft: true },
        { id: 116, name: "Lunar Snake", icon: "🐉", img: "lunar_snake.png", price: 950, bg: "#047857", nft: true },
        { id: 117, name: "Berry Box", icon: "🫐", img: "berry_box.png", price: 950, bg: "#3730a3", nft: true },
        { id: 118, name: "Neko Helmet", icon: "🐱", img: "neko_helmet.png", price: 950, bg: "#9d174d", nft: true },
        { id: 119, name: "Snake Box", icon: "🐍", img: "snake_box.png", price: 1000, bg: "#15803d", nft: true },
        { id: 120, name: "Tama Gadget", icon: "👾", img: "tama_gadget.png", price: 1500, bg: "#5b21b6", nft: true },
        { id: 121, name: "Record Player", icon: "📀", img: "record_player.png", price: 1800, bg: "#b45309", nft: true },
        { id: 122, name: "Potion", icon: "🧪", img: "potion.png", price: 1900, bg: "#065f46", nft: true },
        { id: 123, name: "Swiss Watch", icon: "⌚️", img: "swiss_watch.png", price: 2200, bg: "#a16207", nft: true },
        { id: 124, name: "Hoarse Horse", icon: "🐴", img: "hoarse_horse.png", price: 2300, bg: "#78350f", nft: true },
        { id: 125, name: "Vintage Cigar", icon: "🚬", img: "vintage_cigar.png", price: 2600, bg: "#78350f", nft: true },
        { id: 126, name: "Trojan Horse", icon: "🐎", img: "trojan_horse.png", price: 3200, bg: "#92400e", nft: true },
        { id: 127, name: "Hex Pot", icon: "⚗️", img: "hex_pot.png", price: 3400, bg: "#5b21b6", nft: true },
        { id: 128, name: "Durov's Cap", icon: "🧢", img: "durov_cap.png", price: 3800, bg: "#1d4ed8", nft: true },
        { id: 129, name: "Plush Pepe Winter", icon: "🐸", img: "pepe_winter.png", price: 4000, bg: "#15803d", nft: true },
        { id: 130, name: "Loot Bag", icon: "💰", img: "loot_bag.png", price: 4500, bg: "#15803d", nft: true },
        { id: 131, name: "Love Potion", icon: "💘", img: "love_potion.png", price: 6200, bg: "#9d174d", nft: true },
        { id: 132, name: "Heroic Helmet", icon: "🪖", img: "heroic_helmet.png", price: 7500, bg: "#c2410c", nft: true },
        { id: 133, name: "Magic Potion", icon: "🍶", img: "magic_potion.png", price: 9000, bg: "#1e40af", nft: true },
        { id: 134, name: "Plush Pepe Classic", icon: "🐸", img: "pepe_classic.png", price: 10000, bg: "#15803d", nft: true },
        { id: 135, name: "Durov's Cap Black", icon: "🖤", img: "durov_cap_black.png", price: 13000, bg: "#1e293b", nft: true },
        { id: 136, name: "Astral Shard", icon: "🧊", img: "astral_shard.png", price: 14000, bg: "#0369a1", nft: true },
        { id: 137, name: "Eternal Rose", icon: "🥀", img: "eternal_rose.png", price: 25000, bg: "#9f1239", nft: true },
        { id: 138, name: "Diamond Ring", icon: "💎", img: "diamond_ring.png", price: 45000, bg: "#1d4ed8", nft: true }
    ];

    ALL_NFTS.forEach(item => {
        if (!GIFTS.some(g => g.id === item.id)) GIFTS.push(item);
    });

    if (!CASES_DATA.some(c => c.id === 'c_cake_pie')) {
        CASES_DATA.push({
            id: 'c_cake_pie',
            cat: 'cheap',
            title: 'Торт или Пирог',
            icon: '🥧',
            price: 280,
            drops: [101, 102]
        });
    }

    if (typeof renderCases === 'function') renderCases('all');
})();

// Добавляем фильтр «Только NFT» в Апгрейдер
let upgNftOnly = false;
const origRenderUpgradeUI7 = renderUpgradeUI;
renderUpgradeUI = function() {
    if (upgMode !== 'to') return origRenderUpgradeUI7();
    const grid = document.getElementById('upg-items-grid');
    const title = document.getElementById('picker-title');
    title.innerHTML = '';

    const lbl = document.createElement('span');
    lbl.innerText = 'Выбери цель: ';
    const btn = document.createElement('button');
    btn.className = 'pill';
    btn.style.padding = '2px 8px';
    btn.style.fontSize = '11px';
    btn.innerText = upgNftOnly ? 'Показать все' : 'Только NFT';
    btn.onclick = function() { upgNftOnly = !upgNftOnly; renderUpgradeUI(); };
    title.appendChild(lbl);
    title.appendChild(btn);

    grid.innerHTML = '';
    const list = GIFTS.filter(g => !upgNftOnly || g.nft);
    list.forEach(g => {
        const it = document.createElement('div');
        it.className = 'mini-item';
        it.onclick = function() { pickUpgTo(g.id); };

        const ic = document.createElement('div');
        ic.innerText = g.icon;
        const nm = document.createElement('b');
        nm.innerText = g.name;
        const pr = document.createElement('div');
        pr.innerText = g.price + ' Д.';

        it.appendChild(ic);
        it.appendChild(nm);
        it.appendChild(pr);
        grid.appendChild(it);
    });
    updateUpgWheel();
};
// ==========================================
// КИРПИЧИК 8: ВКЛАДКА «КОПЕЙКИ» (БЕЗ УДАЛЕНИЯ СТАРЫХ)
// ==========================================
const WEIGHTS_MAP = {
    'c_dev1': [{id:1,w:25},{id:2,w:25},{id:3,w:20},{id:4,w:15},{id:5,w:10},{id:101,w:5}],
    'c_dev2': [{id:4,w:30},{id:5,w:28},{id:6,w:20},{id:8,w:14},{id:10,w:8}],
    'c_dev3': [{id:8,w:30},{id:10,w:28},{id:11,w:20},{id:13,w:14},{id:15,w:8}]
};

(function addKopeikiTab() {
    // 1. Помечаем все старые кейсы и старые кнопки вкладок как старые (для будущего скрытия одной строкой)
    CASES_DATA.forEach(c => { if (!c.isNew) c.isOld = true; });
    const pills = document.querySelector('.filter-pills');
    if (pills) {
        pills.querySelectorAll('.pill').forEach(p => {
            if (p.innerText.trim() !== 'Все' && !p.dataset.isNew) p.classList.add('old-pill');
        });
    }

    // 2. Добавляем подарки и кристаллы TON для раздела «Копейки»
    const KOPEIKI_ITEMS = [
        { id: 1, name: "1 Д. (TON)", icon: "💎", price: 1, bg: "#0284c7", isMoney: true },
        { id: 2, name: "3 Д. (TON)", icon: "💎", price: 3, bg: "#0284c7", isMoney: true },
        { id: 3, name: "5 Д. (TON)", icon: "💎", price: 5, bg: "#0284c7", isMoney: true },
        { id: 4, name: "Heart", icon: "❤️", price: 12, bg: "#991b1b" },
        { id: 5, name: "Teddy Bear", icon: "🧸", price: 17, bg: "#92400e" },
        { id: 6, name: "Rose", icon: "🌹", price: 25, bg: "#9f1239" },
        { id: 8, name: "Lol Pop", icon: "🍭", price: 45, bg: "#9d174d" },
        { id: 10, name: "Bouquet", icon: "💐", price: 75, bg: "#be123c" },
        { id: 11, name: "Rocket", icon: "🚀", price: 110, bg: "#1d4ed8" },
        { id: 13, name: "Star Trophy", icon: "🏆", price: 180, bg: "#b45309" },
        { id: 15, name: "Ring", icon: "💍", price: 320, bg: "#1e40af" }
    ];
    KOPEIKI_ITEMS.forEach(it => {
        const ex = GIFTS.find(g => g.id === it.id);
        if (ex) Object.assign(ex, it);
        else GIFTS.push(it);
    });

    // 3. Вставляем кнопку вкладки «Копейки» сразу после «Все» (перед старыми вкладками)
    if (pills && !document.getElementById('pill-cheap')) {
        const b = document.createElement('button');
        b.id = 'pill-cheap';
        b.className = 'pill';
        b.dataset.isNew = '1';
        b.innerText = 'Копейки';
        b.onclick = function() { filterCases('cheap_new', this); };
        const allBtn = pills.querySelector('.pill');
        if (allBtn && allBtn.nextSibling) pills.insertBefore(b, allBtn.nextSibling);
        else pills.appendChild(b);
    }

    // 4. Добавляем 3 кейса в раздел «Копейки»
    const kopeikiCases = [
        { id: 'c_dev1', cat: 'cheap_new', isNew: true, title: 'Мелочь из кармана', icon: '🎒', price: 10, drops: [1, 2, 3, 4, 5, 101] },
        { id: 'c_dev2', cat: 'cheap_new', isNew: true, title: 'Первый разгон', icon: '⚡️', price: 25, drops: [4, 5, 6, 8, 10] },
        { id: 'c_dev3', cat: 'cheap_new', isNew: true, title: 'Уверенный старт', icon: '🚀', price: 75, drops: [8, 10, 11, 13, 15] }
    ];
    kopeikiCases.forEach(kc => {
        if (!CASES_DATA.some(c => c.id === kc.id)) CASES_DATA.unshift(kc);
    });

    if (typeof renderCases === 'function') renderCases('all');
})();

// Подключаем веса выпадения для новых кейсов (не ломая старые)
function pickDrop8(cObj) {
    const wList = WEIGHTS_MAP[cObj.id];
    if (!wList) {
        const pool = cObj.drops.map(id => GIFTS.find(g => g.id === id)).filter(Boolean);
        return pool.at(Math.floor(Math.random() * pool.length));
    }
    const sum = wList.reduce((a, d) => a + d.w, 0);
    let r = Math.random() * sum;
    for (const d of wList) {
        if (r < d.w) return GIFTS.find(g => g.id === d.id);
        r -= d.w;
    }
    return GIFTS.find(g => g.id === wList.at(0).id);
}

buildRouletteRows = function() {
    const wrap = document.getElementById('roulettes-wrapper');
    wrap.innerHTML = '';
    for (let r = 0; r < caseMult; r++) {
        const row = document.createElement('div');
        row.className = 'roulette-row';
        const pTop = document.createElement('div');
        pTop.className = 'roulette-pointer-top';
        pTop.innerText = '▼';
        const strip = document.createElement('div');
        strip.className = 'roulette-strip';
        strip.id = 'strip-' + r;

        for (let i = 0; i < 30; i++) {
            const g = pickDrop8(activeCase);
            const item = document.createElement('div');
            item.className = 'r-item';
            item.id = 'r-' + r + '-' + i;
            item.style.background = g.bg + '44';
            const sp = document.createElement('span');
            sp.innerText = g.icon;
            const sm = document.createElement('small');
            sm.style.fontSize = '10px';
            sm.style.color = '#cbd5e1';
            sm.innerText = g.price + ' Д.';
            item.appendChild(sp);
            item.appendChild(sm);
            strip.appendChild(item);
        }

        const pBot = document.createElement('div');
        pBot.className = 'roulette-pointer-bot';
        pBot.innerText = '▲';
        row.appendChild(pTop);
        row.appendChild(strip);
        row.appendChild(pBot);
        wrap.appendChild(row);
    }
};

spinCase = function() {
    if (isSpinning) return;
    if (typeof getTotalDebt === 'function' && getTotalDebt() > 0 && activeCase && activeCase.price > 500) {
        return alert('⛔️ Куда на VIP-кейсы с долгами (' + getTotalDebt() + ' Д.)? Для должников лимит строго до 500 Д.!');
    }
    const totalCost = activeCase.price * caseMult;
    if (balance < totalCost) return alert('Не хватает Долгов (Д.)!');
    balance -= totalCost; saveStats();
    isSpinning = true;
    document.getElementById('multi-drop-result').style.display = 'none';
    buildRouletteRows();

    lastWonBatch = new Array();
    const dur = isTurbo ? 350 : 2800;

    setTimeout(() => {
        for (let r = 0; r < caseMult; r++) {
            const winGift = pickDrop8(activeCase);
            lastWonBatch.push(winGift);
            const winSlot = document.getElementById('r-' + r + '-24');
            winSlot.innerHTML = '';
            const sp = document.createElement('span');
            sp.innerText = winGift.icon;
            const sm = document.createElement('small');
            sm.style.fontSize = '10px';
            sm.style.color = '#fff';
            sm.style.fontWeight = 'bold';
            sm.innerText = winGift.price + ' Д.';
            winSlot.appendChild(sp);
            winSlot.appendChild(sm);
            winSlot.style.background = winGift.bg;
            winSlot.classList.add('win-slot');

            const strip = document.getElementById('strip-' + r);
            strip.style.transition = 'transform ' + dur + 'ms cubic-bezier(0.1, 0.85, 0.2, 1)';
            strip.style.transform = 'translateX(-' + (24 * 76 + 34) + 'px)';
        }
    }, 30);

    setTimeout(() => {
        isSpinning = false;
        const totalWinVal = lastWonBatch.reduce((s, g) => s + g.price, 0);
        addTurnover(totalCost, totalWinVal >= totalCost);
        lastWonBatch.forEach(g => pushLive("Ты", g));

        const wonList = document.getElementById('won-items-list');
        wonList.innerHTML = '';
        lastWonBatch.forEach(g => {
            const card = document.createElement('div');
            card.className = 'mini-item';
            const ic = document.createElement('div');
            ic.innerText = g.icon;
            const b = document.createElement('b');
            b.innerText = g.name;
            const pr = document.createElement('div');
            pr.style.color = '#fde047';
            pr.innerText = g.price + ' Д.';
            card.appendChild(ic);
            card.appendChild(b);
            card.appendChild(pr);
            wonList.appendChild(card);
        });

        document.getElementById('sell-all-dolg').innerText = 'Продать в Д. (' + totalWinVal + ')';
        document.getElementById('sell-all-stars').innerText = 'В ⭐️ (' + Math.round(totalWinVal * RATES.STARS.mult) + ')';
        document.getElementById('sell-all-usd').innerText = 'В $ (' + (totalWinVal * RATES.USD.mult).toFixed(2) + ')';
        document.getElementById('sell-all-ton').innerText = 'В 💎 (' + (totalWinVal * RATES.TON.mult).toFixed(3) + ')';
        document.getElementById('multi-drop-result').style.display = 'block';
    }, dur + 150);
};
// ==========================================
// КИРПИЧИК 8.1: ФИКС ВСЕХ 3 КЕЙСОВ В «КОПЕЙКАХ» И БЕСПЛАТНОГО КЕЙСА
// ==========================================
(function fixKopeikiAndFree() {
    // 1. Возвращаем старые 1-4 предметы, чтобы бесплатный кейс снова крутился без сбоев
    const RESTORE_OLD = [
        { id: 1, name: "Мишка", icon: "🧸", price: 17, bg: "#78350f" },
        { id: 2, name: "Сердце", icon: "❤️", price: 25, bg: "#881337" },
        { id: 3, name: "Леденец", icon: "🍭", price: 38, bg: "#701a75" },
        { id: 4, name: "Кепка ТГ", icon: "🧢", price: 60, bg: "#1e3a8a" }
    ];
    RESTORE_OLD.forEach(old => {
        const g = GIFTS.find(x => x.id === old.id);
        if (g) { delete g.isMoney; Object.assign(g, old); }
    });

    // 2. Добавляем предметы для «Копеек» под чистыми номерами 201..211
    const NEW_KOPEIKI_ITEMS = [
        { id: 201, name: "1 Д. (TON)", icon: "💎", price: 1, bg: "#0284c7", isMoney: true },
        { id: 202, name: "3 Д. (TON)", icon: "💎", price: 3, bg: "#0284c7", isMoney: true },
        { id: 203, name: "5 Д. (TON)", icon: "💎", price: 5, bg: "#0284c7", isMoney: true },
        { id: 204, name: "Heart", icon: "❤️", price: 12, bg: "#991b1b" },
        { id: 205, name: "Teddy Bear", icon: "🧸", price: 17, bg: "#92400e" },
        { id: 206, name: "Rose", icon: "🌹", price: 25, bg: "#9f1239" },
        { id: 207, name: "Lol Pop", icon: "🍭", price: 45, bg: "#9d174d" },
        { id: 208, name: "Bouquet", icon: "💐", price: 75, bg: "#be123c" },
        { id: 209, name: "Rocket", icon: "🚀", price: 110, bg: "#1d4ed8" },
        { id: 210, name: "Star Trophy", icon: "🏆", price: 180, bg: "#b45309" },
        { id: 211, name: "Ring", icon: "💍", price: 320, bg: "#1e40af" }
    ];
    NEW_KOPEIKI_ITEMS.forEach(it => {
        if (!GIFTS.some(g => g.id === it.id)) GIFTS.push(it);
    });

    // 3. Обновляем веса для всех 3 кейсов в «Копейках»
    WEIGHTS_MAP['c_dev1'] = [{id:201,w:25},{id:202,w:25},{id:203,w:20},{id:204,w:15},{id:205,w:10},{id:101,w:5}];
    WEIGHTS_MAP['c_dev2'] = [{id:204,w:30},{id:205,w:28},{id:206,w:20},{id:207,w:14},{id:208,w:8}];
    WEIGHTS_MAP['c_dev3'] = [{id:207,w:30},{id:208,w:28},{id:209,w:20},{id:210,w:14},{id:211,w:8}];

    // 4. Гарантируем, что все 3 кейса лежат в категории cheap_new
    const threeCases = [
        { id: 'c_dev1', cat: 'cheap_new', isNew: true, title: 'Мелочь из кармана', icon: '🎒', price: 10, drops: [201,202,203,204,205,101] },
        { id: 'c_dev2', cat: 'cheap_new', isNew: true, title: 'Первый разгон', icon: '⚡️', price: 25, drops: [204,205,206,207,208] },
        { id: 'c_dev3', cat: 'cheap_new', isNew: true, title: 'Уверенный старт', icon: '🚀', price: 75, drops: [207,208,209,210,211] }
    ];
    threeCases.forEach(tc => {
        const idx = CASES_DATA.findIndex(c => c.id === tc.id);
        if (idx !== -1) CASES_DATA.splice(idx, 1, tc);
        else CASES_DATA.unshift(tc);
    });

    if (typeof renderCases === 'function') renderCases('all');
})();
// ==========================================
// КИРПИЧИК 9: ВКЛАДКА «НОВОГОДНИЙ ЗАВОЗ» (3 КЕЙСА)
// ==========================================
(function addNewYearTab() {
    // 1. Добавляем недостающие базовые зимние предметы под чистыми номерами 301..308
    const NY_BASE_ITEMS = [
        { id: 301, name: "New Year's Bear", icon: "🧸", price: 17, bg: "#991b1b" },
        { id: 302, name: "Cookie Heart", icon: "🍪", price: 25, bg: "#78350f" },
        { id: 303, name: "Candy Cane", icon: "🍬", price: 38, bg: "#b91c1c" },
        { id: 304, name: "Party Sparkler", icon: "✨", price: 65, bg: "#a16207" },
        { id: 305, name: "Champagne", icon: "🍾", price: 130, bg: "#a16207" },
        { id: 306, name: "Holiday Drink", icon: "🥂", price: 95, bg: "#b45309" },
        { id: 307, name: "Ginger Cookie", icon: "🍪", price: 160, bg: "#92400e" },
        { id: 308, name: "Christmas Tree", icon: "🎄", price: 260, bg: "#166534" }
    ];
    NY_BASE_ITEMS.forEach(it => {
        if (!GIFTS.some(g => g.id === it.id)) GIFTS.push(it);
    });

    // 2. Задаём честные веса шансов для 3 новогодних кейсов
    WEIGHTS_MAP['c_ny1'] = [
        {id:301,w:32},{id:302,w:25},{id:303,w:18},{id:304,w:10},
        {id:103,w:5},{id:104,w:4},{id:106,w:3},{id:107,w:2},{id:111,w:1}
    ];
    WEIGHTS_MAP['c_ny2'] = [
        {id:305,w:30},{id:306,w:25},{id:307,w:20},{id:308,w:10},
        {id:108,w:5},{id:112,w:4},{id:114,w:3},{id:115,w:2},{id:119,w:1}
    ];
    WEIGHTS_MAP['c_ny3'] = [
        {id:106,w:40},{id:107,w:35},{id:116,w:10},{id:120,w:6},
        {id:124,w:4},{id:126,w:3},{id:129,w:2}
    ];

    // 3. Добавляем кнопку вкладки «Новогодний завоз» сразу после «Копеек»
    const pills = document.querySelector('.filter-pills');
    if (pills && !document.getElementById('pill-ny-new')) {
        const b = document.createElement('button');
        b.id = 'pill-ny-new';
        b.className = 'pill';
        b.dataset.isNew = '1';
        b.innerText = 'Новогодний завоз';
        b.onclick = function() { filterCases('ny_new', this); };
        const kopBtn = document.getElementById('pill-cheap');
        if (kopBtn && kopBtn.nextSibling) pills.insertBefore(b, kopBtn.nextSibling);
        else pills.appendChild(b);
    }

    // 4. Добавляем 3 кейса (в обратном порядке unshift, чтобы встали по возрастанию: 45 -> 130 -> 500)
    const nyCases = [
        { id: 'c_ny3', cat: 'ny_new', isNew: true, title: 'Гулять так гулять', icon: '👑', price: 500, drops: [106,107,116,120,124,126,129] },
        { id: 'c_ny2', cat: 'ny_new', isNew: true, title: 'Бой Курантов', icon: '🎄', price: 130, drops: [305,306,307,308,108,112,114,115,119] },
        { id: 'c_ny1', cat: 'ny_new', isNew: true, title: 'Зимний Старт', icon: '❄️', price: 45, drops: [301,302,303,304,103,104,106,107,111] }
    ];
    nyCases.forEach(nc => {
        if (!CASES_DATA.some(c => c.id === nc.id)) CASES_DATA.unshift(nc);
    });

    if (typeof renderCases === 'function') renderCases('all');
})();
// ==========================================
// КИРПИЧИК 10: ФИКС ПОДСВЕТКИ ВКЛАДОК И ЗАЩИТА ОТ ЗАВИСАНИЯ РУЛЕТКИ
// ==========================================
// 1. При выходе из кейса назад возвращаем подсветку .active на вкладку «Все»
const origCloseCase10 = closeCaseScreen;
closeCaseScreen = function() {
    origCloseCase10();
    const pills = document.querySelectorAll('.filter-pills .pill');
    pills.forEach(p => p.classList.remove('active'));
    if (pills.length > 0) pills[0].classList.add('active');
};

// 2. Скрываем старый сломанный бесплатный кейс и защищаем рулетку от вечного isSpinning
(function healBrokenFreeCase() {
    // Прячем старый сломанный кейс за 0 Д. (если он не наш новый c_free_new)
    for (let i = CASES_DATA.length - 1; i >= 0; i--) {
        if (CASES_DATA[i].price === 0 && CASES_DATA[i].id !== 'c_free_new') {
            CASES_DATA.splice(i, 1);
        }
    }
    // Прячем старую кнопку фильтра «Бесплатные», оставляя только нашу новую «Бесплатный»
    document.querySelectorAll('.filter-pills .pill').forEach(p => {
        if (p.innerText.trim() === 'Бесплатные' && !p.dataset.isNew) {
            p.style.display = 'none';
        }
    });
    if (typeof renderCases === 'function') renderCases('all');
})();

// Страховка: если в любом кейсе выпал пустой предмет, не вешаем isSpinning навсегда
const origSpinCase10 = spinCase;
spinCase = function() {
    if (!activeCase || !activeCase.drops || activeCase.drops.length === 0) {
        isSpinning = false;
        return alert('Этот кейс на техобслуживании!');
    }
    try {
        origSpinCase10();
    } catch (e) {
        isSpinning = false;
        console.error(e);
    }
};
// ==========================================
// КИРПИЧИК 11: УБИРАЕМ БЕСПЛАТНЫЙ КЕЙС + ВКЛАДКА «АДСКИЙ БАР»
// ==========================================
(function addHellBarAndCutFree() {
    // 1. Вырезаем на пару дней все бесплатные кейсы (price === 0) и вкладку «Бесплатный»
    for (let i = CASES_DATA.length - 1; i >= 0; i--) {
        if (CASES_DATA[i].price === 0) {
            CASES_DATA.splice(i, 1);
        }
    }
    document.querySelectorAll('.filter-pills .pill').forEach(p => {
        const txt = p.innerText.trim();
        if (txt === 'Бесплатный' || txt === 'Бесплатные') p.remove();
    });

    // 2. Задаём веса выпадения для 3 кейсов «Адского Бара»
    WEIGHTS_MAP['c_hell1'] = [
        { id: 305, w: 35 }, // Champagne (130 Д.)
        { id: 109, w: 35 }, // Spiced Wine NFT (450 Д.)
        { id: 117, w: 20 }, // Berry Box NFT (950 Д.)
        { id: 122, w: 10 }  // Potion NFT (1 900 Д.)
    ];
    WEIGHTS_MAP['c_hell2'] = [
        { id: 117, w: 35 }, // Berry Box NFT (950 Д.)
        { id: 122, w: 35 }, // Potion NFT (1 900 Д.)
        { id: 127, w: 20 }, // Hex Pot NFT (3 400 Д.)
        { id: 131, w: 7 },  // Love Potion NFT (6 200 Д.)
        { id: 133, w: 3 }   // Magic Potion NFT (9 000 Д.)
    ];
    WEIGHTS_MAP['c_hell3'] = [
        { id: 131, w: 40 }, // Love Potion NFT (6 200 Д.)
        { id: 133, w: 32 }, // Magic Potion NFT (9 000 Д.)
        { id: 136, w: 18 }, // Astral Shard NFT (14 000 Д.)
        { id: 137, w: 7 },  // Eternal Rose NFT (25 000 Д.)
        { id: 138, w: 3 }   // Diamond Ring NFT (45 000 Д.)
    ];

    // 3. Добавляем кнопку вкладки «Адский Бар» сразу после «Новогодний завоз»
    const pills = document.querySelector('.filter-pills');
    if (pills && !document.getElementById('pill-hell-bar')) {
        const b = document.createElement('button');
        b.id = 'pill-hell-bar';
        b.className = 'pill';
        b.dataset.isNew = '1';
        b.innerText = 'Адский Бар';
        b.onclick = function() { filterCases('bar_new', this); };
        const nyBtn = document.getElementById('pill-ny-new');
        if (nyBtn && nyBtn.nextSibling) pills.insertBefore(b, nyBtn.nextSibling);
        else pills.appendChild(b);
    }

    // 4. Добавляем 3 кейса «Адского Бара»
    const hellCases = [
        { id: 'c_hell3', cat: 'bar_new', isNew: true, title: 'Hellspirytus', icon: '🏺', price: 10000, drops: [131,133,136,137,138] },
        { id: 'c_hell2', cat: 'bar_new', isNew: true, title: 'Medium Drink', icon: '🥃', price: 2500, drops: [117,122,127,131,133] },
        { id: 'c_hell1', cat: 'bar_new', isNew: true, title: 'Welcome to Bar', icon: '🍺', price: 600, drops: [305,109,117,122] }
    ];
    hellCases.forEach(hc => {
        if (!CASES_DATA.some(c => c.id === hc.id)) CASES_DATA.unshift(hc);
    });

    if (typeof renderCases === 'function') renderCases('all');
})();
// ==========================================
// КИРПИЧИК 12: ВКЛАДКИ «TELEGRAM» И «АЗАРТ» + ЧИСТКА СТАРЫХ КЕЙСОВ
// ==========================================
(function finishAllCasesAndTabs() {
    // 1. Добавляем недостающие предметы под чистыми номерами 401..402
    const TG_BASE_ITEMS = [
        { id: 401, name: "TG Paper Plane", icon: "✈️", price: 120, bg: "#0284c7" },
        { id: 402, name: "TG Star", icon: "⭐️", price: 180, bg: "#ca8a04" }
    ];
    TG_BASE_ITEMS.forEach(it => {
        if (!GIFTS.some(g => g.id === it.id)) GIFTS.push(it);
    });

    // 2. Задаём честные веса для вкладок «Telegram» и «Азарт»
    WEIGHTS_MAP['c_tg_1'] = [{id:401,w:35},{id:402,w:30},{id:105,w:18},{id:110,w:10},{id:113,w:5},{id:118,w:2}];
    WEIGHTS_MAP['c_tg_2'] = [{id:110,w:35},{id:113,w:30},{id:118,w:18},{id:121,w:10},{id:125,w:5},{id:128,w:2}];
    WEIGHTS_MAP['c_tg_3'] = [{id:123,w:38},{id:125,w:28},{id:130,w:18},{id:132,w:11},{id:135,w:5}];

    WEIGHTS_MAP['c_az_1'] = [{id:201,w:25},{id:203,w:15},{id:205,w:15},{id:101,w:15},{id:119,w:12},{id:121,w:8},{id:128,w:5},{id:134,w:5}];
    WEIGHTS_MAP['c_az_2'] = [{id:101,w:50},{id:102,w:50}]; // Торт (60 Д.) или Пирог NFT (470 Д.)
    WEIGHTS_MAP['c_az_3'] = [{id:205,w:20},{id:303,w:20},{id:108,w:20},{id:117,w:18},{id:128,w:12},{id:136,w:7},{id:138,w:3}];
    WEIGHTS_MAP['c_az_4'] = [{id:201,w:50},{id:134,w:50}]; // Всё или ничего: 1 Д. (50%) или Plush Pepe 10 000 Д. (50%)

    // 3. Добавляем кнопки вкладок «Telegram» и «Азарт» сразу после «Адского Бара»
    const pills = document.querySelector('.filter-pills');
    if (pills) {
        if (!document.getElementById('pill-tg-new')) {
            const b1 = document.createElement('button');
            b1.id = 'pill-tg-new';
            b1.className = 'pill';
            b1.dataset.isNew = '1';
            b1.innerText = 'Telegram';
            b1.onclick = function() { filterCases('tg_new', this); };
            pills.appendChild(b1);
        }
        if (!document.getElementById('pill-azart-new')) {
            const b2 = document.createElement('button');
            b2.id = 'pill-azart-new';
            b2.className = 'pill';
            b2.dataset.isNew = '1';
            b2.innerText = 'Азарт';
            b2.onclick = function() { filterCases('azart_new', this); };
            pills.appendChild(b2);
        }
        // Скрываем все старые вкладки, оставляя только «Все» и 4 новые
        pills.querySelectorAll('.pill').forEach(p => {
            if (p.innerText.trim() !== 'Все' && !p.dataset.isNew) {
                p.style.display = 'none';
            }
        });
    }

    // 4. Удаляем все старые кейсы (оставляем только наши новые isNew: true)
    for (let i = CASES_DATA.length - 1; i >= 0; i--) {
        if (!CASES_DATA[i].isNew) CASES_DATA.splice(i, 1);
    }

    // 5. Добавляем кейсы в «Telegram» и «Азарт»
    const finalCases = [
        { id: 'c_tg_1', cat: 'tg_new', isNew: true, title: 'Small thing', icon: '🧢', price: 200, drops: [401,402,105,110,113,118] },
        { id: 'c_tg_2', cat: 'tg_new', isNew: true, title: 'Premium', icon: '🕶', price: 850, drops: [110,113,118,121,125,128] },
        { id: 'c_tg_3', cat: 'tg_new', isNew: true, title: "Durov's fan", icon: '💎', price: 3000, drops: [123,125,130,132,135] },
        { id: 'c_az_1', cat: 'azart_new', isNew: true, title: 'Соц. неравенство', icon: '⚖️', price: 100, drops: [201,203,205,101,119,121,128,134] },
        { id: 'c_az_2', cat: 'azart_new', isNew: true, title: 'Торт или Пирог', icon: '🥧', price: 280, drops: [101,102] },
        { id: 'c_az_3', cat: 'azart_new', isNew: true, title: 'Кот в мешке', icon: '🎲', price: 777, drops: [205,303,108,117,128,136,138] },
        { id: 'c_az_4', cat: 'azart_new', isNew: true, title: 'Всё или ничего', icon: '🎰', price: 5000, drops: [201,134] }
    ];
    finalCases.forEach(fc => {
        if (!CASES_DATA.some(c => c.id === fc.id)) CASES_DATA.push(fc);
    });

    // 6. Сортируем все 16 новых кейсов строго по возрастанию цены для вкладки «Все»
    CASES_DATA.sort((a, b) => a.price - b.price);
    if (typeof renderCases === 'function') renderCases('all');
})();

// Если в кейсе «Всё или ничего» выпал 1 Д. (id 201) — зачисляем его на баланс при нажатии «Оставить»
const origKeepAllWon12 = keepAllWon;
keepAllWon = function() {
    let coins = 0;
    const items = [];
    lastWonBatch.forEach(g => {
        if (g.isMoney) coins += g.price;
        else items.push(g);
    });
    if (coins > 0) balance += coins;
    lastWonBatch = items;
    origKeepAllWon12();
};
// =========================================================================
// ⏱⏱⏱ ЕДИНЫЙ БЛОК: ИГРА «ЦИФЕРБЛАТ» (ВСЁ В ОДНОМ КУСКЕ) ⏱⏱⏱
// =========================================================================
const CLOCK_MODES = {
    sec: { cost: 50, dur: 1800, turns: 5, color: '#38bdf8', slots: [
        { id: 202, icon: '💎', name: '3 Д.', price: 3, w: 16 }, { id: 204, icon: '❤️', name: 'Heart', price: 12, w: 14 },
        { id: 205, icon: '🧸', name: 'Bear', price: 17, w: 13 }, { id: 206, icon: '🌹', name: 'Rose', price: 25, w: 11 },
        { id: 203, icon: '💎', name: '5 Д.', price: 5, w: 14 }, { id: 303, icon: '🍬', name: 'Candy', price: 38, w: 8 },
        { id: 207, icon: '🍭', name: 'Lol Pop', price: 45, w: 6 }, { id: 101, icon: '🎂', name: 'Cake', price: 60, w: 7 },
        { id: 208, icon: '💐', name: 'Bouquet', price: 75, w: 5 }, { id: 209, icon: '🚀', name: 'Rocket', price: 110, w: 3 },
        { id: 210, icon: '🏆', name: 'Trophy', price: 180, w: 2 }, { id: 211, icon: '💍', name: 'Ring', price: 240, w: 1 }
    ]},
    min: { cost: 200, dur: 3000, turns: 4, color: '#fbbf24', slots: [
        { id: 207, icon: '🍭', name: 'Lol Pop', price: 45, w: 24 }, { id: 304, icon: '✨', name: 'Sparkler', price: 65, w: 22 },
        { id: 306, icon: '🥂', name: 'Drink', price: 95, w: 18 }, { id: 305, icon: '🍾', name: 'Champagne', price: 130, w: 14 },
        { id: 108, icon: '🌟', name: 'Star NFT', price: 410, w: 16 }, { id: 119, icon: '🐍', name: 'Snake NFT', price: 1000, w: 6 }
    ]},
    hour: { cost: 2000, dur: 4600, turns: 3, color: '#ef4444', slots: [
        { id: 134, icon: '🐸', name: 'Plush Pepe', price: 10000, w: 5 }, { id: 128, icon: '🧢', name: "Durov's Cap", price: 3800, w: 15 },
        { id: 118, icon: '🐱', name: 'Neko Helmet', price: 950, w: 32 }, { id: 111, icon: '🎅', name: 'Santa Hat', price: 500, w: 48 }
    ]}
};

let activeClockMode = 'sec', isClockSpinning = false, clockHandDeg = 0, clockAudioCtx = null;

function playClockTickSound(pitch) {
    try {
        if (!clockAudioCtx) clockAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (clockAudioCtx.state === 'suspended') clockAudioCtx.resume();
        const osc = clockAudioCtx.createOscillator(), gain = clockAudioCtx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(pitch || 650, clockAudioCtx.currentTime);
        gain.gain.setValueAtTime(0.08, clockAudioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, clockAudioCtx.currentTime + 0.035);
        osc.connect(gain); gain.connect(clockAudioCtx.destination);
        osc.start(); osc.stop(clockAudioCtx.currentTime + 0.035);
    } catch (e) {}
    if (window.Telegram && Telegram.WebApp && Telegram.WebApp.HapticFeedback) Telegram.WebApp.HapticFeedback.impactOccurred('light');
}

function selectClockMode(mode) {
    if (isClockSpinning) return;
    activeClockMode = mode;
    const cfg = CLOCK_MODES[mode];
    ['sec', 'min', 'hour'].forEach(m => { const b = document.getElementById('clk-btn-' + m); if (b) b.classList.toggle('active', m === mode); });
    const body = document.getElementById('clock-watch-body'), hand = document.getElementById('clock-hand'), tag = document.getElementById('clock-mode-tag'), btn = document.getElementById('clock-spin-btn'), ring = document.getElementById('clock-slots-ring');
    if (body) body.style.borderColor = cfg.color;
    if (hand) { hand.style.height = mode === 'sec' ? '106px' : (mode === 'min' ? '92px' : '76px'); hand.style.width = mode === 'hour' ? '6px' : '4px'; hand.style.marginLeft = mode === 'hour' ? '-3px' : '-2px'; hand.style.background = 'linear-gradient(180deg,' + cfg.color + ',#fff)'; }
    if (tag) tag.innerText = cfg.slots.length + ' СЛОТОВ';
    if (btn) btn.innerText = '⏱ Запустить (' + cfg.cost + ' Д.)';
    if (ring) {
        ring.innerHTML = '';
        const count = cfg.slots.length;
        cfg.slots.forEach((slot, i) => {
            const rad = ((360 / count) * i - 90) * (Math.PI / 180);
            const el = document.createElement('div');
            el.style.cssText = 'position:absolute;left:' + (132 + 102 * Math.cos(rad)) + 'px;top:' + (132 + 102 * Math.sin(rad)) + 'px;transform:translate(-50%,-50%);width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.16);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:17px;line-height:1;';
            const ic = document.createElement('span'); ic.innerText = slot.icon;
            const sm = document.createElement('small'); sm.style.cssText = 'font-size:9px;color:#fde047;'; sm.innerText = slot.price;
            el.appendChild(ic); el.appendChild(sm); ring.appendChild(el);
        });
    }
}

function spinClockWheel() {
    if (isClockSpinning) return;
    const cfg = CLOCK_MODES[activeClockMode];
    if (typeof getTotalDebt === 'function' && getTotalDebt() > 0 && cfg.cost > 500) return alert('⛔️ Куда на Часовую стрелку с долгами (' + getTotalDebt() + ' Д.)? Лимит до 500 Д.!');
    if (balance < cfg.cost) return alert('Не хватает Долгов (Д.)!');
    balance -= cfg.cost; saveStats(); isClockSpinning = true;

    const vig = document.getElementById('timeoff-vignette');
    if (vig) { vig.style.background = activeClockMode === 'hour' ? 'radial-gradient(circle at center,transparent 28%,rgba(127,29,29,0.94) 95%)' : 'radial-gradient(circle at center,transparent 32%,rgba(0,0,0,0.92) 95%)'; vig.style.opacity = '1'; }

    const sumW = cfg.slots.reduce((s, x) => s + x.w, 0);
    let r = Math.random() * sumW, winIdx = 0;
    for (let i = 0; i < cfg.slots.length; i++) { if (r < cfg.slots.at(i).w) { winIdx = i; break; } r -= cfg.slots.at(i).w; }
    const wonSlot = cfg.slots.at(winIdx);

    let delta = (winIdx * (360 / cfg.slots.length)) - (((clockHandDeg % 360) + 360) % 360);
    if (delta < 0) delta += 360;
    clockHandDeg += cfg.turns * 360 + delta;

    const hand = document.getElementById('clock-hand');
    if (hand) { hand.style.transition = 'transform ' + cfg.dur + 'ms cubic-bezier(0.12,0.85,0.22,1)'; hand.style.transform = 'rotate(' + clockHandDeg + 'deg)'; }
    document.getElementById('clock-status').innerText = '⏱ Время замедляется...';

    const startTime = Date.now(); let tickCount = 0;
    const timerInt = setInterval(() => {
        const elapsed = Date.now() - startTime, sec = Math.floor(elapsed / 1000), ms = Math.floor((elapsed % 1000) / 10);
        const tEl = document.getElementById('clock-timer-val'); if (tEl) tEl.innerText = '00:0' + sec + '.' + (ms < 10 ? '0' + ms : ms);
        tickCount++; if (tickCount % (elapsed < cfg.dur * 0.5 ? 2 : (elapsed < cfg.dur * 0.8 ? 4 : 7)) === 0) playClockTickSound(activeClockMode === 'hour' ? 420 : 680);
    }, 35);

    setTimeout(() => {
        clearInterval(timerInt); isClockSpinning = false; if (vig) vig.style.opacity = '0';
        let finalPrice = wonSlot.price, timeOffTriggered = false;
        if (finalPrice < cfg.cost && Math.random() < 0.04) { timeOffTriggered = true; finalPrice = Math.round(finalPrice * 1.5); }
        const giftObj = GIFTS.find(g => g.id === wonSlot.id) || { id: wonSlot.id, name: wonSlot.name, icon: wonSlot.icon, price: finalPrice, bg: '#1e293b' };
        if (!giftObj.isMoney && !timeOffTriggered && wonSlot.id !== 202 && wonSlot.id !== 203) { inventory.push(giftObj); pushLive('Ты', giftObj); }
        else { balance += (typeof applyCollectorTax === 'function' && typeof getTotalDebt === 'function' && getTotalDebt() > 0) ? applyCollectorTax(finalPrice) : finalPrice; }
        saveStats(); addTurnover(cfg.cost, finalPrice >= cfg.cost);
        if (window.Telegram && Telegram.WebApp && Telegram.WebApp.HapticFeedback) Telegram.WebApp.HapticFeedback.notificationOccurred(finalPrice >= cfg.cost ? 'success' : 'warning');
        document.getElementById('clock-status').innerText = timeOffTriggered ? '⏱ TIME OFF! Время замерло — приз ×1.5: +' + finalPrice + ' Д.!' : '🎯 Стрелка замерла: ' + wonSlot.icon + ' ' + wonSlot.name + ' (' + finalPrice + ' Д.)';
    }, cfg.dur + 80);
}

(function mountClockGame() {
    if (!document.getElementById('timeoff-vignette')) {
        const vig = document.createElement('div'); vig.id = 'timeoff-vignette';
        vig.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:15;opacity:0;transition:opacity 0.45s ease;background:radial-gradient(circle at center,transparent 32%,rgba(0,0,0,0.92) 95%);';
        document.body.appendChild(vig);
    }
    const grid = document.querySelector('.games-grid'), gamesTab = document.getElementById('tab-games');
    if (grid && !document.getElementById('tile-clock')) {
        const tile = document.createElement('div'); tile.id = 'tile-clock'; tile.className = 'game-tile';
        tile.style.cssText = 'background:linear-gradient(145deg,rgba(251,191,36,0.25),rgba(15,23,42,0.88));border:1px solid rgba(251,191,36,0.5);';
        tile.onclick = function() { document.querySelector('.games-grid').style.display = 'none'; document.getElementById('game-clock').style.display = 'block'; selectClockMode(activeClockMode || 'sec'); };
        const badge = document.createElement('div'); badge.className = 'online-pill'; badge.innerText = '⏱ NEW';
        const em = document.createElement('div'); em.className = 'tile-emoji'; em.innerText = '⏱';
        const nm = document.createElement('div'); nm.className = 'tile-name'; nm.innerText = 'Циферблат';
        tile.appendChild(badge); tile.appendChild(em); tile.appendChild(nm); grid.insertBefore(tile, grid.firstChild);
    }
    if (gamesTab && !document.getElementById('game-clock')) {
        const scr = document.createElement('div'); scr.id = 'game-clock'; scr.className = 'game-screen'; scr.style.display = 'none';
        const back = document.createElement('button'); back.className = 'back-btn'; back.innerText = '← Назад к играм'; back.onclick = function() { document.getElementById('game-clock').style.display = 'none'; document.querySelector('.games-grid').style.display = 'grid'; };
        const card = document.createElement('div'); card.className = 'card'; card.style.textAlign = 'center';
        const sl = document.createElement('div'); sl.style.cssText = 'font-size:11px;color:#fbbf24;font-weight:800;margin-bottom:8px;'; sl.innerText = '⏱ TIMEOFF — И ВРЕМЯ ОСТАНОВИЛОСЬ';
        const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;margin-bottom:14px;';
        const modesList = new Array(
            new Array('sec', 'Секундная (50 Д.)'),
            new Array('min', 'Минутная (200 Д.)'),
            new Array('hour', 'Часовая (2000 Д.)')
        );
        modesList.forEach((pair, idx) => {
            const b = document.createElement('button'); b.id = 'clk-btn-' + pair.at(0); b.className = 'diff-btn' + (idx === 0 ? ' active' : '');
            b.innerText = pair.at(1); b.onclick = function() { selectClockMode(pair.at(0)); }; row.appendChild(b);
        });
        const watch = document.createElement('div'); watch.id = 'clock-watch-body';
        watch.style.cssText = 'position:relative;width:270px;height:270px;margin:18px auto 14px;border-radius:50%;background:radial-gradient(circle,#18181b 45%,#09090b 100%);border:3px solid #fbbf24;box-shadow:0 12px 35px rgba(0,0,0,0.6);';
        const crown = document.createElement('div'); crown.style.cssText = 'position:absolute;top:-18px;left:50%;transform:translateX(-50%);width:34px;height:15px;border-radius:7px 7px 0 0;background:linear-gradient(180deg,#fde047,#b45309);';
        const ring = document.createElement('div'); ring.id = 'clock-slots-ring'; ring.style.cssText = 'position:absolute;inset:0;border-radius:50%;';
        const hand = document.createElement('div'); hand.id = 'clock-hand'; hand.style.cssText = 'position:absolute;bottom:50%;left:50%;width:4px;height:102px;margin-left:-2px;background:#fde047;border-radius:4px;transform-origin:bottom center;z-index:4;';
        const center = document.createElement('div'); center.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:96px;height:96px;border-radius:50%;background:#09090b;border:2px solid rgba(255,255,255,0.18);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:5;';
        const tVal = document.createElement('div'); tVal.id = 'clock-timer-val'; tVal.style.cssText = 'font-family:monospace;font-size:15px;font-weight:900;color:#fde047;'; tVal.innerText = '00:00.00';
        const mTag = document.createElement('div'); mTag.id = 'clock-mode-tag'; mTag.style.cssText = 'font-size:10px;color:#94a3b8;margin-top:2px;'; mTag.innerText = '12 СЛОТОВ';
        center.appendChild(tVal); center.appendChild(mTag); watch.appendChild(crown); watch.appendChild(ring); watch.appendChild(hand); watch.appendChild(center);
        const st = document.createElement('div'); st.id = 'clock-status'; st.className = 'status-msg'; st.innerText = 'Выбери стрелку и запусти секундомер';
        const spinBtn = document.createElement('button'); spinBtn.id = 'clock-spin-btn'; spinBtn.className = 'btn btn-gold'; spinBtn.innerText = '⏱ Запустить (50 Д.)'; spinBtn.onclick = spinClockWheel;
        card.appendChild(sl); card.appendChild(row); card.appendChild(watch); card.appendChild(st); card.appendChild(spinBtn); scr.appendChild(back); scr.appendChild(card); gamesTab.appendChild(scr);
    }
    selectClockMode('sec');
})();
// =========================================================================
// ⏱⏱⏱ КОНЕЦ БЛОКА: ИГРА «ЦИФЕРБЛАТ» ⏱⏱⏱
// =========================================================================
// =========================================================================
// 🔒 РЕЖИМ ТЕХРАБОТ (ДОСТУП ДЛЯ @mell_163 + ВХОД ПО PIN 2013 НА ПК)
// =========================================================================
(function maintenanceGate() {
    const ALLOWED_USERS = new Array('mell_163');
    const ALLOWED_IDS = new Array();

    const tgUser = (window.Telegram && Telegram.WebApp && Telegram.WebApp.initDataUnsafe)
        ? Telegram.WebApp.initDataUnsafe.user
        : null;

    const uid = tgUser ? tgUser.id : null;
    const uname = (tgUser && tgUser.username) ? tgUser.username.toLowerCase() : '';

    const isAllowed = (uid && ALLOWED_IDS.includes(uid)) || (uname && ALLOWED_USERS.includes(uname));
    if (isAllowed) return;

    const gate = document.createElement('div');
    gate.id = 'maintenance-gate';
    gate.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#050507;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:-apple-system,sans-serif;';

    const icon = document.createElement('div');
    icon.style.cssText = 'font-size:54px;margin-bottom:14px;cursor:pointer;user-select:none;';
    icon.innerText = '⏱';

    let taps = 0, tTimer = null;
    icon.onclick = function() {
        taps++;
        clearTimeout(tTimer);
        tTimer = setTimeout(() => { taps = 0; }, 1500);
        if (taps >= 5) {
            taps = 0;
            if (prompt('PIN доступа:') === '2013') gate.remove();
        }
    };

    const title = document.createElement('h2');
    title.style.cssText = 'margin:0 0 8px;font-size:22px;font-weight:900;letter-spacing:0.5px;';
    title.innerText = 'TimeOFF — Технические работы';

    const desc = document.createElement('p');
    desc.style.cssText = 'margin:0 0 20px;font-size:14px;color:#94a3b8;max-width:290px;line-height:1.45;';
    desc.innerText = 'Идёт обновление механик и баланса. Скоро время снова остановится — загляни чуть позже!';

    const idHint = document.createElement('div');
    idHint.style.cssText = 'position:absolute;bottom:18px;font-size:11px;color:#334155;';
    idHint.innerText = 'ID: ' + (uid || 'Browser') + (uname ? ' (@' + uname + ')' : '');

    gate.appendChild(icon);
    gate.appendChild(title);
    gate.appendChild(desc);
    gate.appendChild(idHint);
    document.body.appendChild(gate);
})();
// =========================================================================
// 🔧 ЧИСТЫЙ ФИКС ОТРИСОВКИ СЛОТОВ (БЕЗ КВАДРАТНЫХ СКОБОК)
// =========================================================================
function getClockCfg(mode) {
    if (mode === 'min') return CLOCK_MODES.min;
    if (mode === 'hour') return CLOCK_MODES.hour;
    return CLOCK_MODES.sec;
}

selectClockMode = function(mode) {
    if (isClockSpinning) return;
    activeClockMode = mode || 'sec';
    const cfg = getClockCfg(activeClockMode);
    if (!cfg) return;

    const bSec = document.getElementById('clk-btn-sec');
    const bMin = document.getElementById('clk-btn-min');
    const bHour = document.getElementById('clk-btn-hour');
    if (bSec) bSec.classList.toggle('active', activeClockMode === 'sec');
    if (bMin) bMin.classList.toggle('active', activeClockMode === 'min');
    if (bHour) bHour.classList.toggle('active', activeClockMode === 'hour');

    const body = document.getElementById('clock-watch-body');
    const hand = document.getElementById('clock-hand');
    const tag = document.getElementById('clock-mode-tag');
    const btn = document.getElementById('clock-spin-btn');
    const ring = document.getElementById('clock-slots-ring');

    if (body) body.style.borderColor = cfg.color;
    if (hand) {
        hand.style.height = activeClockMode === 'sec' ? '106px' : (activeClockMode === 'min' ? '92px' : '76px');
        hand.style.width = activeClockMode === 'hour' ? '6px' : '4px';
        hand.style.marginLeft = activeClockMode === 'hour' ? '-3px' : '-2px';
        hand.style.background = 'linear-gradient(180deg,' + cfg.color + ',#fff)';
    }
    if (tag) tag.innerText = cfg.slots.length + ' СЛОТОВ';
    if (btn) btn.innerText = '⏱ Запустить (' + cfg.cost + ' Д.)';

    if (ring) {
        ring.innerHTML = '';
        const count = cfg.slots.length;
        cfg.slots.forEach((slot, i) => {
            const rad = ((360 / count) * i - 90) * (Math.PI / 180);
            const x = 135 + 102 * Math.cos(rad);
            const y = 135 + 102 * Math.sin(rad);

            const el = document.createElement('div');
            el.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,0.09);border:1px solid rgba(255,255,255,0.22);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:16px;line-height:1;z-index:2;';

            const ic = document.createElement('span');
            ic.innerText = slot.icon;
            const sm = document.createElement('small');
            sm.style.cssText = 'font-size:8px;color:#fde047;margin-top:2px;font-weight:700;';
            sm.innerText = slot.price;

            el.appendChild(ic);
            el.appendChild(sm);
            ring.appendChild(el);
        });
    }
};

// Сразу запускаем отрисовку и вешаем на переключение вкладок/плитки
setTimeout(() => selectClockMode('sec'), 100);
const clkTile2 = document.getElementById('tile-clock');
if (clkTile2) {
    clkTile2.onclick = function() {
        openGame('clock');
        selectClockMode(activeClockMode || 'sec');
    };
}
