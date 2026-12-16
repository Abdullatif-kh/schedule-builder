// ===============================================
// SCHEDULE BUILDER SCRIPT
// Complete schedule generation tool with conflict detection
// ===============================================

// ===============================================
// GLOBAL STATE MANAGEMENT
// ===============================================
let coursesData = null;                  // Loaded course data from JSON
let selectedCourses = new Set();          // User-selected courses
let mandatoryCourses = new Set();         // Mandatory courses (must be in every schedule)
let registeredSections = new Set();       // Sections the student holds, as sectionKey()
let busyTimes = [];                       // { day: 0 (every day) or 1-5, from, to } in minutes

// A section is its course code plus its number: numbers can repeat across courses
function sectionKey(section) {
    return String(section.code).replace(/\s+/g, ' ').trim() + '#' + String(section.sectionId).trim();
}
function isRegistered(section) {
    return registeredSections.has(sectionKey(section));
}
let preferredInstructors = new Set();     // Preferred instructors (normalized names)
let courseUnits = {};                     // Course units (theoretical + practical combined)
let instructorIndex = new Map();          // Normalized instructor name -> { display, courses, sectionCount }

// Results state (kept so sorting does not require regenerating)
let lastSchedules = [];
let renderedCount = 0;
const RENDER_BATCH_SIZE = 10;

// ===============================================
// DOM ELEMENTS CACHE
// ===============================================
const DOM = {
    // Course selection
    coursesList: document.getElementById('coursesList'),
    selectAllBtn: document.getElementById('selectAllBtn'),
    deselectAllBtn: document.getElementById('deselectAllBtn'),
    
    // Settings
    minCredits: document.getElementById('minCredits'),
    maxCredits: document.getElementById('maxCredits'),
    maxResults: document.getElementById('maxResults'),
    includeClosedSections: document.getElementById('includeClosedSections'),
    onlyFullSchedules: document.getElementById('onlyFullSchedules'),
    hideIdenticalTimes: document.getElementById('hideIdenticalTimes'),

    // Registered sections
    registeredList: document.getElementById('registeredList'),
    registeredEmpty: document.getElementById('registeredEmpty'),
    registeredCourse: document.getElementById('registeredCourse'),
    registeredOptions: document.getElementById('registeredOptions'),

    // Busy times
    busyDay: document.getElementById('busyDay'),
    busyFrom: document.getElementById('busyFrom'),
    busyTo: document.getElementById('busyTo'),
    busyAdd: document.getElementById('busyAdd'),
    busyList: document.getElementById('busyList'),

    // Preferred instructors
    instructorSearch: document.getElementById('instructorSearch'),
    instructorsList: document.getElementById('instructorsList'),
    instructorsEmptyState: document.getElementById('instructorsEmptyState'),
    strictInstructors: document.getElementById('strictInstructors'),
    preferredInstructorsDisplay: document.getElementById('preferredInstructorsDisplay'),

    // Day selection
    dayCheckboxes: Array.from({length: 5}, (_, i) => document.getElementById(`day_${i+1}`)),

    // Actions
    generateBtn: document.getElementById('generateBtn'),

    // Results
    loadingState: document.getElementById('loadingState'),
    resultsSection: document.getElementById('resultsSection'),
    resultsCount: document.getElementById('resultsCount'),
    schedulesGrid: document.getElementById('schedulesGrid'),
    sortChips: document.getElementById('sortChips'),
    lunchMode: document.getElementById('lunchMode'),
    lunchMinutes: document.getElementById('lunchMinutes'),
    lateHour: document.getElementById('lateHour'),
    splitLab: document.getElementById('splitLab'),
    loadMoreContainer: document.getElementById('loadMoreContainer'),
    loadMoreBtn: document.getElementById('loadMoreBtn'),
    loadMoreHint: document.getElementById('loadMoreHint'),
    
    // Toast
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage')
};

// ===============================================
// INITIALIZATION
// ===============================================
// How long to wait for the Chrome extension to plant its data before giving up.
// The extension bridge reads chrome.storage asynchronously, so it can land
// slightly after DOMContentLoaded.
const EXTENSION_DATA_TIMEOUT = 2500;

// Courses arriving from the bookmark (see import.js)
function takeImport() {
    if (!location.hash.startsWith('#import=')) return;
    let payload = null;
    try { payload = JSON.parse(decodeURIComponent(location.hash.slice(8))); } catch (e) { /* not ours */ }
    history.replaceState(null, '', location.pathname + location.search);
    if (!payload) return;

    if (payload.kind === 'offered' && payload.data && Array.isArray(payload.data.courses)) {
        sessionStorage.removeItem('courseData');
        writePref('courseData', JSON.stringify(payload.data));
    } else if (payload.kind === 'registered' && Array.isArray(payload.list)) {
        let data = null;
        try { data = JSON.parse(sessionStorage.getItem('courseData') || readPref('courseData')); } catch (e) { /* none */ }
        if (!data) return;
        data.registered = payload.list;
        const text = JSON.stringify(data);
        if (sessionStorage.getItem('courseData')) sessionStorage.setItem('courseData', text);
        writePref('courseData', text);
    }
}

function init() {
    // A shared schedule opens on its own, with or without course data
    window.addEventListener('hashchange', () => {
        if (/^#(s|import)=/.test(location.hash)) location.reload();
    });
    if (location.hash.startsWith('#s=')) {
        showSharedSchedule();
        return;
    }

    takeImport();

    // This tab's data first, then what was saved from an earlier visit
    const storedData = sessionStorage.getItem('courseData') || readPref('courseData');

    if (storedData) {
        loadCourseData(storedData);
        return;
    }

    // No data yet: give the extension bridge a chance before redirecting
    let settled = false;

    const onExtensionData = () => {
        if (settled) return;
        const data = sessionStorage.getItem('courseData');
        if (!data) return;

        settled = true;
        clearTimeout(redirectTimer);
        window.removeEventListener('sb:extension-data', onExtensionData);
        loadCourseData(data);
    };

    window.addEventListener('sb:extension-data', onExtensionData);

    const redirectTimer = setTimeout(() => {
        if (settled) return;
        settled = true;
        window.removeEventListener('sb:extension-data', onExtensionData);
        showToast(t('لم يتم العثور على بيانات المواد'), 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }, EXTENSION_DATA_TIMEOUT);
}

function loadCourseData(storedData) {
    try {
        // Parse and decode course data
        const rawData = JSON.parse(storedData);
        coursesData = decodeCoursesData(rawData);

        // Setup UI
        setupCourseUnits();
        setupCourseSelection();
        setupInstructorSelection();
        setupRegisteredPicker();
        setupBusyTimes();
        setupEventListeners();
        setupAutoRefresh();
        restoreChoices();
        selectForNewData(rawData);
        applyScrapedRegisteredSections(rawData);
        writePref('courseData', storedData);

        showToast(t('تم تحميل البيانات بنجاح'), 'success');
    } catch (error) {
        console.error('Error loading data:', error);
        showToast(t('خطأ في تحميل البيانات'), 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }
}

// ===============================================
// SAVED CHOICES
// Everything the student picked survives a reload or a closed tab.
// ===============================================
const CHOICES_KEY = 'sb_choices';
const SAVED_FIELDS = ['minCredits', 'maxCredits', 'maxResults', 'lunchMode', 'lunchMinutes', 'lateHour'];

// What the student sorts by, most important first
const SORT_KEYS = ['days', 'gaps', 'early', 'late', 'open', 'doctors', 'hours'];
let sortPriority = [];

function renderSortChips() {
    DOM.sortChips.querySelectorAll('button[data-sort]').forEach(button => {
        const place = sortPriority.indexOf(button.dataset.sort);
        button.setAttribute('aria-pressed', String(place >= 0));
        button.querySelector('i').textContent = place >= 0 ? place + 1 : '';
    });
    document.getElementById('lateRow').hidden = !sortPriority.includes('late');
}

function renderLunch() {
    document.querySelectorAll('#lunchChoices button').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.value === DOM.lunchMode.value));
    });
    document.getElementById('lunchLength').hidden = DOM.lunchMode.value === 'off';
}

renderSortChips();
renderLunch();
const SAVED_CHECKS = ['includeClosedSections', 'onlyFullSchedules', 'hideIdenticalTimes', 'strictInstructors', 'splitLab',
    'day_1', 'day_2', 'day_3', 'day_4', 'day_5'];

function saveChoices() {
    const choices = {
        courses: [...selectedCourses],
        mandatory: [...mandatoryCourses],
        instructors: [...preferredInstructors],
        sort: sortPriority,
        registered: [...registeredSections],
        busy: busyTimes,
        fields: {},
        checks: {}
    };
    SAVED_FIELDS.forEach(id => { choices.fields[id] = document.getElementById(id).value; });
    SAVED_CHECKS.forEach(id => { choices.checks[id] = document.getElementById(id).checked; });
    writePref(CHOICES_KEY, JSON.stringify(choices));
}

function restoreChoices() {
    let choices = null;
    try { choices = JSON.parse(readPref(CHOICES_KEY)); } catch (e) { /* start clean */ }
    if (!choices) return;

    const list = value => (Array.isArray(value) ? value : []);
    selectedCourses = new Set(list(choices.courses).filter(code => courseUnits[code]));
    mandatoryCourses = new Set(list(choices.mandatory).filter(code => selectedCourses.has(code)));
    preferredInstructors = new Set(list(choices.instructors).filter(name => instructorIndex.has(name)));

    SAVED_FIELDS.forEach(id => {
        const value = choices.fields && choices.fields[id];
        if (typeof value === 'string') document.getElementById(id).value = value;
    });
    SAVED_CHECKS.forEach(id => {
        const value = choices.checks && choices.checks[id];
        if (typeof value === 'boolean') document.getElementById(id).checked = value;
    });

    // Saved before the option was turned around
    if (choices.checks && choices.checks.allowPartialSchedules === false) DOM.onlyFullSchedules.checked = true;
    sortPriority = list(choices.sort).filter(key => SORT_KEYS.includes(key));
    if (!['off', 'some', 'all'].includes(DOM.lunchMode.value)) DOM.lunchMode.value = 'off';
    renderSortChips();
    renderLunch();

    const known = new Set(coursesData.courses.map(sectionKey));
    registeredSections = new Set(list(choices.registered).filter(key => known.has(key)));
    busyTimes = list(choices.busy).filter(b => b && b.day >= 0 && b.day <= 5 && b.from < b.to);
    renderRegistered();
    renderBusy();

    syncSelectionInputs();
    updatePreferredInstructorsDisplay();
}

