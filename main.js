/**
 * ガチャポン虚無戦士 〜デジタル化と五大装置カプセル戦記〜 (main.js)
 * template: gachapon-hybrid / char: 徹夜ハムスター
 */
const sound = new LegoSoundEngine();
let currentScreen = 'title';
let ic = 300, turn = 1, unitX = 1, unitsCount = 1, prodQueue = 0, cityCaptured = false;
const clearedStages = { 1: false, 2: false, 3: false, 4: false };
const s3Ok = { 1: false, 2: false, 3: false };
let kills = 0;
let activeEnemyIdx = 0;
let beamFlash = false;
let showOmatase = false, omataseTimer = null, duelAnimTimer = null;

const ENEMIES = [
    { name: '量子化ザク', sprite: 'tako', hp: 100, killed: false, q: '【2025第1回共テ模試型】3bit量子化の先頭 <code>010 011 010 100</code> を10進値に直すと？', opts: ['2, 3, 2, 4', '2, 3, 2, 5', '3, 2, 4, 2', '1, 2, 1, 3'], ans: 0 },
    { name: '階調グフ', sprite: 'chikuwa', hp: 100, killed: false, q: '【2024進研模試型】同じ画素数で「16階調」は「4階調」の何倍のデータ量？', opts: ['2倍（4bit÷2bit）', '4倍（16÷4）', '8倍', '同じ'], ans: 0 },
    { name: '音声ドム', sprite: 'penguin', hp: 100, killed: false, q: '【2025年9月進研模試型】サンプリング周波数×量子化ビット数×チャンネル数は？', opts: ['ビットレート', '解像度', 'フレームレート', '文字コード'], ans: 0 },
];

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id)?.classList.add('active');
    currentScreen = id.replace('screen-', '');
}
function toggleAudio() {
    const btn = document.getElementById('btn-audio');
    if (sound && btn) sound.toggleMute(btn, currentScreen === 'title' ? 'title' : 'main');
}
function startApp() { sound.playClick(); showScreen('screen-play'); switchStage(1); }
function startAtStage(n) { sound.playClick(); showScreen('screen-play'); switchStage(n); }
function restartApp() { sound.playClick(); showScreen('screen-title'); }

function toggleTitlePhase(phase) {
    document.getElementById('t-map-panel').style.display = phase === 'map' ? 'block' : 'none';
    document.getElementById('t-bat-panel').style.display = phase === 'battle' ? 'block' : 'none';
    document.getElementById('tab-t-map')?.classList.toggle('active', phase === 'map');
    document.getElementById('tab-t-bat')?.classList.toggle('active', phase === 'battle');
    sound.playClick();
    if (phase === 'battle') drawBattleCanvas('gacha-title-bat', 'tako', false);
}

