<div align="center">

# منظم الجدول · Schedule Organizer

**اختر موادك، ويطلع لك كل جدول دراسي ممكن بلا تعارض، مرتبة من الأفضل.**

لطلاب الجامعة الإسلامية بالمدينة المنورة. يشتغل في المتصفح، بلا تسجيل وبلا سيرفر.

[**جرب الأداة**](https://abdullatif-kh.github.io/schedule-builder/) · [English](#english)

<img src="docs/screenshots/03-results-dark.png" alt="نتائج منظم الجدول" width="100%">

</div>

<div dir="rtl">

## وش يسوي

- **يطلع كل الاحتمالات.** كل تركيبة شعب ممكنة من موادك، بلا أي تعارض في الوقت.
- **يرتبها لك.** يوازن بين أيام الدوام والبريكات وشعبك المسجلة والشعب المفتوحة، أو ترتب أنت باللي يهمك.
- **يحترم يومك.** أيام الدوام، عدد الساعات، أوقات أنت مشغول فيها، وبريك غداء في وقت مطعم الجامعة.
- **يفهم موادك.** النظري مع العملي، المواد الصفرية، مشروع التخرج، والشعب المقفلة.
- **تشاركه.** رابط للجدول ترسله لصاحبك، أو صورة عالية الدقة.
- **عربي وإنجليزي**، فاتح وداكن، وعلى الجوال.

## الخيارات

<img src="docs/screenshots/02-options.png" alt="خيارات بناء الجدول" width="100%">

## فاتح أو داكن

<img src="docs/screenshots/04-results-light.png" alt="النتائج في الوضع الفاتح" width="100%">

## تشاركه مع صاحبك

الجدول كامل محفوظ داخل الرابط نفسه، فما ينرفع لأي مكان.

<img src="docs/screenshots/05-shared.png" alt="جدول مشارك برابط" width="100%">

## كيف تبدا

افتح [الموقع](https://abdullatif-kh.github.io/schedule-builder/) وادخل موادك بواحدة من هذي:

1. **الإضافة** (الأسهل): تحملها من [متجر كروم الرسمي](https://chromewebstore.google.com/detail/obfpbdffelpmlegimgafplkjfjokmpog) وتضغط «اسحب موادي»، فتسحب لك المواد من موقع الجامعة وترجعك للموقع. تشتغل على Chrome وEdge وBrave وOpera وVivaldi وArc.
2. **بدون إضافة**: تنسخ سكربت من الموقع وتشغله في Console موقع الجامعة، وبعدين ترفع ملف المواد اللي يطلع لك.

<img src="docs/screenshots/01-home.png" alt="الصفحة الرئيسية" width="100%">

## الخصوصية

بناء الجداول كله يصير على جهازك. ما فيه حسابات، ولا سيرفر، ولا تتبع. التفاصيل في [سياسة الخصوصية](https://abdullatif-kh.github.io/schedule-builder/privacy.html).

## تنبيه

أداة طلابية مستقلة، سواها طالب بجهد شخصي. لا تتبع الجامعة ولا تمثلها، وما تسجل لك أي مادة. راجع جدولك في موقع الجامعة قبل ما تعتمد عليه.

</div>

---

## English

Pick your courses and get every class schedule that fits without a conflict, best first. Made for students of the Islamic University of Madinah.

- Searches every valid combination of sections, including theory and lab pairs
- Ranks by days on campus, break time, open sections and your registered sections, or by your own priorities
- Credit range, days off, busy times and a lunch break
- Share a schedule as a link or a high resolution image
- Arabic and English, light and dark, desktop and mobile
- Runs entirely in the browser: no accounts, no server, no tracking

**[Open the app](https://abdullatif-kh.github.io/schedule-builder/)**

### Project layout

```
├── index.html              Home page
├── schedule-builder.html   The organizer
├── privacy.html            Privacy policy
├── version.json            Current release, checked by open pages
├── assets
│   ├── css/styles.css
│   └── js
│       ├── builder.js      Schedule generation, ranking and UI
│       ├── export.js       Save a schedule as an image
│       ├── home.js         Home page
│       ├── i18n.js         Arabic / English and theme
│       ├── import.js       The bookmark importer
│       └── scraper.js      Console script (import without the extension)
└── docs/screenshots
```

Plain HTML, CSS and JavaScript. No build step: serve the folder with any static server.

### Contact

[@Abdullatif-kh](https://github.com/Abdullatif-kh)

This is an independent student project. It is not affiliated with or endorsed by the Islamic University of Madinah.
