// Arabic / English for the whole site. The Arabic text is the key: markup and
// scripts are written in Arabic, and t() returns it as is or translated.
// Theme and language live in localStorage; the IUM Extension writes the same
// keys (see bridge.js) so the site opens the way the extension is set.

const EN = {
    // shared
    'إضافة تسحب موادك من موقع الجامعة وتطلع لك كل جدول ممكن.': 'An extension that pulls your courses from the university site and gives you every possible schedule.',
    'ادخل من الكمبيوتر أفضل.': 'It is best to open this from your computer.',
    'افتح الموقع من Chrome أو Edge أو Brave على الكمبيوتر.': 'Open this site in Chrome, Edge or Brave on your computer.',
    'اختر موادك والدكاترة اللي تفضلهم': 'Pick your courses and favourite instructors',
    'كل جدول ممكن بلا تعارض': 'Every possible schedule, no conflicts',
    'جدولك المسجل مرتب وواضح': 'Your registered schedule, neat and clear',
    'سحب المواد وتسجيل دخول سريع بضغطة': 'Pull courses and sign in quickly with one click',
    'بريك الغداء وخيارات الجدول على كيفك': 'Lunch break and schedule options, your way',
    'إضافة للمتصفح تخدمك في موقع الجامعة من الدخول لين الجدول، وتسحب موادك بضغطة زر.': 'A browser extension that helps you on the university site from sign-in to your schedule, and pulls your courses with one click.',
    'سحب المواد بضغطة زر، وأزرار سريعة، وتسجيل دخول سريع': 'Pull courses with one click, quick buttons, and quick sign-in',
    'نظّم جدولك': 'Organize your schedule',
    'الأداة تشتغل على متصفحات الكمبيوتر': 'The tool works in desktop browsers',
    'ادخل من الكمبيوتر أفضل. الأداة إضافة لمتصفحات الكمبيوتر مثل Chrome وEdge وBrave، وما تشتغل على الجوال والآيباد.': 'It is best to open this from your computer. The tool is an extension for desktop browsers such as Chrome, Edge and Brave, and it does not run on phones or tablets.',
    'متصفحك ما يدعم الأداة': 'Your browser does not support the tool',
    'افتح الموقع من متصفح Chrome أو Edge أو Brave على الكمبيوتر.': 'Open this site in Chrome, Edge or Brave on your computer.',
    'إضافة للمتصفح تخدمك في موقع الجامعة، من الدخول لين الجدول.': 'A browser extension that helps you on the university site, from sign-in to your schedule.',
    'تسحب موادك من موقع الجامعة بضغطة زر، وتفتح لك منظم الجدول': 'Pulls your courses from the university site with one click and opens Schedule Organizer',
    'تسجيل دخول سريع: تحفظ بياناتك مشفّرة على جهازك وتعبّيها لك': 'Quick sign-in: keeps your details encrypted on your device and fills them in for you',
    'أزرار سريعة لصفحات الجامعة، لكل زر اختصاره': 'Quick buttons for the university pages, each with its own shortcut',
    'إبقاء الجلسة، وإخفاء المعدل من الواجهة': 'Keeps your session alive, and hides your GPA on screen',
    'الإضافة مثبتة عندك.': 'The extension is installed.',
    'إضافة للمتصفح': 'Extension',
    'EN': 'ع',
    'تسجيل دخول سريع': 'Quick sign in',
    'دخول سريع تلقائي': 'Automatic quick login',
    'تنزيل المواد على جهازك': 'Download courses to your device',
    'تعديل': 'Edit',
    'أوافق أن تحفظ الإضافة رقمي وكلمة مروري مشفّرة على جهازي، وتستخدمهم لتسجيل دخولي في موقع الجامعة.': 'I agree that the extension stores my ID and password encrypted on this device and uses them to sign me in to the university site.',
    'البحث في الإضافات والمظاهر': 'Search extensions and themes',
    'استكشاف': 'Discover',
    'الإضافات': 'Extensions',
    'المظاهر': 'Themes',
    'إزالة من Chrome': 'Remove from Chrome',
    'أمس': 'Yesterday',
    'آخر تحديث': 'latest update',
    'التعليم': 'Education',
    'تمت إضافة IUM Extension إلى Chrome': 'IUM Extension has been added to Chrome',
    'يمكنك إدارة إضافاتك بالنقر على «الإضافات» في قائمة الأدوات.': 'Manage your extensions by clicking Extensions in the Tools menu.',
    'تظهر أيقونة الإضافة فوق على اليمين (أو داخل قائمة الإضافات)، اضغط عليها': 'The extension icon appears at the top right (or inside the Extensions menu). Click it.',
    'إبقاء الجلسة': 'Keep session alive',
    'إخفاء المعدل من الواجهة': 'Hide GPA on dashboard',
    'أول شيء تحتاج تثبّت الإضافة.': 'First, you need to install the extension.',
    'اسحب من جديد': 'Get courses again',
    'اضغط «ثبّتها من المتجر»': 'Click “Get it from the store”',
    'إضافة إلى Chrome': 'Add to Chrome',
    'اضغط «إضافة إلى Chrome»': 'Click “Add to Chrome”',
    'اضغط أيقونة الإضافة فوق في المتصفح': 'Click the extension icon at the top of your browser',
    'سجّل رقمك وكلمة المرور، ووافق على الشرط، وبعدها «حفظ»': 'Enter your ID and password, accept the terms, then press “Save”',
    'اضغط «سحب المواد والانتقال إلى منظم الجدول»، أو Alt+S': 'Click “Get courses and open Schedule Builder”, or press Alt+S',
    'الرقم الجامعي': 'University ID',
    'كلمة المرور': 'Password',
    'أوافق على حفظ بياناتي مشفّرة على جهازي': 'I agree to store my details encrypted on my device',
    'حفظ': 'Save',
    'سحب المواد والانتقال إلى منظم الجدول': 'Get courses and open Schedule Builder',
    'الحساب المحفوظ': 'Saved account',
    'ارفع ملف المواد المطروحة أول، وبعدها ملف المواد المسجلة': 'Upload the offered courses file first, then the registered one',
    'تمت إضافة شعبك المسجلة': 'Your registered sections were added',
    'في': 'In',
    'كل جداولك الممكنة بضغطة زر': 'Every possible schedule, one click away',
    'تفتح موقع الجامعة وتسحب موادك، وترجعك هنا على طول.': 'It opens the university site, pulls your courses and brings you right back here.',
    'الجدول 1': 'Schedule 1',
    '5 مواد': '5 courses',
    '15 ساعة': '15 hours',
    'ما فيه تعارض': 'No conflicts',
    'اختر موادك، ويطلع لك كل جدول بلا تعارض': 'Pick your courses, get every schedule with no conflicts',
    'تسحب موادك من موقع الجامعة بضغطة زر، وترتبها على كيفك.': 'Pull your courses from the university site with one click, and arrange them your way.',
    'ثبّت الإضافة': 'Install the extension',
    'مرة وحدة من متجر كروم الرسمي.': 'Once, from the official Chrome Web Store.',
    'ثبّتها من المتجر': 'Get it from the store',
    'مثبتة': 'Installed',
    'اسحب موادك': 'Pull your courses',
    'تفتح موقع الجامعة وتسحب موادك، وترجعك هنا.': 'It opens the university site, pulls your courses and brings you back here.',
    'اسحب موادي': 'Get my courses',
    'رتّب جدولك': 'Arrange your schedule',
    'يطلع لك كل جدول ممكن بلا تعارض.': 'Get every possible schedule with no conflicts.',
    'كمّل للمنظم': 'Continue to the organizer',
    'الإضافة متوفرة رسمياً على': 'The extension is officially available on',
    'و': 'and',
    'ما تدعمها الإضافة. وفي': 'are not supported. In',
    'ثبّت أول': 'first install',
    'من متجرهم.': 'from their store.',
    'ثبّت الإضافة أول، فتحت لك صفحة المتجر': 'Install the extension first, the store page is open for you',
    'ما تبي تثبت الإضافة؟ في طريقة ثانية': 'Don’t want to install the extension? There is another way',
    'تنسخ سكربت وتشغله في موقع الجامعة، وبعدين ترفع الملف اللي يطلع لك هنا.': 'Copy a script, run it on the university site, then upload the file it gives you here.',
    'افتح موقع الجامعة ← النظام الأكاديمي': 'Open the university site → Academic system',
    'وافتح تبويب': 'and open the tab',
    'اضغط «انسخ السكربت» تحت، والصقه في Console واضغط': 'Press “Copy script” below, paste it in the Console and press',
    '. وإذا طلب منك المتصفح، اكتب': '. If the browser asks, type',
    'وانسخه مرة ثانية.': 'and copy it again.',
    'انتظر لين يكتمل، وينحفظ لك ملف JSON تلقائياً': 'Wait until it finishes, a JSON file is saved automatically',
    'ارفع الملف هنا واضغط «ابدأ بناء الجدول». وإذا تبي شعبك المسجلة، شغّله كمان في «المقررات المسجلة» وارفع ملفه بعد الأول.': 'Upload the file here and press “Start building”. For your registered sections, run it again on “Registered courses” and upload that file after the first.',
    'انسخ السكربت': 'Copy script',
    'السكربت': 'Script',
    'المواد اللي تبي تنزلها': 'Courses you want to take',
    'شغّل المفتاح اللي جنب المادة عشان تدخل في احتمالات الجدول، وعلّم «مادة صفرية» إذا لازم تكون في كل جدول.': 'Turn on the switch next to a course to include it in your schedules, and tick “Required” if it must be in every schedule.',
    'الأسهل': 'Easiest',
    'إضافة كروم': 'Chrome extension',
    'تثبتها مرة وحدة، وبعدها بضغطة زر تجيب موادك وتفتح لك منظم الجدول. قريباً في متجر كروم.': 'Install it once, then one click fetches your courses and opens the organizer. Coming soon to the Chrome Web Store.',
    'قريباً في متجر كروم': 'Coming soon to the Chrome Web Store',
    'بدون تثبيت': 'No install',
    'زر في المفضلة': 'A bookmark button',
    'تحط زر في مفضلة المتصفح، وتضغطه وأنت في صفحة المقررات المطروحة بموقع الجامعة.': 'Put a button in your bookmarks and press it on the offered courses page of the university site.',
    'ورني الطريقة': 'Show me how',
    'عندك ملف': 'You have a file',
    'رفع ملف المواد': 'Upload a courses file',
    'إذا عندك ملف المواد (JSON) من قبل، ارفعه وابدأ.': 'If you already have the courses file (JSON), upload it and start.',
    'طريقة قديمة: سكربت في Console': 'Old way: a Console script',
    'أداة طلابية مستقلة، لا تتبع الجامعة': 'Independent student tool, not affiliated with the university',
    'تواصل مع المطور': 'Contact the developer',
    'الخصوصية': 'Privacy',
    'اسحب الجدول يمين ويسار عشان تشوف كل الأيام': 'Swipe the schedule sideways to see all the days',
    'ضبط جدولك زي خويك': 'Get your schedule sorted like your friend',
    'اختار موادك، ويطلع لك كل جدول ممكن بلا تعارض': 'Pick your courses and get every schedule that fits without a conflict',
    'جرب الأداة': 'Try it',
    'تحديث المواد تلقائياً': 'Refresh courses automatically',
    'كل فترة تختارها، الإضافة تسحب المواد من موقع الجامعة وتحدث لك المفتوح والمغلق. موادك وخياراتك ما تتغير. يشتغل وهذي الصفحة قدامك، وأنت مسجل دخولك في موقع الجامعة.': 'As often as you choose, the extension reads the courses from the university site and updates what is open or closed. Your courses and options don’t change. It runs while this page is in front of you and you are signed in.',
    'كل دقيقة': 'Every minute',
    'كل دقيقتين': 'Every 2 minutes',
    'كل 3 دقائق': 'Every 3 minutes',
    'كل 5 دقائق': 'Every 5 minutes',
    'كل 10 دقائق': 'Every 10 minutes',
    'التحديث التلقائي يحتاج الإضافة، بآخر نسخة منها': 'Automatic refresh needs the extension, on its latest version',
    'آخر تحديث {time}': 'Last updated {time}',
    'وقف التحديث لأن دخولك في موقع الجامعة انتهى. سجل دخولك وشغله من جديد.': 'Stopped because you were signed out of the university site. Sign in and turn it on again.',
    'متوقف ما دام النظام الأكاديمي مفتوح عندك. يكمل لما تقفله.': 'Paused while the academic system is open. It continues when you close it.',
    'ما قدرنا نحدث هالمرة، بنجرب بعد شوي.': 'Could not refresh this time, we will try again shortly.',
    'صارت مفتوحة: {list}': 'Now open: {list}',
    'صارت مغلقة: {list}': 'Now closed: {list}',
    'فيه شعب جديدة، اضغط «توليد الجداول»': 'There are new sections, press “Generate schedules”',
    'مشروع تخرج {n} ساعات': 'Project · {n} cr',
    'غداء': 'lunch',
    'المجموع': 'total',
    'صورة': 'Image',
    'مشاركة الجدول': 'Share schedule',
    'أضفت كل موادك': 'All your courses are added',
    'مشاركة': 'Share',
    'انتسخ رابط الجدول، أرسله لمن تبي': 'Link copied, send it to anyone',
    'ما قدرنا نسوي رابط للجدول': 'Could not create the link',
    'جدول انرسل لك': 'A schedule shared with you',
    'تقدر تحمله كصورة، أو تسوي جدولك أنت.': 'You can save it as an image, or make your own.',
    'هذا الرابط ما فتح': 'This link did not open',
    'ممكن انقص منه جزء وهو ينرسل. اطلب من صاحبك يرسله مرة ثانية.': 'Part of it may have been cut off. Ask for it to be sent again.',
    'تحديث المواد من موقع الجامعة': 'Refresh courses from the university site',
    'جاري فتح موقع الجامعة...': 'Opening the university site...',
    'استخدام بدون إضافة': 'Use without the extension',
    'استخدام الأداة بدون إضافة': 'Using the tool without the extension',
    'اضغط Ctrl + Shift + B عشان يطلع لك شريط المفضلة في المتصفح.': 'Press Ctrl + Shift + B to show your browser’s bookmarks bar.',
    'اسحب الزر الأزرق اللي تحت وحطه في شريط المفضلة. تسويها مرة وحدة بس.': 'Drag the blue button below onto the bookmarks bar. You only do this once.',
    'ادخل موقع الجامعة وافتح «المقررات المطروحة وفق الخطة»، واضغط الزر من المفضلة. يفتح لك منظم الجدول وموادك فيه.': 'Open “Offered courses” on the university site and press the bookmark. Schedule Organizer opens with your courses in it.',
    'وإذا تبي شعبك المسجلة، افتح «المقررات المسجلة» واضغط نفس الزر.': 'For your registered sections, open “Registered courses” and press the same bookmark.',
    'سحب موادي': 'Get my courses',
    'نسخ رابط الزر': 'Copy the bookmark link',
    'فتح موقع الجامعة': 'Open the university site',
    'تم النسخ': 'Copied',
    'انسخ هذا الرابط': 'Copy this link',
    'أوقات أنا مشغول فيها (ما أبغى محاضرات فيها)': 'Times I’m busy (no classes then)',
    'مثل دوام أو مشوار. ما راح يطلع لك أي جدول فيه محاضرة بهذي الأوقات.': 'Like work or an errand. You won’t get any schedule with a class at these times.',
    'اليوم': 'Day',
    'كل الأيام': 'Every day',
    'من الساعة': 'From',
    'إلى الساعة': 'To',
    'إضافة الوقت': 'Add time',
    'من {a} إلى {b}': '{a} to {b}',
    'وقت النهاية لازم يكون بعد وقت البداية': 'The end time must be after the start time',
    'شيل الأوقات اللي أنت مشغول فيها': 'Remove your busy times',
    'تجي لحالها لما تسحب موادك. وتقدر تضيف أو تحذف منها بنفسك.': 'They fill in when you fetch your courses. You can add or remove any yourself.',
    'ما عندك شعب مسجلة.': 'You have no registered sections.',
    'إضافة شعبة': 'Add a section',
    'اختر المادة': 'Choose a course',
    'شعبة {n}': 'Section {n}',
    'إضافة': 'Add',
    'حذف': 'Remove',
    'مفتوحة غير مسجلة': 'Open, not registered',
    'مغلقة غير مسجلة': 'Closed, not registered',
    'مسجلة': 'Registered',
    'الجداول تترتب حسب اللي تختاره هنا وبنفس ترتيبه. «أكثر ساعات» مختار من البداية، وإذا شلته يمشي ترتيبك قبل عدد الساعات. وإذا تساوى جدولين، يطلع أول اللي فيه توازن أفضل بين أيام الدوام والبريكات والشعب المفتوحة وشعبك المسجلة.': 'Schedules are sorted by what you pick here, in that order. “More credits” is picked from the start; remove it and your order comes before the number of credits. When two schedules tie, the one with the better balance of days, breaks, open sections and your registered sections comes first.',
    'إذا ما اخترت شيء، نرتب بأقل أيام دوام وبعدها أقل بريكات.': 'If you pick nothing, we sort by fewest days, then shortest breaks.',
    'تقدر تختار أكثر من خيار. رقم 1 له الأفضلية الأعلى، وكل ما كبر الرقم قلت الأفضلية.': 'You can pick more than one. Number 1 has the highest priority, and a bigger number means a lower priority.',
    'مفتوحة وغير مسجلة': 'Open, not registered',
    'شعبة مغلقة': 'Closed section',
    'شعبة مسجلة': 'Registered section',
    'العودة إلى الرئيسية': 'Back to home',
    'منظم الجدول': 'Schedule Organizer',
    'منظم الجدول - الجامعة الإسلامية': 'Schedule Organizer - Islamic University',
    'أيام وساعات': 'Days and hours',
    'خيارات الجداول': 'Schedule options',
    'الجداول اللي فيها دكاترة مفضلين تاخذ تقييم أعلى وتطلع قبل غيرها.': 'Schedules with your preferred instructors rank higher and come first.',
    'لا تطلع لي جداول ناقصة مادة': 'No schedules missing a course',
    'إذا شغلته، كل جدول يطلع لك يكون فيه كل المواد اللي اخترتها. وإذا طفيته، يطلع لك بعد جداول ناقصة مادة أو أكثر، وتفيدك إذا موادك ما تجي كلها في جدول واحد.': 'When on, every schedule has all the courses you picked. When off, you also get schedules missing one or more, which helps when your courses don’t all fit in one schedule.',
    'طفي «لا تطلع لي جداول ناقصة مادة»': 'Turn off “No schedules missing a course”',
    'اختر المواد اللي تقبل فصل النظري عن العملي فقط.': 'Pick only the courses that allow theory and lab from different sections.',
    'المادة': 'Course',
    'إضافة المادة': 'Add course',
    'اختر المادة أول': 'Choose a course first',
    'أضفت كل المواد': 'All courses are added',
    'ما فيه مادة لها أكثر من شعبة عملي': 'No course has more than one lab section',
    'فصل شعبة النظري عن شعبة العملي': 'Allow theory and lab from different sections',
    'حالة خاصة.': 'Special case.',
    'عادةً العملي مربوط بشعبة النظري. في بعض الكليات والتخصصات تقدر تسجل النظري من شعبة والعملي من شعبة ثانية، وممكن تحتاج صلاحية خاصة. لا تفعل هذا الخيار إلا إذا كنت تقدر تغير شعبة العملي.': 'A lab is normally tied to its theory section. In some colleges and majors you can take theory from one section and the lab from another, and it may need special permission. Only turn this on if you can change your lab section.',
    'بدون ما تختار شيء، نرتب بأقل أيام دوام، بعدين أقل بريكات. وإذا تبي ترتيب ثاني، اضغط الأهم عندك أول. اضغطه مرة ثانية عشان تلغيه.': 'By default we sort by fewest days, then shortest breaks. For another order, tap what matters most first. Tap again to remove it.',
    'الشعب المفتوحة أول': 'Open sections first',
    'أفضل إن أول محاضرة تكون من الساعة': 'I prefer my first class to start from',
    '9 الصباح': '9 AM',
    '10 الصباح': '10 AM',
    '11 الصباح': '11 AM',
    '12 الظهر': '12 PM',
    '1 الظهر': '1 PM',
    'ساعات دوام': 'class hours',
    'المجموع مع البريكات': 'total with breaks',
    'النظري والعملي من شعبتين مختلفتين في: {list}. تأكد إنك تقدر تسجلها بهذا الشكل.': 'Theory and lab come from different sections in: {list}. Make sure you can register them this way.',
    'الاحتمالات عندك كثيرة جداً وما قدرنا نفحصها كلها. قلل المواد المختارة أو حدد موادك الصفرية عشان تشوف كل الجداول.': 'There are too many combinations to check them all. Select fewer courses or mark your required ones to see every schedule.',
    'الدكاترة المفضلين': 'Preferred instructors',
    'اختر الدكاترة المفضلين أول': 'Pick your preferred instructors first',
    'بريك الغداء': 'Lunch break',
    'مطعم الجامعة يقدم الغداء من 10:30 الصباح إلى 2 الظهر.': 'Free time to eat at the university restaurant, open 10:30 AM to 2 PM.',
    'غير مهم': 'Don’t care',
    'أفضل يكون عندي بريك غداء': 'On some days',
    'تطلع لك أول الجداول اللي فيها بريك غداء بأيام أكثر': 'Schedules with more lunch days come first',
    'إلزامي': 'Required',
    'ما تطلع لك إلا الجداول اللي فيها بريك غداء كل يوم': 'Only schedules with lunch on every day you attend',
    'مدة بريك الغداء': 'How long do you need?',
    'نص ساعة': 'Half an hour',
    '45 دقيقة': '45 minutes',
    'ساعة وزيادة': 'An hour or more',
    'ترتيب حسب': 'Sort by',
    'تقدر تختار أكثر من ترتيب، وأول واحد تضغطه هو الأهم. اضغطه مرة ثانية عشان تلغيه.': 'Tap what matters most first, then the next. Tap again to remove it.',
    'أقل أيام دوام': 'More days off',
    'أقل بريكات': 'Shorter breaks',
    'أخلص بدري': 'Finish early',
    'أبدأ متأخر': 'Start late',
    'أكثر ساعات': 'More credits',
    'أيام فيها غداء': 'lunch days',
    'بريك {d} (بريك غداء)': 'Break {d} (lunch)',
    'هذي الشعبة مغلقة:': 'This section is closed:',
    'هذي الشعب مغلقة:': 'These sections are closed:',
    'ما لقينا جدول': 'No schedule fits',
    'جرب واحد من هذي:': 'Any one of these gives you a schedule:',
    'ما تنحل بتغيير خيار واحد. قلل المواد الصفرية أو زد أيام الدوام.': 'More than one condition is in the way. Try fewer required courses or more days.',
    'خل بريك الغداء مو إلزامي': 'Make lunch “on some days”',
    'إظهار شعب باقي الدكاترة': 'Allow other instructors',
    'أضف يوم {day} لأيام دوامك': 'Attend on {day}',
    'قلل أقل عدد ساعات (الحين {n})': 'Accept fewer than {n} credits',
    'اقبل أكثر ساعات من {n}': 'Accept more than {n} credits',
    'خل مادة «{name}» مو صفرية': 'Make “{name}” optional',
    'هذي المواد صفرية وما لها شعبة تناسب اختياراتك: {list}': 'These are required but have no section that fits your options: {list}',
    'هذي المواد ما لها شعبة تناسب اختياراتك: {list}': 'These courses have no section that fits your options: {list}',
    'هذي المواد الصفرية تتعارض مع بعض: {list}': 'Your required courses cannot fit together without a conflict: {list}',
    'أفضل {a} من {b} جدول': 'Best {a} of {b} schedules',
    'نسخ كـ JSON': 'Copy as JSON',
    'تم نسخ الجدول': 'Schedule copied',
    'إضافة للجداول المفضلة': 'Add to favourites',
    'حذف من الجداول المفضلة': 'Remove from favourites',
    'تم حفظ الجدول في الجداول المفضلة': 'Saved to your favourite schedules',
    'تم حذف الجدول من الجداول المفضلة': 'Removed from your favourite schedules',
    'الجداول المفضلة': 'Favourite schedules',
    'إخفاء الجداول المفضلة': 'Hide favourite schedules',
    'ما عندك جداول مفضلة. اضغط النجمة على أي جدول عشان تحفظه هنا.': 'No favourites yet. Tap the star on any schedule to keep it here.',
    'ما قدرنا ننسخ الجدول': 'Could not copy the schedule',
    'موادك': 'Your courses',
    'عدد الساعات اللي تبي تسجلها': 'How many credit hours?',
    'أيام الدوام': 'Days you can attend',
    'إظهار شعب الدكاترة المفضلين فقط': 'Only my instructors’ sections',
    'إظهار الشعب المغلقة': 'Show closed sections',
    'إظهار جداول ما فيها كل موادي': 'Show schedules missing some courses',
    'شعبك المسجلة': 'Your registered sections',
    'الأفضل لك': 'Best for you',
    'أقل بريكات': 'Shortest breaks',
    'موادك وخياراتك تبقى مثل ما هي، حتى لو سحبت المواد من الإضافة مرة ثانية.': 'Keeps the courses and options you picked, even if you fetch your courses from the extension again.',
    'احفظ اختياراتي': 'Lock my choices',
    'اختياراتك محفوظة': 'Choices locked',
    'تم حفظ اختياراتك': 'Your choices are locked',
    'تم إلغاء حفظ اختياراتك': 'Your choices are unlocked',
    '{name} · {n} ساعات': '{name} · {n} credits',
    'اختر موادك، ويطلع لك كل جدول ممكن بلا تعارض': 'Pick your courses and get every schedule that fits without a conflict',
    'تطلع لك الجداول حتى لو فيها شعب مغلقة.': 'Adds closed sections, in case you are waiting for one to open.',
    'إذا موادك كلها ما تجتمع في جدول واحد، تطلع لك جداول فيها جزء منها.': 'Shows schedules even if not all your courses fit.',
    'إذا فيه جدولين بنفس الأوقات بالضبط، يطلع لك واحد منهم.': 'Two schedules with the same times and different section numbers show once.',
    'إذا اخترت دكتور، مادته ما تطلع لك إلا بالشعب اللي يدرسها هو. بدون هذا الخيار تطلع لك كل الشعب، وشعبه ترفع تقييم الجدول.': 'For a course your instructor teaches, only their sections are used. When off, their schedules just rank first.',
    'الشعب اللي أنت مسجل فيها تطلع لك حتى لو كانت مقفلة.': 'Your registered sections show up even if they are closed.',
    'صفرية': 'Required by level',
    'أدوات IU': 'IU Tools',
    'تبديل المظهر': 'Toggle theme',
    'العودة': 'Back',

    // landing
    'مولد الجداول - الجامعة الإسلامية': 'Schedule Builder - Islamic University',
    'مولد الجداول': 'Schedule Builder',
    'الجامعة الإسلامية': 'Islamic University',
    'الطريقة السريعة': 'The fast way',
    'إضافة كروم، بدون F12 وبدون رفع ملف': 'Chrome extension: no F12, no file upload',
    'ثبّت الإضافة مرة واحدة، وبعدها تسحب المواد المطروحة بضغطة زر واحدة وتفتح لك هذه الأداة وبياناتك جاهزة فيها.': 'Install the extension once. One click then fetches the offered courses and opens this tool with your data ready.',
    'نزّل الإضافة وفك الضغط': 'Download the extension and unzip it',
    'افتح': 'Open',
    'فعّل': 'Turn on',
    'وضع المطوّر': 'Developer mode',
    'اضغط': 'Click',
    'تحميل غير مُحزَّمة': 'Load unpacked',
    'واختر المجلد اللي فكيته': 'and pick the folder you unzipped',
    'افتح صفحة المقررات المطروحة واضغط أيقونة الإضافة ←': 'Open the offered courses page, click the extension icon →',
    'ابدأ السحب': 'Start',
    'تحميل الإضافة': 'Download the extension',
    'شرح التثبيت': 'How to install',
    'أو تابع الخطوات الثلاث بالأسفل للطريقة اليدوية عبر Console': 'Or follow the three steps below to do it manually from the Console',
    'استخرج بيانات المواد': 'Get the course data',
    'السكربت يسحب المواد المطروحة من النظام الأكاديمي': 'The script fetches the offered courses from the academic system',
    'نسخ السكربت': 'Copy script',
    'تحميل السكربت': 'Download script',
    'طريقة الاستخدام:': 'How to use it:',
    'انتقل إلى موقع الجامعة ← النظام الأكاديمي': 'Go to the university site → Academic system',
    'اختر: التسجيل الإلكتروني ← المقررات المطروحة وفق الخطة': 'Choose: E-registration → Offered courses by plan',
    'لفتح أدوات المطور': 'to open developer tools',
    'انتقل إلى تبويب': 'Go to the tab',
    'الصق السكربت واضغط': 'Paste the script and press',
    'انتظر حتى يكتمل التحميل (سيُحفظ ملف JSON تلقائياً)': 'Wait until it finishes (a JSON file is saved automatically)',
    'ارفع ملف المواد': 'Upload the courses file',
    'قم برفع ملف JSON الذي تم إنشاؤه من السكربت': 'Upload the JSON file the script created',
    'اسحب الملف هنا': 'Drop the file here',
    'أو انقر للتصفح': 'or click to browse',
    'JSON فقط': 'JSON only',
    'اصنع جدولك': 'Build your schedule',
    'اختر تفضيلاتك وولد الجداول': 'Pick your preferences and generate',
    'توليد جداول متعددة تلقائياً': 'Many schedules generated for you',
    'تجنب التعارضات الزمنية': 'No time conflicts',
    'تقليل الفراغات بين المحاضرات': 'Shorter breaks between classes',
    'تفضيل الشعب المفتوحة': 'Open sections first',
    'خيارات مرنة للتخصيص': 'Flexible options',
    'عرض احصائيات تفصيلية': 'Stats for every schedule',
    'ابدأ بناء الجدول': 'Start building',
    'أداة مطورة لطلاب الجامعة الإسلامية': 'Made for Islamic University students',
    'أداة مستقلة - غير تابعة رسمياً للجامعة': 'Independent tool, not affiliated with the university',
    'سكربت سحب المواد المطروحة': 'Offered courses script',

    'تعذّر تحميل السكربت، افتح الرابط في الوصف يدوياً': 'Could not load the script, open the link manually',
    'يرجى رفع ملف JSON فقط': 'Please upload a JSON file',
    'تم تحميل الملف بنجاح': 'File loaded',
    'خطأ في قراءة الملف': 'Could not read the file',
    'تم الاستلام من الإضافة': 'Received from the extension',
    'موادك محفوظة': 'Your courses are saved',
    '{n} شعبة جاهزة': '{n} sections ready',
    'تم استلام {n} شعبة من الإضافة': 'Received {n} sections from the extension',
    'تم نسخ السكربت': 'Script copied',
    'تعذّر النسخ التلقائي، انسخ السكربت يدوياً': 'Could not copy, copy the script manually',
    'تم تحميل السكربت': 'Script downloaded',
    'يرجى رفع ملف المواد أولاً': 'Upload the courses file first',

    // builder
    'بناء الجدول - مولد الجداول': 'Build schedule - Schedule Builder',
    'بناء الجدول الدراسي': 'Build your schedule',
    'اختر موادك وخياراتك، وبعدها اضغط «توليد الجداول»': 'Pick your courses and preferences, then generate',
    'اختيار المواد': 'Courses',
    'تحديد الكل': 'Select all',
    'إلغاء التحديد': 'Clear',
    'إعدادات الجدول': 'Settings',
    'نطاق الساعات المعتمدة': 'Credit hours range',
    'من': 'From',
    'إلى': 'To',
    'الحد الأقصى للنتائج': 'Maximum results',
    'تضمين الشعب المغلقة': 'Include closed sections',
    'السماح بالجداول الجزئية': 'Allow partial schedules',
    'إخفاء الجداول المتطابقة في الأوقات': 'Hide schedules with identical times',
    'اختيار أيام الدوام': 'Days',
    'الأحد': 'Sunday',
    'الاثنين': 'Monday',
    'الثلاثاء': 'Tuesday',
    'الأربعاء': 'Wednesday',
    'الخميس': 'Thursday',
    'الدكاترة المفضلون': 'Preferred instructors',
    'ابحث عن اسم الدكتور...': 'Search by name...',
    'لا يوجد دكتور بهذا الاسم': 'No instructor by that name',
    'إلزامي: استبعد شعب غير المفضلين': 'Strict: only preferred instructors',
    'الشعب المسجلة مسبقاً': 'Already registered sections',
    'أدخل أرقام الشعب (مفصولة بفواصل)': 'Section numbers, separated by commas',
    'مثال: 3014, 3021, 4061': 'e.g. 3014, 3021, 4061',
    'توليد الجداول': 'Generate schedules',
    'جارٍ توليد الجداول...': 'Generating schedules...',
    'قد يستغرق الأمر بضع ثوانٍ': 'This can take a few seconds',
    'النتائج': 'Results',
    'ترتيب حسب': 'Sort by',
    'الأفضل (النقاط)': 'Best (score)',
    'أقل أيام دوام': 'Fewest days',
    'أقل فراغات': 'Shortest breaks',
    'عرض المزيد': 'Show more',

    'لم يتم العثور على بيانات المواد': 'No course data found',
    'تم تحميل البيانات بنجاح': 'Courses loaded',
    'خطأ في تحميل البيانات': 'Could not load the data',
    'لا توجد أسماء دكاترة في ملف المواد': 'The courses file has no instructor names',
    '{n} شعبة': '{n} sections',
    'نظري + عملي': 'Theory + lab',
    'نظري': 'Theory',
    'عملي': 'Lab',
    '{n} ساعات': '{n} credits',
    '{n} شعب': '{n} sections',
    'مادة صفرية (لازم تكون في كل جدول)': 'Required in every schedule',
    'تم تحديد جميع المواد': 'All courses selected',
    'تم إلغاء تحديد جميع المواد': 'Selection cleared',
    'تم جلب {n} شعبة مسجلة تلقائياً': '{n} registered sections filled in',
    'شعب غير موجودة: {list}': 'Sections not found: {list}',
    'ص': 'AM',
    'م': 'PM',
    'يرجى اختيار مادة واحدة على الأقل': 'Pick at least one course',
    'يرجى اختيار يوم واحد على الأقل': 'Pick at least one day',
    'هناك مواد صفرية غير محددة: {list}': 'Required courses not selected: {list}',
    'حدث خطأ أثناء توليد الجداول': 'Something went wrong while generating',
    'لا توجد شعبة متاحة للمواد الصفرية: {list}. راجع الأيام المختارة أو الشعب المغلقة': 'No section available for the required courses: {list}. Check the days or closed sections',
    'لا يمكن الجمع بين المواد الصفرية المختارة بدون تعارض': 'The required courses cannot fit together without a conflict',
    'لا يوجد جدول يضم كل المواد المختارة ضمن نطاق الساعات. جرّب تفعيل "السماح بالجداول الجزئية"': 'No schedule fits all selected courses in this hours range. Try "Allow partial schedules"',
    '{n} جدول': '{n} schedules',
    'لا توجد جداول متاحة': 'No schedules found',
    'جرب تعديل خياراتك أو تضمين الشعب المغلقة': 'Try changing your options or including closed sections',
    'تم توليد {n} جدول بنجاح': '{n} schedules generated',
    'معروض {a} من {b} جدول': 'Showing {a} of {b}',
    'مواد': 'courses',
    'ساعة': 'credits',
    'أيام دوام': 'days',
    'بريكات': 'breaks',
    'شعبة مغلقة': 'closed section',
    'شعب مغلقة': 'closed sections',
    'الجدول {n}': 'Schedule {n}',
    'تحميل كصورة': 'Save as image',
    'دكتور مفضل': 'Preferred instructor',
    'يوم راحة': 'Day off',
    'مسجلة': 'Registered',
    'مغلقة': 'Closed',
    'د. {name}': 'Dr. {name}',
    'بريك {d}': 'Break {d}',

    'جاري التحويل...': 'Saving...',
    'تم تنزيل الجدول بنجاح!': 'Image saved',
    'حدث خطأ أثناء تصدير الجدول': 'Could not save the image',
    'الرجاء الانتظار قليلاً قبل التصدير مرة أخرى': 'Wait a moment before saving again'
};