function switchStage(num) {
    sound.playClick();
    document.querySelectorAll('.st-tab').forEach(t => t.classList.toggle('active', Number(t.dataset.st) === num));
    document.querySelectorAll('.stage-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(`stage-${num}`)?.classList.add('active');
    if (num === 1) drawStrategyMap('gacha-map-cv', true);
    if (num === 2) renderDuel();
}

function updateHud() {
    document.getElementById('gacha-ic') && (document.getElementById('gacha-ic').textContent = String(ic));
    document.getElementById('gacha-turn') && (document.getElementById('gacha-turn').textContent = String(turn));
    document.getElementById('gacha-kills') && (document.getElementById('gacha-kills').textContent = `${kills}/3`);
    document.getElementById('s1-units') && (document.getElementById('s1-units').textContent = String(unitsCount));
    document.getElementById('s1-prod') && (document.getElementById('s1-prod').textContent = String(prodQueue));
    document.getElementById('s1-cities') && (document.getElementById('s1-cities').textContent = cityCaptured ? '1' : '0');
    document.getElementById('badge-s2') && (document.getElementById('badge-s2').textContent = `撃破 ${kills}/3`);
    if (kills >= 1) clearedStages[1] = true;
    if (kills >= 3) { clearedStages[2] = true; document.getElementById('badge-s2')?.classList.add('ok'); }
    for (let i = 1; i <= 4; i++) {
        document.querySelector(`.st-tab[data-st="${i}"]`)?.classList.toggle('done', clearedStages[i]);
        const b = document.getElementById(`badge-s${i}`);
        if (b && clearedStages[i] && i !== 2 && i !== 4) { b.textContent = 'クリア済 ✓'; b.classList.add('ok'); }
    }
    document.getElementById('clear-kills') && (document.getElementById('clear-kills').textContent = `${kills}/3`);
    document.getElementById('clear-stages') && (document.getElementById('clear-stages').textContent = `${Object.values(clearedStages).filter(Boolean).length}/4`);
}

function showClear() {
    sound.playFanfare();
    showScreen('screen-clear');
    const qCnt = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    document.getElementById('clear-quiz') && (document.getElementById('clear-quiz').textContent = `${qCnt}/6`);
    updateHud();
    LegoUI.mountPasscodeBox('passcode-slot', '標本化と量子化と五大装置でカプセル戦場を完全制圧ハム', sound, {
        badges: qCnt === 6 ? ['★', '👑'] : qCnt >= 4 ? ['★'] : [],
        badgeDefs: [
            { icon: '★', label: '共テ演習4問以上', earned: qCnt >= 4 },
            { icon: '👑', label: 'カプセル完全制覇', earned: qCnt === 6 },
        ]
    });
}

/* ============================================================
 * 虎の巻（3タブ全SVG）
 * ============================================================ */
const toraModal = LegoUI.createToraModal({
    modalId: 'modal-tora',
    title: '📘 とらのまき：デジタル化と五大装置',
    soundEngine: sound,
    tabs: [
        {
            label: '1. 標本化→量子化→符号化',
            html: `<p style="font-size:0.84rem;margin-top:0;">アナログ波形をデジタルにする手順は必ず <strong>標本化 → 量子化 → 符号化</strong> の順です。</p>
<svg viewBox="0 0 420 92" width="100%" style="display:block;max-width:420px;background:#050B18;border-radius:6px;border:1px solid #38BDF8;">
  <rect x="12" y="22" width="110" height="44" rx="6" fill="#0E7490"/><text x="67" y="42" fill="#FFF" font-size="11" font-weight="bold" text-anchor="middle">1. 標本化</text><text x="67" y="57" fill="#E0F2FE" font-size="9" text-anchor="middle">一定間隔で読取</text>
  <text x="136" y="49" fill="#FACC15" font-size="15">→</text>
  <rect x="155" y="22" width="110" height="44" rx="6" fill="#1D4ED8"/><text x="210" y="42" fill="#FFF" font-size="11" font-weight="bold" text-anchor="middle">2. 量子化</text><text x="210" y="57" fill="#DBEAFE" font-size="9" text-anchor="middle">近い整数値へ丸め</text>
  <text x="279" y="49" fill="#FACC15" font-size="15">→</text>
  <rect x="298" y="22" width="110" height="44" rx="6" fill="#15803D"/><text x="353" y="42" fill="#FFF" font-size="11" font-weight="bold" text-anchor="middle">3. 符号化</text><text x="353" y="57" fill="#DCFCE7" font-size="9" text-anchor="middle">0と1の2進数化</text>
</svg>`
        },
        {
            label: '2. 階調＆音声公式',
            html: `<table style="width:100%;border-collapse:collapse;font-size:0.82rem;">
  <tr style="background:#1D4ED8;color:#FACC15;"><th style="border:1px solid #64748B;padding:5px;">対象</th><th style="border:1px solid #64748B;padding:5px;">公式・要点</th></tr>
  <tr><td style="border:1px solid #64748B;padding:5px;">階調ビット数</td><td style="border:1px solid #64748B;padding:5px;">2<sup>n</sup>階調 = <strong>n bit</strong>（16階調は4bit / 4階調は2bit → 2倍！）</td></tr>
  <tr><td style="border:1px solid #64748B;padding:5px;">音声データ量</td><td style="border:1px solid #64748B;padding:5px;">周波数(Hz) × 量子化bit × ch数 × 秒数</td></tr>
  <tr><td style="border:1px solid #64748B;padding:5px;">フルカラーRGB</td><td style="border:1px solid #64748B;padding:5px;">赤8+緑8+青8 = <strong>24bit/画素</strong>（約1677万色）</td></tr>
</table>`
        },
        {
            label: '3. 五大装置',
            html: `<p style="font-size:0.84rem;margin-top:0;"><strong>制御装置</strong>が命令を解釈し全体に制御信号を出します。<strong>演算装置</strong>とあわせてCPUと呼びます。</p>
<svg viewBox="0 0 380 86" width="100%" style="display:block;max-width:380px;background:#050B18;border-radius:6px;border:1px solid #FACC15;">
  <rect x="20" y="20" width="90" height="44" rx="6" fill="#78350F" stroke="#FACC15"/><text x="65" y="46" fill="#FEF08A" font-size="11" font-weight="bold" text-anchor="middle">制御装置</text>
  <rect x="145" y="20" width="90" height="44" rx="6" fill="#4A044E" stroke="#F472B6"/><text x="190" y="46" fill="#F9A8D4" font-size="11" font-weight="bold" text-anchor="middle">演算装置</text>
  <rect x="270" y="20" width="90" height="44" rx="6" fill="#14532D" stroke="#22C55E"/><text x="315" y="46" fill="#86EFAC" font-size="11" font-weight="bold" text-anchor="middle">記憶装置</text>
</svg>`
        }
    ]
});

/* ============================================================
 * S1: 戦略マップ Canvas & コマンド
 * ============================================================ */
function drawStrategyMap(cvId, live) {
    const cv = document.getElementById(cvId);
    if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#0F172A'; ctx.fillRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 9; x++) {
            ctx.fillStyle = (x + y) % 2 === 0 ? '#1E3A5F' : '#172E4C';
            ctx.fillRect(10 + x * 53, 8 + y * 47, 50, 44);
        }
    }
    // 拠点
    ctx.fillStyle = '#2563EB'; ctx.fillRect(18, 108, 36, 32);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 11px Consolas'; ctx.fillText('GP', 27, 128);
    ctx.fillStyle = (live && cityCaptured) ? '#2563EB' : '#CA8A04';
    ctx.fillRect(178, 108, 36, 32);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px Consolas'; ctx.fillText('CITY', 184, 128);
    ctx.fillStyle = '#DC2626'; ctx.fillRect(442, 108, 36, 32);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 11px Consolas'; ctx.fillText('GP', 451, 128);

    // ユニット
    const px = 10 + (live ? unitX : 1) * 53 + 10;
    if (window.LegoPixelWorld) {
        window.LegoPixelWorld.drawSprite(ctx, 'ham', px, 106, 2, 0, { mood: 'doya' });
        ENEMIES.forEach((en, i) => {
            if (!live || !en.killed) {
                window.LegoPixelWorld.drawSprite(ctx, en.sprite, 286 + i * 52, 58 + i * 47, 2, 0, { mood: 'kyomu' });
            }
        });
    }
    // 生産完了「オマタセー！」ドット吹き出し
    if (live && showOmatase) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(10, 62, 108, 28);
        ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 3;
        ctx.strokeRect(10, 62, 108, 28);
        ctx.fillStyle = '#0F172A'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('オマタセー！', 64, 80);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(36, 98, 6, 0, Math.PI * 2); ctx.fill();
    }
}

