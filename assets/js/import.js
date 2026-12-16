// Bringing courses in without the extension.
//
// A website cannot read the university's pages, but the student's own browser
// can: iuImport() becomes a bookmark the student presses while the portal is
// open. It reads the table on that page and opens this site with the result in
// the address (after #, which is never sent to any server).

// Serialised with toString(), so it must not use anything from outside itself.
function iuImport(site) {
    var DAYS = { 1: 'الأحد', 2: 'الاثنين', 3: 'الثلاثاء', 4: 'الأربعاء', 5: 'الخميس', 6: 'الجمعة', 7: 'السبت' };
    function clean(t) { return (t || '').replace(/\s+/g, ' ').trim(); }
    function parseTime(text) {
        var m = (text || '').match(/(\d{1,2}):(\d{2})\s*(ص|م)\s*-\s*(\d{1,2}):(\d{2})\s*(ص|م)/);
        if (!m) return null;
        function to24(h, min, p) {
            var n = parseInt(h, 10) % 12;
            if (p === 'م') n += 12;
            return (n < 10 ? '0' : '') + n + ':' + min;
        }
        return { startTime: to24(m[1], m[2], m[3]), endTime: to24(m[4], m[5], m[6]) };
    }
    function sessions(raw) {
        var out = [];
        (raw || '').split('@n').forEach(function (chunk) {
            var parts = chunk.split('@r'), head = parts[0].split('@t');
            var days = (head[0] || '').match(/[1-7]/g) || [], time = parseTime(head[1]);
            if (!time) return;
            days.forEach(function (d) {
                out.push({ day: Number(d), dayName: DAYS[d], startTime: time.startTime, endTime: time.endTime, room: clean(parts[1]) || 'غير محدد' });
            });
        });
        return out;
    }
    function cells(row) {
        return Array.prototype.filter.call(row.children, function (el) { return el.tagName === 'TD'; });
    }

    var payload = null;
    var offered = document.getElementById('myForm:offeredCoursesTable');
    var registered = document.querySelector('table[id$="studScheduleTable"]');

    if (offered) {
        var courses = [], seen = {};
        Array.prototype.forEach.call(offered.querySelectorAll('tr'), function (row) {
            if (row.querySelector('table')) return;
            var c = cells(row);
            if (c.length < 6) return;
            function text(i) { return clean(c[i] && c[i].textContent); }
            var id = text(2), key = text(0) + '_' + id;
            if (!/^\d{3,6}$/.test(id) || seen[key]) return;
            seen[key] = true;
            var link = row.querySelector('a[onclick*="showToolTip"]');
            var m = link && link.getAttribute('onclick').match(/showToolTip\s*\(\s*event\s*,\s*'(\d+)'/);
            function hidden(name) {
                var el = m && document.getElementById('myForm:offeredCoursesTable:' + m[1] + ':' + name);
                return el ? clean(el.value) : '';
            }
            courses.push({
                code: text(0), name: text(1), sectionId: id,
                type: text(3) || 'غير محدد', creditHours: text(4) || 'غير محدد', status: text(5) || 'غير محدد',
                instructor: hidden('instructor') || 'غير محدد',
                schedule: { sessions: sessions(hidden('section')) }
            });
        });
        if (!courses.length) { alert('ما لقيت مواد في هذي الصفحة.'); return; }
        payload = { kind: 'offered', data: { courses: courses, generatedAt: new Date().toISOString(), generatedBy: 'iu-bookmark' } };
    } else if (registered) {
        var list = [];
        Array.prototype.forEach.call(registered.querySelectorAll('tr'), function (row) {
            var c = cells(row);
            if (c.length < 8) return;
            var id = clean(c[3].textContent);
            if (/^\d{3,6}$/.test(id)) list.push({ code: clean(c[0].textContent), sectionId: id });
        });
        if (!list.length) { alert('ما لقيت شعب مسجلة في هذي الصفحة.'); return; }
        payload = { kind: 'registered', list: list };
    } else {
        alert('افتح صفحة «المقررات المطروحة وفق الخطة» أو «المقررات المسجلة»، وبعدين اضغط الزر.');
        return;
    }

    var url = site + '#import=' + encodeURIComponent(JSON.stringify(payload));
    if (!window.open(url, '_blank')) location.href = url;
}

(function () {
    const site = new URL('schedule-builder.html', location.href.split('#')[0].split('?')[0]).href;
    const href = 'javascript:' + encodeURIComponent('(' + iuImport.toString() + ')(' + JSON.stringify(site) + ')');

    let modal = null;

    function build() {
        modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'importModal';
        modal.innerHTML = `
            <div class="modal-overlay" data-close></div>
            <div class="modal-content glass-card import-box" role="dialog" aria-modal="true">
                <div class="modal-header">
                    <h3 class="modal-title"></h3>
                    <button type="button" class="modal-close" data-close>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                </div>
                <div class="modal-body">
                    <ol class="instructions-list">
                        <li data-step="1"></li>
                        <li data-step="2"></li>
                        <li data-step="3"></li>
                        <li data-step="4"></li>
                    </ol>
                    <div class="import-actions">
                        <a class="btn btn-primary import-bookmark"></a>
                        <button type="button" class="btn btn-secondary" data-copy></button>
                        <a class="btn btn-secondary" data-portal href="https://eservices.iu.edu.sa/Dashboard" target="_blank" rel="noopener"></a>
                    </div>
                </div>
            </div>`;
        document.body.appendChild(modal);

        const bookmark = modal.querySelector('.import-bookmark');
        bookmark.setAttribute('href', href);
        bookmark.addEventListener('click', event => event.preventDefault());

        modal.addEventListener('click', async event => {
            if (event.target.closest('[data-close]')) modal.classList.remove('active');
            const copy = event.target.closest('[data-copy]');
            if (copy) {
                try {
                    await navigator.clipboard.writeText(href);
                    copy.textContent = t('تم النسخ');
                } catch (e) {
                    window.prompt(t('انسخ هذا الرابط'), href);
                }
            }
        });
    }

    function fill() {
        const set = (selector, text) => { modal.querySelector(selector).textContent = t(text); };
        set('.modal-title', 'استخدام الأداة بدون إضافة');
        set('[data-step="1"]', 'اضغط Ctrl + Shift + B عشان يطلع لك شريط المفضلة في المتصفح.');
        set('[data-step="2"]', 'اسحب الزر الأزرق اللي تحت وحطه في شريط المفضلة. تسويها مرة وحدة بس.');
        set('[data-step="3"]', 'ادخل موقع الجامعة وافتح «المقررات المطروحة وفق الخطة»، واضغط الزر من المفضلة. يفتح لك منظم الجدول وموادك فيه.');
        set('[data-step="4"]', 'وإذا تبي شعبك المسجلة، افتح «المقررات المسجلة» واضغط نفس الزر.');
        set('.import-bookmark', 'سحب موادي');
        set('[data-copy]', 'نسخ رابط الزر');
        set('[data-portal]', 'فتح موقع الجامعة');
    }

    window.openImportHelp = function () {
        if (!modal) build();
        fill();
        modal.classList.add('active');
    };

    document.addEventListener('click', event => {
        if (event.target.closest('[data-open-import]')) window.openImportHelp();
    });
})();
