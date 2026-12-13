(function () {
    if (window.__SALON_ENGINE_V1__) return;
    window.__SALON_ENGINE_V1__ = true;

    window.addEventListener('keydown', function (e) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
    }, { passive: false });

    const style = document.createElement('style');
    style.textContent = `
        body {
            background: radial-gradient(circle at 50% 0%, #17203a 0%, #05070e 78%) !important;
        }
        canvas {
            filter: contrast(1.1) saturate(1.22) !important;
            box-shadow: 0 0 55px rgba(56, 189, 248, 0.25) !important;
            border-radius: 14px !important;
        }
        .hud {
            background: rgba(15, 23, 42, 0.85) !important;
            backdrop-filter: blur(8px);
            padding: 10px 16px !important;
            border-radius: 12px !important;
            border: 1px solid rgba(148, 163, 184, 0.25) !important;
        }
    `;
    document.head.appendChild(style);

    const canvas = document.getElementById('c');
    if (canvas && canvas.getContext) {
        const ctx = canvas.getContext('2d');
        const origRAF = window.requestAnimationFrame;
        let frame = 0;

        window.requestAnimationFrame = function (cb) {
            return origRAF.call(window, function (ts) {
                cb(ts);
                frame++;
                ctx.save();
                // Hafif derinlik kararmasi
                const vig = ctx.createRadialGradient(
                    canvas.width * 0.5, canvas.height * 0.5, canvas.height * 0.44,
                    canvas.width * 0.5, canvas.height * 0.5, canvas.width * 0.65
                );
                vig.addColorStop(0, 'transparent');
                vig.addColorStop(1, 'rgba(2, 4, 10, 0.35)');
                ctx.fillStyle = vig;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.restore();
            });
        };
    }

    // Rekor kaydi
    const key = 'salon_best_' + window.location.pathname.replace(/\W+/g, '_');
    let best = parseInt(localStorage.getItem(key) || '0', 10);
    const stageInfo = document.getElementById('stage-info');
    if (stageInfo && !document.getElementById('salon-best-badge')) {
        const badge = document.createElement('span');
        badge.id = 'salon-best-badge';
        badge.style.cssText = 'margin-left:12px;color:#facc15;font-weight:900;';
        badge.textContent = ' | REKOR: ' + best;
        stageInfo.parentNode.insertBefore(badge, stageInfo.nextSibling);

        setInterval(function () {
            const m = stageInfo.textContent.match(/(?:SKOR|GALİBİYET):\s*(\d+)/i);
            if (m) {
                const v = parseInt(m[1], 10);
                if (v > best) {
                    best = v;
                    localStorage.setItem(key, String(best));
                }
                badge.textContent = ' | REKOR: ' + best;
            }
        }, 350);
    }
})();