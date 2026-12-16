/**
 * Schedule Export to PNG Module
 * Handles exporting schedule to high-quality PNG image
 */

// Load html2canvas library dynamically
function loadHtml2Canvas() {
    return new Promise((resolve, reject) => {
        if (window.html2canvas) {
            resolve(window.html2canvas);
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
        script.onload = () => resolve(window.html2canvas);
        script.onerror = () => reject(new Error('Failed to load html2canvas'));
        document.head.appendChild(script);
    });
}

/**
 * Export schedule card to JPEG image (optimized for speed)
 * @param {HTMLElement} scheduleCard - The schedule card element to export
 * @param {number} scheduleNumber - Schedule number for filename
 */
async function exportScheduleToPNG(scheduleCard, scheduleNumber) {
    try {
        // Show loading indicator
        const exportBtn = scheduleCard.querySelector('.export-schedule-btn');
        const originalText = exportBtn.innerHTML;
        
        exportBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="animate-spin">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 6v6l4 2"></path>
            </svg>
            <span>${t('جاري التحويل...')}</span>
        `;
        exportBtn.disabled = true;

        // Load html2canvas (cached after first use)
        const html2canvas = await loadHtml2Canvas();

        // A copy of the card at its full size, off screen
        const clone = scheduleCard.cloneNode(true);
        clone.style.position = 'absolute';
        clone.style.left = '-99999px';
        clone.style.top = '0';
        // Cards skip rendering while off screen (content-visibility); left on,
        // the copy would be measured at a placeholder height and come out cut.
        clone.style.contentVisibility = 'visible';
        clone.style.containIntrinsicSize = 'none';
        // Always the desktop layout, so a phone gets the whole week in one image
        clone.style.width = '1220px';
        clone.style.maxWidth = 'none';
        clone.classList.add('is-export');
        clone.querySelector('.schedule-actions')?.remove();
        const legend = document.querySelector('.legend');
        if (legend) {
            const copy = legend.cloneNode(true);
            copy.style.padding = '12px 6px 4px';
            clone.appendChild(copy);
        }
        document.body.appendChild(clone);

        const width = clone.offsetWidth;
        const height = clone.scrollHeight;
        // Three times the size for a sharp image, within what canvases allow
        const scale = Math.min(3, Math.sqrt(15000000 / (width * height)));

        let canvas;
        try {
            canvas = await html2canvas(clone, {
                scale,
                useCORS: true,
                backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
                logging: false,
                width,
                height,
                windowWidth: 1280,
                windowHeight: height
            });
        } finally {
            clone.remove();
        }

        // PNG: text stays crisp, which JPEG does not do
        const blob = await new Promise((resolve, reject) =>
            canvas.toBlob(result => (result ? resolve(result) : reject(new Error('empty image'))), 'image/png'));
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        link.download = `schedule-${scheduleNumber}-${timestamp}.png`;
        link.href = url;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        showToast(t('تم تنزيل الجدول بنجاح!'), 'success');
        exportBtn.innerHTML = originalText;
        exportBtn.disabled = false;

    } catch (error) {
        console.error('Export error:', error);
        showToast(t('حدث خطأ أثناء تصدير الجدول'), 'error');

        // Restore button on error
        const exportBtn = scheduleCard.querySelector('.export-schedule-btn');
        exportBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span>${t('صورة')}</span>
        `;
        exportBtn.disabled = false;
    }
}

/**
 * Setup export buttons for all schedules
 * Fast JPEG export with 2-second cooldown
 */
let lastExportTime = 0;
const EXPORT_COOLDOWN = 2000; // 2 seconds cooldown

function setupExportButtons() {
    document.addEventListener('click', (e) => {
        if (e.target.closest('.export-schedule-btn')) {
            const btn = e.target.closest('.export-schedule-btn');
            
            // Check cooldown
            const now = Date.now();
            if (now - lastExportTime < EXPORT_COOLDOWN) {
                showToast(t('الرجاء الانتظار قليلاً قبل التصدير مرة أخرى'), 'warning');
                return;
            }
            
            const scheduleCard = btn.closest('.schedule-card');
            const scheduleNumber = btn.dataset.scheduleNumber;

            lastExportTime = now;
            exportScheduleToPNG(scheduleCard, scheduleNumber);
        }
    });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupExportButtons);
} else {
    setupExportButtons();
}

// Export functions for external use
window.exportScheduleToPNG = exportScheduleToPNG;
window.setupExportButtons = setupExportButtons;