const TRANSLATIONS = {
  ar: {
    brandSub: 'منطقة الحديد',
    navFeatures: 'المزايا',
    navArsenal: 'الأسلحة',
    navMap: 'الخريطة',
    navDownload: 'مركز التحميل',
    navControls: 'التحكم',
    navFaq: 'الأسئلة الشائعة',
    btnPlayNow: 'العب الآن',
    btnDownloadCenter: 'تحميل وتثبيت اللعبة',
    heroKicker: 'TACTICAL 3D BATTLE ROYALE • v1.2.0',
    heroSubtitle: 'منطقة الحديد — البقاء للأذكى والأسرع',
    heroDesc: 'اقفز بالمظلة فوق جزيرة متوسطية محاصرة بالدائرة الزرقاء، اجمع الأسلحة والمناظير والدروع، قاتل خصوماً أذكياء في مبانٍ وموانئ مفتوحة، وكن الناجي الأخير. جاهزة للعب الفوري أو التحميل والتثبيت على الكمبيوتر والجوال.',
    platWeb: 'WebGL متصفح مباشر',
    platWin: 'Windows / macOS / Linux',
    platMobile: 'Android & iOS (PWA / Capacitor)',
    statPlayers: 'مقاتلاً في كل مباراة',
    statWeapons: 'أسلحة تكتيكية + قنابل يدوية',
    statZones: 'مراحل للدائرة الآمنة',
    statFps: 'محرك WebGL ثلاثي الأبعاد',
    featEyebrow: 'CORE EXPERIENCE',
    featTitle: 'ميكانيكيات باتل رويال متكاملة',
    featLead: 'مصممة لتمنحك نفس التوتر التكتيكي والإيقاع السريع في خريطة مفتوحة دون الحاجة لتثبيت عشرات الجيجابايت.',
    f1Title: 'هبوط بالمظلة قابل للتوجيه',
    f1Desc: 'تبدأ كل مباراة وأنت تهبط من الجو فوق الجزيرة. وجّه مظلتك نحو الميناء أو القاعدة العسكرية أو القرية، مع عدّاد ارتفاع وهبوط سريع اختياري.',
    f2Title: 'منظور ثالث وأول مع مناظير',
    f2Desc: 'بدّل بحرية بين المنظور الثالث (TPP) والمنظور الأول (FPP) بالضغط على V، واستخدم التصويب الدقيق ADS بالزر الأيمن مع عدسات Red Dot و4x.',
    f3Title: 'ذكاء اصطناعي حيّ ومنافس',
    f3Desc: 'الخصوم يهاجمون بعضهم البعض أيضاً، يجمعون الأسلحة، يتحركون داخل المنطقة الآمنة، يناورون أثناء الاشتباك، ويسقطون صناديق غنائم كاملة عند هزيمتهم.',
    f4Title: 'إنزال جوي ودائرة متقلصة',
    f4Desc: 'صناديق إمداد تهبط بمظلة ودخان أحمر كثيف تحتوي على قنّاصة Kar98k ودروع مستوى 3. بينما تتقلص المنطقة الزرقاء لإجبار الجميع على المواجهة الأخيرة.',
    f5Title: 'نظام دروع وإسعافات وقنابل',
    f5Desc: 'خوذ وسترات واقية بثلاث مستويات تقلل الضرر بفعالية، حقائب إسعاف مع شريط علاج، ومشروبات طاقة، وقنابل يدوية بموجة انفجار وشظايا.',
    f6Title: 'صوتيات تفاعلية وتحكم باللمس',
    f6Desc: 'مؤثرات صوتية مولدة لحظياً عبر Web Audio API لكل سلاح وخطوة وانفجار وإصابة رأس، مع عصا تحكم وأزرار لمس متكاملة لأجهزة الجوال والتابلت.',
    arsEyebrow: 'TACTICAL ARMORY',
    arsTitle: 'ترسانة الأسلحة والعتاد',
    arsLead: 'لكل سلاح صوت خاص، ومعدل ارتداد، وانتشار رصاص، ومؤثرات لهب ونماذج ثلاثية الأبعاد مميزة.',
    arsCapDefault: 'بندقية هجومية متوازنة',
    lblDamage: 'الضرر',
    lblFireRate: 'معدل الإطلاق',
    lblRange: 'المدى الفعّال',
    lblControl: 'الثبات والتحكم',
    lblMag: 'السعة',
    lblReload: 'التعبئة',
    lblAmmo: 'الذخيرة',
    mapEyebrow: 'ISLAND BATTLEGROUND',
    mapTitle: 'خريطة جزيرة الحديد',
    mapLead: 'خمس مناطق رئيسية متصلة بطرق ترابية ومبانٍ مفتوحة قابلة للدخول. اضغط على أي نقطة لاكتشاف مستوى الغنائم.',
    dlEyebrow: 'OFFICIAL DOWNLOAD CENTER',
    dlTitle: 'حمّل وثبّت اللعبة بالطريقة المناسبة لجهازك',
    dlLead: 'جميع الحزم رسمية ونظيفة وجاهزة للتشغيل الفوري أو النشر. يمكنك التثبيت المباشر من المتصفح أو تحميل حزمة ZIP كاملة.',
    dlPwaTitle: 'التثبيت المباشر كتطبيق (PWA)',
    dlRecommended: 'موصى به',
    dlPwaDesc: 'أسهل وأسرع طريقة على Android وiPhone وWindows وmacOS. تظهر أيقونة اللعبة على شاشتك الرئيسية بملء الشاشة وتعمل بدون إنترنت بعد التحميل الأول.',
    dlAutoUpdate: 'تحديث تلقائي',
    dlPwaBtn: 'تثبيت التطبيق على الجهاز',
    dlZipTitle: 'حزمة الويب للعب بدون إنترنت (ZIP)',
    dlAllOs: 'كل الأنظمة',
    dlZipDesc: 'النسخة المبنية الكاملة من الموقع واللعبة مع ملف تشغيل محلي بنقرة واحدة (Start-Game.bat وstart-game.sh) لحفظها ومشاركتها أو رفعها على أي استضافة.',
    dlZipBtn: 'تحميل الحزمة الكاملة (ZIP)',
    dlDeskTitle: 'حزمة تطبيق سطح المكتب (Electron)',
    dlDeskDesc: 'مشروع تغليف سطح المكتب الكامل مع نافذة ملء شاشة، أيقونة رسمية، وإعدادات electron-builder لإنتاج ملف .exe أو .AppImage أو .dmg رسمي.',
    dlDeskBtn: 'تحميل حزمة سطح المكتب',
    dlMobTitle: 'حزمة الجوال (Android / iOS Starter)',
    dlMobDesc: 'إعداد Capacitor جاهز مع capacitor.config.json والملفات المبنية ودليل واضح لتحويل اللعبة إلى ملف .apk للأندرويد أو مشروع Xcode لـ iOS.',
    dlMobBtn: 'تحميل حزمة الجوال',
    specTitle: 'متطلبات التشغيل',
    specComponent: 'المواصفات',
    specMin: 'الحد الأدنى',
    specRec: 'الموصى به',
    specOs: 'النظام',
    specCpu: 'المعالج',
    specCpuMin: 'ثنائي النواة 2.0GHz',
    specCpuRec: 'رباعي النواة 2.8GHz+',
    specRam: 'الذاكرة (RAM)',
    specGpu: 'الرسوميات',
    specGpuRec: 'بطاقة رسوميات مدمجة حديثة أو منفصلة',
    specBrowser: 'المتصفح',
    specBrowserRec: 'أحدث إصدار مع تسريع الأجهزة',
    logTitle: 'سجل التحديث — v1.2.0',
    log1: 'إطلاق جزيرة الحديد بخمس مناطق قتالية ومبانٍ مفتوحة قابلة للدخول.',
    log2: 'نظام الهبوط بالمظلة، الإنزال الجوي بدخان أحمر، والدائرة الزرقاء بـ 5 مراحل.',
    log3: 'إضافة 5 أسلحة مع مناظير Red Dot و4x وقنابل يدوية بموجة انفجار.',
    log4: 'ذكاء اصطناعي يتقاتل فيما بينه ويسقط صناديق غنائم كاملة.',
    log5: 'توفير حزم تحميل ZIP رسمية للويب وسطح المكتب والجوال مع بصمة SHA-256.',
    ctrlEyebrow: 'QUICK BRIEFING',
    ctrlTitle: 'مفاتيح التحكم',
    ctrlLead: 'مألوفة فوراً لمحبي ألعاب التصويب التكتيكية، مع دعم تلقائي لأزرار اللمس على الهواتف والأجهزة اللوحية.',
    cMove: 'الحركة في جميع الاتجاهات',
    cFire: 'إطلاق النار',
    cAds: 'التصويب / المنظار (ADS)',
    cCam: 'تبديل المنظور TPP / FPP',
    cSprint: 'الركض السريع',
    cCrouch: 'الانحناء والتخفي',
    cReload: 'إعادة تعبئة الذخيرة',
    cLoot: 'التقاط الأسلحة والغنائم',
    cSlots: 'تبديل السلاح',
    cGrenade: 'رمي قنبلة يدوية',
    cHeal: 'استخدام حقيبة الإسعاف',
    cMap: 'فتح الخريطة التكتيكية',
    faqTitle: 'الأسئلة الشائعة',
    q1: 'هل اللعبة مجانية وتعمل بدون إنترنت؟',
    a1: 'نعم، اللعبة مجانية بالكامل. بمجرد تثبيتها كـ PWA أو تحميل حزمة الويب (ZIP)، يمكنك اللعب في أي وقت بدون الحاجة لاتصال مستمر بالإنترنت.',
    q2: 'كيف أثبت اللعبة على هاتف Android أو iPhone؟',
    a2: 'على Android (متصفح Chrome)، اضغط على «تثبيت التطبيق على الجهاز» أو من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية». على iPhone (متصفح Safari)، اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية». كما نوفر حزمة Capacitor لتوليد ملف APK/IPA خاص بك.',
    q3: 'كيف أنشر الموقع رسمياً ليقوم أي شخص بالتحميل منه؟',
    a3: 'ارفع مجلد dist المبني إلى استضافة مجانية مثل Cloudflare Pages أو Vercel أو Netlify أو GitHub Pages. سيعمل الموقع وروابط التحميل والتثبيت المباشر (PWA) فوراً عبر رابط HTTPS رسمي.',
    q4: 'هل تتضمن اللعبة حالياً سيرفرات أونلاين ضد لاعبين حقيقيين؟',
    a4: 'الإصدار الحالي v1.2.0 مصمم للعب الفردي التكتيكي ضد 23 بوت ذكي (يتقاتلون فيما بينهم أيضاً) لضمان استقرار الأداء وعدم الحاجة لسيرفر مدفوع. المعمارية البرمجية مفصولة وجاهزة لإضافة خادم WebSockets/Colyseus مستقبلاً.',
    ctaTitle: 'جاهز للهبوط فوق جزيرة الحديد؟',
    ctaDesc: 'ابدأ اللعب فوراً في متصفحك بملء الشاشة أو حمّل نسختك الخاصة للكمبيوتر والجوال الآن.',
    footerNote: 'IRON ZONE © 2026 — مشروع لعبة تكتيكية أصلية مستوحاة من ألعاب الباتل رويال. غير تابعة لـ Krafton أو PUBG Corporation.',
    modalTitle: 'خطوات التثبيت المباشر',
    msAndroidTitle: 'Android — Chrome / Edge',
    msAndroidDesc: 'اضغط على القائمة (⋮) في أعلى المتصفح ثم اختر «تثبيت التطبيق» أو «الإضافة إلى الشاشة الرئيسية».',
    msIosTitle: 'iPhone / iPad — Safari',
    msIosDesc: 'اضغط زر المشاركة (↑) أسفل الشاشة ثم اختر «إضافة إلى الشاشة الرئيسية» لتشغيلها بملء الشاشة.',
    msDeskTitle: 'الكمبيوتر — Chrome / Edge',
    msDeskDesc: 'اضغط أيقونة التثبيت (+) داخل شريط العنوان، أو حمّل حزمة الويب (ZIP) أو حزمة Electron من مركز التحميل.',
    modalLaunchBtn: 'افتح اللعبة الآن للتثبيت المباشر',
    langBtn: 'EN'
  },
  en: {
    brandSub: 'Battle Royale',
    navFeatures: 'Features',
    navArsenal: 'Arsenal',
    navMap: 'Map',
    navDownload: 'Downloads',
    navControls: 'Controls',
    navFaq: 'FAQ',
    btnPlayNow: 'Play Now',
    btnDownloadCenter: 'Download & Install',
    heroKicker: 'TACTICAL 3D BATTLE ROYALE • v1.2.0',
    heroSubtitle: 'Outlast, Outloot, Survive the Iron Zone',
    heroDesc: 'Parachute onto a sunlit Mediterranean island enclosed by a shrinking blue energy zone. Scavenge rifles, scopes, and armor across open buildings and cargo docks, outplay 23 smart AI combatants, and claim the last-standing victory on PC or mobile.',
    platWeb: 'Direct WebGL Browser',
    platWin: 'Windows / macOS / Linux',
    platMobile: 'Android & iOS (PWA / Capacitor)',
    statPlayers: 'Combatants per Match',
    statWeapons: 'Weapons + Frag Grenade',
    statZones: 'Shrinking Zone Phases',
    statFps: 'Real-Time 3D WebGL Engine',
    featEyebrow: 'CORE EXPERIENCE',
    featTitle: 'Full Tactical Battle Royale Loop',
    featLead: 'Built to deliver high-stakes survival tension on an open island without requiring massive multi-gigabyte installs.',
    f1Title: 'Steerable Parachute Drop',
    f1Desc: 'Every match starts airborne. Glide toward the harbor, military compound, or coastal village with a live altitude meter and optional fast-drop.',
    f2Title: 'TPP / FPP & Optical ADS',
    f2Desc: 'Toggle between over-the-shoulder third-person and first-person anytime with V, and aim down sights with Red Dot and 4x scope overlays.',
    f3Title: 'Dynamic AI Combatants',
    f3Desc: 'Bots actively fight one another, populate the kill feed, rotate inside the safe circle, strafe during duels, and drop full loot crates.',
    f4Title: 'Airdrops & Blue Zone',
    f4Desc: 'Red-smoke supply crates descend on parachutes carrying high-tier armor and the Kar98k sniper while five blue-zone phases compress the arena.',
    f5Title: 'Armor, Healing & Grenades',
    f5Desc: 'Three tiers of helmets and vests, timed medkits, energy drinks for regen and speed boosts, plus bouncing frag grenades with shockwaves.',
    f6Title: 'Procedural Audio & Touch UI',
    f6Desc: 'Zero-latency Web Audio API sound design for every weapon, footstep, headshot, and blast — plus responsive virtual touch controls on mobile.',
    arsEyebrow: 'TACTICAL ARMORY',
    arsTitle: 'Weapons & Ballistics',
    arsLead: 'Each weapon features distinct recoil, bullet spread, damage profile, 3D geometry, muzzle flash, and custom synthesized gunfire.',
    arsCapDefault: 'Balanced Assault Rifle',
    lblDamage: 'Damage',
    lblFireRate: 'Fire Rate',
    lblRange: 'Effective Range',
    lblControl: 'Stability',
    lblMag: 'Magazine',
    lblReload: 'Reload',
    lblAmmo: 'Caliber',
    mapEyebrow: 'ISLAND BATTLEGROUND',
    mapTitle: 'Iron Island Map',
    mapLead: 'Five named POIs linked by dirt roads, cover, and enterable concrete buildings. Select a marker to inspect loot tiers.',
    dlEyebrow: 'OFFICIAL DOWNLOAD CENTER',
    dlTitle: 'Download & Install on Your Device',
    dlLead: 'Clean, ready-to-run official packages with instant browser install, offline ZIP, desktop Electron wrapper, and mobile Capacitor starter.',
    dlPwaTitle: 'Direct App Install (PWA)',
    dlRecommended: 'Recommended',
    dlPwaDesc: 'Fastest way to install on Android, iPhone, Windows, and macOS. Runs fullscreen from your home screen and works offline after the first load.',
    dlAutoUpdate: 'Auto-updating',
    dlPwaBtn: 'Install App on Device',
    dlZipTitle: 'Offline Web Package (ZIP)',
    dlAllOs: 'All Platforms',
    dlZipDesc: 'Complete built website and 3D game with one-click local launchers (Start-Game.bat & start-game.sh) for offline play, sharing, or hosting.',
    dlZipBtn: 'Download Offline ZIP',
    dlDeskTitle: 'Desktop App Starter (Electron)',
    dlDeskDesc: 'Ready Electron wrapper with fullscreen configuration, official app icons, and electron-builder setup for .exe, .AppImage, or .dmg builds.',
    dlDeskBtn: 'Download Desktop Package',
    dlMobTitle: 'Mobile Starter (Android / iOS)',
    dlMobDesc: 'Preconfigured Capacitor project with capacitor.config.json, web bundle, and build steps to produce your signed Android APK or iOS IPA.',
    dlMobBtn: 'Download Mobile Package',
    specTitle: 'System Requirements',
    specComponent: 'Component',
    specMin: 'Minimum',
    specRec: 'Recommended',
    specOs: 'OS',
    specCpu: 'CPU',
    specCpuMin: 'Dual-Core 2.0GHz',
    specCpuRec: 'Quad-Core 2.8GHz+',
    specRam: 'Memory (RAM)',
    specGpu: 'Graphics',
    specGpuRec: 'Modern integrated or dedicated GPU',
    specBrowser: 'Browser',
    specBrowserRec: 'Latest version with hardware acceleration',
    logTitle: 'Release Notes — v1.2.0',
    log1: 'Full Iron Island map with 5 POIs, terrain elevation, and enterable buildings.',
    log2: 'Parachute drop intro, red-smoke supply drops, and 5-phase shrinking blue zone.',
    log3: '5 weapons with Red Dot / 4x ADS scopes plus bouncing frag grenades.',
    log4: '23 AI combatants that battle each other and drop loot crates.',
    log5: 'Official offline web, desktop Electron, and mobile Capacitor ZIP packages with SHA-256 checksums.',
    ctrlEyebrow: 'QUICK BRIEFING',
    ctrlTitle: 'Controls Guide',
    ctrlLead: 'Immediately familiar tactical shooter layout with automatic touch controls on phones and tablets.',
    cMove: 'Move in all directions',
    cFire: 'Fire weapon',
    cAds: 'Aim Down Sights (ADS)',
    cCam: 'Toggle TPP / FPP camera',
    cSprint: 'Sprint',
    cCrouch: 'Crouch / stealth',
    cReload: 'Reload magazine',
    cLoot: 'Pickup loot & weapons',
    cSlots: 'Switch weapon slot',
    cGrenade: 'Throw frag grenade',
    cHeal: 'Use Medkit',
    cMap: 'Open tactical map',
    faqTitle: 'Frequently Asked Questions',
    q1: 'Is IRON ZONE free and playable offline?',
    a1: 'Yes, it is completely free. Once installed as a PWA or downloaded via the offline ZIP package, you can play anytime without an internet connection.',
    q2: 'How do I install it on Android or iPhone?',
    a2: 'On Android Chrome, click "Install App on Device" or open the browser menu and select "Install app / Add to Home screen". On iPhone Safari, tap Share and choose "Add to Home Screen". A Capacitor starter package is also available to build a native APK/IPA.',
    q3: 'How do I publish the website so anyone can download it?',
    a3: 'Deploy the built dist/ folder to Cloudflare Pages, Vercel, Netlify, or GitHub Pages. HTTPS, PWA installation, and all ZIP downloads will work automatically.',
    q4: 'Does this release include live multiplayer servers?',
    a4: 'Release v1.2.0 ships as a polished single-player battle royale against 23 smart AI bots (who fight each other as well) so it runs smoothly anywhere with zero server costs. The engine architecture is decoupled for future WebSocket/Colyseus multiplayer.',
    ctaTitle: 'Ready to Drop into Iron Island?',
    ctaDesc: 'Jump straight into the browser battleground or download the package built for your device.',
    footerNote: 'IRON ZONE © 2026 — Original tactical battle royale game inspired by the genre. Not affiliated with Krafton or PUBG Corporation.',
    modalTitle: 'How to Install Directly',
    msAndroidTitle: 'Android — Chrome / Edge',
    msAndroidDesc: 'Tap the menu (⋮) in the top corner and choose "Install app" or "Add to Home screen".',
    msIosTitle: 'iPhone / iPad — Safari',
    msIosDesc: 'Tap the Share icon (↑) and select "Add to Home Screen" to launch fullscreen like a native app.',
    msDeskTitle: 'Desktop — Chrome / Edge',
    msDeskDesc: 'Click the install icon (+) in the address bar, or grab the Offline ZIP / Electron package below.',
    modalLaunchBtn: 'Launch Game to Install Now',
    langBtn: 'عربي'
  }
};