function setS1Msg(t) { const el = document.getElementById('s1-msg'); if (el) el.textContent = t; }

function gachaProduce() {
    if (ic < 150) { sound.playAlert(); setS1Msg('IC資金が足りないハム！ターン終了か敵撃破で稼ぐハム！'); return; }
    ic -= 150; prodQueue++;
    sound.playLightOn();
    setS1Msg('🏭 首都GPでカプセル発注完了！「ターンしゅうりょう」でオマタセー出撃ハム！');
    updateHud();
}

function gachaEndTurn() {
    turn++;
    const income = cityCaptured ? 150 : 80;
    ic += income;
    let extra = '';
    if (prodQueue > 0) {
        unitsCount += prodQueue; prodQueue = 0;
        showOmatase = true;
        clearTimeout(omataseTimer);
        omataseTimer = setTimeout(() => { showOmatase = false; drawStrategyMap('gacha-map-cv', true); }, 2800);
        extra = ' 🎊 オマタセー！新カプセル完成ハム！';
    }
    sound.playSuccess();
    setS1Msg(`TURN ${turn} 開始！IC +${income} 収入。${extra}`);
    drawStrategyMap('gacha-map-cv', true);
    updateHud();
}

function gachaMove() {
    unitX = Math.min(7, unitX + 1);
    sound.playClick();
    if (unitX === 3 && !cityCaptured) {
        cityCaptured = true; ic += 150; clearedStages[1] = true;
        sound.playSuccess();
        setS1Msg('🚩 都市 CITY を占領したハム！毎ターンIC収入アップ＆臨時+150！');
    } else if (unitX >= 5) {
        setS1Msg('⚔️ 敵バグ部隊と接触！リアルタイム決闘へ突入ハム！');
        drawStrategyMap('gacha-map-cv', true);
        updateHud();
        enterNextDuel();
        return;
    } else {
        setS1Msg(`部隊が (${unitX}, 2) へ進軍したハム！`);
    }
    drawStrategyMap('gacha-map-cv', true);
    updateHud();
}

function enterNextDuel() {
    const idx = ENEMIES.findIndex(e => !e.killed);
    activeEnemyIdx = idx >= 0 ? idx : 0;
    switchStage(2);
}

/* ============================================================
 * S2: 決闘アリーナ
 * ============================================================ */
function drawBattleCanvas(cvId, enemySprite, beam) {
    const cv = document.getElementById(cvId);
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const step = typeof beam === 'number' ? beam : (beam ? 1 : 0);
    ctx.fillStyle = '#0B1220'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, cv.height - 46, cv.width, 46);
    if (step > 0) {
        const offsets = [0, -10, 0, 10];
        const oy = offsets[step % offsets.length];
        ctx.fillStyle = '#FACC15'; ctx.fillRect(126, cv.height - 88 + oy, 240, 12);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(126, cv.height - 85 + oy, 240, 6);
        // 敵ヒット火花
        ctx.fillStyle = '#FDE047';
        ctx.beginPath(); ctx.arc(386, cv.height - 78, 12 + step * 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(386, cv.height - 78, 6 + step * 2, 0, Math.PI * 2); ctx.fill();
    }
    if (window.LegoPixelWorld) {
        const ex = 360 + (step > 0 ? (step % 2 === 1 ? 8 : -4) : 0);
        window.LegoPixelWorld.drawSprite(ctx, 'ham', 68, cv.height - 110, 4, 0, { mood: 'doya' });
        window.LegoPixelWorld.drawSprite(ctx, enemySprite, ex, cv.height - 110, 4, 0, { mood: step > 0 ? 'sleep' : 'kyomu' });
    }
}