// Courses of the student's level or below (sent by the extension)
let zeroCourses = new Set();
const codeKey = code => String(code).replace(/\s+/g, ' ').trim();

// New data starts with every course selected and the required ones marked.
// The same data opened again keeps whatever the student changed since.
function selectForNewData(rawData) {
    const zero = Array.isArray(rawData.zeroCourses) ? rawData.zeroCourses.map(codeKey) : [];
    const codes = Object.keys(courseUnits);
    zeroCourses = new Set(codes.filter(code => zero.includes(codeKey(code))));
    setupCourseSelection();

    const stamp = JSON.stringify([codes, [...zeroCourses]]);
    if (!isPinned() && readPref('sb_data_stamp') !== stamp) {
        selectedCourses = new Set(codes);
        mandatoryCourses = new Set(zeroCourses);
        writePref('sb_data_stamp', stamp);
    }
    syncSelectionInputs();
    saveChoices();
}

const isPinned = () => readPref('sb_pinned') === '1';

function renderPin() {
    const pinned = isPinned();
    document.getElementById('pinBtn').setAttribute('aria-pressed', String(pinned));
    document.getElementById('pinLabel').textContent = t(pinned ? 'اختياراتك محفوظة، اضغط لإلغاء الحفظ' : 'احفظ اختياراتي');
}

document.getElementById('pinBtn').addEventListener('click', () => {
    writePref('sb_pinned', isPinned() ? '0' : '1');
    renderPin();
    saveChoices();
});
window.addEventListener('sb:lang', renderPin);
renderPin();

function syncSelectionInputs() {
    Object.keys(courseUnits).forEach(code => {
        const course = document.getElementById(`course_${code}`);
        if (!course) return;
        course.checked = selectedCourses.has(code);
        document.getElementById(`mandatory_${code}`).checked = mandatoryCourses.has(code);
    });
    Array.from(instructorIndex.entries())
        .forEach(([key]) => {
            const item = Array.from(DOM.instructorsList.querySelectorAll('.instructor-item'))
                .find(el => el.dataset.instructorName === key);
            if (item) item.querySelector('input').checked = preferredInstructors.has(key);
        });
}

// Redraw what this script renders itself when the language changes
window.addEventListener('sb:lang', () => {
    if (!coursesData) return;
    setupCourseSelection();
    setupInstructorSelection();
    syncSelectionInputs();
    filterInstructorList();
    setupRegisteredPicker();
    setupBusyTimes();
    if (DOM.resultsSection.style.display !== 'none') {
        if (lastSchedules.length > 0) renderSchedules();
        else DOM.resultsSection.style.display = 'none';
    }
});

// ===============================================
// TEXT DECODING UTILITIES
// ===============================================
function decodeArabicText(text) {
    if (!text || typeof text !== 'string') return text;
    
    // Common Arabic text replacements for encoding issues
    const replacements = {
        'Ø§Ù„Ù…Ù‡Ø§Ø±Ø§Øª Ø§Ù„Ù„ØºÙˆÙŠØ©': 'المهارات اللغوية',
        'Ø§Ù„Ù‚Ø±Ø¢Ù† Ø§Ù„ÙƒØ±ÙŠÙ…': 'القرآن الكريم',
        'Ù‡ÙŠØ§ÙƒÙ„ Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª': 'هياكل البيانات',
        'Ù†Ø¸Ø±ÙŠ': 'نظري',
        'Ø¹Ù…Ù„ÙŠ': 'عملي',
        'Ù…ØºÙ„Ù‚Øة': 'مغلقة',
        'Ù…ÙØªÙˆØ­Øة': 'مفتوحة',
        'Ø§Ù„Ø£Ø­Ø¯': 'الأحد',
        'Ø§Ù„Ø§Ø«Ù†ÙŠÙ†': 'الاثنين',
        'Ø§Ù„Ø«Ù„Ø§Ø«Ø§Ø¡': 'الثلاثاء',
        'Ø§Ù„Ø£Ø±Ø¨Ø¹Ø§Ø¡': 'الأربعاء',
        'Ø§Ù„Ø®Ù…ÙŠØ³': 'الخميس',
        'ØºÙŠØ± Ù…Ø­Ø¯Ø¯': 'غير محدد'
    };
    
    let result = text;
    for (const [encoded, arabic] of Object.entries(replacements)) {
        result = result.replace(new RegExp(encoded, 'g'), arabic);
    }
    return result;
}

// Field training is recorded by the university itself; students never register it.
const isFieldTraining = course => /تدريب\s+(ال)?ميداني/.test(course.name);
// A graduation project counts toward the hours but has no place in the week.
const isProject = course => /مشروع\s+(ال)?تخرج/.test(course.name);

function decodeCoursesData(rawData) {
    const data = decodeCourses(rawData);
    data.courses = data.courses.filter(course => !isFieldTraining(course));
    data.courses.forEach(course => {
        if (isProject(course)) course.schedule.sessions = [];
    });
    return cleanData(data);
}

// Course data comes from a file or a link and is shown with innerHTML, so it
// must not be able to carry markup.
function cleanData(value) {
    if (typeof value === 'string') return value.replace(/[<>"'`]/g, '');
    if (Array.isArray(value)) return value.map(cleanData);
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cleanData(item)]));
    }
    return value;
}

function decodeCourses(rawData) {
    return {
        ...rawData,
        courses: rawData.courses.map(course => ({
            ...course,
            name: decodeArabicText(course.name),
            status: decodeArabicText(course.status),
            type: decodeArabicText(course.type),
            instructor: decodeArabicText(course.instructor),
            schedule: {
                ...course.schedule,
                sessions: course.schedule.sessions.map(session => ({
                    ...session,
                    dayName: decodeArabicText(session.dayName),
                    room: decodeArabicText(session.room)
                }))
            }
        }))
    };
}

// ===============================================
// COURSE UNITS SETUP
// Combines theoretical and practical sections of the same course
// ===============================================
function setupCourseUnits() {
    courseUnits = {};
    const courses = coursesData.courses;
    
    for (let i = 0; i < courses.length; i++) {
        const course = courses[i];
        const courseCode = course.code;
        
        // Initialize course unit array if doesn't exist
        if (!courseUnits[courseCode]) {
            courseUnits[courseCode] = [];
        }
        
        // Process theoretical courses
        if (course.type === 'نظري') {
            const practicalCourse = courses[i + 1];
            
            // Check if next course is practical part of same course
            if (practicalCourse && 
                practicalCourse.code === courseCode && 
                practicalCourse.type === 'عملي') {
                // Combined unit (theoretical + practical)
                courseUnits[courseCode].push({
                    type: 'combined',
                    theoretical: course,
                    practical: practicalCourse,
                    totalCredits: parseInt(course.creditHours) || 0
                });
                i++; // Skip next iteration since we processed practical
            } else {
                // Theoretical only unit
                courseUnits[courseCode].push({
                    type: 'theoretical',
                    theoretical: course,
                    totalCredits: parseInt(course.creditHours) || 0
                });
            }
        } 
        // Process standalone practical courses
        else if (course.type === 'عملي') {
            const prevCourse = courses[i - 1];
            // Only add if not already processed as part of combined unit
            if (!prevCourse || 
                prevCourse.code !== courseCode || 
                prevCourse.type !== 'نظري') {
                courseUnits[courseCode].push({
                    type: 'practical',
                    practical: course,
                    totalCredits: parseInt(course.creditHours) || 0
                });
            }
        }
    }
    
    console.log('Course units setup complete:', courseUnits);
}

// ===============================================
// INSTRUCTOR INDEX
// Builds the list of instructors the student can mark as preferred
// ===============================================

// Values the scraper writes when it could not read a real instructor name
const UNKNOWN_INSTRUCTORS = new Set(['غير محدد', 'غير متاح', 'خطأ', 'معالج سابقاً']);

// Normalize an instructor name so "د. محمد  علي" and "محمد علي" match
function normalizeInstructor(name) {
    if (!name || typeof name !== 'string') return '';

    const cleaned = name
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^(الدكتور|الدكتوره|الدكتورة|الأستاذ|الاستاذ|د\s*[.\/]|أ\s*[.\/]|ا\s*[.\/])\s*/, '')
        .trim();

    if (!cleaned || UNKNOWN_INSTRUCTORS.has(cleaned)) return '';
    return cleaned;
}

function buildInstructorIndex() {
    instructorIndex = new Map();

    coursesData.courses.forEach(course => {
        const key = normalizeInstructor(course.instructor);
        if (!key) return;

        if (!instructorIndex.has(key)) {
            instructorIndex.set(key, {
                display: key,
                courses: new Set(),
                sectionCount: 0
            });
        }

        const entry = instructorIndex.get(key);
        entry.courses.add(course.code);
        entry.sectionCount++;
    });

    console.log(`Instructor index built: ${instructorIndex.size} instructors`);
}

function setupInstructorSelection() {
    buildInstructorIndex();

    DOM.instructorsList.innerHTML = '';

    if (instructorIndex.size === 0) {
        DOM.instructorsList.innerHTML =
            '<p class="form-hint">' + t('لا توجد أسماء دكاترة في ملف المواد') + '</p>';
        return;
    }

    // Most-teaching instructors first, then alphabetically
    const sorted = Array.from(instructorIndex.entries()).sort((a, b) => {
        if (b[1].sectionCount !== a[1].sectionCount) {
            return b[1].sectionCount - a[1].sectionCount;
        }
        return a[1].display.localeCompare(b[1].display, 'ar');
    });

    sorted.forEach(([key, info], index) => {
        const item = document.createElement('div');
        item.className = 'instructor-item';
        item.dataset.instructorName = info.display;

        const inputId = `instructor_${index}`;
        const courseList = Array.from(info.courses).join('، ');

        item.innerHTML = `
            <input type="checkbox" id="${inputId}">
            <label for="${inputId}">
                ${info.display}
                <span class="instructor-meta">${t('{n} شعبة', {n: info.sectionCount})} | ${courseList}</span>
            </label>
        `;

        DOM.instructorsList.appendChild(item);
        item.querySelector('input').addEventListener('change', (e) => {
            togglePreferredInstructor(key, e.target.checked);
        });
    });
}

function togglePreferredInstructor(instructorKey, isChecked) {
    if (isChecked) {
        preferredInstructors.add(instructorKey);
    } else {
        preferredInstructors.delete(instructorKey);
    }
    updatePreferredInstructorsDisplay();
}