const WEAPONS = [
  {
    id: 'm4a1',
    name: 'M4A1 Tactical',
    cls: { ar: 'بندقية هجومية متوازنة', en: 'Assault Rifle' },
    desc: {
      ar: 'الخيار الأكثر اعتمادية في كل المسافات. ارتداد منخفض، معدل إطلاق ثابت، ومناسبة مع منظار Red Dot أو 4x.',
      en: 'The most reliable all-range rifle. Low recoil, steady fire rate, and shines with Red Dot or 4x optics.'
    },
    damage: 28, damagePct: 52,
    rate: 660, ratePct: 74,
    range: 190, rangePct: 76,
    controlPct: 82,
    mag: '30', reload: '2.0s', ammo: '5.56'
  },
  {
    id: 'ak47',
    name: 'AK-47 Storm',
    cls: { ar: 'بندقية هجومية ثقيلة', en: 'Heavy Rifle' },
    desc: {
      ar: 'قوة نارية فتاكة بطلقات 7.62mm. تتطلب سيطرة جيدة على الارتداد، لكنها تقضي على الخصوم بسرعة مذهلة.',
      en: 'Devastating 7.62mm stopping power. Higher recoil kick, rewarded by crushing damage per shot.'
    },
    damage: 38, damagePct: 70,
    rate: 520, ratePct: 58,
    range: 175, rangePct: 70,
    controlPct: 58,
    mag: '30', reload: '2.3s', ammo: '7.62'
  },
  {
    id: 'mp5k',
    name: 'MP5K Vector',
    cls: { ar: 'رشاش خفيف (SMG)', en: 'Submachine Gun' },
    desc: {
      ar: 'سرعة إطلاق فائقة وخفة حركة ممتازة للاشتباكات القريبة داخل المباني والممرات الضيقة.',
      en: 'Blistering close-quarters fire rate with agile handling ideal for indoor clearing.'
    },
    damage: 21, damagePct: 38,
    rate: 880, ratePct: 95,
    range: 95, rangePct: 42,
    controlPct: 88,
    mag: '32', reload: '1.6s', ammo: '9mm'
  },
  {
    id: 'kar98k',
    name: 'Kar98k Phantom',
    cls: { ar: 'بندقية قنص يدوية', en: 'Bolt-Action Sniper' },
    desc: {
      ar: 'السلاح المفضل لصناديق الإنزال الجوي. طلقة واحدة في الرأس كافية لحسم المواجهة من مسافات بعيدة.',
      en: 'Air-drop favorite. Pinpoint bolt-action precision with lethal headshot multiplier over long sightlines.'
    },
    damage: 88, damagePct: 98,
    rate: 55, ratePct: 18,
    range: 340, rangePct: 100,
    controlPct: 72,
    mag: '5', reload: '2.8s', ammo: '7.62'
  },
  {
    id: 'm870',
    name: 'M870 Breacher',
    cls: { ar: 'شوتغن تكتيكي', en: 'Pump Shotgun' },
    desc: {
      ar: 'يطلق 8 شظايا في كل ضربة لإلحاق ضرر هائل من المسافات القريبة وتدمير الدروع داخل الغرف.',
      en: 'Fires an 8-pellet spread capable of instant close-range takedowns and armor shredding.'
    },
    damage: 96, damagePct: 100,
    rate: 85, ratePct: 24,
    range: 36, rangePct: 20,
    controlPct: 50,
    mag: '6', reload: '2.4s', ammo: '12G'
  }
];

