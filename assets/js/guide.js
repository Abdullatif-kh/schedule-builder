// الشرح المتحرك في الصفحة الرئيسية، يطلع بس لمن ما تكون الإضافة مثبتة.
// بدون فيديو: كله عناصر وCSS في الصفحة نفسها، فما فيه شي يتحمل ولا يثقل.
// خمس خطوات تتكرر: زر التثبيت ← متجر كروم ← أيقونة الإضافة ← بياناتك ← سحب المواد.
(function () {
    const root = document.getElementById('guide');
    if (!root || document.documentElement.dataset.iuExtension) return;

    const stage = document.getElementById('gdStage');
    const cursor = document.getElementById('gdCursor');
    const dots = root.querySelectorAll('.gd-dot');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const LAST = 5;

    let run = 0;      // يتغير كل ما بدأ تشغيل جديد، وهذا يوقف اللي قبله
    let beat = 1;

    const el = id => document.getElementById(id);
    const wait = (ms, id) => new Promise(resolve => setTimeout(() => resolve(id === run), ms));
    const on = (name, yes) => stage.classList.toggle(name, yes);

    // المؤشر يروح لنقطة داخل العنصر، محسوبة من مكانه الحالي في الشاشة
    function aim(id) {
        const s = stage.getBoundingClientRect();
        const r = el(id).getBoundingClientRect();
        cursor.style.transform = 'translate(' + (r.left - s.left + r.width * 0.6) + 'px,' + (r.top - s.top + r.height * 0.62) + 'px)';
    }

    // يوقف المؤشر برا الشاشة بدون حركة
    function park() {
        const s = stage.getBoundingClientRect();
        cursor.style.transition = 'none';
        cursor.style.transform = 'translate(' + s.width * 0.86 + 'px,' + s.height * 0.94 + 'px)';
        void cursor.offsetWidth;
        cursor.style.transition = '';
    }

    function tap(id) {
        const target = el(id);
        cursor.classList.remove('click');
        void cursor.offsetWidth;
        cursor.classList.add('click');
        target.classList.add('pressed');
        setTimeout(() => target.classList.remove('pressed'), 180);
    }

    // كل شي صار قبل الخطوة n
    function before(n) {
        stage.dataset.page = n >= 2 ? '2' : '1';
        stage.dataset.view = n >= 5 ? 'main' : 'form';
        on('is-added', n >= 3);
        on('popup-open', n >= 4);
        on('typed-id', n >= 5);
        on('typed-pw', n >= 5);
        on('consented', n >= 5);
        on('typing-id', false);
        on('typing-pw', false);
    }

    const steps = {
        1: async id => {
            aim('gdLanding');
            if (!await wait(1100, id)) return false;
            tap('gdLanding');
            return wait(800, id);
        },
        2: async id => {
            aim('gdAdd');
            if (!await wait(1200, id)) return false;
            tap('gdAdd');
            on('is-added', true);
            return wait(1300, id);
        },
        3: async id => {
            aim('gdIcon');
            if (!await wait(1100, id)) return false;
            tap('gdIcon');
            on('popup-open', true);
            return wait(1200, id);
        },
        4: async id => {
            aim('gdIdBox');
            if (!await wait(1000, id)) return false;
            on('typing-id', true);
            if (!await wait(1400, id)) return false;
            aim('gdPwBox');
            if (!await wait(1000, id)) return false;
            on('typing-pw', true);
            if (!await wait(1300, id)) return false;
            aim('gdConsent');
            if (!await wait(1000, id)) return false;
            tap('gdConsent');
            on('consented', true);
            if (!await wait(800, id)) return false;
            aim('gdSave');
            if (!await wait(1000, id)) return false;
            tap('gdSave');
            return wait(600, id);
        },
        5: async id => {
            aim('gdScrape');
            if (!await wait(1200, id)) return false;
            tap('gdScrape');
            return wait(2800, id);
        }
    };

    async function play(from) {
        const id = ++run;
        let n = from;
        park();
        while (id === run) {
            beat = n;
            root.dataset.beat = n;
            before(n);
            if (!await steps[n](id)) return;
            if (n === LAST) {
                on('is-resetting', true);
                if (!await wait(450, id)) return;
                n = 1;
                before(1);
                park();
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
        stage.classList.add('is-static');
        stage.dataset.page = n >= 2 ? '2' : '1';
        stage.dataset.view = n >= 5 ? 'main' : 'form';
        on('is-added', n >= 2);
        on('popup-open', n >= 3);
        on('typed-id', n >= 4);
        on('typed-pw', n >= 4);
        on('consented', n >= 4);
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const n = Number(dot.dataset.beat);
            if (still) show(n);
            else play(n);
        });
    });

    document.addEventListener('visibilitychange', () => {
        if (still) return;
        if (document.hidden) run++;
        else play(beat);
    });

    if (still) show(1);
    else play(1);
})();
