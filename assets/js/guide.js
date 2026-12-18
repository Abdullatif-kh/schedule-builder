// الشرح المتحرك في الصفحة الرئيسية، يطلع للكل.
// بدون فيديو: كله عناصر وCSS في الصفحة نفسها (متصفح ومتجر كروم ونافذة الإضافة).
// خمس خطوات تتكرر: زر التثبيت ← متجر كروم ← أيقونة الإضافة ← بياناتك ← سحب المواد.
// الكاميرا تقرّب على كل خطوة، والمؤشر يتحرك لمكان الضغطة.
(function () {
    const root = document.getElementById('guide');
    if (!root) return;
    // الجوال والمتصفحات اللي ما تدعم الإضافة: ما فيه شرح
    if (document.documentElement.dataset.device && !document.documentElement.dataset.iuExtension) return;

    const stage = document.getElementById('gdStage');
    const world = document.getElementById('gdWorld');
    const cursor = document.getElementById('gdCursor');
    const rp = document.getElementById('gdRp');
    const dots = root.querySelectorAll('.gd-dot');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const WORLD_W = 1000;
    const WORLD_H = 640;
    const POPUP_VIEW = 571;   // طول الجزء الظاهر من النافذة الحقيقية
    const LAST = 5;
    const SAMPLE_ID = '400000000';
    const SAMPLE_PW = 'xxxxxxxx';

    let run = 0;      // يتغير كل ما بدأ تشغيل جديد، وهذا يوقف اللي قبله
    let beat = 1;
    let cam = { z: 1, x: WORLD_W / 2, y: WORLD_H / 2 };

    const el = id => document.getElementById(id);
    const wait = (ms, id) => new Promise(resolve => setTimeout(() => resolve(id === run), ms));
    const on = (name, yes) => stage.classList.toggle(name, yes);

    // ===== الكاميرا =====
    function camera(z, x, y) {
        const w = stage.clientWidth;
        if (!w) return;   // الشرح مخفي (نافذة صغيرة)، لا نحسب شي
        const k = w / WORLD_W;
        const s = k * z;
        const h = stage.clientHeight;
        let tx = w / 2 - s * x;
        let ty = h / 2 - s * y;
        tx = Math.min(0, Math.max(tx, w - s * WORLD_W));
        ty = Math.min(0, Math.max(ty, h - s * WORLD_H));
        world.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
        cursor.style.setProperty('--cw', (16 / s) + 'px');
        cam = { z, x, y };
    }

    // مكان نقطة داخل عنصر بإحداثيات العالم، مهما كانت الكاميرا
    function where(id, fx, fy) {
        const w = world.getBoundingClientRect();
        if (!w.width) return [WORLD_W / 2, WORLD_H / 2];
        const r = el(id).getBoundingClientRect();
        const f = WORLD_W / w.width;
        return [(r.left - w.left + r.width * fx) * f, (r.top - w.top + r.height * fy) * f];
    }

    function aim(id, fx = 0.6, fy = 0.62) {
        const [x, y] = where(id, fx, fy);
        cursor.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    }

    function park() {
        stage.classList.add('no-anim');
        cursor.style.transform = 'translate(' + WORLD_W * 0.85 + 'px,' + WORLD_H * 0.92 + 'px)';
        void cursor.offsetWidth;
        stage.classList.remove('no-anim');
    }

    function tap(id) {
        const target = el(id);
        cursor.classList.remove('click');
        void cursor.offsetWidth;
        cursor.classList.add('click');
        target.classList.add('pressed');
        setTimeout(() => target.classList.remove('pressed'), 200);
    }

    // أماكن الكاميرا لكل خطوة
    const view = {
        site: () => camera(1, WORLD_W / 2, WORLD_H / 2),
        store: () => { const [x, y] = where('gdAdd', 0.5, 0.5); camera(1.8, x, y + 40); },
        badge: () => { const [x, y] = where('gdIcon', 0.5, 0.5); camera(1.8, x - 90, y + 70); },
        popup: () => { const [x, y] = where('gdPop', 0.5, 0.5); camera(1.5, x - 12, y); }
    };

    function scrollPopup(px) {
        rp.style.setProperty('--sc', px);
    }

    function maxScroll() {
        return Math.max(0, rp.offsetHeight - POPUP_VIEW);
    }

    // النافذة الحقيقية تصغر مع محتواها، فنفس الشي هنا
    function fitPopup() {
        el('gdPop').style.setProperty('--ph', (Math.min(POPUP_VIEW, rp.offsetHeight) * 0.692) + 'px');
    }

    // ===== حالة المشهد =====
    // كل شي صار قبل الخطوة n
    function before(n) {
        stage.dataset.page = n >= 2 ? '2' : '1';
        stage.dataset.view = n >= 5 ? 'main' : 'form';
        on('is-added', n >= 3);
        on('popup-open', n >= 4);
        el('gdId').value = n >= 5 ? SAMPLE_ID : '';
        el('gdPw').value = n >= 5 ? SAMPLE_PW : '';
        el('gdConsent').checked = n >= 5;
        ['gdId', 'gdPw'].forEach(id => el(id).classList.remove('is-focus'));
        el('gdScrape').classList.remove('is-hint');
        scrollPopup(0);
        fitPopup();
    }

    async function typeInto(id, text, run_id, step) {
        const input = el(id);
        input.classList.add('is-focus');
        for (const ch of text) {
            input.value += ch;
            if (!await wait(step, run_id)) return false;
        }
        input.classList.remove('is-focus');
        return true;
    }

    const steps = {
        1: async id => {
            view.site();
            if (!await wait(700, id)) return false;
            aim('gdLanding');
            if (!await wait(1400, id)) return false;
            tap('gdLanding');
            return wait(800, id);
        },
        2: async id => {
            view.store();
            aim('gdAdd');
            if (!await wait(1800, id)) return false;
            tap('gdAdd');
            on('is-added', true);
            if (!await wait(900, id)) return false;
            view.badge();
            return wait(2200, id);
        },
        3: async id => {
            view.badge();
            aim('gdIcon', 0.5, 0.5);
            if (!await wait(1300, id)) return false;
            tap('gdIcon');
            on('popup-open', true);
            if (!await wait(500, id)) return false;
            view.popup();
            return wait(1500, id);
        },
        4: async id => {
            view.popup();
            aim('gdId', 0.45, 0.5);
            if (!await wait(1200, id)) return false;
            if (!await typeInto('gdId', SAMPLE_ID, id, 95)) return false;
            aim('gdPw', 0.45, 0.5);
            if (!await wait(900, id)) return false;
            if (!await typeInto('gdPw', SAMPLE_PW, id, 95)) return false;
            scrollPopup(maxScroll());
            if (!await wait(1100, id)) return false;
            aim('gdConsent', 0.5, 0.5);
            if (!await wait(1000, id)) return false;
            tap('gdConsent');
            el('gdConsent').checked = true;
            if (!await wait(800, id)) return false;
            aim('gdSave', 0.5, 0.55);
            if (!await wait(1000, id)) return false;
            tap('gdSave');
            return wait(700, id);
        },
        5: async id => {
            view.popup();
            if (!await wait(1100, id)) return false;
            el('gdScrape').classList.add('is-hint');
            aim('gdScrape', 0.6, 0.5);
            if (!await wait(1300, id)) return false;
            tap('gdScrape');
            return wait(3000, id);
        }
    };

    async function play(from) {
        const id = ++run;
        let n = from;
        stage.classList.remove('is-static', 'is-resetting');
        stage.classList.add('no-anim');
        before(n);
        camera(1, WORLD_W / 2, WORLD_H / 2);
        park();
        void world.offsetWidth;
        stage.classList.remove('no-anim');
        while (id === run) {
            beat = n;
            root.dataset.beat = n;
            if (n > from || n === 1) before(n);
            if (!await steps[n](id)) return;
            if (n === LAST) {
                on('is-resetting', true);
                if (!await wait(450, id)) return;
                stage.classList.add('no-anim');
                n = 1;
                before(1);
                camera(1, WORLD_W / 2, WORLD_H / 2);
                park();
                void world.offsetWidth;
                stage.classList.remove('no-anim');
                on('is-resetting', false);
            } else {
                n++;
            }
        }
    }

    // لمن المتصفح مضبوط على «تقليل الحركة»: صورة ثابتة لكل خطوة، تتبدل بالنقاط
    function show(n) {
        run++;
        beat = n;
        root.dataset.beat = n;
        stage.classList.add('is-static', 'no-anim');
        stage.dataset.page = n >= 2 ? '2' : '1';
        stage.dataset.view = n >= 5 ? 'main' : 'form';
        on('is-added', n >= 2);
        on('popup-open', n >= 3);
        const filled = n >= 4;
        el('gdId').value = filled ? SAMPLE_ID : '';
        el('gdPw').value = filled ? SAMPLE_PW : '';
        el('gdConsent').checked = filled;
        scrollPopup(n === 4 ? maxScroll() : 0);
        el('gdScrape').classList.toggle('is-hint', n === 5);
        fitPopup();
        if (n === 1) view.site();
        else if (n === 2) view.badge();
        else view.popup();
        void world.offsetWidth;
        stage.classList.remove('no-anim');
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const n = Number(dot.dataset.beat);
            if (still) show(n);
            else play(n);
        });
    });

    // لما النافذة تصغر والشرح ينخفي نوقف الحركة، ولما يرجع نكمل من الخطوة اللي كنا فيها
    let hidden = !stage.clientWidth;

    document.addEventListener('visibilitychange', () => {
        if (still || hidden) return;
        if (document.hidden) run++;
        else play(beat);
    });

    new ResizeObserver(() => {
        if (!stage.clientWidth) {
            hidden = true;
            run++;
            return;
        }
        if (hidden) {
            hidden = false;
            if (still) show(beat);
            else play(beat);
            return;
        }
        stage.classList.add('no-anim');
        camera(cam.z, cam.x, cam.y);
        void world.offsetWidth;
        stage.classList.remove('no-anim');
    }).observe(stage);

    if (hidden) return;
    if (still) show(1);
    else play(1);
})();