const POIS = [
  {
    id: 'base',
    name: { ar: '1. القاعدة العسكرية', en: '1. Military Base' },
    tier: { ar: 'غنائم مرتفعة جداً', en: 'High-Tier Loot' },
    desc: {
      ar: 'حظائر خرسانية وأبراج مراقبة وسواتر محصنة في قلب الجزيرة. أعلى كثافة للأسلحة الثقيلة والدروع.',
      en: 'Central concrete compound with hangars and watchtowers. Highest density of rifles and Tier-3 armor.'
    }
  },
  {
    id: 'harbor',
    name: { ar: '2. الميناء البحري', en: '2. Cargo Harbor' },
    tier: { ar: 'غنائم مرتفعة', en: 'High Loot' },
    desc: {
      ar: 'حاويات شحن ملونة ومستودعات على الساحل الغربي توفر تغطية ممتازة واشتباكات قريبة سريعة.',
      en: 'Stacked shipping containers and docks along the western coast ideal for tactical flanking.'
    }
  },
  {
    id: 'village',
    name: { ar: '3. القرية الساحلية', en: '3. Coastal Village' },
    tier: { ar: 'غنائم متوسطة', en: 'Balanced Loot' },
    desc: {
      ar: 'منازل متقاربة وممرات آمنة مناسبة كبداية هادئة لجمع الإسعافات والرشاشات قبل التقدم للمركز.',
      en: 'Cluster of enterable stone houses offering safe early looting for meds and SMGs.'
    }
  },
  {
    id: 'tower',
    name: { ar: '4. برج الاتصالات', en: '4. Radio Tower' },
    tier: { ar: 'مرتفع استراتيجي', en: 'Sniper Overlook' },
    desc: {
      ar: 'أعلى نقطة مراقبة في الجزيرة. مثالية للقناصين ورصد تحركات الخصوم نحو الدائرة الآمنة.',
      en: 'Dominant hillside ridge with sweeping sightlines across the entire northern island.'
    }
  },
  {
    id: 'warehouse',
    name: { ar: '5. المستودعات الشمالية', en: '5. North Warehouses' },
    tier: { ar: 'بداية سريعة', en: 'Quick Drop' },
    desc: {
      ar: 'مبانٍ مفتوحة متجاورة على الطريق الرئيسي؛ تمنحك تجهيزاً سريعاً ومخارج متعددة للهرب أو الهجوم.',
      en: 'Open industrial bays linked directly to the central road for rapid gearing and rotation.'
    }
  }
];

