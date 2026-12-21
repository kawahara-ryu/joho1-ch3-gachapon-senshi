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
        extra = ' 🎊 オマタセー！新カプセル完成ハム！';
    }
    sound.playSuccess();
    setS1Msg(`TURN ${turn} 開始！IC +${income} 収入。${extra}`);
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
    ctx.fillStyle = '#0B1220'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#334155'; ctx.fillRect(0, cv.height - 46, cv.width, 46);
    if (beam) {
        ctx.fillStyle = '#FACC15'; ctx.fillRect(120, cv.height - 86, 260, 12);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(120, cv.height - 83, 260, 6);
    }
    if (window.LegoPixelWorld) {
        window.LegoPixelWorld.drawSprite(ctx, 'ham', 68, cv.height - 110, 4, 0, { mood: 'doya' });
        window.LegoPixelWorld.drawSprite(ctx, enemySprite, 360, cv.height - 110, 4, 0, { mood: beam ? 'sleep' : 'kyomu' });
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
        beamFlash = true; en.killed = true; kills++; ic += 100;
        sound.playSuccess();
        drawBattleCanvas('gacha-battle-cv', en.sprite, true);
        updateHud();
        setTimeout(() => { beamFlash = false; renderDuel(); }, 450);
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
        svg: `<svg viewBox="0 0 380 86" width="100%" style="max-width:380px;" role="img" aria-label="Q1 量子化ビット列">
          ${[['010','t=0.0'],['011','t=0.1'],['010','t=0.2'],['100','t=0.3']].map(([b, t], i) => `
            <rect x="${24 + i * 88}" y="16" width="76" height="40" rx="6" fill="#0F172A" stroke="#22D3EE" stroke-width="2"/>
            <text x="${62 + i * 88}" y="41" fill="#FACC15" font-size="14" font-family="Consolas" font-weight="bold" text-anchor="middle">${b}</text>
            <text x="${62 + i * 88}" y="72" fill="#93C5FD" font-size="10" text-anchor="middle">${t}秒</text>
          `).join('')}
        </svg>`,
        opts: ['10進値 2, 3, 2, 5', '10進値 2, 3, 2, 4', '10進値 2, 4, 2, 4', '10進値 3, 2, 4, 2'],
        ans: 1,
        exp: '010₂=2、011₂=3、010₂=2、100₂=4 なので「2, 3, 2, 4」となります。'
    },
    {
        title: 'Q2. 階調数とデータ量の倍率（2024進研模試型）',
        text: '図のように同じ画素数のグレースケール画像で、<strong>16階調</strong> は <strong>4階調</strong> の何倍のデータ量になるか。',
        svg: `<svg viewBox="0 0 380 76" width="100%" style="max-width:380px;" role="img" aria-label="Q2 階調比較">
          <rect x="24" y="18" width="144" height="40" rx="6" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
          <text x="96" y="42" fill="#E2E8F0" font-size="12" font-weight="bold" text-anchor="middle">4階調 = 2² (2bit)</text>
          <rect x="212" y="18" width="144" height="40" rx="6" fill="#1E3A5F" stroke="#FACC15" stroke-width="2"/>
          <text x="284" y="42" fill="#FDE047" font-size="12" font-weight="bold" text-anchor="middle">16階調 = 2⁴ (4bit)</text>
        </svg>`,
        opts: ['データ量はちょうど4倍になる', 'データ量はちょうど2倍になる', 'データ量はちょうど8倍になる', 'データ量はまったく同じである'],
        ans: 1,
        exp: 'データ量は「階調数」ではなく「量子化ビット数」に比例するため、4bit ÷ 2bit = 2倍 です！'
    },
    {
        title: 'Q3. 音声ビットレート計算（2025年9月進研模試型）',
        text: '図の条件（44,100Hz・16bit・2chステレオ）のビットレート（bps → kbps＝÷1000）はどれか。',
        svg: `<svg viewBox="0 0 380 72" width="100%" style="max-width:380px;" role="img" aria-label="Q3 音声ビットレート構造">
          <rect x="16" y="16" width="108" height="40" rx="5" fill="#0E7490"/><text x="70" y="40" fill="#FFF" font-size="11" font-weight="bold" text-anchor="middle">44,100 Hz</text>
          <text x="134" y="41" fill="#FACC15" font-size="15" text-anchor="middle">×</text>
          <rect x="148" y="16" width="90" height="40" rx="5" fill="#1D4ED8"/><text x="193" y="40" fill="#FFF" font-size="11" font-weight="bold" text-anchor="middle">16 bit</text>
          <text x="248" y="41" fill="#FACC15" font-size="15" text-anchor="middle">×</text>
          <rect x="262" y="16" width="100" height="40" rx="5" fill="#15803D"/><text x="312" y="40" fill="#FFF" font-size="11" font-weight="bold" text-anchor="middle">2 ch</text>
        </svg>`,
        opts: ['約 705.6 kbps である', '約 1411.2 kbps である', '約 2822.4 kbps である', '約 4410.0 kbps である'],
        ans: 1,
        exp: '44,100 × 16 × 2 = 1,411,200 bps = 1,411.2 kbps（電卓ボタンで検算OK！）。'
    },
    {
        title: 'Q4. フルカラーRGBのビット数と表現色数',
        text: '図のようにR・G・Bそれぞれを256階調（8bit）で表すとき、1画素のビット数と色数の組合せはどれか。',
        svg: `<svg viewBox="0 0 380 72" width="100%" style="max-width:380px;" role="img" aria-label="Q4 RGB8bitずつ">
          <rect x="34" y="18" width="94" height="36" rx="5" fill="#DC2626"/><text x="81" y="41" fill="#FFF" font-size="12" font-weight="bold" text-anchor="middle">R: 8bit</text>
          <rect x="143" y="18" width="94" height="36" rx="5" fill="#16A34A"/><text x="190" y="41" fill="#FFF" font-size="12" font-weight="bold" text-anchor="middle">G: 8bit</text>
          <rect x="252" y="18" width="94" height="36" rx="5" fill="#2563EB"/><text x="299" y="41" fill="#FFF" font-size="12" font-weight="bold" text-anchor="middle">B: 8bit</text>
        </svg>`,
        opts: ['1画素16bitで約6万色', '1画素8bitで256色のみ', '1画素24bitで1677万色', '1画素32bitで65536色'],
        ans: 2,
        exp: '8 + 8 + 8 = 24bit、色数は 256 × 256 × 256 = 16,777,216色（約1677万色）です。'
    },
    {
        title: 'Q5. コンピュータの五大装置の役割',
        text: '図のブロック構成において、命令を読み取って他の装置へ指示（制御信号）を出す装置の説明として正しいものはどれか。',
        svg: `<svg viewBox="0 0 380 68" width="100%" style="max-width:380px;" role="img" aria-label="Q5 五大装置">
          <rect x="18" y="14" width="66" height="38" rx="5" fill="#1E3A5F"/><text x="51" y="38" fill="#FFF" font-size="11" text-anchor="middle">入力</text>
          <rect x="94" y="14" width="66" height="38" rx="5" fill="#78350F" stroke="#FACC15"/><text x="127" y="38" fill="#FEF08A" font-size="11" text-anchor="middle">制御</text>
          <rect x="170" y="14" width="66" height="38" rx="5" fill="#4A044E"/><text x="203" y="38" fill="#F9A8D4" font-size="11" text-anchor="middle">演算</text>
          <rect x="246" y="14" width="66" height="38" rx="5" fill="#14532D"/><text x="279" y="38" fill="#86EFAC" font-size="11" text-anchor="middle">記憶</text>
          <rect x="322" y="14" width="44" height="38" rx="5" fill="#334155"/><text x="344" y="38" fill="#E2E8F0" font-size="10" text-anchor="middle">出力</text>
        </svg>`,
        opts: ['演算装置が命令を解釈して指示', '制御装置が命令を解釈して指示', '入力装置が命令を解釈して指示', '出力装置が命令を解釈して指示'],
        ans: 1,
        exp: '命令を解釈して各装置へ指示を出すのは「制御装置」、計算や比較を行うのは「演算装置」です。'
    },
    {
        title: 'Q6. アナログからデジタルへの変換順序',
        text: '図のように連続的な波を0と1のデータに変換する際の正しい工程順はどれか。',
        svg: `<svg viewBox="0 0 380 68" width="100%" style="max-width:380px;" role="img" aria-label="Q6 デジタル化手順">
          <path d="M 20 40 Q 45 10, 70 40 T 120 40" fill="none" stroke="#22D3EE" stroke-width="2.5"/>
          <text x="148" y="42" fill="#FACC15" font-size="14">→</text>
          <rect x="170" y="20" width="90" height="30" rx="5" fill="#1E3A5F"/><text x="215" y="39" fill="#FFF" font-size="11" text-anchor="middle">3段階処理</text>
          <text x="282" y="42" fill="#FACC15" font-size="14">→</text>
          <text x="330" y="40" fill="#86EFAC" font-size="13" font-family="Consolas" font-weight="bold" text-anchor="middle">010110</text>
        </svg>`,
        opts: ['量子化→標本化→符号化の順', '符号化→量子化→標本化の順', '標本化→量子化→符号化の順', '標本化→符号化→量子化の順'],
        ans: 2,
        exp: '①標本化（一定時間ごと切り出し）→②量子化（段階値へ丸め）→③符号化（2進数化）の順です。'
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
function renderQuiz() {
    const wrap = document.getElementById('quiz-list');
    if (!wrap) return;
    wrap.innerHTML = quizData.map((q, qi) => `
        <div class="quiz-card" id="qcard-${qi}">
            <div class="quiz-qtitle">${q.title}</div>
            <div class="quiz-qtext">${q.text}</div>
            <div class="quiz-visual">${q.svg}</div>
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
