// سكربت سحب المواد من موقع الجامعة
//
// يشتغل في Console صفحة «المقررات المطروحة وفق الخطة» أو «المقررات المسجلة»،
// ويحفظ ملف JSON ترفعه في منظم الجدول. ما يضغط على أي شيء في الصفحة: الصفحة
// نفسها تحمل المحاضر والأوقات في حقول مخفية، فيقراها مباشرة (نفس طريقة الإضافة).
(function () {
    'use strict';

    const DAYS = { 1: 'الأحد', 2: 'الاثنين', 3: 'الثلاثاء', 4: 'الأربعاء', 5: 'الخميس', 6: 'الجمعة', 7: 'السبت' };
    const UNKNOWN = 'غير محدد';
    const BY_ARRANGEMENT = 'بالإتفاق';

    const clean = text => (text || '').replace(/\s+/g, ' ').trim();

    function parseTime(text) {
        const m = (text || '').match(/(\d{1,2}):(\d{2})\s*(ص|م)\s*-\s*(\d{1,2}):(\d{2})\s*(ص|م)/);
        if (!m) return null;
        const to24 = (hour, minute, period) => {
            let h = parseInt(hour, 10) % 12;
            if (period === 'م') h += 12;
            return String(h).padStart(2, '0') + ':' + minute;
        };
        return { startTime: to24(m[1], m[2], m[3]), endTime: to24(m[4], m[5], m[6]) };
    }

    function cleanRoom(text) {
        const room = clean(text);
        return !room || /^[-–—.\s]*$/.test(room) || /^(لم\s+[يت]حدد|غير\s+محدد)/.test(room) ? UNKNOWN : room;
    }

    // الشعبة لها جلسة لكل يوم. إذا ناقص يوم أو وقت تنحفظ في incomplete بدل ما تنحذف،
    // والمواد بدون أي موعد (مشروع التخرج مثلاً) تنعلّم «بالاتفاق».
    function buildSchedule(meetings) {
        const sessions = [];
        const incomplete = [];
        for (const { daysText, timeText, roomText } of meetings) {
            const days = (daysText || '').match(/[1-7]/g) || [];
            const time = parseTime(timeText);
            const room = cleanRoom(roomText);
            if (days.length && time) {
                for (const day of days) {
                    sessions.push({ day: Number(day), dayName: DAYS[day], ...time, room });
                }
            } else if (days.length || time || clean(timeText) || room !== UNKNOWN) {
                incomplete.push({
                    days: days.map(day => DAYS[day]),
                    startTime: time ? time.startTime : null,
                    endTime: time ? time.endTime : null,
                    room,
                    ...(!time && clean(timeText) ? { timeText: clean(timeText) } : {})
                });
            }
        }
        if (incomplete.length) return { status: 'incomplete', sessions, incomplete };
        if (sessions.length) return { status: 'scheduled', sessions };
        return { status: 'by_arrangement', note: BY_ARRANGEMENT, sessions };
    }

    // "3 4 @t 08:00 ص - 08:50 ص @r 207 @n 5 @t 01:00 م - 01:50 م @r 203"
    function parseSchedule(raw) {
        return buildSchedule((raw || '').split('@n').map(chunk => {
            const [head, roomText = ''] = chunk.split('@r');
            const [daysText, timeText = ''] = head.split('@t');
            return { daysText, timeText, roomText };
        }));
    }

    function readOffered(table) {
        const courses = [];
        const seen = new Set();
        for (const row of table.querySelectorAll('tr')) {
            if (row.querySelector('table')) continue;
            const cells = [...row.children].filter(el => el.tagName === 'TD');
            if (cells.length < 6) continue;
            const text = i => clean(cells[i] && cells[i].textContent);
            const sectionId = text(2);
            if (!/^\d{3,6}$/.test(sectionId)) continue;
            const key = text(0) + '_' + sectionId;
            if (seen.has(key)) continue;
            seen.add(key);

            const link = row.querySelector('a[onclick*="showToolTip"]');
            const match = link && link.getAttribute('onclick').match(/showToolTip\s*\(\s*event\s*,\s*'(\d+)'/);
            const hidden = name => {
                const el = match && document.getElementById('myForm:offeredCoursesTable:' + match[1] + ':' + name);
                return el ? clean(el.value) : '';
            };

            courses.push({
                index: courses.length,
                code: text(0),
                name: text(1),
                sectionId,
                type: text(3) || UNKNOWN,
                creditHours: text(4) || UNKNOWN,
                status: text(5) || UNKNOWN,
                instructor: hidden('instructor') || UNKNOWN,
                schedule: parseSchedule(hidden('section'))
            });
        }
        return courses;
    }

    function readRegistered(table) {
        const list = [];
        for (const row of table.querySelectorAll('tr')) {
            const cells = [...row.children].filter(el => el.tagName === 'TD');
            if (cells.length < 8) continue;
            const sectionId = clean(cells[3].textContent);
            if (/^\d{3,6}$/.test(sectionId)) list.push({ code: clean(cells[0].textContent), sectionId });
        }
        return list;
    }

    function save(data, name) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = name + '_' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    const offeredTable = document.getElementById('myForm:offeredCoursesTable');
    const registeredTable = document.querySelector('table[id$="studScheduleTable"]');

    if (offeredTable) {
        const courses = readOffered(offeredTable);
        if (!courses.length) {
            alert('ما لقيت مواد في هذي الصفحة.');
            return;
        }
        const byStatus = {};
        for (const c of courses) byStatus[c.status] = (byStatus[c.status] || 0) + 1;
        save({
            courses,
            dayMapping: DAYS,
            summary: {
                totalSessions: courses.reduce((n, c) => n + c.schedule.sessions.length, 0),
                sectionsWithSchedule: courses.filter(c => c.schedule.sessions.length).length,
                sectionsByArrangement: courses.filter(c => c.schedule.status === 'by_arrangement').length,
                sectionsIncomplete: courses.filter(c => c.schedule.status === 'incomplete').length,
                sectionsByStatus: byStatus
            },
            generatedBy: 'iu-script',
            generatedAt: new Date().toISOString(),
            partial: false
        }, 'islamic_university_courses');
        console.log('تم استخراج ' + courses.length + ' شعبة وحفظها في ملف. ارفعه في منظم الجدول.');
        alert('تم استخراج ' + courses.length + ' شعبة. انحفظ لك ملف JSON، ارفعه في منظم الجدول.');
    } else if (registeredTable) {
        const list = readRegistered(registeredTable);
        if (!list.length) {
            alert('ما لقيت شعب مسجلة في هذي الصفحة.');
            return;
        }
        save({
            registered: list,
            generatedBy: 'iu-script',
            generatedAt: new Date().toISOString()
        }, 'islamic_university_registered');
        console.log('تم استخراج ' + list.length + ' شعبة مسجلة وحفظها في ملف. ارفعه في منظم الجدول بعد ملف المواد المطروحة.');
        alert('تم استخراج ' + list.length + ' شعبة مسجلة. ارفع الملف في منظم الجدول بعد ملف المواد المطروحة.');
    } else {
        alert('افتح صفحة «المقررات المطروحة وفق الخطة» أو «المقررات المسجلة»، وبعدين شغّل السكربت.');
    }
})();
