import type { Language } from './types';

export interface Translations {
  brandTitle: string;
  navStage: string;
  navHistory: string;
  navSettings: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  soundOn: string;
  soundOff: string;

  // Game Categories
  gameMystery: string;
  gameKnowledge: string;
  gameQuickThinking: string;
  gameFunny: string;
  gameSalesChallenge: string;

  // Mystery Subcategories
  subAll: string;
  subLightFunny: string;
  subIcebreakers: string;
  subTeamInteraction: string;
  subJoker: string;

  // Stage & Wheel
  wheelHoverHint: string;
  wheelPreviewLabel: string;
  spinWheelBtn: string;
  spinningNow: string;
  spinAgainBtn: string;
  noActiveParticipants: string;
  stageReadyTitle: string;
  stageReadySubtitle: string;
  stageSpinningSubtitle: string;
  deckRemainingLabel: string;
  reshuffleDeckBtn: string;
  previewPromptsBtn: string;

  // Challenge Reveal Modal
  challengeKicker: string;
  jokerBadgeLabel: string;
  selectedPlayerLabel: string;
  drawAnotherCardBtn: string;
  spinAgainForPlayerBtn: string;
  completeTurnBtn: string;
  closeModal: string;

  // Prompts Directory Modal
  promptsModalTitle: string;
  promptsModalSubtitle: string;

  // Sales Challenge Arena
  salesArenaTitle: string;
  salesArenaSubtitle: string;
  salesVariantStandard: string;
  salesVariantKaraoke: string;
  karaokeNote: string;
  managerCornerTitle: string;
  managerRoleSubtitle: string;
  salesCornerTitle: string;
  salesRoleSubtitle: string;
  drawMatchupBtn: string;
  rerollSideBtn: string;
  timerStart: string;
  timerPause: string;
  timerReset: string;
  timerFinished: string;
  judgeTitle: string;
  managerWinsBtn: string;
  salesWinsBtn: string;
  tieRoundBtn: string;
  rulesToggleShow: string;
  rulesToggleHide: string;
  rulesModalTitle: string;
  vsLabel: string;
  matchupPlaceholderManager: string;
  matchupPlaceholderSales: string;

  // Roster Sidebar
  rosterTitle: string;
  searchPlaceholder: string;
  filterRemaining: string;
  filterAll: string;
  filterPlayed: string;
  groupAll: string;
  groupManagers: string;
  groupSales: string;
  remainingCountLabel: string;
  playedCountLabel: string;
  noParticipantsFound: string;
  statusPlayed: string;
  statusInactive: string;
  groupManagerLabel: string;
  groupSalesLabel: string;
  groupGuestLabel: string;
  clickToToggleHint: string;

  // History View
  historyTitle: string;
  historySubtitle: string;
  historyEmptyTitle: string;
  historyEmptySub: string;
  exportCsv: string;
  resetSession: string;
  resetConfirmTitle: string;
  resetConfirmMessage: string;
  confirmReset: string;
  cancel: string;
  undoRecord: string;
  colIndex: string;
  colParticipant: string;
  colGame: string;
  colChallengeOrResult: string;
  colTime: string;
  colAction: string;
  winnerManagerTag: string;
  winnerSalesTag: string;
  winnerTieTag: string;

  // Settings View
  settingsTitle: string;
  settingsSubtitle: string;
  rosterManagementTitle: string;
  rosterManagementDesc: string;
  addNamePlaceholder: string;
  addGroupLabel: string;
  addParticipantBtn: string;
  importNamesBtn: string;
  importNamesHint: string;
  importSuccessMsg: string;
  importErrorMsg: string;
  restoreDefaultRosterBtn: string;
  removeParticipantLabel: string;
  toggleActiveLabel: string;
  logoSectionTitle: string;
  logoLoadedLabel: string;
  logoDefaultLabel: string;
  uploadLocalLogo: string;
  removeLocalLogo: string;
  eventTitleLabel: string;
  eventTitlePlaceholder: string;
  excelSyncTitle: string;
  excelSyncDesc: string;
  downloadExcelBtn: string;
  uploadExcelBtn: string;
  restoreDefaultContentBtn: string;
  excelSyncSummaryLabel: string;
  excelUploadSuccess: string;
  excelUploadError: string;
}