function updatePreferredInstructorsDisplay() {
    const display = DOM.preferredInstructorsDisplay;

    if (preferredInstructors.size === 0) {
        display.innerHTML = '';
        return;
    }

    display.innerHTML = `<div class="picked">${Array.from(preferredInstructors)
        .map(name => `<span class="picked-chip">${name}</span>`)
        .join('')}</div>`;
}

function filterInstructorList() {
    const query = DOM.instructorSearch.value.trim();
    const items = DOM.instructorsList.querySelectorAll('.instructor-item');
    let visible = 0;

    items.forEach(item => {
        const matches = !query || item.dataset.instructorName.includes(query);
        item.style.display = matches ? 'flex' : 'none';
        if (matches) visible++;
    });

    DOM.instructorsEmptyState.style.display =
        (visible === 0 && instructorIndex.size > 0) ? 'block' : 'none';
}

// Does either section of this unit belong to a preferred instructor?
function unitHasPreferredInstructor(unit) {
    if (unit.theoretical && preferredInstructors.has(normalizeInstructor(unit.theoretical.instructor))) {
        return true;
    }
    if (unit.practical && preferredInstructors.has(normalizeInstructor(unit.practical.instructor))) {
        return true;
    }
    return false;
}

function isPreferredInstructor(name) {
    const key = normalizeInstructor(name);
    return key !== '' && preferredInstructors.has(key);
}
// ===============================================
// UI SETUP AND MANAGEMENT
// ===============================================
function setupCourseSelection() {
    DOM.coursesList.innerHTML = '';
    
    Object.entries(courseUnits).forEach(([code, units]) => {
        if (units.length > 0) {
            const firstUnit = units[0];
            const courseName = firstUnit.theoretical ? firstUnit.theoretical.name : firstUnit.practical.name;
            const totalSections = units.length;
            const credits = firstUnit.totalCredits;
            
            const typeLabel = { combined: 'نظري + عملي', theoretical: 'نظري', practical: 'عملي' }[firstUnit.type];

            const courseItem = document.createElement('div');
            courseItem.className = 'course-item';
            courseItem.innerHTML = `
                <div class="course-main">
                    <input type="checkbox" id="course_${code}" value="${code}">
                    <label for="course_${code}">
                        ${courseName}
                        <span class="course-meta"><span class="course-code">${code}</span> · ${t(typeLabel)} · ${t('{n} ساعات', {n: credits})} · ${t('{n} شعب', {n: totalSections})}${zeroCourses.has(code) ? ` · <span class="course-code">${t('صفرية')}</span>` : ''}</span>
                    </label>
                </div>
                <label class="course-mandatory">
                    <input type="checkbox" id="mandatory_${code}" value="${code}">
                    ${t('مادة صفرية (لازم تكون في كل جدول)')}
                </label>
            `;

            DOM.coursesList.appendChild(courseItem);
            
            // Add event listeners
            document.getElementById(`course_${code}`).addEventListener('change', () => toggleCourse(code));
            document.getElementById(`mandatory_${code}`).addEventListener('change', () => toggleMandatory(code));
        }
    });
}