function renderDuel() {
    const en = ENEMIES[activeEnemyIdx];
    document.getElementById('bat-enemy-name') && (document.getElementById('bat-enemy-name').textContent = en.name);
    document.getElementById('bat-hp-p2') && (document.getElementById('bat-hp-p2').style.width = `${en.killed ? 0 : en.hp}%`);
    drawBattleCanvas('gacha-battle-cv', en.sprite, beamFlash);
    const box = document.getElementById('s2-duel-box');
    if (!box) return;
    if (en.killed) {
        box.innerHTML = `<strong>🏆 ${en.name} 撃破済み！</strong>（招き猫ボーナス +100 IC獲得済）` +
            (kills < 3 ? `<div style="margin-top:8px;"><button type="button" class="gacha-btn primary" onclick="enterNextDuel()">⚡ 次の敵部隊へ出撃</button></div>` : '<div style="margin-top:8px;color:#86EFAC;">全3部隊撃破コンプリートハム！S3五大装置へ進むハム！</div>');
        return;
    }
    box.innerHTML = `<div><strong>⚔️ ${en.name}：</strong>${en.q}</div>
        <div class="opts-row">${en.opts.map((o, i) => `<button type="button" class="opt-btn" onclick="fireBeam(${i}, this)">${o}</button>`).join('')}</div>`;
}

function fireBeam(pick, btn) {
    const en = ENEMIES[activeEnemyIdx];
    if (pick === en.ans) {
        clearInterval(duelAnimTimer);
        beamFlash = true; en.killed = true; kills++; ic += 100;
        sound.playSuccess();
        updateHud();
        let step = 0;
        const hpEl = document.getElementById('bat-hp-p2');
        duelAnimTimer = setInterval(() => {
            step++;
            if (hpEl) hpEl.style.width = `${Math.max(0, 100 - Math.round((step / 3) * 100))}%`;
            drawBattleCanvas('gacha-battle-cv', en.sprite, step);
            if (sound && sound.playTone) sound.playTone(680 + step * 95, 0.045, 'square', 0.06);
            if (step >= 3) {
                clearInterval(duelAnimTimer); duelAnimTimer = null;
                setTimeout(() => { beamFlash = false; renderDuel(); }, 180);
            }
        }, 100);
    } else {
        sound.playAlert();
        btn.classList.add('wrong');
    }
}

/* ============================================================
 * S3: 五大装置
 * ============================================================ */
function renderS3() {
    const wrap = document.getElementById('s3-tasks');
    if (!wrap) return;
    const tasks = [
        { id: 1, q: '問1：プログラムの命令を読み取り、他の装置へ制御信号を出す装置は？', opts: ['制御装置', '演算装置', '入力装置'], ans: 0 },
        { id: 2, q: '問2：制御装置と演算装置の2つをまとめて何と呼ぶ？', opts: ['CPU（中央処理装置）', 'GPU', 'ROM'], ans: 0 },
        { id: 3, q: '問3：図の「黄破線」が表しているのは何の流れ？', opts: ['制御信号', '電力', '印刷データ'], ans: 0 },
    ];
    wrap.innerHTML = tasks.map(t => `<div class="t-card ${s3Ok[t.id] ? 'ok' : ''}">
        <strong>${t.q}</strong> ${s3Ok[t.id] ? '✅' : ''}
        <div class="opts-row">${t.opts.map((o, i) => `<button type="button" class="opt-btn" onclick="chkS3(${t.id}, ${i === t.ans}, this)">${o}</button>`).join('')}</div>
    </div>`).join('');
}
function chkS3(id, ok, btn) {
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (ok) { sound.playSuccess(); s3Ok[id] = true; if (s3Ok[1] && s3Ok[2] && s3Ok[3]) clearedStages[3] = true; updateHud(); renderS3(); }
    else sound.playAlert();
}

/* ============================================================
 * S4: 共テ実戦演習（全6問・SVG図解・選択肢長バイアス0）
 * ============================================================ */