const en: Translations = {
  brandTitle: 'AXP Group',
  navStage: 'Stage',
  navHistory: 'Round Log',
  navSettings: 'Roster & Settings',
  fullscreenEnter: 'Fullscreen',
  fullscreenExit: 'Exit Fullscreen',
  soundOn: 'Sound On',
  soundOff: 'Muted',

  gameMystery: '01. Mystery Intro',
  gameKnowledge: '02. General Knowledge',
  gameQuickThinking: '03. Quick Thinking',
  gameFunny: '04. Funny Questions',
  gameSalesChallenge: '05. Sales Challenge',

  subAll: 'All Mystery',
  subLightFunny: 'A. Light & Funny',
  subIcebreakers: 'B. 2026 Memories',
  subTeamInteraction: 'C. Team Interaction',
  subJoker: 'D. Joker Slots',

  wheelHoverHint: 'Hover or tap any slice to preview the full participant name',
  wheelPreviewLabel: 'Participant',
  spinWheelBtn: 'Spin Names Wheel',
  spinningNow: 'Spinning…',
  spinAgainBtn: 'Spin Again',
  noActiveParticipants: 'Activate at least one participant from the roster to spin.',
  stageReadyTitle: 'Names Wheel Ready',
  stageReadySubtitle: 'Select a game mode above and spin the wheel to pick a player and draw their challenge.',
  stageSpinningSubtitle: 'Selecting the next challenger…',
  deckRemainingLabel: 'Cards left in deck',
  reshuffleDeckBtn: 'Reshuffle Deck',
  previewPromptsBtn: 'View Cards',

  challengeKicker: 'Challenge Drawn',
  jokerBadgeLabel: 'Joker Card',
  selectedPlayerLabel: 'Selected Challenger',
  drawAnotherCardBtn: 'Draw Another Card',
  spinAgainForPlayerBtn: 'Spin Again',
  completeTurnBtn: 'Done & Next Turn',
  closeModal: 'Close',

  promptsModalTitle: 'Game Cards Directory',
  promptsModalSubtitle: 'All prompts included in the currently selected game category.',

  salesArenaTitle: 'Team Games — The Sales Challenge',
  salesArenaSubtitle: 'Role Swapping Arena · Managers play Sales vs. Sales team play Clients',
  salesVariantStandard: 'The Sales Challenge',
  salesVariantKaraoke: 'Hidden Talent & Karaoke Sales',
  karaokeNote: 'Karaoke Variant Active: Incorporate hidden talent, singing, or dramatic flair into the sales pitch!',
  managerCornerTitle: 'Manager · Playing Sales',
  managerRoleSubtitle: 'Goal: Convince client to open an account or leave them speechless',
  salesCornerTitle: 'Sales Team · Playing Client',
  salesRoleSubtitle: 'Goal: Hold strong for 5 minutes with logical objections',
  drawMatchupBtn: 'Draw Matchup',
  rerollSideBtn: 'Re-draw',
  timerStart: 'Start 5:00',
  timerPause: 'Pause',
  timerReset: 'Reset',
  timerFinished: "Time's Up!",
  judgeTitle: 'Host Verdict — Select Round Winner',
  managerWinsBtn: 'Manager Wins (Sales)',
  salesWinsBtn: 'Sales Member Wins (Client)',
  tieRoundBtn: 'Tie / Replay',
  rulesToggleShow: 'Show Rules',
  rulesToggleHide: 'Hide Rules',
  rulesModalTitle: 'Official Sales Challenge Rules',
  vsLabel: 'VS',
  matchupPlaceholderManager: 'Press Draw Matchup to select a Manager',
  matchupPlaceholderSales: 'Press Draw Matchup to select a Sales Member',

  rosterTitle: 'Participants',
  searchPlaceholder: 'Search name…',
  filterRemaining: 'Left',
  filterAll: 'All',
  filterPlayed: 'Played',
  groupAll: 'All Teams',
  groupManagers: 'Managers',
  groupSales: 'Sales',
  remainingCountLabel: 'On Wheel',
  playedCountLabel: 'Played',
  noParticipantsFound: 'No matching names found.',
  statusPlayed: 'Played',
  statusInactive: 'Off',
  groupManagerLabel: 'Manager',
  groupSalesLabel: 'Sales',
  groupGuestLabel: 'Guest',
  clickToToggleHint: 'Tap a name to include or exclude from the wheel',

  historyTitle: 'Round Log',
  historySubtitle: 'Record of every wheel spin, drawn challenge, and Sales Challenge outcome.',
  historyEmptyTitle: 'No rounds played yet',
  historyEmptySub: 'Spin the Names Wheel or run a Sales Challenge matchup on the stage to record rounds here.',
  exportCsv: 'Export CSV',
  resetSession: 'Reset Session',
  resetConfirmTitle: 'Reset Session History',
  resetConfirmMessage: 'This clears all played rounds and marks every participant as ready on the wheel again.',
  confirmReset: 'Reset All',
  cancel: 'Cancel',
  undoRecord: 'Undo',
  colIndex: '#',
  colParticipant: 'Player / Matchup',
  colGame: 'Game Type',
  colChallengeOrResult: 'Challenge / Outcome',
  colTime: 'Time',
  colAction: 'Action',
  winnerManagerTag: 'Winner: Manager (Sales)',
  winnerSalesTag: 'Winner: Sales (Client)',
  winnerTieTag: 'Tie / Replay',

  settingsTitle: 'Roster & Stage Settings',
  settingsSubtitle: 'Manage participant names, import lists from Excel/CSV, and customize AXP branding.',
  rosterManagementTitle: 'Participants Roster',
  rosterManagementDesc: 'Pre-loaded with 7 Managers and 15 Sales team members. Add guests, toggle availability, or import a file.',
  addNamePlaceholder: 'Full name…',
  addGroupLabel: 'Group',
  addParticipantBtn: 'Add Name',
  importNamesBtn: 'Import Excel / CSV Names',
  importNamesHint: 'Adds names from the first name column in .xlsx, .xls, or .csv',
  importSuccessMsg: 'Imported names into the roster.',
  importErrorMsg: 'Could not read names from this file.',
  restoreDefaultRosterBtn: 'Restore Default 22 Names',
  removeParticipantLabel: 'Remove',
  toggleActiveLabel: 'Include on wheel',
  logoSectionTitle: 'Event Logo & Title',
  logoLoadedLabel: 'Custom replacement logo active',
  logoDefaultLabel: 'Official AXP Group logo active by default',
  uploadLocalLogo: 'Upload Replacement Logo',
  removeLocalLogo: 'Restore Official AXP Logo',
  eventTitleLabel: 'Stage Event Title',
  eventTitlePlaceholder: 'AXP New Year Celebration',
  excelSyncTitle: 'Export & Edit Data in Excel (.xlsx)',
  excelSyncDesc:
    'Download all participant names, challenges, questions, and Sales Challenge rules as one Excel file, edit them on your device, and upload the file back here.',
  downloadExcelBtn: 'Download Excel (.xlsx)',
  uploadExcelBtn: 'Upload Edited Excel',
  restoreDefaultContentBtn: 'Restore Default Challenges & Rules',
  excelSyncSummaryLabel: 'Current data',
  excelUploadSuccess: 'Excel data applied successfully',
  excelUploadError: 'Could not read valid Participants, Challenges, or Rules sheets from this file.',
};