function setupEventListeners() {
    // Course selection buttons
    DOM.selectAllBtn.addEventListener('click', selectAllCourses);
    DOM.deselectAllBtn.addEventListener('click', deselectAllCourses);

    DOM.registeredCourse.addEventListener('change', renderRegisteredOptions);
    DOM.registeredOptions.addEventListener('click', event => {
        const button = event.target.closest('button[data-key]');
        if (!button) return;
        addRegistered(button.dataset.key);
    });
    DOM.registeredList.addEventListener('click', event => {
        const button = event.target.closest('button[data-key]');
        if (!button) return;
        registeredSections.delete(button.dataset.key);
        registeredChanged();
    });

    DOM.busyAdd.addEventListener('click', addBusyTime);
    DOM.busyList.addEventListener('click', event => {
        const button = event.target.closest('button[data-index]');
        if (!button) return;
        busyTimes.splice(Number(button.dataset.index), 1);
        renderBusy();
        saveChoices();
    });

    // With the extension installed, bridge.js takes this click
    document.getElementById('refreshBtn').addEventListener('click', () => {
        if (document.documentElement.dataset.iuExtension) showToast(t('جاري فتح موقع الجامعة...'), 'info');
        else openImportHelp();
    });
    window.addEventListener('sb:extension-gone', () => openImportHelp());

    // Instructor search
    DOM.instructorSearch.addEventListener('input', filterInstructorList);

    // Re-sort already generated results without regenerating them
    DOM.sortChips.addEventListener('click', event => {
        const button = event.target.closest('button[data-sort]');
        if (!button) return;
        const key = button.dataset.sort;
        if (key === 'doctors' && preferredInstructors.size === 0 && !sortPriority.includes(key)) {
            showToast(t('اختر الدكاترة المفضلين أول'), 'error');
            DOM.instructorSearch.closest('.control-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        sortPriority = sortPriority.includes(key)
            ? sortPriority.filter(k => k !== key)
            : [...sortPriority, key];
        renderSortChips();
        saveChoices();
        if (lastSchedules.length > 0) renderSchedules();
    });

    DOM.lateHour.addEventListener('change', () => {
        saveChoices();
        if (lastSchedules.length > 0) renderSchedules();
    });

    document.getElementById('lunchChoices').addEventListener('click', event => {
        const button = event.target.closest('button[data-value]');
        if (!button) return;
        DOM.lunchMode.value = button.dataset.value;
        renderLunch();
        saveChoices();
    });

    // Incremental rendering
    DOM.loadMoreBtn.addEventListener('click', renderNextBatch);

    // Generate button
    DOM.generateBtn.addEventListener('click', generateSchedules);

    // Registered after the handlers above, so the state is already updated
    const panel = document.querySelector('.controls-panel');
    panel.addEventListener('change', saveChoices);
    panel.addEventListener('input', saveChoices);
    DOM.selectAllBtn.addEventListener('click', saveChoices);
    DOM.deselectAllBtn.addEventListener('click', saveChoices);
}

// ===============================================
// COURSE SELECTION HANDLERS
// ===============================================
function toggleCourse(courseCode) {
    if (selectedCourses.has(courseCode)) {
        selectedCourses.delete(courseCode);
        mandatoryCourses.delete(courseCode);
        document.getElementById(`mandatory_${courseCode}`).checked = false;
    } else {
        selectedCourses.add(courseCode);
    }
    console.log('Selected courses:', selectedCourses);
}

function toggleMandatory(courseCode) {
    if (mandatoryCourses.has(courseCode)) {
        mandatoryCourses.delete(courseCode);
    } else {
        mandatoryCourses.add(courseCode);
        // Auto-select course if marking as mandatory
        if (!selectedCourses.has(courseCode)) {
            selectedCourses.add(courseCode);
            document.getElementById(`course_${courseCode}`).checked = true;
        }
    }
    console.log('Mandatory courses:', mandatoryCourses);
}

function selectAllCourses() {
    Object.keys(courseUnits).forEach(courseCode => {
        selectedCourses.add(courseCode);
        document.getElementById(`course_${courseCode}`).checked = true;
    });
    showToast(t('تم تحديد جميع المواد'), 'success');
}

function deselectAllCourses() {
    selectedCourses.clear();
    mandatoryCourses.clear();
    Object.keys(courseUnits).forEach(courseCode => {
        document.getElementById(`course_${courseCode}`).checked = false;
        document.getElementById(`mandatory_${courseCode}`).checked = false;
    });
    showToast(t('تم إلغاء تحديد جميع المواد'), 'success');
}

// ===============================================
// REGISTERED SECTIONS MANAGEMENT
// ===============================================

// Registered sections come with the data when the extension or the bookmark
// read them. They are applied once per new read, so anything the student adds
// or removes afterwards stays.
function applyScrapedRegisteredSections(rawData) {
    let scraped = rawData && rawData.registered;
    if (!Array.isArray(scraped)) {
        scraped = ((rawData && rawData.registeredSections) || []).map(id => ({ sectionId: id }));
    }
    if (scraped.length === 0) return;

    const stamp = JSON.stringify(scraped);
    if (readPref('sb_registered_stamp') === stamp) return;
    writePref('sb_registered_stamp', stamp);
    if (isPinned() && registeredSections.size > 0) return;

    const found = new Set();
    scraped.forEach(item => {
        const sameNumber = coursesData.courses.filter(section => String(section.sectionId) === String(item.sectionId));
        let match = item.code && sameNumber.find(section => sectionKey(section) === sectionKey(item));
        // Without a course code, a number only counts if one section has it
        if (!match && !item.code && sameNumber.length === 1) match = sameNumber[0];
        if (match) found.add(sectionKey(match));
    });

    registeredSections = found;
    renderRegistered();
    saveChoices();
    if (found.size > 0) showToast(t('تم جلب {n} شعبة مسجلة تلقائياً', {n: found.size}), 'info');
}

const REMOVE_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

function describeSection(section) {
    const times = section.schedule.sessions
        .map(x => `${t(['', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'][x.day] || '')} ${convertTo12Hour(x.startTime)}`)
        .join('، ');
    const name = normalizeInstructor(section.instructor);
    return [times, name ? t('د. {name}', {name}) : ''].filter(Boolean).join(' · ');
}

// Sections that can still be added: a student holds one section of each kind
// (theory, lab) in a course, so once that kind is in the list it is not offered.
function addableSections() {
    const taken = new Set(coursesData.courses.filter(isRegistered).map(section => section.code + '|' + section.type));
    return coursesData.courses.filter(section => !taken.has(section.code + '|' + section.type));
}

function setupRegisteredPicker() {
    renderRegistered();
}

function renderRegistered() {
    const chosen = coursesData.courses.filter(isRegistered);
    DOM.registeredEmpty.hidden = chosen.length > 0;
    DOM.registeredList.innerHTML = chosen.map(section => `
        <li>
            <span>${section.name}<small>${t(section.type)} · ${t('شعبة {n}', {n: section.sectionId})}</small></span>
            <button type="button" class="tag-remove" data-key="${sectionKey(section)}" aria-label="${t('حذف')}" title="${t('حذف')}">${REMOVE_ICON}</button>
        </li>`).join('');

    // Only courses that still have something to add are listed
    const current = DOM.registeredCourse.value;
    const open = new Map();
    addableSections().forEach(section => {
        if (!open.has(section.code)) open.set(section.code, section.name);
    });
    DOM.registeredCourse.innerHTML = `<option value="">${t(open.size ? 'اختر المادة' : 'أضفت كل موادك')}</option>` +
        Array.from(open, ([code, name]) => `<option value="${code}">${name} (${code})</option>`).join('');
    DOM.registeredCourse.disabled = open.size === 0;
    if (open.has(current)) DOM.registeredCourse.value = current;
    renderRegisteredOptions();
}

function renderRegisteredOptions() {
    const code = DOM.registeredCourse.value;
    const sections = addableSections().filter(section => section.code === code);
    DOM.registeredOptions.innerHTML = sections.map(section => `
        <button type="button" class="section-option" data-key="${sectionKey(section)}">
            <span>${t('شعبة {n}', {n: section.sectionId})} · ${t(section.type)}<small>${describeSection(section)}</small></span>
            <b>${t('إضافة')}</b>
        </button>`).join('');
}

function addRegistered(key) {
    registeredSections.add(key);
    // A theory section brings the lab that is tied to it
    Object.values(courseUnits).forEach(units => {
        units.forEach(unit => {
            if (unit.theoretical && unit.practical && sectionKey(unit.theoretical) === key &&
                !units.some(other => other.practical && isRegistered(other.practical))) {
                registeredSections.add(sectionKey(unit.practical));
            }
        });
    });
    registeredChanged();
}

function registeredChanged() {
    renderRegistered();
    saveChoices();
    // Borders and ranking depend on it
    if (lastSchedules.length > 0 && DOM.resultsSection.style.display !== 'none') renderSchedules();
}

// ===============================================
// BUSY TIMES
// ===============================================
function clockLabel(minutes) {
    return convertTo12Hour(String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0'));
}

function setupBusyTimes() {
    const options = [];
    for (let m = 7 * 60; m <= 22 * 60; m += 30) options.push(`<option value="${m}">${clockLabel(m)}</option>`);
    const from = DOM.busyFrom.value || String(13 * 60);
    const to = DOM.busyTo.value || String(15 * 60);
    DOM.busyFrom.innerHTML = DOM.busyTo.innerHTML = options.join('');
    DOM.busyFrom.value = from;
    DOM.busyTo.value = to;
    renderBusy();
}

function renderBusy() {
    const days = ['كل الأيام', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
    DOM.busyList.innerHTML = busyTimes.map((busy, index) => `
        <li>
            <span>${t(days[busy.day])}<small>${t('من {a} إلى {b}', {a: clockLabel(busy.from), b: clockLabel(busy.to)})}</small></span>
            <button type="button" class="tag-remove" data-index="${index}" aria-label="${t('حذف')}" title="${t('حذف')}">${REMOVE_ICON}</button>
        </li>`).join('');
}

function addBusyTime() {
    const busy = { day: Number(DOM.busyDay.value), from: Number(DOM.busyFrom.value), to: Number(DOM.busyTo.value) };
    if (busy.from >= busy.to) {
        showToast(t('وقت النهاية لازم يكون بعد وقت البداية'), 'error');
        return;
    }
    if (busyTimes.some(b => b.day === busy.day && b.from === busy.from && b.to === busy.to)) return;
    busyTimes.push(busy);
    renderBusy();
    saveChoices();
}

function unitHitsBusyTime(unit, busy) {
    return getUnitSessions(unit).some(session => busy.some(b =>
        (b.day === 0 || b.day === session.day) &&
        timeToMinutes(session.startTime) < b.to && b.from < timeToMinutes(session.endTime)));
}

// ===============================================
// AUTOMATIC REFRESH
// The extension reads the offered courses in the background; here we only keep
// the time and put the new open/closed state into what is already on screen.
// Nothing the student chose is touched.
// ===============================================
let autoTimer = null;
let autoNote = null;

function setAutoNote(note) {
    autoNote = note;
    document.getElementById('autoStatus').textContent = note ? t(note.text, note.vars) : '';
}

function setupAutoRefresh() {
    const toggle = document.getElementById('autoRefresh');
    const every = document.getElementById('autoEvery');
    const row = document.getElementById('autoRow');

    const schedule = () => {
        clearInterval(autoTimer);
        row.hidden = !toggle.checked;
        if (!toggle.checked) {
            setAutoNote(null);
            return;
        }
        autoTimer = setInterval(() => {
            if (document.visibilityState === 'visible') window.dispatchEvent(new CustomEvent('sb:auto-refresh'));
        }, Number(every.value) * 60 * 1000);
    };

    toggle.checked = readPref('sb_auto') === '1';
    if (['1', '2', '3', '5', '10'].includes(readPref('sb_auto_every'))) every.value = readPref('sb_auto_every');
    schedule();

    toggle.addEventListener('change', () => {
        if (toggle.checked && document.documentElement.dataset.iuExtension !== '2') {
            toggle.checked = false;
            showToast(t('التحديث التلقائي يحتاج الإضافة، بآخر نسخة منها'), 'error');
            return;
        }
        writePref('sb_auto', toggle.checked ? '1' : '0');
        setAutoNote(null);
        schedule();
    });
    every.addEventListener('change', () => {
        writePref('sb_auto_every', every.value);
        schedule();
    });

    window.addEventListener('sb:refreshed', () => {
        const reason = document.documentElement.dataset.iuRefresh;
        if (reason === 'ok') {
            applyFreshSections(sessionStorage.getItem('courseData'));
            const now = new Date();
            setAutoNote({ text: 'آخر تحديث {time}', vars: { time: clockLabel(now.getHours() * 60 + now.getMinutes()) } });
        } else if (reason === 'signedOut') {
            toggle.checked = false;
            writePref('sb_auto', '0');
            schedule();
            row.hidden = false;
            setAutoNote({ text: 'وقف التحديث لأن دخولك في موقع الجامعة انتهى. سجل دخولك وشغله من جديد.' });
        } else if (reason === 'portalOpen') {
            setAutoNote({ text: 'متوقف ما دام النظام الأكاديمي مفتوح عندك. يكمل لما تقفله.' });
        } else if (reason !== 'busy') {
            setAutoNote({ text: 'ما قدرنا نحدث هالمرة، بنجرب بعد شوي.' });
        }
    });
    window.addEventListener('sb:lang', () => setAutoNote(autoNote));
}

function applyFreshSections(text) {
    let raw = null;
    try { raw = JSON.parse(text); } catch (e) { return; }
    if (!raw || !Array.isArray(raw.courses) || raw.courses.length === 0) return;

    const before = new Map(coursesData.courses.map(section => [sectionKey(section), section.status]));
    coursesData = decodeCoursesData(raw);
    setupCourseUnits();
    writePref('courseData', text);

    const opened = [], closed = [];
    let added = 0;
    coursesData.courses.forEach(section => {
        const was = before.get(sectionKey(section));
        if (was === undefined) { added++; return; }
        if (was === section.status) return;
        (section.status === 'مفتوحة' ? opened : closed).push(section);
    });
    if (!opened.length && !closed.length && !added && before.size === coursesData.courses.length) return;

    // Redraw the lists from the new data, with the same choices ticked
    selectedCourses = new Set([...selectedCourses].filter(code => courseUnits[code]));
    mandatoryCourses = new Set([...mandatoryCourses].filter(code => selectedCourses.has(code)));
    setupCourseSelection();
    setupInstructorSelection();
    syncSelectionInputs();
    filterInstructorList();
    renderRegistered();

    if (lastSchedules.length > 0 && DOM.resultsSection.style.display !== 'none') {
        const fresh = new Map(coursesData.courses.map(section => [sectionKey(section), section.status]));
        lastSchedules.forEach(schedule => {
            schedule.units.forEach(unit => {
                [unit.theoretical, unit.practical].forEach(section => {
                    if (section && fresh.has(sectionKey(section))) section.status = fresh.get(sectionKey(section));
                });
            });
            schedule.closed = schedule.units.reduce((n, unit) => n +
                [unit.theoretical, unit.practical].filter(x => x && !isSectionAvailable(x)).length, 0);
        });
        const y = window.scrollY;
        renderSchedules();
        window.scrollTo(0, y);
    }

    const list = sections => sections.slice(0, 3).map(x => `${x.name} ${x.sectionId}`).join('، ');
    if (opened.length) showToast(t('انفتحت: {list}', {list: list(opened)}), 'success');
    else if (closed.length) showToast(t('انقفلت: {list}', {list: list(closed)}), 'info');
    else if (added) showToast(t('فيه شعب جديدة، اضغط «توليد الجداول»'), 'info');
}

// ===============================================
// DAY SELECTION UTILITIES
// ===============================================
function getSelectedDays() {
    return DOM.dayCheckboxes
        .filter(cb => cb.checked)
        .map(cb => parseInt(cb.value));
}

// ===============================================
// TIME UTILITIES
// ===============================================
function convertTo12Hour(time24) {
    const [hours, minutes] = time24.split(':').map(Number);
    
    if (hours === 0) {
        return `12:${String(minutes).padStart(2, '0')} ${t('ص')}`;
    } else if (hours === 12) {
        return `12:${String(minutes).padStart(2, '0')} ${t('م')}`;
    } else if (hours < 12) {
        return `${hours}:${String(minutes).padStart(2, '0')} ${t('ص')}`;
    } else {
        return `${hours - 12}:${String(minutes).padStart(2, '0')} ${t('م')}`;
    }
}

function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

// ===============================================
// TOAST NOTIFICATION
// ===============================================
function showToast(message, type = 'success') {
    DOM.toastMessage.textContent = message;
    
    DOM.toast.dataset.type = type;
    DOM.toast.classList.add('show');
    
    setTimeout(() => {
        DOM.toast.classList.remove('show');
    }, 3000);
}
// ===============================================
// SCHEDULE GENERATION LOGIC
// Core algorithm for generating conflict-free schedules
// ===============================================

// Check if two session arrays have time conflicts
function hasTimeConflict(sessions1, sessions2) {
    for (const session1 of sessions1) {
        for (const session2 of sessions2) {
            // Check if sessions are on the same day
            if (session1.day === session2.day) {
                const start1 = timeToMinutes(session1.startTime);
                const end1 = timeToMinutes(session1.endTime);
                const start2 = timeToMinutes(session2.startTime);
                const end2 = timeToMinutes(session2.endTime);
                
                // Precise conflict detection - even 1-minute overlap is a conflict
                if (start1 < end2 && start2 < end1) {
                    return true;
                }
            }
        }
    }
    return false;
}

// All sessions of a unit (theoretical + practical) in one array
function getUnitSessions(unit) {
    const sessions = [];

    if (unit.theoretical && unit.theoretical.schedule && unit.theoretical.schedule.sessions) {
        sessions.push(...unit.theoretical.schedule.sessions);
    }
    if (unit.practical && unit.practical.schedule && unit.practical.schedule.sessions) {
        sessions.push(...unit.practical.schedule.sessions);
    }

    return sessions;
}

// Does this unit clash with anything already in the schedule?
function unitConflictsWith(unit, schedule) {
    const sessions = getUnitSessions(unit);

    for (const existingUnit of schedule) {
        if (hasTimeConflict(sessions, getUnitSessions(existingUnit))) {
            return true;
        }
    }

    return false;
}

// Does every session of this unit fall on a day the student kept?
function unitFitsSelectedDays(unit, selectedDays) {
    return getUnitSessions(unit).every(session => selectedDays.includes(session.day));
}

// Validate that a schedule has no conflicts
function isValidSchedule(units, selectedDays = getSelectedDays()) {
    const allSessions = [];
    units.forEach(unit => allSessions.push(...getUnitSessions(unit)));

    // Check for conflicts between all session pairs
    for (let i = 0; i < allSessions.length; i++) {
        for (let j = i + 1; j < allSessions.length; j++) {
            if (hasTimeConflict([allSessions[i]], [allSessions[j]])) {
                return false; // Conflict found
            }
        }
    }

    // Check that all sessions are on selected days
    for (const session of allSessions) {
        if (!selectedDays.includes(session.day)) {
            return false; // Session on non-selected day
        }
    }

    return true; // No conflicts found
}

// Can the student actually take this section? Open sections, plus any section
// already registered in — a closed section you already hold is still yours.
function isSectionAvailable(section) {
    return section.status === 'مفتوحة' || isRegistered(section);
}

// Calculate score for a schedule (higher is better).
// `knownGapMinutes` avoids recomputing gaps when the caller already has them.
function calculateScheduleScore(units, knownGapMinutes) {
    let score = 100; // Base score

    units.forEach(unit => {
        // Theoretical section scoring
        if (unit.theoretical) {
            // A section you are already registered in is available to you no
            // matter what its status says, so it scores exactly like an open
            // one. It gets no bonus: ranking schedules by what you happen to
            // hold today would bury better timetables.
            score += isSectionAvailable(unit.theoretical) ? 20 : -5;

            if (isPreferredInstructor(unit.theoretical.instructor)) {
                score += 60; // Bonus for a preferred instructor
            }
        }

        // Practical section scoring
        if (unit.practical) {
            score += isSectionAvailable(unit.practical) ? 10 : -3;

            if (isPreferredInstructor(unit.practical.instructor)) {
                score += 30; // Bonus for a preferred instructor
            }
        }
    });
    
    // Penalty for gaps (prefer compact schedules)
    const totalGapMinutes = knownGapMinutes !== undefined
        ? knownGapMinutes
        : sumGapMinutes(calculateDailyGaps(units));

    score -= Math.floor(totalGapMinutes / 10);

    return score;
}

// Total free minutes between classes across the whole week
function sumGapMinutes(dailyGaps) {
    return Object.values(dailyGaps).reduce((total, dayGaps) => {
        return total + dayGaps.reduce((dayTotal, gap) => dayTotal + gap.gapMinutes, 0);
    }, 0);
}

// Calculate gaps between sessions for each day
function calculateDailyGaps(units) {
    const dailySchedules = {};
    const dailyGaps = {};

    // Organize sessions by day
    units.forEach(unit => {
        getUnitSessions(unit).forEach(session => {
            if (!dailySchedules[session.day]) {
                dailySchedules[session.day] = [];
            }
            dailySchedules[session.day].push({
                start: timeToMinutes(session.startTime),
                end: timeToMinutes(session.endTime),
                startTime: session.startTime,
                endTime: session.endTime
            });
        });
    });
    
    // Calculate gaps for each day
    Object.entries(dailySchedules).forEach(([day, sessions]) => {
        // Sort sessions by start time
        sessions.sort((a, b) => a.start - b.start);
        dailyGaps[day] = [];
        
        // Find gaps between consecutive sessions
        for (let i = 1; i < sessions.length; i++) {
            const gapMinutes = sessions[i].start - sessions[i-1].end;
            
            // Only consider gaps longer than 10 minutes
            if (gapMinutes > 10) {
                const gapHours = Math.floor(gapMinutes / 60);
                const gapMins = gapMinutes % 60;
                
                dailyGaps[day].push({
                    gapMinutes: gapMinutes,
                    gapText: gapHours > 0 ? 
                        `${gapHours}:${String(gapMins).padStart(2, '0')} ساعة فراغ` : 
                        `${gapMins} دقيقة فراغ`,
                    afterTime: sessions[i-1].endTime,
                    beforeTime: sessions[i].startTime
                });
            }
        }
    });
    
    return dailyGaps;
}

// Main schedule generation function
function generateSchedules() {
    // Validation
    if (selectedCourses.size === 0) {
        showToast(t('يرجى اختيار مادة واحدة على الأقل'), 'error');
        return;
    }
    
    const selectedDays = getSelectedDays();
    if (selectedDays.length === 0) {
        showToast(t('يرجى اختيار يوم واحد على الأقل'), 'error');
        return;
    }
    
    // Check mandatory courses
    if (mandatoryCourses.size > 0) {
        const missingMandatory = [];
        mandatoryCourses.forEach(courseCode => {
            if (!selectedCourses.has(courseCode)) {
                missingMandatory.push(courseCode);
            }
        });
        
        if (missingMandatory.length > 0) {
            showToast(t('هناك مواد صفرية غير محددة: {list}', {list: missingMandatory.join(', ')}), 'error');
            return;
        }
    }
    
    // Show loading state
    DOM.loadingState.style.display = 'block';
    DOM.resultsSection.style.display = 'none';
    
    // Start generation with small delay for UI update
    setTimeout(() => {
        try {
            const schedules = generateAllSchedulesComprehensive();
            displayResults(schedules);
        } catch (error) {
            console.error('Error generating schedules:', error);
            showToast(t('حدث خطأ أثناء توليد الجداول'), 'error');
            DOM.loadingState.style.display = 'none';
        }
    }, 100);
}

// ===============================================
// SCHEDULE FINGERPRINTS
// Used to guarantee every result is a distinct schedule
// ===============================================

// Identity of a schedule: the exact set of sections it uses.
// Two schedules sharing a signature are the same schedule.
function scheduleSignature(units) {
    const ids = [];

    units.forEach(unit => {
        if (unit.theoretical) ids.push(`T${unit.theoretical.code}#${unit.theoretical.sectionId}`);
        if (unit.practical) ids.push(`P${unit.practical.code}#${unit.practical.sectionId}`);
    });

    return ids.sort().join('|');
}

// Shape of a schedule in the weekly grid: same courses at the same times.
// Sections that differ only by number produce an identical grid, so this lets
// us collapse them into a single result.
function scheduleTimeSignature(units) {
    const slots = [];

    units.forEach(unit => {
        [unit.theoretical, unit.practical].forEach(section => {
            if (!section || !section.schedule || !section.schedule.sessions) return;
            const who = `${section.code}|${section.type}|${normalizeInstructor(section.instructor)}|${isSectionAvailable(section)}`;
            // A course with no times still makes the schedule a different one
            if (section.schedule.sessions.length === 0) slots.push(`${who}@none`);
            section.schedule.sessions.forEach(session => {
                slots.push(`${who}@${session.day}:${session.startTime}-${session.endTime}`);
            });
        });
    });

    return slots.sort().join('|');
}

// Reason the last run produced nothing useful (shown in the empty state)
let lastGenerationIssue = '';
// True when there were too many combinations to check them all
let lastSearchCutShort = false;

// The university restaurant serves lunch from 10:30 to 14:00
const LUNCH_FROM = 10 * 60 + 30;
const LUNCH_TO = 14 * 60;
const SEARCH_CAP = 200000;

// A break between two classes that is long enough for lunch while it is served
function isLunchGap(gap) {
    if (DOM.lunchMode.value === 'off') return false;
    const free = Math.min(timeToMinutes(gap.beforeTime), LUNCH_TO) - Math.max(timeToMinutes(gap.afterTime), LUNCH_FROM);
    return free >= (parseInt(DOM.lunchMinutes.value) || 30);
}

function readSettings() {
    return {
        minCredits: parseInt(DOM.minCredits.value),
        maxCredits: parseInt(DOM.maxCredits.value),
        includeClosedSections: DOM.includeClosedSections.checked,
        allowPartialSchedules: !DOM.onlyFullSchedules.checked,
        hideIdenticalTimes: DOM.hideIdenticalTimes.checked,
        strictInstructors: DOM.strictInstructors.checked && preferredInstructors.size > 0,
        selectedDays: getSelectedDays(),
        mandatory: new Set(mandatoryCourses),
        lunchMode: DOM.lunchMode.value,
        lunchMinutes: parseInt(DOM.lunchMinutes.value) || 30,
        splitLab: DOM.splitLab.checked,
        busy: busyTimes.slice()
    };
}

// The ways one course can be taken. Normally a theory section comes with its
// own lab. With splitting on, any theory section pairs with any lab of the course.
function unitsFor(courseCode, split) {
    const units = courseUnits[courseCode] || [];
    if (!split) return units;

    const paired = units.filter(unit => unit.theoretical && unit.practical);
    if (paired.length === 0) return units;

    const labs = units.filter(unit => unit.practical).map(unit => unit.practical);
    const out = units.filter(unit => unit.theoretical && !unit.practical);
    paired.forEach(unit => {
        labs.forEach(lab => {
            out.push({
                type: 'combined',
                theoretical: unit.theoretical,
                practical: lab,
                totalCredits: unit.totalCredits,
                split: lab !== unit.practical
            });
        });
    });
    return out;
}

// Everything about a week that ranking and display need, from lists of
// [day, start, end]. Time at university on a day runs from the first class to
// the last; a break is more than ten minutes between two classes.
function measureClasses(groups, lunchMinutes) {
    const days = [];
    for (const group of groups) {
        for (const c of group) (days[c[0]] || (days[c[0]] = [])).push(c);
    }

    const starts = [];
    let daysUsed = 0, lunchDays = 0, ends = 0, startSum = 0, span = 0, gapTotal = 0, gapLongest = 0;
    for (const classes of days) {
        if (!classes) continue;
        daysUsed++;
        classes.sort((a, b) => a[1] - b[1]);
        const first = classes[0][1];
        let free = LUNCH_FROM, lunch = 0, busyUntil = classes[0][2];
        for (let i = 0; i < classes.length; i++) {
            const start = classes[i][1], end = classes[i][2];
            lunch = Math.max(lunch, Math.min(start, LUNCH_TO) - free);
            free = Math.max(free, end);
            if (i > 0) {
                const gap = start - busyUntil;
                if (gap > 10) {
                    gapTotal += gap;
                    gapLongest = Math.max(gapLongest, gap);
                }
                busyUntil = Math.max(busyUntil, end);
            }
        }
        lunch = Math.max(lunch, LUNCH_TO - free);
        if (lunch >= lunchMinutes) lunchDays++;
        starts.push(first);
        startSum += first;
        ends += busyUntil;
        span += busyUntil - first;
    }

    return {
        daysUsed,
        lunchDays,
        starts,
        avgStart: daysUsed ? startSum / daysUsed : 0,
        avgEnd: daysUsed ? ends / daysUsed : 0,
        spanMinutes: span,
        totalGapMinutes: gapTotal,
        longestGap: gapLongest
    };
}

function measureWeek(units, lunchMinutes) {
    return measureClasses(units.map(unit => getUnitSessions(unit)
        .map(x => [x.day, timeToMinutes(x.startTime), timeToMinutes(x.endTime)])), lunchMinutes);
}

// Searches every combination and leaves ranking to sortSchedules(). With
// `probe` it only answers "is there at least one?", for explaining an empty run.
//
// Everything that depends on one section or on a pair of sections is worked
// out once before the search, so the search itself only adds numbers and
// looks up a conflict table.
function generateAllSchedulesComprehensive(settings = readSettings(), probe = false) {
    const {
        minCredits, maxCredits, includeClosedSections, allowPartialSchedules,
        hideIdenticalTimes, strictInstructors, selectedDays
    } = settings;

    const report = message => {
        if (!probe) lastGenerationIssue = message;
        return [];
    };
    if (!probe) {
        lastGenerationIssue = '';
        lastSearchCutShort = false;
    }

    const courseOptions = Array.from(selectedCourses).map(courseCode => {
        let units = unitsFor(courseCode, settings.splitLab);
        const first = units[0] && (units[0].theoretical || units[0].practical);

        const seen = new Set();
        units = units.filter(unit => {
            const signature = scheduleSignature([unit]);
            if (seen.has(signature)) return false;
            seen.add(signature);
            // A theory section and a lab that overlap can never be taken together
            return unitFitsSelectedDays(unit, selectedDays) && isValidSchedule([unit], selectedDays) &&
                !unitHitsBusyTime(unit, settings.busy || []);
        });

        // Registered sections stay in the pool even when closed
        if (!includeClosedSections) {
            units = units.filter(unit =>
                (!unit.theoretical || isSectionAvailable(unit.theoretical)) &&
                (!unit.practical || isSectionAvailable(unit.practical)));
        }

        // Strict mode only applies to courses a preferred instructor teaches,
        // otherwise the course would silently vanish from every schedule.
        if (strictInstructors) {
            const preferredUnits = units.filter(unitHasPreferredInstructor);
            if (preferredUnits.length > 0) units = preferredUnits;
        }

        return {
            code: courseCode,
            name: first ? first.name : courseCode,
            units,
            // A selected graduation project goes into every schedule
            isMandatory: settings.mandatory.has(courseCode) || !!(first && isProject(first))
        };
    });

    const names = options => options.map(option => option.name).join('، ');

    const blockedMandatory = courseOptions.filter(option => option.isMandatory && option.units.length === 0);
    if (blockedMandatory.length > 0) {
        return report(t('هذي المواد صفرية وما لها شعبة تناسب اختياراتك: {list}', {list: names(blockedMandatory)}));
    }

    const empty = courseOptions.filter(option => option.units.length === 0);
    if (!allowPartialSchedules && empty.length > 0) {
        return report(t('هذي المواد ما لها شعبة تناسب اختياراتك: {list}', {list: names(empty)}));
    }

    const usable = courseOptions.filter(option => option.units.length > 0);
    const mandatoryOptions = usable.filter(option => option.isMandatory);
    const ordered = [...mandatoryOptions, ...usable.filter(option => !option.isMandatory)];

    // ---- per-section and per-pair facts
    const units = [];
    const ranges = ordered.map(option => {
        const from = units.length;
        units.push(...option.units);
        return [from, units.length, !allowPartialSchedules || option.isMandatory];
    });
    const total = units.length;
    const sessions = units.map(getUnitSessions);
    const clash = new Uint8Array(total * total);
    for (let a = 0; a < total; a++) {
        for (let b = a + 1; b < total; b++) {
            if (hasTimeConflict(sessions[a], sessions[b])) clash[a * total + b] = clash[b * total + a] = 1;
        }
    }
    const classes = sessions.map(list => list.map(x => [x.day, timeToMinutes(x.startTime), timeToMinutes(x.endTime)]));
    const credits = units.map(unit => unit.totalCredits);
    const scorePart = units.map(unit => calculateScheduleScore([unit], 0) - 100);
    const closedPart = units.map(unit => [unit.theoretical, unit.practical].filter(x => x && !isSectionAvailable(x)).length);
    const preferredPart = units.map(unit => (unitHasPreferredInstructor(unit) ? 1 : 0));
    const look = hideIdenticalTimes ? units.map(unit => scheduleTimeSignature([unit])) : null;

    // Most credits the courses from position i onwards could still add
    const reachable = new Array(ordered.length + 1).fill(0);
    for (let i = ordered.length - 1; i >= 0; i--) {
        let best = 0;
        for (let u = ranges[i][0]; u < ranges[i][1]; u++) best = Math.max(best, credits[u]);
        reachable[i] = reachable[i + 1] + best;
    }

    const limit = probe ? 1 : SEARCH_CAP;
    const deadline = performance.now() + (probe ? 700 : 10000);
    let steps = 0;
    let stopped = false;

    const allSchedules = [];
    const byTimes = new Map();
    const chosen = [];

    function record(totalCredits) {
        if (chosen.length === 0) return;
        if (totalCredits < minCredits || totalCredits > maxCredits) return;

        const week = measureClasses(chosen.map(u => classes[u]), settings.lunchMinutes);
        if (settings.lunchMode === 'all' && week.lunchDays < week.daysUsed) return;

        let score = 100 - Math.floor(week.totalGapMinutes / 10), closed = 0, preferred = 0;
        for (const u of chosen) {
            score += scorePart[u];
            closed += closedPart[u];
            preferred += preferredPart[u];
        }

        // Of the schedules that look identical, keep the best one
        if (hideIdenticalTimes) {
            const key = chosen.map(u => look[u]).sort().join('||');
            const at = byTimes.get(key);
            if (at !== undefined) {
                if (score > allSchedules[at].score) {
                    allSchedules[at] = { units: chosen.map(u => units[u]), totalCredits, score, closed, preferred, ...week };
                }
                return;
            }
            byTimes.set(key, allSchedules.length);
        }

        allSchedules.push({ units: chosen.map(u => units[u]), totalCredits, score, closed, preferred, ...week });
    }

    function search(course, totalCredits) {
        if (stopped) return;
        if (allSchedules.length >= limit || ((++steps & 1023) === 0 && performance.now() > deadline)) {
            stopped = true;
            if (!probe) lastSearchCutShort = true;
            return;
        }
        if (totalCredits + reachable[course] < minCredits) return;

        if (course === ordered.length) {
            record(totalCredits);
            return;
        }

        const [from, to, required] = ranges[course];
        next: for (let u = from; u < to; u++) {
            const sum = totalCredits + credits[u];
            if (sum > maxCredits) continue;
            for (const other of chosen) if (clash[u * total + other]) continue next;

            chosen.push(u);
            search(course + 1, sum);
            chosen.pop();
            if (stopped) return;
        }

        if (!required) search(course + 1, totalCredits);
    }

    search(0, 0);

    if (allSchedules.length === 0 && mandatoryOptions.length > 1 &&
        generateMandatoryCombinations(mandatoryOptions, Infinity).length === 0) {
        return report(t('هذي المواد الصفرية تتعارض مع بعض: {list}', {list: names(mandatoryOptions)}));
    }

    return allSchedules;
}

// Generate combinations for mandatory courses only
function generateMandatoryCombinations(mandatoryOptions, maxCredits) {
    if (mandatoryOptions.length === 0) {
        return [{ units: [], totalCredits: 0 }];
    }

    const validCombinations = [];

    function generate(currentSchedule, courseIndex, totalCredits) {
        if (courseIndex >= mandatoryOptions.length) {
            if (isValidSchedule(currentSchedule)) {
                validCombinations.push({
                    units: [...currentSchedule],
                    totalCredits: totalCredits
                });
            }
            return;
        }

        const currentCourse = mandatoryOptions[courseIndex];

        for (const unit of currentCourse.units) {
            const newCredits = totalCredits + unit.totalCredits;

            if (newCredits > maxCredits) continue;
            if (unitConflictsWith(unit, currentSchedule)) continue;

            currentSchedule.push(unit);
            generate(currentSchedule, courseIndex + 1, newCredits);
            currentSchedule.pop();
        }
    }

    generate([], 0, 0);
    return validCombinations;
}
// ===============================================
// RESULTS DISPLAY
// Functions for rendering generated schedules
// ===============================================

// Ranking.
//
// By default a schedule is judged by its total cost, in minutes of the
// student's week: every drawback adds to it and every advantage takes off. This
// is the weighted soft-constraint model used in university timetabling. Judging
// by one criterion after another does not work here: "fewest days first" would
// prefer 3 days with 15 hours of breaks over 4 days with half an hour.
const COST = {
    day: 240,               // coming to university one more day is as bad as 4 hours of breaks
    longBreakFrom: 120,     // a break longer than 2 hours...
    longBreak: 0.5,         // ...costs half as much again for every minute past that
    closedCourse: 180,      // a course that needs a closed section may not be registrable
    registeredCourse: -120, // a course that keeps the section the student already holds
    preferredCourse: -90    // a course with one of the student's preferred instructors
};

function scheduleCost(s) {
    let cost = s.daysUsed * COST.day
        + s.totalGapMinutes
        + Math.max(0, s.longestGap - COST.longBreakFrom) * COST.longBreak;
    for (const unit of s.units) {
        let closed = false, registered = false;
        for (const section of [unit.theoretical, unit.practical]) {
            if (!section) continue;
            if (isRegistered(section)) registered = true;
            else if (section.status !== 'مفتوحة') closed = true;
        }
        if (closed) cost += COST.closedCourse;
        if (registered) cost += COST.registeredCourse;
        if (preferredInstructors.size && unitHasPreferredInstructor(unit)) cost += COST.preferredCourse;
    }
    return cost;
}

// What the student can put first with "sort by". Smaller is better.
const half = minutes => Math.round(minutes / 30);

const SORT_VALUES = {
    days: s => s.daysUsed,
    gaps: s => half(s.totalGapMinutes + s.longestGap),
    early: s => half(s.avgEnd),
    late: (s, from) => {
        let early = 0;
        for (const start of s.starts) if (start < from) early++;
        return early * 1000 - half(s.avgStart);
    },
    open: s => s.closed,
    doctors: s => -s.preferred,
    hours: s => -s.totalCredits
};

function sortSchedules(schedules) {
    // The preferred instructors can change after the schedules were generated
    for (const s of schedules) {
        s.preferred = preferredInstructors.size ? s.units.filter(unitHasPreferredInstructor).length : 0;
    }

    const from = parseInt(DOM.lateHour.value) || 600;
    // In order: more of the student's courses, lunch if they asked for it, their
    // own "sort by" choices as numbered, and the total cost for everything else.
    const values = [s => -s.units.length];
    if (DOM.lunchMode.value === 'some') values.push(s => s.daysUsed - s.lunchDays);
    for (const key of sortPriority) values.push(s => SORT_VALUES[key](s, from));
    values.push(scheduleCost, s => -s.score);

    // Each value is computed once per schedule, then compared in order
    const width = values.length;
    const keys = new Float64Array(schedules.length * width);
    schedules.forEach((s, i) => {
        for (let k = 0; k < width; k++) keys[i * width + k] = values[k](s);
    });

    const order = schedules.map((_, i) => i);
    order.sort((a, b) => {
        for (let k = 0; k < width; k++) {
            const d = keys[a * width + k] - keys[b * width + k];
            if (d) return d;
        }
        return a - b;
    });
    return order.map(i => schedules[i]);
}

// How many of the sorted schedules the student asked to see
function shownCount() {
    const max = parseInt(DOM.maxResults.value);
    return max > 0 ? Math.min(max, lastSchedules.length) : lastSchedules.length;
}

// When nothing came out: loosen one condition at a time and offer the ones
// that would give a schedule.
function findWaysOut() {
    const base = readSettings();
    const ways = [];
    const tryIt = (label, patch, apply) => {
        if (generateAllSchedulesComprehensive({ ...base, ...patch }, true).length > 0) ways.push({ label, apply });
    };
    const check = input => () => { input.checked = true; };

    if (base.lunchMode === 'all') {
        tryIt(t('خل بريك الغداء مو إلزامي'), { lunchMode: 'some' },
            () => { DOM.lunchMode.value = 'some'; renderLunch(); });
    }
    if (!base.includeClosedSections) {
        tryIt(t('إظهار الشعب المقفلة'), { includeClosedSections: true }, check(DOM.includeClosedSections));
    }
    if (!base.allowPartialSchedules) {
        tryIt(t('طفي «جداول فيها كل المواد المحددة فقط»'), { allowPartialSchedules: true },
            () => { DOM.onlyFullSchedules.checked = false; });
    }
    if (base.busy.length > 0) {
        tryIt(t('شيل الأوقات اللي أنت مشغول فيها'), { busy: [] },
            () => { busyTimes = []; renderBusy(); });
    }
    if (base.strictInstructors) {
        tryIt(t('إظهار شعب باقي الدكاترة'), { strictInstructors: false },
            () => { DOM.strictInstructors.checked = false; });
    }
    const dayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
    DOM.dayCheckboxes.forEach((box, i) => {
        if (box.checked) return;
        tryIt(t('أضف يوم {day} لأيام دوامك', {day: t(dayNames[i])}),
            { selectedDays: [...base.selectedDays, i + 1] }, check(box));
    });
    if (base.minCredits > 1) {
        tryIt(t('قلل أقل عدد ساعات (الحين {n})', {n: base.minCredits}), { minCredits: 1 },
            () => { DOM.minCredits.value = 1; });
    }
    if (base.maxCredits < 30) {
        tryIt(t('اقبل أكثر ساعات من {n}', {n: base.maxCredits}), { maxCredits: 30 },
            () => { DOM.maxCredits.value = 30; });
    }
    base.mandatory.forEach(code => {
        const units = courseUnits[code];
        if (!units || !units.length) return;
        const name = (units[0].theoretical || units[0].practical).name;
        const mandatory = new Set(base.mandatory);
        mandatory.delete(code);
        tryIt(t('خل مادة «{name}» مو صفرية', {name}), { mandatory }, () => {
            mandatoryCourses.delete(code);
            syncSelectionInputs();
        });
    });

    return ways;
}

function displayResults(schedules) {
    DOM.loadingState.style.display = 'none';
    lastSchedules = schedules;

    if (schedules.length === 0) {
        DOM.resultsSection.style.display = 'block';
        DOM.loadMoreContainer.style.display = 'none';
        DOM.resultsCount.textContent = t('{n} جدول', {n: 0});
        DOM.schedulesGrid.innerHTML = `
            <div class="glass-card empty-results">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <h2>${t('ما لقينا جدول')}</h2>
                ${lastGenerationIssue ? `<p>${lastGenerationIssue}</p>` : ''}
                <div class="why"></div>
            </div>
        `;

        const box = DOM.schedulesGrid.querySelector('.why');
        const ways = findWaysOut();
        const lead = document.createElement('span');
        lead.textContent = t(ways.length
            ? 'جرب واحد من هذي:'
            : 'ما تنحل بتغيير خيار واحد. قلل المواد الصفرية أو زد أيام الدوام.');
        box.appendChild(lead);
        ways.forEach(way => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn btn-secondary';
            button.textContent = way.label;
            button.addEventListener('click', () => {
                way.apply();
                saveChoices();
                generateSchedules();
            });
            box.appendChild(button);
        });

        DOM.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
    }

    renderSchedules();

    // Scroll to results
    DOM.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    showToast(t('تم توليد {n} جدول بنجاح', {n: shownCount()}), 'success');
}

// Sort and render from scratch. Called on generation and whenever the sort
// changes — sorting never re-runs the generator.
function renderSchedules() {
    lastSchedules = sortSchedules(lastSchedules);

    DOM.resultsSection.style.display = 'block';
    document.getElementById('searchNote').hidden = !lastSearchCutShort;
    const shown = shownCount();
    DOM.resultsCount.textContent = shown < lastSchedules.length
        ? t('أفضل {a} من {b} جدول', {a: shown, b: lastSchedules.length})
        : t('{n} جدول', {n: shown});
    DOM.schedulesGrid.innerHTML = '';
    renderedCount = 0;

    renderNextBatch();
}

// Render schedules in batches: building a thousand weekly grids at once is
// what made the page freeze after generation.
function renderNextBatch() {
    const total = shownCount();
    const nextCount = Math.min(renderedCount + RENDER_BATCH_SIZE, total);
    const fragment = document.createDocumentFragment();

    for (let i = renderedCount; i < nextCount; i++) {
        fragment.appendChild(createScheduleCard(lastSchedules[i], i + 1));
    }

    DOM.schedulesGrid.appendChild(fragment);
    renderedCount = nextCount;

    const remaining = total - renderedCount;
    DOM.loadMoreContainer.style.display = remaining > 0 ? 'block' : 'none';
    DOM.loadMoreHint.textContent = remaining > 0
        ? t('معروض {a} من {b} جدول', {a: renderedCount, b: total})
        : '';
}

// 13:50 — the same way the extension's timetable writes durations
function formatDuration(minutes) {
    return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

const CAP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/></svg>';

const isSharedView = () => document.body.classList.contains('shared-view');

function createScheduleCard(schedule, index) {
    const card = document.createElement('div');
    card.className = 'schedule-card';

    // daysUsed / totalGapMinutes were computed once during generation
    const { units, totalCredits, daysUsed, totalGapMinutes, spanMinutes } = schedule;

    const splitUnits = units.filter(unit => unit.split);
    const splitNote = splitUnits.length === 0 ? '' : `
        <div class="split-note">${t('النظري والعملي من شعبتين مختلفتين في: {list}. تأكد إنك تقدر تسجلها بهذا الشكل.', {list: splitUnits.map(unit => unit.theoretical.name).join('، ')})}</div>`;

    const closed = units
        .flatMap(unit => [unit.theoretical, unit.practical])
        .filter(section => section && section.status !== 'مفتوحة' && !isRegistered(section));
    const closedNote = closed.length === 0 || isSharedView() ? '' : `
        <div class="closed-note">
            <b>${t(closed.length === 1 ? 'هذي الشعبة مقفلة:' : 'هذي الشعب مقفلة:')}</b>
            ${closed.map(section => `<span>${section.name} · ${t(section.type)} · ${section.sectionId}</span>`).join('')}
        </div>`;

    const stat = (value, label, extra = '') =>
        `<span class="stat${extra}"><b>${value}</b>${t(label)}</span>`;

    const projects = units
        .map(unit => unit.theoretical || unit.practical)
        .filter(isProject)
        .map(section => `<span class="stat is-project" title="${section.name}">${CAP_ICON}${t('مشروع تخرج {n} ساعات', {n: parseInt(section.creditHours) || 0})}</span>`)
        .join('');

    const stats = [
        stat(units.length, 'مواد'),
        stat(totalCredits, 'ساعة'),
        daysUsed > 0 ? stat(formatDuration(spanMinutes - totalGapMinutes), 'ساعات دوام') : '',
        totalGapMinutes > 0 ? stat(formatDuration(totalGapMinutes), 'بريكات', ' is-accent') : '',
        totalGapMinutes > 0 ? stat(formatDuration(spanMinutes), 'المجموع') : '',
        DOM.lunchMode.value !== 'off' && daysUsed > 0 ? stat(`${schedule.lunchDays}/${daysUsed}`, 'غداء') : '',
        projects
    ].join('');

    card.innerHTML = `
        <div class="schedule-card-header">
            <div class="schedule-info">
                <h3>${t('الجدول {n}', {n: index})}</h3>
                <div class="schedule-stats">${stats}</div>
            </div>
            <div class="schedule-actions">
            <button type="button" class="btn share-schedule-btn" title="${t('مشاركة الجدول')}" aria-label="${t('مشاركة الجدول')}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"></path>
                    <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"></path>
                </svg>
            </button>
            <button type="button" class="btn copy-schedule-btn" title="${t('نسخ كـ JSON')}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="3"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
                JSON
            </button>
            <button class="btn export-schedule-btn" data-schedule-number="${index}" title="${t('تحميل كصورة')}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                ${t('صورة')}
            </button>
            </div>
        </div>
        <div class="schedule-table">
            ${createWeeklySchedule(units)}
        </div>
        ${splitNote}
        ${closedNote}
    `;

    card.querySelector('.copy-schedule-btn').addEventListener('click', () => copySchedule(schedule));
    card.querySelector('.share-schedule-btn').addEventListener('click', () => shareSchedule(schedule));

    return card;
}

// The schedule as data, for another tool or an AI to read. A section is
// identified by display_code + section (numbers repeat across courses), and
// `lab` is the practical section that goes with it.
function scheduleToJson(schedule) {
    const courses = schedule.units.map(unit => {
        const main = unit.theoretical || unit.practical;
        const lab = unit.theoretical && unit.practical ? unit.practical : null;
        const meetings = [unit.theoretical, unit.practical].filter(Boolean).flatMap(section =>
            section.schedule.sessions.map(session => ({
                section: String(section.sectionId),
                day: session.day,
                start: session.startTime,
                end: session.endTime,
                room: session.room || ''
            })));
        return {
            display_code: main.code,
            name: main.name,
            section: String(main.sectionId),
            lab: lab ? String(lab.sectionId) : '',
            credits: unit.totalCredits,
            registered: isRegistered(main),
            split_lab: !!unit.split,
            meetings
        };
    });

    const head = JSON.stringify({ format: 'iu-schedule', version: 1, total_credits: schedule.totalCredits });
    // One course per line: exact for a program, still readable when pasted in a chat
    return head.slice(0, -1) + ',"courses":[\n' + courses.map(c => '  ' + JSON.stringify(c)).join(',\n') + '\n]}';
}

async function copySchedule(schedule) {
    const text = scheduleToJson(schedule);
    let ok = false;
    try {
        await navigator.clipboard.writeText(text);
        ok = true;
    } catch (e) {
        const box = document.createElement('textarea');
        box.value = text;
        document.body.appendChild(box);
        box.select();
        ok = document.execCommand('copy');
        box.remove();
    }
    showToast(t(ok ? 'تم نسخ الجدول' : 'ما قدرنا ننسخ الجدول'), ok ? 'success' : 'error');
}

// ===============================================
// SHARING
// The whole schedule is compressed into the link, after the #. Nothing is
// uploaded, so it works on a static host like GitHub Pages.
// ===============================================
function packSchedule(schedule) {
    // open/closed is the sender's business and stale by the time it is read: not included
    const section = x => x ? [x.code, x.name, x.sectionId, x.type, x.creditHours, '', x.instructor,
        x.schedule.sessions.map(m => [m.day, m.startTime, m.endTime, m.room || ''])] : 0;
    return schedule.units.map(unit => [unit.totalCredits, section(unit.theoretical), section(unit.practical)]);
}

function unpackSchedule(packed) {
    const section = x => Array.isArray(x) ? {
        code: String(x[0]), name: String(x[1]), sectionId: String(x[2]), type: String(x[3]),
        creditHours: String(x[4]), status: String(x[5]), instructor: String(x[6]),
        schedule: { sessions: (x[7] || []).map(m => {
            if (!/^\d{1,2}:\d{2}$/.test(m[1]) || !/^\d{1,2}:\d{2}$/.test(m[2])) throw new Error('bad time');
            return { day: Number(m[0]), startTime: m[1], endTime: m[2], room: String(m[3]) };
        }) }
    } : null;

    const units = cleanData(packed).map(item => {
        const unit = { totalCredits: Number(item[0]) || 0 };
        const theoretical = section(item[1]), practical = section(item[2]);
        if (theoretical) unit.theoretical = theoretical;
        if (practical) unit.practical = practical;
        if (!theoretical && !practical) throw new Error('empty unit');
        return unit;
    });
    if (units.length === 0 || units.length > 20) throw new Error('bad size');

    return {
        units,
        totalCredits: units.reduce((n, unit) => n + unit.totalCredits, 0),
        score: 0,
        ...measureWeek(units, 30)
    };
}

async function pipeBytes(bytes, stream) {
    const piped = new Blob([bytes]).stream().pipeThrough(stream);
    return new Uint8Array(await new Response(piped).arrayBuffer());
}

async function shareLink(schedule) {
    const json = new TextEncoder().encode(JSON.stringify(packSchedule(schedule)));
    const bytes = await pipeBytes(json, new CompressionStream('deflate-raw'));
    let binary = '';
    bytes.forEach(b => { binary += String.fromCharCode(b); });
    const code = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return location.origin + location.pathname + '#s=' + code;
}

async function readSharedSchedule(code) {
    const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
    const json = await pipeBytes(bytes, new DecompressionStream('deflate-raw'));
    return unpackSchedule(JSON.parse(new TextDecoder().decode(json)));
}

async function shareSchedule(schedule) {
    try {
        const link = await shareLink(schedule);
        await navigator.clipboard.writeText(link);
        showToast(t('انتسخ رابط الجدول، أرسله لمن تبي'), 'success');
    } catch (error) {
        console.error(error);
        showToast(t('ما قدرنا نسوي رابط للجدول'), 'error');
    }
}

async function showSharedSchedule() {
    document.body.classList.add('shared-view');
    let schedule = null;
    try {
        schedule = await readSharedSchedule(location.hash.slice(3));
    } catch (error) {
        console.error(error);
    }

    DOM.resultsSection.style.display = 'block';
    DOM.loadMoreContainer.style.display = 'none';
    const draw = () => {
        document.querySelector('.page-head h1').textContent = t(schedule ? 'جدول انرسل لك' : 'هذا الرابط ما فتح');
        document.querySelector('.page-head p').textContent = t(schedule
            ? 'تقدر تحمله كصورة، أو تسوي جدولك أنت.'
            : 'ممكن انقص منه جزء وهو ينرسل. اطلب من صاحبك يرسله مرة ثانية.');
        DOM.schedulesGrid.innerHTML = '';
        if (schedule) DOM.schedulesGrid.appendChild(createScheduleCard(schedule, 1));
    };
    draw();
    window.addEventListener('sb:lang', draw);
}

function createWeeklySchedule(units) {
    const dayMapping = {1: 'الأحد', 2: 'الاثنين', 3: 'الثلاثاء', 4: 'الأربعاء', 5: 'الخميس'};

    const dailySchedules = {};
    units.forEach(unit => {
        [[unit.theoretical, 'نظري'], [unit.practical, 'عملي']].forEach(([section, type]) => {
            if (!section) return;
            section.schedule.sessions.forEach(session => {
                (dailySchedules[session.day] ||= []).push({ ...session, section, type });
            });
        });
    });

    Object.values(dailySchedules).forEach(sessions => {
        sessions.sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
    });

    const dailyGaps = calculateDailyGaps(units);
    const star = `<svg viewBox="0 0 24 24" fill="currentColor" aria-label="${t('دكتور مفضل')}"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1z"/></svg>`;

    let grid = '<div class="weekly-grid">';

    for (let dayIndex = 1; dayIndex <= 5; dayIndex++) {
        const sessions = dailySchedules[dayIndex] || [];
        const gaps = dailyGaps[dayIndex] || [];

        grid += `
            <div class="day-column${sessions.length === 0 ? ' is-off' : ''}">
                <div class="day-header">${t(dayMapping[dayIndex])}</div>
        `;

        if (sessions.length === 0) {
            grid += '<div class="no-sessions">' + t('يوم راحة') + '</div>';
        }

        sessions.forEach(session => {
            const section = session.section;
            let status = ' is-open', statusLabel = t('مفتوحة غير مسجلة');
            if (isSharedView()) {
                status = '';
                statusLabel = '';
            } else if (isRegistered(section)) {
                status = ' is-registered';
                statusLabel = t('مسجلة');
            } else if (section.status !== 'مفتوحة') {
                status = ' is-closed';
                statusLabel = t('مغلقة غير مسجلة');
            }

            const name = normalizeInstructor(section.instructor);
            const preferred = isPreferredInstructor(section.instructor);
            const instructor = name
                ? `<div class="session-instructor${preferred ? ' is-preferred' : ''}">${t('د. {name}', {name})}${preferred ? star : ''}</div>`
                : '';

            grid += `
                <div class="session-card${session.type === 'عملي' ? ' is-practical' : ''}${status}"${statusLabel ? ` title="${statusLabel}"` : ''}>
                    <div class="session-name">${section.name}</div>
                    <div class="session-time">${convertTo12Hour(session.startTime)} - ${convertTo12Hour(session.endTime)}</div>
                    <div class="session-chips">
                        <span class="chip chip-type">${t(session.type)}</span>
                        ${session.room ? `<span class="chip chip-room">${session.room}</span>` : ''}
                        <span class="chip">${section.sectionId}</span>
                        <span class="chip">${section.code}</span>
                    </div>
                    ${instructor}
                </div>
            `;

            const gapAfter = gaps.find(gap => gap.afterTime === session.endTime);
            if (gapAfter) {
                grid += isLunchGap(gapAfter)
                    ? `<div class="gap-indicator is-lunch">${t('بريك {d} (بريك غداء)', {d: formatDuration(gapAfter.gapMinutes)})}</div>`
                    : `<div class="gap-indicator">${t('بريك {d}', {d: formatDuration(gapAfter.gapMinutes)})}</div>`;
            }
        });

        grid += '</div>';
    }

    return grid + '</div>';
}

// Export schedule (placeholder for future implementation)
function exportSchedule(scheduleIndex) {
    showToast(`تصدير الجدول رقم ${scheduleIndex} - هذه الميزة قيد التطوير`, 'info');
}

// Make exportSchedule globally accessible
window.exportSchedule = exportSchedule;

// ===============================================
// INITIALIZATION
// ===============================================
// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// ===============================================
// Development console output
// ===============================================
console.log('%cSchedule Builder Module Loaded', 'color: #667eea; font-size: 16px; font-weight: bold;');
console.log('%cAlgorithm: Conflict-free schedule generation with backtracking', 'color: #764ba2; font-size: 12px;');