const quizDataRaw = [
    {
        title: 'Q1. 3bit量子化の符号読取（2025第1回共テ模試型）',
        text: '標本化周波数10Hz・量子化3bitで記録された先頭12bit <code>010 011 010 100</code> を10進値の並びに直したものはどれか。',
        guideHint: '各ブロックの重みは左から「4・2・1」。特に2番目の「011」と最後の「100」を丁寧に足し算しよう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表1：先頭12bit（3bit × 4標本）の 10進数変換ワーク表</div>
        <table class="mock-tbl">
            <thead><tr><th>時刻</th><th>t = 0.0秒</th><th>t = 0.1秒</th><th>t = 0.2秒</th><th>t = 0.3秒</th></tr></thead>
            <tbody>
                <tr><th>3bit符号 (重み 4|2|1)</th><td><code>010</code></td><td><code>011</code></td><td><code>010</code></td><td><code>100</code></td></tr>
                <tr><th>10進値</th><td class="q-blank" data-reveal="2">［ ？ ］</td><td class="q-blank" data-reveal="3">［ ？ ］</td><td class="q-blank" data-reveal="2">［ ？ ］</td><td class="q-blank" data-reveal="4">［ ？ ］</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['10進値 2, 3, 2, 5', '10進値 2, 3, 2, 4', '10進値 2, 4, 2, 4', '10進値 3, 2, 4, 2'],
        ans: 1,
        exp: '010₂=2、011₂=3、010₂=2、100₂=4 なので「2, 3, 2, 4」となります。',
        elimReasons: {
            '10進値 2, 3, 2, 5': '最後の 100 は 4+0+0=4 であり、5（101）ではありません。',
            '10進値 2, 4, 2, 4': '2番目の 011 は 0+2+1=3 であり、4（100）ではありません。',
            '10進値 3, 2, 4, 2': '先頭の 010 は 2 であり、3（011）ではありません。'
        }
    },
    {
        title: 'Q2. 階調数とデータ量の倍率（2024進研模試型）',
        conceptCard: {"img": "./card_bit_tone.jpg", "title": "🍌 1コマ図解：16階調は4階調の「2倍」のビット数！", "caption": "マスが4倍(4→16)になっても、光る棒(ビット数)は 2bit→4bit の2倍だけでOK！"},
        text: '図のように同じ画素数のグレースケール画像で、<strong>16階調</strong> は <strong>4階調</strong> の何倍のデータ量になるか。',
        guideHint: 'ひっかけ注意！データ量は「階調数(16÷4)」ではなく「ビット数(4÷2)」の比で決まるよ！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表2：階調数と 1画素あたりビット数の関係</div>
        <table class="mock-tbl">
            <thead><tr><th>表現方式</th><th>階調数 (2ⁿ)</th><th>1画素のビット数</th><th>容量の比</th></tr></thead>
            <tbody>
                <tr><td>4階調グレースケール</td><td>4 通り（2²）</td><td><strong>2 bit</strong></td><td>基準 (1倍)</td></tr>
                <tr><td>16階調グレースケール</td><td>16 通り（2⁴）</td><td><strong>4 bit</strong></td><td class="q-blank" data-reveal="2倍">［ ？ ］</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['データ量はちょうど4倍になる', 'データ量はちょうど2倍になる', 'データ量はちょうど8倍になる', 'データ量はまったく同じである'],
        ans: 1,
        exp: 'データ量は「階調数」ではなく「量子化ビット数」に比例するため、4bit ÷ 2bit = 2倍 です！',
        elimReasons: {
            'データ量はちょうど4倍になる': '階調数の比(16÷4=4)をそのまま掛けてしまう定番の引っかかりです。',
            'データ量はちょうど8倍になる': 'ビット数(4bitと2bit)の比から8倍は出てきません。',
            'データ量はまったく同じである': '1画素あたりのビット数が違うため同じ容量にはなりません。'
        }
    },
    {
        title: 'Q3. 音声ビットレート計算（2025年9月進研模試型）',
        text: '図の条件（44,100Hz・16bit・2chステレオ）のビットレート（bps → kbps＝÷1000）はどれか。',
        guideHint: '今回は Byte ではなく kbps（ビット毎秒）を聞いているよ！44,100 × 16 × 2 ÷ 1,000 を計算しよう（電卓OK）。',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図3：PCM音声ビットレートの掛け算構造（1秒あたり）</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 98" role="img" aria-label="44100Hz×16bit×2chの計算構造">
                <rect x="0" y="0" width="560" height="98" rx="6" fill="#0B152B"/>
                <rect x="20" y="18" width="128" height="44" rx="7" fill="#0E7490" stroke="#67E8F9" stroke-width="1.8"/>
                <text x="84" y="38" fill="#FFF" font-size="13" font-weight="bold" text-anchor="middle">44,100 Hz</text>
                <text x="84" y="54" fill="#CFFAFE" font-size="9.5" text-anchor="middle">標本化周波数</text>
                <text x="164" y="45" fill="#FACC15" font-size="20" font-weight="bold" text-anchor="middle">×</text>
                <rect x="180" y="18" width="104" height="44" rx="7" fill="#1D4ED8" stroke="#93C5FD" stroke-width="1.8"/>
                <text x="232" y="38" fill="#FFF" font-size="13" font-weight="bold" text-anchor="middle">16 bit</text>
                <text x="232" y="54" fill="#DBEAFE" font-size="9.5" text-anchor="middle">量子化ビット数</text>
                <text x="300" y="45" fill="#FACC15" font-size="20" font-weight="bold" text-anchor="middle">×</text>
                <rect x="316" y="18" width="104" height="44" rx="7" fill="#15803D" stroke="#86EFAC" stroke-width="1.8"/>
                <text x="368" y="38" fill="#FFF" font-size="13" font-weight="bold" text-anchor="middle">2 ch</text>
                <text x="368" y="54" fill="#DCFCE7" font-size="9.5" text-anchor="middle">ステレオ</text>
                <text x="436" y="45" fill="#FACC15" font-size="20" font-weight="bold" text-anchor="middle">＝</text>
                <rect x="452" y="18" width="90" height="44" rx="7" fill="#78350F" stroke="#FACC15" stroke-width="1.8"/>
                <text x="497" y="45" fill="#FEF08A" font-size="13" font-weight="bold" text-anchor="middle">［ ？ ］bps</text>
                <text x="280" y="84" fill="#CBD5E1" font-size="10.5" text-anchor="middle">※ bps（ビット毎秒）なので ÷8 は不要！ ÷1,000 で kbps へ変換</text>
            </svg>
        </div>
    </div>`,
        opts: ['約 705.6 kbps である', '約 1411.2 kbps である', '約 2822.4 kbps である', '約 4410.0 kbps である'],
        ans: 1,
        exp: '44,100 × 16 × 2 = 1,411,200 bps = 1,411.2 kbps（電卓ボタンで検算OK！）。',
        elimReasons: {
            '約 705.6 kbps である': 'それはモノラル(1ch)の計算であり、2chステレオが抜けています。',
            '約 2822.4 kbps である': 'さらに2倍されており、チャンネル数を掛けすぎています。',
            '約 4410.0 kbps である': '標本化周波数に100を掛けただけで16bit×2chを反映していません。'
        }
    },
    {
        title: 'Q4. フルカラーRGBのビット数と表現色数',
        text: '図のようにR・G・Bそれぞれを256階調（8bit）で表すとき、1画素のビット数と色数の組合せはどれか。',
        guideHint: 'ビット数は「8 + 8 + 8」、色数は「256 × 256 × 256（＝2²⁴）」！掛け算を間違えないようにしよう。',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図4 ＆ 表4：フルカラーRGB（各256階調・8bit）の構成</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 96" role="img" aria-label="RGB各8bitで1画素を構成する図">
                <rect x="0" y="0" width="560" height="96" rx="6" fill="#0B152B"/>
                <rect x="26" y="18" width="118" height="44" rx="7" fill="#DC2626" stroke="#FCA5A5" stroke-width="1.8"/>
                <text x="85" y="38" fill="#FFF" font-size="13" font-weight="bold" text-anchor="middle">R：8 bit</text>
                <text x="85" y="54" fill="#FEE2E2" font-size="9.5" text-anchor="middle">256 階調</text>
                <text x="160" y="45" fill="#FACC15" font-size="18" font-weight="bold" text-anchor="middle">＋</text>
                <rect x="176" y="18" width="118" height="44" rx="7" fill="#16A34A" stroke="#86EFAC" stroke-width="1.8"/>
                <text x="235" y="38" fill="#FFF" font-size="13" font-weight="bold" text-anchor="middle">G：8 bit</text>
                <text x="235" y="54" fill="#DCFCE7" font-size="9.5" text-anchor="middle">256 階調</text>
                <text x="310" y="45" fill="#FACC15" font-size="18" font-weight="bold" text-anchor="middle">＋</text>
                <rect x="326" y="18" width="118" height="44" rx="7" fill="#2563EB" stroke="#93C5FD" stroke-width="1.8"/>
                <text x="385" y="38" fill="#FFF" font-size="13" font-weight="bold" text-anchor="middle">B：8 bit</text>
                <text x="385" y="54" fill="#DBEAFE" font-size="9.5" text-anchor="middle">256 階調</text>
                <text x="462" y="45" fill="#FACC15" font-size="16" font-weight="bold" text-anchor="middle">→</text>
                <rect x="478" y="18" width="60" height="44" rx="7" fill="#78350F" stroke="#FACC15" stroke-width="1.8"/>
                <text x="508" y="44" fill="#FEF08A" font-size="11.5" font-weight="bold" text-anchor="middle">1画素</text>
                <text x="280" y="82" fill="#CBD5E1" font-size="10.5" text-anchor="middle">※ 合計ビット数は足し算（8＋8＋8）、表現色数は掛け算（256×256×256）！</text>
            </svg>
        </div>
        <table class="mock-tbl" style="margin-top:6px;">
            <thead><tr><th>項目</th><th>計算式</th><th>結果</th></tr></thead>
            <tbody>
                <tr><td>1画素のビット数</td><td><code>8 + 8 + 8</code></td><td class="q-blank" data-reveal="24 bit">［ ？ ］</td></tr>
                <tr><td>表現できる色数</td><td><code>256 × 256 × 256</code></td><td class="q-blank" data-reveal="約1677万色">［ ？ ］</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['1画素16bitで約6万色', '1画素8bitで256色のみ', '1画素24bitで1677万色', '1画素32bitで65536色'],
        ans: 2,
        exp: '8 + 8 + 8 = 24bit、色数は 256 × 256 × 256 = 16,777,216色（約1677万色）です。',
        elimReasons: {
            '1画素16bitで約6万色': '図のR・G・Bは3色とも8bitなので、合計は16bitではありません。',
            '1画素8bitで256色のみ': '1色分の8bitしか足せておらず、RGB3色合計になっていません。',
            '1画素32bitで65536色': '色数65536は2の16乗であり、32bitの色数とも8+8+8とも違います。'
        }
    },
    {
        title: 'Q5. コンピュータの五大装置の役割',
        text: '図のブロック構成において、命令を読み取って他の装置へ指示（制御信号）を出す装置の説明として正しいものはどれか。',
        guideHint: '計算を実行するのが「演算装置」、全体の命令を解釈して他装置へ指示を出す司令塔が答えだよ！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📊 図5：コンピュータ五大装置と制御・データの流れ</div>
        <div class="mock-vis-svg-box">
            <svg viewBox="0 0 560 128" role="img" aria-label="コンピュータ五大装置のブロック図">
                <rect x="0" y="0" width="560" height="128" rx="6" fill="#0B152B"/>
                <rect x="20" y="44" width="94" height="44" rx="7" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/>
                <text x="67" y="70" fill="#E0F2FE" font-size="12" font-weight="bold" text-anchor="middle">入力装置</text>
                <rect x="164" y="14" width="110" height="38" rx="7" fill="#78350F" stroke="#FACC15" stroke-width="2"/>
                <text x="219" y="37" fill="#FEF08A" font-size="12" font-weight="bold" text-anchor="middle">［ ？ ］装置</text>
                <rect x="164" y="66" width="110" height="38" rx="7" fill="#1E3A8A" stroke="#60A5FA" stroke-width="1.8"/>
                <text x="219" y="89" fill="#DBEAFE" font-size="12" font-weight="bold" text-anchor="middle">演算装置</text>
                <rect x="318" y="44" width="100" height="44" rx="7" fill="#312E81" stroke="#A78BFA" stroke-width="1.8"/>
                <text x="368" y="70" fill="#EDE9FE" font-size="12" font-weight="bold" text-anchor="middle">記憶装置</text>
                <rect x="448" y="44" width="94" height="44" rx="7" fill="#064E3B" stroke="#34D399" stroke-width="1.8"/>
                <text x="495" y="70" fill="#DCFCE7" font-size="12" font-weight="bold" text-anchor="middle">出力装置</text>
                <line x1="114" y1="66" x2="164" y2="85" stroke="#94A3B8" stroke-width="1.8"/>
                <line x1="274" y1="85" x2="318" y2="66" stroke="#94A3B8" stroke-width="1.8"/>
                <line x1="418" y1="66" x2="448" y2="66" stroke="#94A3B8" stroke-width="1.8"/>
                <line x1="219" y1="52" x2="219" y2="66" stroke="#FACC15" stroke-width="2" stroke-dasharray="3 2"/>
                <text x="280" y="119" fill="#CBD5E1" font-size="10" text-anchor="middle">黄色い破線（命令の解釈と指示信号）を発信する司令塔はどれ？</text>
            </svg>
        </div>
    </div>`,
        opts: ['演算装置が命令を解釈して指示', '制御装置が命令を解釈して指示', '入力装置が命令を解釈して指示', '出力装置が命令を解釈して指示'],
        ans: 1,
        exp: '命令を解釈して各装置へ指示を出すのは「制御装置」、計算や比較を行うのは「演算装置」です。',
        elimReasons: {
            '演算装置が命令を解釈して指示': '演算装置は四則演算や論理比較の実行担当で、指示出し役ではありません。',
            '入力装置が命令を解釈して指示': 'キーボード等の入力装置はデータを外から取り込むだけの役割です。',
            '出力装置が命令を解釈して指示': 'ディスプレイ等の出力装置は処理結果を表示するだけの役割です。'
        }
    },
    {
        title: 'Q6. アナログからデジタルへの変換順序',
        text: '図のように連続的な波を0と1のデータに変換する際の正しい工程順はどれか。',
        guideHint: '「時間で切る → 段階値に丸める → 0と1にする」の順番で名称を並べよう！',
        svg: `<div class="mock-vis-wrap">
        <div class="mock-vis-cap">📋 表6：アナログ波 → デジタルデータ変換の3工程</div>
        <table class="mock-tbl">
            <thead><tr><th>工程</th><th>やること</th><th>名称</th></tr></thead>
            <tbody>
                <tr><td>① 最初</td><td>一定時間ごとに波の高さを取り出す</td><td class="q-blank" data-reveal="標本化">［ ？ ］</td></tr>
                <tr><td>② 2番目</td><td>取り出した高さを近い整数値に丸める</td><td class="q-blank" data-reveal="量子化">［ ？ ］</td></tr>
                <tr><td>③ 最後</td><td>整数値を 0 と 1 の2進数に変換する</td><td class="q-blank" data-reveal="符号化">［ ？ ］</td></tr>
            </tbody>
        </table>
    </div>`,
        opts: ['量子化→標本化→符号化の順', '符号化→量子化→標本化の順', '標本化→量子化→符号化の順', '標本化→符号化→量子化の順'],
        ans: 2,
        exp: '①標本化（一定時間ごと切り出し）→②量子化（段階値へ丸め）→③符号化（2進数化）の順です。',
        elimReasons: {
            '量子化→標本化→符号化の順': '一定間隔で値を読み取る前に整数へ丸めることはできません。',
            '符号化→量子化→標本化の順': '0と1にする符号化は最後の工程であり、先頭には来ません。',
            '標本化→符号化→量子化の順': '丸める工程（量子化）を先に終えないと2進数化できません。'
        }
    }
];

