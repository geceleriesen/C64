(function () {
    // A. Yon tuslari ve Space ile sayfa kaymasini engelle
    window.addEventListener('keydown', function (e) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
    }, { passive: false });

    // B. Modern HD Neon UI, Yatay Ekran Uyarisi & Ses Kontrol Stili
    const style = document.createElement('style');
    style.textContent = `
        body {
            background: radial-gradient(circle at 50% 0%, #161b33 0%, #05060b 75%) !important;
        }
        canvas {
            filter: contrast(1.12) saturate(1.28) brightness(1.04) !important;
            box-shadow: 0 0 65px rgba(56, 189, 248, 0.32), inset 0 0 24px rgba(0, 0, 0, 0.65) !important;
            border-radius: 16px !important;
        }
        .hud {
            background: rgba(15, 23, 42, 0.78);
            backdrop-filter: blur(8px);
            padding: 10px 18px;
            border-radius: 12px;
            border: 1px solid rgba(148, 163, 184, 0.22);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.45);
        }
        #rotate-hint {
            display: none;
            position: fixed;
            top: 66px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 9998;
            background: rgba(15, 23, 42, 0.92);
            border: 1px solid #facc15;
            color: #fef08a;
            padding: 8px 16px;
            border-radius: 999px;
            font-size: 0.85rem;
            font-weight: 800;
            box-shadow: 0 0 20px rgba(250, 204, 21, 0.35);
            white-space: nowrap;
            align-items: center;
            gap: 8px;
        }
        @media (pointer: coarse) and (orientation: portrait) {
            #rotate-hint { display: flex; }
        }
    `;
    document.head.appendChild(style);

    // C. Mobil Dikey Ekran Icin Kapatilabilir Yatay Tutma Ipucu
    const hint = document.createElement('div');
    hint.id = 'rotate-hint';
    hint.innerHTML = '<span>📱 Daha geniş ekran için telefonu yan çevirin</span><button onclick="this.parentElement.remove()" style="background:none;border:none;color:#94a3b8;font-weight:900;cursor:pointer;margin-left:4px;">✕</button>';
    document.body.appendChild(hint);

    // D. Canli Canvas Uzerine Modern Atmosferik Isik & Vignette Katmani
    const canvas = document.getElementById('c');
    if (canvas && canvas.getContext) {
        const ctx = canvas.getContext('2d');
        const motes = Array.from({ length: 28 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: 1 + Math.random() * 2.2,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -0.2 - Math.random() * 0.5,
            a: 0.15 + Math.random() * 0.25
        }));

        const origRAF = window.requestAnimationFrame;
        window.requestAnimationFrame = function (cb) {
            return origRAF.call(window, function (ts) {
                cb(ts);
                ctx.save();
                motes.forEach(m => {
                    m.x = (m.x + m.vx + canvas.width) % canvas.width;
                    m.y = (m.y + m.vy + canvas.height) % canvas.height;
                    ctx.fillStyle = `rgba(186, 230, 253, ${m.a})`;
                    ctx.beginPath();
                    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                    ctx.fill();
                });
                const vig = ctx.createRadialGradient(
                    canvas.width / 2, canvas.height / 2, canvas.height * 0.42,
                    canvas.width / 2, canvas.height / 2, canvas.width * 0.62
                );
                vig.addColorStop(0, 'transparent');
                vig.addColorStop(1, 'rgba(2, 4, 10, 0.42)');
                ctx.fillStyle = vig;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.restore();
            });
        };
    }

    // E. Evrensel Ses Ac/Kapa Kontrolu (Web Audio API uzerinden tum oyunlarda calisir)
    let isMuted = localStorage.getItem('arcade_muted') === '1';
    const origConnect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest) {
        if (isMuted && dest && dest.context && dest === dest.context.destination) {
            return dest;
        }
        return origConnect.apply(this, arguments);
    };

    const hudEl = document.querySelector('.hud');
    if (hudEl && !document.getElementById('global-mute-btn')) {
        const muteBtn = document.createElement('button');
        muteBtn.id = 'global-mute-btn';
        muteBtn.className = 'btn';
        muteBtn.style.marginLeft = '8px';
        muteBtn.textContent = isMuted ? '🔇 SES KAPALI' : '🔊 SES AÇIK';
        muteBtn.onclick = function () {
            isMuted = !isMuted;
            localStorage.setItem('arcade_muted', isMuted ? '1' : '0');
            muteBtn.textContent = isMuted ? '🔇 SES KAPALI' : '🔊 SES AÇIK';
            if (typeof audioCtx !== 'undefined' && audioCtx) {
                isMuted ? audioCtx.suspend() : audioCtx.resume();
            }
            if (typeof sid !== 'undefined' && sid) {
                isMuted ? sid.suspend() : sid.resume();
            }
        };
        hudEl.appendChild(muteBtn);
    }

    // F. Otomatik Rekor (High Score) Takibi
    const pageKey = 'hs_' + window.location.pathname.replace(/\W+/g, '_');
    let bestScore = parseInt(localStorage.getItem(pageKey) || '0', 10);
    const stageEl = document.getElementById('stage-info');

    if (stageEl && !document.getElementById('hs-badge')) {
        const badge = document.createElement('span');
        badge.id = 'hs-badge';
        badge.style.cssText = 'margin-left:14px;color:#facc15;font-weight:900;text-shadow:0 0 10px rgba(250,204,21,0.5);';
        badge.textContent = ' | REKOR: ' + bestScore;
        stageEl.parentNode.insertBefore(badge, stageEl.nextSibling);

        setInterval(function () {
            const m = stageEl.textContent.match(/(?:SKOR|GALİBİYET):\s*(\d+)/i);
            if (m) {
                const cur = parseInt(m[1], 10);
                if (cur > bestScore) {
                    bestScore = cur;
                    localStorage.setItem(pageKey, String(bestScore));
                }
                badge.textContent = ' | REKOR: ' + bestScore;
            }
        }, 350);
    }

    // G. Evrensel Mobil / Tablet Dokunmatik Kontrolcu + Hafif Titresim (Haptic)
    if (('ontouchstart' in window || navigator.maxTouchPoints > 0) && !document.getElementById('mobile-pad')) {
        const pad = document.createElement('div');
        pad.id = 'mobile-pad';
        pad.style.cssText = 'display:flex;position:fixed;bottom:14px;left:14px;right:14px;justify-content:space-between;z-index:999;pointer-events:none;';
        pad.innerHTML = `
            <div style="display:flex;gap:10px;pointer-events:auto;">
                <button data-code="ArrowLeft" style="width:56px;height:56px;border-radius:50%;background:rgba(15,23,42,0.88);border:2px solid #38bdf8;color:#fff;font-size:1.2rem;font-weight:900;">◀</button>
                <button data-code="ArrowRight" style="width:56px;height:56px;border-radius:50%;background:rgba(15,23,42,0.88);border:2px solid #38bdf8;color:#fff;font-size:1.2rem;font-weight:900;">▶</button>
                <button data-code="ArrowUp" style="width:56px;height:56px;border-radius:50%;background:rgba(15,23,42,0.88);border:2px solid #38bdf8;color:#fff;font-size:1.2rem;font-weight:900;">▲</button>
                <button data-code="ArrowDown" style="width:56px;height:56px;border-radius:50%;background:rgba(15,23,42,0.88);border:2px solid #38bdf8;color:#fff;font-size:1.2rem;font-weight:900;">▼</button>
            </div>
            <div style="display:flex;gap:10px;pointer-events:auto;">
                <button data-code="KeyZ" style="width:56px;height:56px;border-radius:50%;background:rgba(244,63,94,0.88);border:2px solid #fff;color:#fff;font-weight:900;">Z</button>
                <button data-code="KeyX" style="width:56px;height:56px;border-radius:50%;background:rgba(34,197,94,0.88);border:2px solid #fff;color:#fff;font-weight:900;">X</button>
                <button data-code="Space" style="width:62px;height:56px;border-radius:14px;background:rgba(168,85,247,0.88);border:2px solid #fff;color:#fff;font-weight:900;">SP</button>
            </div>
        `;
        document.body.appendChild(pad);
        pad.querySelectorAll('button').forEach(btn => {
            const code = btn.getAttribute('data-code');
            btn.addEventListener('pointerdown', e => {
                e.preventDefault();
                if (navigator.vibrate) navigator.vibrate(14);
                if (window.keys) window.keys[code] = true;
                window.dispatchEvent(new KeyboardEvent('keydown', { code }));
            });
            btn.addEventListener('pointerup', e => {
                e.preventDefault();
                if (window.keys) window.keys[code] = false;
                window.dispatchEvent(new KeyboardEvent('keyup', { code }));
            });
        });
    }
})();