function readPref(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
}

function writePref(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage blocked or full */ }
}

// Bumped with every release, together with version.json and the ?v= in the pages
const BUILD = '20261218l';

let lang = readPref('lang') === 'en' ? 'en' : 'ar';

function t(text, vars) {
    let out = lang === 'en' && EN[text] !== undefined ? EN[text] : text;
    if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return out;
}

(function () {
    const root = document.documentElement;

    // Containers the page scripts fill in themselves (already through t())
    const DYNAMIC = '#resultsCount, #loadMoreHint, #fileName, #fileSize, #toastMessage, #coursesList, ' +
        '#instructorsList, #schedulesGrid, #preferredInstructorsDisplay, #registeredSectionsDisplay, ' +
        '#scriptCode, #pinLabel, #registeredList, #registeredCourse, #registeredOptions, #busyList, #busyFrom, #busyTo, #importModal, #autoStatus, #splitList, #splitCourse, #favLabel, #favCount, #favoritesGrid, script, .lang-toggle';
    const textOrigins = new WeakMap();
    const attrOrigins = new WeakMap();
    let titleOrigin = null;

    function translateStatic() {
        if (titleOrigin === null) titleOrigin = document.title;
        document.title = t(titleOrigin);

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (node.parentElement.closest(DYNAMIC)) continue;
            if (!textOrigins.has(node)) textOrigins.set(node, node.data);
            const original = textOrigins.get(node);
            const key = original.replace(/\s+/g, ' ').trim();
            if (!key || EN[key] === undefined) continue;
            node.data = lang === 'en'
                ? original.match(/^\s*/)[0] + EN[key] + original.match(/\s*$/)[0]
                : original;
        }

        document.querySelectorAll('[placeholder], [title], [aria-label]').forEach(el => {
            if (el.closest(DYNAMIC)) return;
            if (!attrOrigins.has(el)) {
                attrOrigins.set(el, ['placeholder', 'title', 'aria-label']
                    .filter(a => el.hasAttribute(a))
                    .map(a => [a, el.getAttribute(a)]));
            }
            attrOrigins.get(el).forEach(([a, value]) => el.setAttribute(a, t(value)));
        });

        document.querySelectorAll('.lang-toggle').forEach(b => {
            b.textContent = lang === 'en' ? 'ع' : 'EN';
        });
    }

    function applyTheme() {
        const saved = readPref('theme');
        if (saved === 'light') root.dataset.theme = 'light';
        else root.dataset.theme = 'dark';
        // لون شريط الجوال فوق يتبع المظهر
        const bar = document.querySelector('meta[name="theme-color"]');
        if (bar) bar.content = root.dataset.theme === 'light' ? '#e9e9ee' : '#0a0a11';
    }

    function applyDirection() {
        root.lang = lang;
        root.dir = lang === 'en' ? 'ltr' : 'rtl';
    }

    function setLang(next) {
        lang = next === 'en' ? 'en' : 'ar';
        writePref('lang', lang);
        applyDirection();
        translateStatic();
        window.dispatchEvent(new CustomEvent('sb:lang'));
    }

    applyTheme();
    applyDirection();

    window.toggleTheme = function () {
        writePref('theme', root.dataset.theme === 'light' ? 'dark' : 'light');
        applyTheme();
    };
    window.toggleLang = function () {
        setLang(lang === 'en' ? 'ar' : 'en');
    };

    // The extension changed theme or language (bridge.js wrote localStorage)
    window.addEventListener('sb:extension-prefs', () => {
        applyTheme();
        const next = readPref('lang') === 'en' ? 'en' : 'ar';
        if (next !== lang) setLang(next);
    });

    document.addEventListener('DOMContentLoaded', translateStatic);
})();

// GitHub Pages lets browsers keep a page for ten minutes. If a newer build is
// out, open it right away (never while results are on screen).
(function () {
    function check() {
        if (document.querySelector('.schedule-card')) return;
        fetch('version.json', { cache: 'no-store' })
            .then(res => (res.ok ? res.json() : null))
            .then(data => {
                if (!data || !data.v || data.v === BUILD) return;
                try {
                    if (sessionStorage.getItem('sb_updated_to') === data.v) return;
                    sessionStorage.setItem('sb_updated_to', data.v);
                } catch (e) { return; }
                location.replace(location.pathname + '?v=' + encodeURIComponent(data.v) + location.hash);
            })
            .catch(() => { /* offline */ });
    }
    check();
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
    });
    setInterval(check, 5 * 60 * 1000);
})();