let quizData = [], quizAnswers = {};
function prepareQuiz() {
    const slots = LegoUI.buildBalancedSlots(quizDataRaw.length, 4);
    quizData = quizDataRaw.map((q, idx) => {
        const ansText = q.opts[q.ans];
        const dist = q.opts.filter((_, i) => i !== q.ans);
        const slot = slots[idx] % 4;
        const newOpts = [];
        let di = 0;
        for (let s = 0; s < 4; s++) newOpts.push(s === slot ? ansText : dist[di++]);
        return { ...q, opts: newOpts, ans: slot };
    });
}
function runQuizGuide(qi) {
    const q = quizData[qi];
    if (!q) return;
    const wrongs = q.opts.map((_, idx) => idx).filter(idx => idx !== q.ans).slice(0, 2);
    const lines = wrongs.map(oi => {
        const row = document.getElementById(`qrow-${qi}-${oi}`);
        if (row) { row.classList.add('elim'); row.querySelector('.quiz-elim-btn')?.classList.add('active'); }
        const optText = q.opts[oi];
        const reason = (q.elimReasons && q.elimReasons[optText]) || '図や定義と矛盾する選択肢です。';
        return `<div>✂️ <strong>${oi + 1}. ${optText}</strong> を除外：${reason}</div>`;
    });
    const box = document.getElementById(`qguide-${qi}`);
    if (box) {
        box.innerHTML = '<strong>💡 絞込ガイド（誤答カット＆理由ハム）：</strong>' + lines.join('');
        box.classList.add('show');
    }
    sound.playClick();
}
function renderQuiz() {
    const wrap = document.getElementById('quiz-list');
    if (!wrap) return;
    wrap.innerHTML = quizData.map((q, qi) => `
        <div class="quiz-card" id="qcard-${qi}">
            <div class="quiz-qtitle">${q.title}</div>
            <div class="quiz-qtext">${q.text}</div>
            <div class="quiz-visual">${q.svg}</div>
            <div class="quiz-guide-row">
                <button type="button" class="quiz-guide-btn" data-qi="${qi}" onclick="runQuizGuide(${qi})">💡 絞込ガイド（誤答カット＆理由）</button>
                <div class="quiz-guide-box" id="qguide-${qi}"></div>
            </div>
            <div class="quiz-opts">${q.opts.map((opt, oi) => `
                <div class="quiz-opt-row" id="qrow-${qi}-${oi}">
                    <button type="button" class="opt-btn" onclick="answerQuiz(${qi},${oi},this)">${oi + 1}. ${opt}</button>
                    <button type="button" class="quiz-elim-btn" title="消去法" onclick="toggleElim(${qi},${oi},this)">✂️</button>
                </div>`).join('')}
            </div>
            <div class="quiz-exp" id="qexp-${qi}"></div>
        </div>`).join('');
}
function toggleElim(qi, oi, btn) {
    document.getElementById(`qrow-${qi}-${oi}`)?.classList.toggle('elim');
    btn.classList.toggle('active');
    sound.playClick();
}
function answerQuiz(qi, oi, btn) {
    const q = quizData[qi];
    const card = document.getElementById(`qcard-${qi}`);
    if (!card) return;
    quizAnswers[qi] = oi;
    card.querySelectorAll('.opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
    btn.classList.add(oi === q.ans ? 'correct' : 'wrong');
    if (oi === q.ans) sound.playSuccess(); else sound.playAlert();
    const expEl = document.getElementById(`qexp-${qi}`);
    if (expEl) {
        expEl.innerHTML = `${oi === q.ans ? '✅ <strong>正解ハム！</strong>' : '❌ <strong>不正解ハム！</strong>'} ${q.exp}`;
        expEl.classList.add('show');
    }
    const answered = Object.keys(quizAnswers).length;
    const correct = Object.keys(quizAnswers).filter(k => quizAnswers[k] === quizData[k].ans).length;
    const b4 = document.getElementById('badge-s4');
    if (b4) { b4.textContent = `${correct} / 6 問`; if (answered === 6) b4.classList.add('ok'); }
    if (answered === 6) {
        clearedStages[4] = true; updateHud();
        const sum = document.getElementById('quiz-summary');
        if (sum) sum.textContent = `全6問解答完了！正解 ${correct} / 6 問ハム！`;
    }
}

// 初期描画
drawStrategyMap('gacha-title-map', false);
drawStrategyMap('gacha-map-cv', true);
renderDuel();
renderS3();
prepareQuiz();
renderQuiz();
updateHud();