let currentLang = localStorage.getItem('ironzone_lang') === 'en' ? 'en' : 'ar';
let activeWeaponId = 'm4a1';
let activePoiId = 'base';
let deferredPrompt = null;

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('ironzone_lang', lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = lang === 'ar'
    ? 'IRON ZONE — منطقة الحديد | لعبة باتل رويال ثلاثية الأبعاد'
    : 'IRON ZONE — Tactical 3D Battle Royale | Download & Play';

  const dict = TRANSLATIONS[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });

  const langToggle = document.getElementById('langToggle');
  if (langToggle) langToggle.textContent = dict.langBtn;

  renderWeaponTabs();
  selectWeapon(activeWeaponId);
  renderPoiList();
}

function renderWeaponTabs() {
  const tabs = document.getElementById('weaponTabs');
  if (!tabs) return;
  tabs.innerHTML = WEAPONS.map((w) => `
    <button type="button" class="weapon-tab ${w.id === activeWeaponId ? 'active' : ''}" data-weapon="${w.id}">
      ${w.name.split(' ')[0]}
    </button>
  `).join('');

  tabs.querySelectorAll('.weapon-tab').forEach((btn) => {
    btn.addEventListener('click', () => selectWeapon(btn.dataset.weapon));
  });
}

function selectWeapon(id) {
  const w = WEAPONS.find((item) => item.id === id) || WEAPONS[0];
  activeWeaponId = w.id;

  document.querySelectorAll('.weapon-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.weapon === w.id);
  });

  document.getElementById('wName').textContent = w.name;
  document.getElementById('wClass').textContent = w.cls[currentLang];
  document.getElementById('wDesc').textContent = w.desc[currentLang];
  document.getElementById('arsenalCaptionName').textContent = w.name;
  document.getElementById('arsenalCaptionClass').textContent = w.cls[currentLang];

  document.getElementById('wDamageVal').textContent = w.damage;
  document.getElementById('wDamageBar').style.width = `${w.damagePct}%`;
  document.getElementById('wRateVal').textContent = `${w.rate} RPM`;
  document.getElementById('wRateBar').style.width = `${w.ratePct}%`;
  document.getElementById('wRangeVal').textContent = `${w.range}m`;
  document.getElementById('wRangeBar').style.width = `${w.rangePct}%`;
  document.getElementById('wControlVal').textContent = `${w.controlPct}%`;
  document.getElementById('wControlBar').style.width = `${w.controlPct}%`;

  document.getElementById('wMag').textContent = w.mag;
  document.getElementById('wReload').textContent = w.reload;
  document.getElementById('wAmmo').textContent = w.ammo;
}