const ar: Translations = {
  brandTitle: 'AXP Group',
  navStage: 'منصة الألعاب',
  navHistory: 'سجل الجولات',
  navSettings: 'الأسماء والإعدادات',
  fullscreenEnter: 'ملء الشاشة',
  fullscreenExit: 'إنهاء العرض',
  soundOn: 'الصوت مفعّل',
  soundOff: 'الصوت مكتوم',

  gameMystery: '01. لعبة الغموض',
  gameKnowledge: '02. معلومات عامة',
  gameQuickThinking: '03. سرعة البديهة',
  gameFunny: '04. أسئلة طريفة',
  gameSalesChallenge: '05. تحدي المبيعات',

  subAll: 'كل تحديات الغموض',
  subLightFunny: 'أ. تحديات خفيفة ومضحكة',
  subIcebreakers: 'ب. ذكريات 2026',
  subTeamInteraction: 'ج. تفاعل الفريق',
  subJoker: 'د. بطاقات الجوكر',

  wheelHoverHint: 'مرّر المؤشر أو اضغط على أي شريحة لمعاينة الاسم كاملاً',
  wheelPreviewLabel: 'المشارك',
  spinWheelBtn: 'لف عجلة الأسماء',
  spinningNow: 'جارٍ التدوير…',
  spinAgainBtn: 'لف العجلة مجدداً',
  noActiveParticipants: 'فعّل اسماً واحداً على الأقل من القائمة لتدوير العجلة.',
  stageReadyTitle: 'عجلة الأسماء جاهزة',
  stageReadySubtitle: 'اختر نوع اللعبة من الأعلى ثم لف العجلة لاختيار المشارك وسحب التحدي عشوائياً.',
  stageSpinningSubtitle: 'جارٍ اختيار المتحدي القادم…',
  deckRemainingLabel: 'البطاقات المتبقية',
  reshuffleDeckBtn: 'إعادة خلط البطاقات',
  previewPromptsBtn: 'عرض البطاقات',

  challengeKicker: 'التحدي المسحوب',
  jokerBadgeLabel: 'بطاقة جوكر',
  selectedPlayerLabel: 'المشارك المختار',
  drawAnotherCardBtn: 'سحب بطاقة أخرى',
  spinAgainForPlayerBtn: 'لف مرة أخرى',
  completeTurnBtn: 'تم — للجولة التالية',
  closeModal: 'إغلاق',

  promptsModalTitle: 'قائمة بطاقات اللعبة',
  promptsModalSubtitle: 'جميع التحديات والأسئلة المتاحة ضمن فئة اللعبة المختارة حالياً.',

  salesArenaTitle: 'ألعاب الفرق — تحدي المبيعات',
  salesArenaSubtitle: 'ساحة تبادل الأدوار · المدراء بدور المبيعات ضد فريق المبيعات بدور العملاء',
  salesVariantStandard: 'تحدي المبيعات الأساسي',
  salesVariantKaraoke: 'الموهبة الخفية وكاريوكي المبيعات',
  karaokeNote: 'وضع الكاريوكي والموهبة الخفية مفعّل: أدمج موهبتك أو أسلوباً غنائياً ومسرحياً في الإقناع!',
  managerCornerTitle: 'المدير · بدور المبيعات',
  managerRoleSubtitle: 'الهدف: إقناع العميل بفتح حساب أو إفحامه قبل انتهاء الوقت',
  salesCornerTitle: 'فريق المبيعات · بدور العميل',
  salesRoleSubtitle: 'الهدف: الصمود 5 دقائق باعتراضات منطقية دون الرفض العشوائي',
  drawMatchupBtn: 'سحب ثنائي للمواجهة',
  rerollSideBtn: 'تغيير',
  timerStart: 'ابدأ 5:00',
  timerPause: 'إيقاف مؤقت',
  timerReset: 'تصفير الوقت',
  timerFinished: 'انتهى الوقت!',
  judgeTitle: 'قرار الحكم — اختيار الفائز في الجولة',
  managerWinsBtn: 'فوز المدير (المبيعات)',
  salesWinsBtn: 'فوز المبيعات (العميل)',
  tieRoundBtn: 'تعادل / إعادة',
  rulesToggleShow: 'عرض القواعد',
  rulesToggleHide: 'إخفاء القواعد',
  rulesModalTitle: 'قواعد تحدي المبيعات الرسمية',
  vsLabel: 'ضد',
  matchupPlaceholderManager: 'اضغط سحب ثنائي لاختيار مدير',
  matchupPlaceholderSales: 'اضغط سحب ثنائي لاختيار موظف مبيعات',

  rosterTitle: 'قائمة الأسماء',
  searchPlaceholder: 'ابحث عن اسم…',
  filterRemaining: 'المتبقّون',
  filterAll: 'الكل',
  filterPlayed: 'لعبوا',
  groupAll: 'الكل',
  groupManagers: 'المدراء',
  groupSales: 'المبيعات',
  remainingCountLabel: 'في العجلة',
  playedCountLabel: 'لعبوا',
  noParticipantsFound: 'لا توجد أسماء مطابقة.',
  statusPlayed: 'لعب',
  statusInactive: 'مُبعد',
  groupManagerLabel: 'مدير',
  groupSalesLabel: 'مبيعات',
  groupGuestLabel: 'ضيف',
  clickToToggleHint: 'اضغط على أي اسم لتضمينه أو استبعاده من العجلة',

  historyTitle: 'سجل الجولات',
  historySubtitle: 'توثيق جميع جولات العجلة والتحديات المسحوبة ونتائج تحدي المبيعات.',
  historyEmptyTitle: 'لم تُلعب أي جولة بعد',
  historyEmptySub: 'لف عجلة الأسماء أو ابدأ مواجهة تحدي المبيعات على المنصة لتظهر النتائج هنا.',
  exportCsv: 'تصدير CSV',
  resetSession: 'تصفير الجلسة',
  resetConfirmTitle: 'تأكيد تصفير سجل الجلسة',
  resetConfirmMessage: 'سيؤدي هذا إلى مسح سجل الجولات وإرجاع جميع الأسماء إلى عجلة السحب من جديد.',
  confirmReset: 'تصفير الكل',
  cancel: 'إلغاء',
  undoRecord: 'تراجع',
  colIndex: '#',
  colParticipant: 'المشارك / المواجهة',
  colGame: 'نوع اللعبة',
  colChallengeOrResult: 'التحدي / النتيجة',
  colTime: 'الوقت',
  colAction: 'إجراء',
  winnerManagerTag: 'الفائز: المدير (المبيعات)',
  winnerSalesTag: 'الفائز: المبيعات (العميل)',
  winnerTieTag: 'تعادل / إعادة',

  settingsTitle: 'إدارة الأسماء وإعدادات المنصة',
  settingsSubtitle: 'تعديل قائمة المشاركين، استيراد أسماء من Excel أو CSV، وتخصيص شعار وعنوان الاحتفالية.',
  rosterManagementTitle: 'قائمة المشاركين',
  rosterManagementDesc: 'محمّلة مسبقاً بـ 7 مدراء و15 من فريق المبيعات. يمكنك إضافة أسماء أو استيراد ملف.',
  addNamePlaceholder: 'الاسم الكامل…',
  addGroupLabel: 'المجموعة',
  addParticipantBtn: 'إضافة اسم',
  importNamesBtn: 'استيراد أسماء Excel / CSV',
  importNamesHint: 'يستخرج الأسماء تلقائياً من عمود الاسم في ملفات .xlsx أو .xls أو .csv',
  importSuccessMsg: 'تمت إضافة الأسماء بنجاح.',
  importErrorMsg: 'تعذر قراءة الأسماء من هذا الملف.',
  restoreDefaultRosterBtn: 'استعادة القائمة الافتراضية (22 اسماً)',
  removeParticipantLabel: 'حذف',
  toggleActiveLabel: 'تضمين في العجلة',
  logoSectionTitle: 'شعار وعنوان الاحتفالية',
  logoLoadedLabel: 'تم تفعيل شعار مخصص بديل',
  logoDefaultLabel: 'شعار AXP Group الرسمي مفعّل تلقائياً',
  uploadLocalLogo: 'رفع شعار بديل (PNG / JPG)',
  removeLocalLogo: 'استعادة شعار AXP الرسمي',
  eventTitleLabel: 'عنوان الاحتفالية على المنصة',
  eventTitlePlaceholder: 'AXP New Year Celebration',
  excelSyncTitle: 'تصدير وتعديل المعلومات عبر ملف Excel',
  excelSyncDesc:
    'نزّل جميع الأسماء والتحديات والأسئلة وقواعد تحدي المبيعات في ملف Excel واحد، عدّل عليه كما تريد، ثم ارفعه مجدداً لتحديث المنصة فوراً.',
  downloadExcelBtn: 'تحميل ملف Excel (.xlsx)',
  uploadExcelBtn: 'رفع ملف Excel المعدّل',
  restoreDefaultContentBtn: 'استعادة التحديات والقواعد الافتراضية',
  excelSyncSummaryLabel: 'البيانات الحالية',
  excelUploadSuccess: 'تم تحديث البيانات من ملف Excel بنجاح',
  excelUploadError: 'تعذر قراءة بيانات صالحة (أسماء أو تحديات أو قواعد) من هذا الملف.',
};

export const translations: Record<Language, Translations> = { en, ar };
