// معرض صور الأداة لصفحة الجوال: يتقلب باللمس، ولحاله كل ثواني إذا ما لمسه أحد.
(function () {
    const gallery = document.getElementById('gallery');
    const root = document.documentElement;
    if (!gallery || !root.dataset.device || root.dataset.iuExtension) return;

    const track = document.getElementById('lgTrack');
    const slides = Array.from(track.children);
    const dots = Array.from(gallery.querySelectorAll('.lg-dot'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const EVERY = 3200;       // كل كم ثانية يقلب لحاله
    const IDLE = 7000;        // بعد ما يلمسه أحد، نصبر كذا قبل ما نرجع نقلب

    let index = 0;
    let pausedUntil = 0;
    let visible = true;

    // في العربي يبدأ التمرير من اليمين وقيمته سالبة
    const sign = () => (getComputedStyle(track).direction === 'rtl' ? -1 : 1);
    const width = () => track.clientWidth;

    function mark() {
        dots.forEach((dot, i) => dot.classList.toggle('on', i === index));
    }

    function go(i, smooth) {
        index = (i + slides.length) % slides.length;
        track.scrollTo({ left: sign() * index * width(), behavior: smooth && !reduce ? 'smooth' : 'auto' });
        mark();
    }

    // لما يمرر بإصبعه نعرف أي صورة صارت قدامه
    let settle = 0;
    track.addEventListener('scroll', () => {
        clearTimeout(settle);
        settle = setTimeout(() => {
            const w = width();
            if (!w) return;
            index = Math.max(0, Math.min(slides.length - 1, Math.round(Math.abs(track.scrollLeft) / w)));
            mark();
        }, 90);
    }, { passive: true });

    const touched = () => { pausedUntil = Date.now() + IDLE; };
    ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(name => {
        gallery.addEventListener(name, touched, { passive: true });
    });

    dots.forEach((dot, i) => dot.addEventListener('click', () => { touched(); go(i, true); }));
    const prev = gallery.querySelector('.lg-prev');
    const next = gallery.querySelector('.lg-next');
    if (prev) prev.addEventListener('click', () => { touched(); go(index - 1, true); });
    if (next) next.addEventListener('click', () => { touched(); go(index + 1, true); });

    // يقلب لحاله بس وهو ظاهر على الشاشة والتبويب مفتوح
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { threshold: 0.4 }).observe(gallery);
    }

    if (!reduce) {
        setInterval(() => {
            if (!visible || document.hidden || Date.now() < pausedUntil) return;
            go(index + 1, true);
        }, EVERY);
    }

    window.addEventListener('resize', () => go(index, false));
    mark();
})();