function renderPoiList() {
  const list = document.getElementById('poiList');
  if (!list) return;
  list.innerHTML = POIS.map((p) => `
    <button type="button" class="poi-item ${p.id === activePoiId ? 'active' : ''}" data-poi="${p.id}">
      <div class="poi-head">
        <span class="poi-name">${p.name[currentLang]}</span>
        <span class="poi-tier">${p.tier[currentLang]}</span>
      </div>
      <div class="poi-desc">${p.desc[currentLang]}</div>
    </button>
  `).join('');

  list.querySelectorAll('.poi-item').forEach((btn) => {
    btn.addEventListener('click', () => selectPoi(btn.dataset.poi));
  });
}

function selectPoi(id) {
  activePoiId = id;
  document.querySelectorAll('.map-pin').forEach((pin) => {
    pin.classList.toggle('active', pin.dataset.poi === id);
  });
  document.querySelectorAll('.poi-item').forEach((item) => {
    item.classList.toggle('active', item.dataset.poi === id);
  });
}

async function loadReleaseInfo() {
  try {
    const res = await fetch('./downloads/release-info.json');
    if (!res.ok) return;
    const data = await res.json();
    const fmtSize = (bytes) => {
      if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    };
    if (data.offlineWeb) {
      document.getElementById('metaOfflineSize').textContent = fmtSize(data.offlineWeb.size);
      document.getElementById('metaOfflineHash').textContent = `SHA-256: ${data.offlineWeb.sha256.slice(0, 24)}…`;
    }
    if (data.desktop) {
      document.getElementById('metaDesktopSize').textContent = fmtSize(data.desktop.size);
      document.getElementById('metaDesktopHash').textContent = `SHA-256: ${data.desktop.sha256.slice(0, 24)}…`;
    }
    if (data.mobile) {
      document.getElementById('metaMobileSize').textContent = fmtSize(data.mobile.size);
      document.getElementById('metaMobileHash').textContent = `SHA-256: ${data.mobile.sha256.slice(0, 24)}…`;
    }
  } catch {
    // Release info is populated when download packages are generated
  }
}

// Header scroll effect
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

// Mobile menu
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.getElementById('navLinks');
mobileMenuBtn?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
navLinks?.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => navLinks.classList.remove('open'));
});

// Language switch
document.getElementById('langToggle')?.addEventListener('click', () => {
  applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
});

// Map pins
document.querySelectorAll('.map-pin').forEach((pin) => {
  pin.addEventListener('click', () => selectPoi(pin.dataset.poi));
});

// PWA install prompt
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

const installModal = document.getElementById('installModal');
document.getElementById('installPwaBtn')?.addEventListener('click', async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } finally {
      deferredPrompt = null;
    }
  } else {
    installModal.classList.add('open');
  }
});

document.getElementById('closeInstallModal')?.addEventListener('click', () => {
  installModal.classList.remove('open');
});
installModal?.addEventListener('click', (e) => {
  if (e.target === installModal) installModal.classList.remove('open');
});

// Service worker registration
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

applyLanguage(currentLang);
loadReleaseInfo();
