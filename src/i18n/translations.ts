import { LorebookTag, UILanguage } from '../types/models';

export interface TranslationStrings {
  appName: string;
  appSubtitle: string;
  nav: {
    chat: string;
    library: string;
    characters: string;
    personas: string;
    lorebooks: string;
    settings: string;
  };
  library: {
    title: string;
    subtitle: string;
    restorePresets: string;
    restoreSuccess: string;
    newChatWith: string;
    editWorld: string;
    greetingsCount: string;
    entriesCount: string;
    shortcutsCount: string;
    linkedPersona: string;
    presetBadge: string;
    customBadge: string;
    importCard: string;
    importCardSuccess: string;
    importCardError: string;
  };
  sessions: {
    title: string;
    newChat: string;
    empty: string;
    deleteConfirm: string;
    untitled: string;
  };
  horde: {
    connected: string;
    disconnected: string;
    checking: string;
    workersOnline: string;
    modelsOnline: string;
    autoBestLabel: string;
    autoBestDesc: string;
    manualModelsLabel: string;
    noModelsOnline: string;
    apiKeyLabel: string;
    apiKeyHint: string;
    registerLinkText: string;
    resetAnonKey: string;
    queuedPrefix: string;
    positionLabel: string;
    etaLabel: string;
    secondsUnit: string;
    generatingNow: string;
    submittingJob: string;
  };
  chat: {
    selectCharacter: string;
    placeholder: string;
    send: string;
    stop: string;
    continueBtn: string;
    regenerate: string;
    edit: string;
    save: string;
    cancel: string;
    delete: string;
    branch: string;
    branchedSuffix: string;
    contextInspector: string;
    quickPowers: string;
    insertPower: string;
    sendPower: string;
    drawerTitle: string;
    activePersona: string;
    responseLang: string;
    activeLorebooks: string;
    triggeredEntries: string;
    noTriggeredEntries: string;
    tokensUsed: string;
    noCharacterWarning: string;
    goToCharacters: string;
    streamingError: string;
    you: string;
    resetChat: string;
    greetingLabel: string;
    sessionMemoryTitle: string;
    sessionSummaryLabel: string;
    sessionSummaryPlaceholder: string;
    autoSummarizeBtn: string;
    summarizing: string;
    summarizeError: string;
    authorsNoteLabel: string;
    authorsNotePlaceholder: string;
    authorsNoteDepth: string;
  };
  responseModes: {
    fusha: string;
    fushaDesc: string;
    english: string;
    englishDesc: string;
    match: string;
    matchDesc: string;
  };
  characters: {
    title: string;
    createNew: string;
    duplicate: string;
    delete: string;
    startChat: string;
    name: string;
    charTitle: string;
    avatar: string;
    uploadAvatar: string;
    clearAvatar: string;
    systemRules: string;
    antiGodmodding: string;
    antiGodmoddingDesc: string;
    personality: string;
    scenario: string;
    firstGreeting: string;
    alternateGreetings: string;
    addGreeting: string;
    greetingIndexLabel: string;
    recommendedPersona: string;
    importCard: string;
    restoreLibrary: string;
    exampleDialogs: string;
    linkedLorebooks: string;
    shortcuts: string;
    addShortcut: string;
    shortcutLabel: string;
    shortcutContent: string;
    saveSuccess: string;
    emptyList: string;
    standaloneHint: string;
    advancedWorldSettings: string;
  };
  personas: {
    title: string;
    createNew: string;
    setActive: string;
    activeBadge: string;
    name: string;
    pronouns: string;
    universe: string;
    universePlaceholder: string;
    standaloneUniverseDefault: string;
    avatar: string;
    publicDesc: string;
    hiddenState: string;
    hiddenStateHint: string;
    saveSuccess: string;
  };
  lorebooks: {
    title: string;
    createNew: string;
    bookName: string;
    bookDesc: string;
    entries: string;
    addEntry: string;
    entryName: string;
    entryTag: string;
    triggerKeys: string;
    triggerKeysHint: string;
    entryContent: string;
    enabled: string;
    importMd: string;
    importJson: string;
    exportJson: string;
    importSuccess: string;
    importError: string;
    searchEntries: string;
  };
  settings: {
    title: string;
    hordeSection: string;
    refreshModels: string;
    samplingSection: string;
    temperature: string;
    topP: string;
    topK: string;
    repPen: string;
    maxContextLength: string;
    maxLength: string;
    loreScannerSection: string;
    scanDepth: string;
    tokenBudget: string;
    defaultResponseLang: string;
    backupSection: string;
    exportAll: string;
    importAll: string;
    importSuccess: string;
    importError: string;
    resetDefaults: string;
    autoSaveSection: string;
    autoSaveDesc: string;
    linkAutoSaveFile: string;
    reauthorizeFile: string;
    unlinkFile: string;
    linkedFileLabel: string;
    quickExport: string;
    fsUnsupportedHint: string;
    autoSavedBadge: string;
    autoSavingBadge: string;
    needsPermissionBadge: string;
    gistSection: string;
    gistDesc: string;
    gistTokenLabel: string;
    gistIdLabel: string;
    gistIdPlaceholder: string;
    gistEnableAuto: string;
    gistSyncNow: string;
    gistRestoreCloud: string;
    gistSyncSuccess: string;
    gistRestoreSuccess: string;
    gistLastSynced: string;
  };
  inspector: {
    title: string;
    totalTokens: string;
    systemTokens: string;
    loreTokens: string;
    historyTokens: string;
    triggeredList: string;
    rawMessages: string;
    close: string;
  };
  common: {
    save: string;
    delete: string;
    cancel: string;
    close: string;
    confirmDelete: string;
    search: string;
    none: string;
  };
  tags: Record<LorebookTag, string>;
}

export const translations: Record<UILanguage, TranslationStrings> = {
  ar: {
    appName: 'EclipseRP',
    appSubtitle: 'إكليبس RP — محرك السرد المحلي',
    nav: {
      chat: 'المحادثة',
      library: 'المكتبة الجاهزة',
      characters: 'الشخصيات والعوالم',
      personas: 'البيرسونا',
      lorebooks: 'موسوعة العالم',
      settings: 'إعدادات AI Horde',
    },
    library: {
      title: 'مكتبة العوالم والشخصيات الجاهزة',
      subtitle:
        'عوالم متكاملة جاهزة للعب الفوري مع البيرسونا المرتبطة، الموسوعات التفصيلية، واختصارات القدرات والرسائل الافتتاحية المتعددة.',
      restorePresets: 'استعادة / تحميل مكتبة العوالم الافتراضية',
      restoreSuccess: 'تمت استعادة مكتبة العوالم الافتراضية بنجاح دون المساس ببياناتك الخاصة.',
      newChatWith: 'محادثة جديدة مع الشخصية',
      editWorld: 'تعديل في الاستوديو',
      greetingsCount: 'افتتاحيات',
      entriesCount: 'مدخلات موسوعة',
      shortcutsCount: 'اختصارات قدرات',
      linkedPersona: 'البيرسونا الموصى بها',
      presetBadge: 'عالم جاهز',
      customBadge: 'مخصص',
      importCard: 'استيراد بطاقة شخصية (.json / .png)',
      importCardSuccess: 'تم استيراد بطاقة الشخصية بنجاح:',
      importCardError: 'تعذر قراءة بطاقة الشخصية. تأكد أن الملف بصيغة JSON V2 أو PNG تحتوي بيانات chara.',
    },
    sessions: {
      title: 'جلسات المحادثة',
      newChat: 'محادثة جديدة',
      empty: 'لا توجد جلسات محفوظة بعد',
      deleteConfirm: 'هل تريد حذف هذه الجلسة نهائياً؟',
      untitled: 'جلسة جديدة',
    },
    horde: {
      connected: 'AI Horde متصل',
      disconnected: 'غير متصل',
      checking: 'جارٍ الفحص...',
      workersOnline: 'عامل نشط',
      modelsOnline: 'نموذج متاح',
      autoBestLabel: 'اختيار أفضل نموذج تقمص أدوار متاح تلقائياً',
      autoBestDesc:
        'يُوجّه الطلب تلقائياً لأسرع نماذج السرد غير المقيدة المتاحة حالياً (Gemma / Stheno / Magnum / MythoMax / Llama-3 / Mistral / Qwen) دون انقطاع.',
      manualModelsLabel: 'اختيار النماذج المتاحة يدوياً (متعددة)',
      noModelsOnline: 'لا توجد نماذج نصية متاحة حالياً في AI Horde.',
      apiKeyLabel: 'مفتاح AI Horde API',
      apiKeyHint:
        'المفتاح الافتراضي المجاني هو 0000000000. للحصول على أولوية أعلى في الطابور، سجّل مفتاحاً مجانياً عبر:',
      registerLinkText: 'التسجيل المجاني في AI Horde',
      resetAnonKey: 'استعادة المفتاح المجاني',
      queuedPrefix: 'في الطابور',
      positionLabel: 'الترتيب',
      etaLabel: 'الوقت المتوقع',
      secondsUnit: 'ثوانٍ',
      generatingNow: 'جارٍ توليد السرد عبر AI Horde...',
      submittingJob: 'جارٍ إرسال الطلب إلى شبكة AI Horde...',
    },
    chat: {
      selectCharacter: 'اختر شخصية لبدء السرد',
      placeholder: 'اكتب فعلك أو حوارك هنا... (*فعل* أو "حوار")',
      send: 'إرسال',
      stop: 'إيقاف التوليد',
      continueBtn: 'متابعة السرد',
      regenerate: 'إعادة التوليد',
      edit: 'تعديل',
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      branch: 'تفريع المحادثة من هنا',
      branchedSuffix: '(فرع)',
      contextInspector: 'فاحص السياق',
      quickPowers: 'القدرات والتقنيات السريعة',
      insertPower: 'إدراج في الإدخال',
      sendPower: 'إرسال فوري',
      drawerTitle: 'سياق الجلسة',
      activePersona: 'البيرسونا النشطة',
      responseLang: 'لغة السرد والرد',
      activeLorebooks: 'الموسوعات المفعّلة',
      triggeredEntries: 'المدخلات المُفعّلة حالياً',
      noTriggeredEntries: 'لم تُستدعَ أي مدخلات في هذه الرسالة بعد.',
      tokensUsed: 'الرموز المقدرة',
      noCharacterWarning: 'يرجى إنشاء أو اختيار شخصية أولاً لبدء تقمص الأدوار.',
      goToCharacters: 'الانتقال إلى الشخصيات',
      streamingError: 'تعذر إكمال التوليد عبر AI Horde. يرجى المحاولة مجدداً أو تحديث النماذج.',
      you: 'أنت',
      resetChat: 'إعادة ضبط المحادثة',
      greetingLabel: 'الافتتاحية',
      sessionMemoryTitle: 'ذاكرة الجلسة وملاحظات التوجيه',
      sessionSummaryLabel: 'ملخص الجلسة / الذاكرة طويلة المدى',
      sessionSummaryPlaceholder:
        'سجّل أهم الأحداث والعلاقات والأسرار التي حدثت حتى لا ينساها النموذج في المحادثات الطويلة...',
      autoSummarizeBtn: 'تلخيص المحادثة تلقائياً عبر AI Horde',
      summarizing: 'جارٍ التلخيص...',
      summarizeError: 'تعذر تلخيص المحادثة عبر AI Horde.',
      authorsNoteLabel: 'ملاحظة المؤلف (توجيه السرد بالعمق)',
      authorsNotePlaceholder:
        'مثال: ركّز على الأجواء المتوترة وأبقِ القوى خفية، أو أطلق هجوم أكوما مفاجئاً بالخارج...',
      authorsNoteDepth: 'عمق الحقن (قبل آخر رسائل)',
    },
    responseModes: {
      fusha: 'العربية الفصحى',
      fushaDesc: 'إلزام السرد والحوار بالعربية الفصحى البليغة ومنع العامية.',
      english: 'English',
      englishDesc: 'سرد وحوار باللغة الإنجليزية.',
      match: 'مطابقة لغة المستخدم',
      matchDesc: 'يرد النموذج بنفس اللغة التي تكتب بها.',
    },
    characters: {
      title: 'استوديو الشخصيات والعوالم',
      createNew: 'شخصية / عالم جديد',
      duplicate: 'نسخ',
      delete: 'حذف',
      startChat: 'بدء محادثة',
      name: 'الاسم',
      charTitle: 'اللقب أو الدور',
      avatar: 'الصورة الرمزية',
      uploadAvatar: 'رفع صورة',
      clearAvatar: 'إزالة الصورة',
      systemRules: 'قواعد النظام والراوي',
      antiGodmodding: 'منع التحكم بشخصية اللاعب (Anti-Godmodding) والسرد البطيء',
      antiGodmoddingDesc:
        'يمنع الذكاء الاصطناعي منعاً باتاً من التحدث أو التفكير أو التصرف نيابة عن {{user}}.',
      personality: 'الشخصية وتفاصيل العالم',
      scenario: 'السيناريو الحالي',
      firstGreeting: 'الرسالة الافتتاحية (First Greeting)',
      alternateGreetings: 'الرسائل الافتتاحية البديلة (Alternate Greetings)',
      addGreeting: 'إضافة افتتاحية بديلة',
      greetingIndexLabel: 'الافتتاحية البديلة',
      recommendedPersona: 'البيرسونا الموصى بها تلقائياً',
      importCard: 'استيراد شخصية (.json / .png)',
      restoreLibrary: 'استعادة مكتبة العوالم الافتراضية',
      exampleDialogs: 'أمثلة الحوار (<START>)',
      linkedLorebooks: 'الموسوعات المرتبطة',
      shortcuts: 'اختصارات القدرات والتقنيات (Jutsu / Powers)',
      addShortcut: 'إضافة اختصار',
      shortcutLabel: 'اسم الزر (مثال: تقنية النسخ)',
      shortcutContent: 'النص المُدرج (مثال: *يفعّل تقنية النسخ*)',
      saveSuccess: 'تم حفظ الشخصية في قاعدة البيانات المحلية.',
      emptyList: 'لا توجد شخصيات. أنشئ شخصية جديدة للبدء.',
      standaloneHint: 'لإنشاء بوت مستقل سريعاً: املأ الاسم والشخصية والرسالة الافتتاحية فقط.',
      advancedWorldSettings: 'إعدادات متقدمة اختيارية (عالم / موسوعة / قدرات)',
    },
    personas: {
      title: 'إدارة البيرسونا (شخصيات المستخدم)',
      createNew: 'بيرسونا جديدة',
      setActive: 'تعيين كنشطة',
      activeBadge: 'نشطة',
      name: 'الاسم',
      pronouns: 'الضمائر',
      universe: 'العالم / القصة التابعة (اختياري)',
      universePlaceholder: 'شخصية عامة / بدون عالم محدد',
      standaloneUniverseDefault: 'شخصية عامة / بدون عالم محدد',
      avatar: 'الصورة الرمزية',
      publicDesc: 'الوصف الظاهر (المعروف للشخصيات)',
      hiddenState: 'الحالة الخفية / القوى الكامنة',
      hiddenStateHint:
        'تُحقن في السياق مع تعليمات صارمة بعدم كشفها للشخصيات الأخرى إلا عند انكشافها سردياً.',
      saveSuccess: 'تم حفظ البيرسونا بنجاح.',
    },
    lorebooks: {
      title: 'محرك موسوعات العالم (Lorebooks)',
      createNew: 'موسوعة جديدة',
      bookName: 'اسم الموسوعة',
      bookDesc: 'الوصف',
      entries: 'المدخلات',
      addEntry: 'إضافة مدخل',
      entryName: 'اسم المدخل',
      entryTag: 'التصنيف',
      triggerKeys: 'كلمات التفعيل (مفصولة بفاصلة)',
      triggerKeysHint: 'يدعم العربية (مع توحيد الهمزات والتشكيل) والإنجليزية',
      entryContent: 'محتوى المدخل',
      enabled: 'مفعّل',
      importMd: 'استيراد Obsidian (.md)',
      importJson: 'استيراد (.json)',
      exportJson: 'تصدير (.json)',
      importSuccess: 'تم استيراد المدخلات بنجاح.',
      importError: 'تعذر تحليل الملف. تأكد من سلامة التنسيق.',
      searchEntries: 'ابحث في المدخلات أو كلمات التفعيل...',
    },
    settings: {
      title: 'إعدادات AI Horde والمحرك',
      hordeSection: 'اتصال ومفاتيح AI Horde السحابية',
      refreshModels: 'تحديث النماذج المتاحة',
      samplingSection: 'معاملات التوليد (AI Horde Sampling)',
      temperature: 'درجة الإبداع (Temperature)',
      topP: 'Top-P',
      topK: 'Top-K',
      repPen: 'عقوبة التكرار (rep_pen)',
      maxContextLength: 'الحد الأقصى للسياق (max_context_length)',
      maxLength: 'الحد الأقصى للرد (max_length)',
      loreScannerSection: 'ماسح الموسوعات الذكي',
      scanDepth: 'عمق المسح (عدد الرسائل الأخيرة)',
      tokenBudget: 'ميزانية رموز الموسوعة (Token Budget)',
      defaultResponseLang: 'لغة السرد الافتراضية',
      backupSection: 'النسخ الاحتياطي والاستعادة (IndexedDB <-> JSON)',
      exportAll: 'تصدير جميع البيانات (.json)',
      importAll: 'استيراد نسخة احتياطية (.json)',
      importSuccess: 'تمت استعادة النسخة الاحتياطية بنجاح.',
      importError: 'ملف النسخ الاحتياطي غير صالح.',
      resetDefaults: 'استعادة الإعدادات الافتراضية',
      autoSaveSection: 'النسخ الاحتياطي التلقائي المحلي (Auto-Save Mirror)',
      autoSaveDesc:
        'اربط ملف eclipserp-autosave.json مرة واحدة ليقوم EclipseRP بحفظ كامل بياناتك تلقائياً كل 3 ثوانٍ عند أي تعديل، مع نسخة احتياطية متجددة في المتصفح.',
      linkAutoSaveFile: 'ربط ملف حفظ تلقائي (eclipserp-autosave.json)',
      reauthorizeFile: 'تجديد إذن الكتابة للملف',
      unlinkFile: 'فصل الملف',
      linkedFileLabel: 'الملف المرتبط',
      quickExport: 'تصدير سريع (.json)',
      fsUnsupportedHint:
        'هذا المتصفح لا يدعم File System Access API؛ يتم حفظ نسخة متجددة تلقائياً في localStorage ويمكنك استخدام التصدير السريع أو مزامنة GitHub Gist.',
      autoSavedBadge: 'محفوظ تلقائياً',
      autoSavingBadge: 'جارٍ الحفظ...',
      needsPermissionBadge: 'انقر لتجديد إذن الحفظ',
      gistSection: 'مزامنة GitHub Gist السحابية الخاصة (PC ↔ Tablet)',
      gistDesc:
        'أدخل GitHub Personal Access Token (بصلاحية gist فقط) لمزامنة جميع الشخصيات والمحادثات تلقائياً داخل Gist خاص (سري) بين الحاسوب والتابلت.',
      gistTokenLabel: 'GitHub Personal Access Token (صلاحية gist)',
      gistIdLabel: 'معرّف Gist الخاص (تلقائي عند أول مزامنة)',
      gistIdPlaceholder: 'يُنشأ تلقائياً أو ألصق Gist ID للمزامنة من جهاز آخر',
      gistEnableAuto: 'تفعيل المزامنة السحابية التلقائية (كل 10 ثوانٍ بعد أي تعديل)',
      gistSyncNow: 'مزامنة الآن (رفع للسحابة)',
      gistRestoreCloud: 'استعادة من السحابة',
      gistSyncSuccess: 'تمت المزامنة السحابية بنجاح إلى Gist خاص.',
      gistRestoreSuccess: 'تمت استعادة البيانات من السحابة بنجاح.',
      gistLastSynced: 'آخر مزامنة',
    },
    inspector: {
      title: 'فاحص السياق الكامل (Prompt Inspector)',
      totalTokens: 'إجمالي الرموز المقدرة',
      systemTokens: 'النظام والشخصية',
      loreTokens: 'الموسوعة المُفعّلة',
      historyTokens: 'سجل المحادثة',
      triggeredList: 'مدخلات الموسوعة المستدعاة',
      rawMessages: 'الرسائل المُرسلة إلى AI Horde',
      close: 'إغلاق',
    },
    common: {
      save: 'حفظ',
      delete: 'حذف',
      cancel: 'إلغاء',
      close: 'إغلاق',
      confirmDelete: 'تأكيد الحذف؟',
      search: 'بحث...',
      none: 'لا يوجد',
    },
    tags: {
      Character: 'شخصية',
      Location: 'موقع',
      Magic: 'سحر / تقنية',
      Faction: 'فصيل',
      Lore: 'تاريخ / أسطورة',
      Secret: 'سر',
      World: 'عالم',
      Relationship: 'علاقة',
      Item: 'أداة / غرض',
    },
  },
  en: {
    appName: 'EclipseRP',
    appSubtitle: 'Local-First AI Roleplay & Lorebook Engine',
    nav: {
      chat: 'Chat',
      library: 'Library',
      characters: 'Characters',
      personas: 'Personas',
      lorebooks: 'Lorebooks',
      settings: 'AI Horde Settings',
    },
    library: {
      title: 'Pre-Loaded Worlds & Characters Library',
      subtitle:
        'Ready-to-play worlds complete with linked Personas, detailed Lorebooks, Quick Power Shortcuts, and Multiple Initial Greetings.',
      restorePresets: 'Restore / Load Default Worlds Library',
      restoreSuccess: 'Default worlds library restored cleanly without overwriting your custom data.',
      newChatWith: 'New Chat with Character',
      editWorld: 'Edit in Studio',
      greetingsCount: 'Greetings',
      entriesCount: 'Lore Entries',
      shortcutsCount: 'Shortcuts',
      linkedPersona: 'Recommended Persona',
      presetBadge: 'Preset World',
      customBadge: 'Custom',
      importCard: 'Import Character (.json / .png)',
      importCardSuccess: 'Character card imported successfully:',
      importCardError: 'Could not parse character card. Ensure it is a valid V2 JSON or Tavern/Chub PNG.',
    },
    sessions: {
      title: 'Chat Sessions',
      newChat: 'New Chat',
      empty: 'No saved sessions yet',
      deleteConfirm: 'Permanently delete this session?',
      untitled: 'New Session',
    },
    horde: {
      connected: 'AI Horde Connected',
      disconnected: 'Disconnected',
      checking: 'Checking...',
      workersOnline: 'active workers',
      modelsOnline: 'models online',
      autoBestLabel: 'Auto-Select Best Available Roleplay Model',
      autoBestDesc:
        'Automatically routes to the fastest online uncensored RP models (Gemma / Stheno / Magnum / MythoMax / Llama-3 / Mistral / Qwen) so requests never fail if a worker goes offline.',
      manualModelsLabel: 'Select Online Models Manually (Multi-Select)',
      noModelsOnline: 'No online text models found on AI Horde right now.',
      apiKeyLabel: 'AI Horde API Key',
      apiKeyHint:
        'Default anonymous free key is 0000000000. Register a free API key for faster queue priority at:',
      registerLinkText: 'Register Free AI Horde Key',
      resetAnonKey: 'Reset to Anonymous Key',
      queuedPrefix: 'Queued',
      positionLabel: 'Position',
      etaLabel: 'ETA',
      secondsUnit: 's',
      generatingNow: 'Generating reply on AI Horde...',
      submittingJob: 'Submitting request to AI Horde...',
    },
    chat: {
      selectCharacter: 'Select a character to begin',
      placeholder: 'Write your action or dialogue... (*action* or "dialogue")',
      send: 'Send',
      stop: 'Stop',
      continueBtn: 'Continue',
      regenerate: 'Regenerate',
      edit: 'Edit',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      branch: 'Branch chat from here',
      branchedSuffix: '(Branch)',
      contextInspector: 'Context Inspector',
      quickPowers: 'Quick Powers & Jutsu',
      insertPower: 'Insert into input',
      sendPower: 'Send immediately',
      drawerTitle: 'Session Context',
      activePersona: 'Active Persona',
      responseLang: 'Response Language',
      activeLorebooks: 'Active Lorebooks',
      triggeredEntries: 'Triggered Entries (Live)',
      noTriggeredEntries: 'No lorebook entries triggered for this context yet.',
      tokensUsed: 'Est. Tokens',
      noCharacterWarning: 'Create or select a character first to start roleplaying.',
      goToCharacters: 'Go to Characters',
      streamingError: 'Failed to generate via AI Horde. Please retry or refresh online models.',
      you: 'You',
      resetChat: 'Reset Chat',
      greetingLabel: 'Greeting',
      sessionMemoryTitle: "Session Memory & Author's Note",
      sessionSummaryLabel: 'Session Summary / Long-Term Memory',
      sessionSummaryPlaceholder:
        'Record key plot events, relationships, and secrets so the AI remembers them in long 200+ message roleplays...',
      autoSummarizeBtn: 'Auto-Summarize Chat via AI Horde',
      summarizing: 'Summarizing...',
      summarizeError: 'Failed to summarize chat via AI Horde.',
      authorsNoteLabel: "Author's Note (Depth-Injected Steering)",
      authorsNotePlaceholder:
        'e.g., Focus on tense atmosphere; keep powers subtle, or trigger a sudden Akuma attack outside...',
      authorsNoteDepth: 'Injection Depth (messages from end)',
    },
    responseModes: {
      fusha: 'العربية الفصحى (MSA)',
      fushaDesc: 'Enforces eloquent Modern Standard Arabic narration & dialogue.',
      english: 'English',
      englishDesc: 'Standard English roleplay narration.',
      match: 'Match User Input',
      matchDesc: 'Mirrors whichever language the user writes in.',
    },
    characters: {
      title: 'Character & World Creator',
      createNew: 'New Character / World',
      duplicate: 'Duplicate',
      delete: 'Delete',
      startChat: 'Start Chat',
      name: 'Name',
      charTitle: 'Title / Role',
      avatar: 'Avatar',
      uploadAvatar: 'Upload Image',
      clearAvatar: 'Clear',
      systemRules: 'System / Narrator Rules',
      antiGodmodding: 'Anti-Godmodding & Slow-Burn Enforcement',
      antiGodmoddingDesc:
        'Strictly forbids the AI from speaking, thinking, or acting on behalf of {{user}}.',
      personality: 'Personality / World Lore',
      scenario: 'Scenario',
      firstGreeting: 'Initial Message (First Greeting)',
      alternateGreetings: 'Alternate Greetings (Multi-Greeting Swipes)',
      addGreeting: 'Add Alternate Greeting',
      greetingIndexLabel: 'Alternate Greeting',
      recommendedPersona: 'Recommended Auto-Equip Persona',
      importCard: 'Import Character (.json / .png)',
      restoreLibrary: 'Restore Default Worlds Library',
      exampleDialogs: 'Example Dialogs (<START>)',
      linkedLorebooks: 'Linked Lorebooks',
      shortcuts: 'Quick Power / Jutsu Shortcuts',
      addShortcut: 'Add Shortcut',
      shortcutLabel: 'Button Label (e.g., Clone Jutsu)',
      shortcutContent: 'Text (e.g., *performs Clone Jutsu*)',
      saveSuccess: 'Character saved to IndexedDB.',
      emptyList: 'No characters yet. Create one to begin.',
      standaloneHint: 'Quick standalone bot: fill in Name, Personality / Prompt, and First Greeting only.',
      advancedWorldSettings: 'Optional Advanced World Settings (World / Lorebook / Powers)',
    },
    personas: {
      title: 'User Persona Manager',
      createNew: 'New Persona',
      setActive: 'Set Active',
      activeBadge: 'Active',
      name: 'Name',
      pronouns: 'Pronouns',
      universe: 'Universe / Story (Optional)',
      universePlaceholder: 'Standalone / General',
      standaloneUniverseDefault: 'Standalone / General',
      avatar: 'Avatar',
      publicDesc: 'Public Description',
      hiddenState: 'Hidden / Latent State',
      hiddenStateHint:
        'Injected into system context with strict instructions not to reveal prematurely.',
      saveSuccess: 'Persona saved.',
    },
    lorebooks: {
      title: 'Lorebook Engine (World Info)',
      createNew: 'New Lorebook',
      bookName: 'Lorebook Name',
      bookDesc: 'Description',
      entries: 'Entries',
      addEntry: 'Add Entry',
      entryName: 'Entry Name',
      entryTag: 'Category Tag',
      triggerKeys: 'Trigger Keys (comma-separated)',
      triggerKeysHint: 'Supports Arabic (diacritic/alef normalized) & English',
      entryContent: 'Content',
      enabled: 'Enabled',
      importMd: 'Import Obsidian (.md)',
      importJson: 'Import (.json)',
      exportJson: 'Export (.json)',
      importSuccess: 'Lorebook entries imported successfully.',
      importError: 'Could not parse file. Check format.',
      searchEntries: 'Search entries or trigger keys...',
    },
    settings: {
      title: 'AI Horde & Engine Settings',
      hordeSection: 'AI Horde Cloud API & Models',
      refreshModels: 'Refresh Online Models',
      samplingSection: 'Sampling Parameters (AI Horde)',
      temperature: 'Temperature',
      topP: 'Top-P',
      topK: 'Top-K',
      repPen: 'Repetition Penalty (rep_pen)',
      maxContextLength: 'Max Context Length (max_context_length)',
      maxLength: 'Max Response Length (max_length)',
      loreScannerSection: 'Lorebook Keyword Scanner',
      scanDepth: 'Scan Depth (last N messages)',
      tokenBudget: 'Lorebook Token Budget',
      defaultResponseLang: 'Default Response Language',
      backupSection: 'Full Data Backup (IndexedDB <-> JSON)',
      exportAll: 'Export All Data (.json)',
      importAll: 'Import Backup (.json)',
      importSuccess: 'Backup restored successfully.',
      importError: 'Invalid backup file.',
      resetDefaults: 'Reset Defaults',
      autoSaveSection: 'Zero-Loss Auto-Save File Mirror',
      autoSaveDesc:
        'Link eclipserp-autosave.json once to silently mirror your full IndexedDB snapshot on every edit (3s debounce), alongside a rolling browser snapshot.',
      linkAutoSaveFile: 'Link Auto-Save File (eclipserp-autosave.json)',
      reauthorizeFile: 'Re-grant File Write Permission',
      unlinkFile: 'Unlink File',
      linkedFileLabel: 'Linked File',
      quickExport: 'Quick Export (.json)',
      fsUnsupportedHint:
        'This browser does not support File System Access API. A rolling snapshot is maintained in localStorage — use Quick Export or Private GitHub Gist Sync.',
      autoSavedBadge: 'Auto-saved',
      autoSavingBadge: 'Saving...',
      needsPermissionBadge: 'Click to resume auto-save',
      gistSection: 'Private GitHub Gist Cloud Sync (PC ↔ Tablet)',
      gistDesc:
        'Paste a GitHub Personal Access Token (gist scope) to automatically sync all characters, lorebooks, and chats to a private Gist across devices.',
      gistTokenLabel: 'GitHub Personal Access Token (gist scope)',
      gistIdLabel: 'Private Gist ID (auto-created on first sync)',
      gistIdPlaceholder: 'Auto-created or paste Gist ID from another device',
      gistEnableAuto: 'Enable Automatic Cloud Sync (10s debounce after edits)',
      gistSyncNow: 'Sync Now (Push)',
      gistRestoreCloud: 'Restore from Cloud',
      gistSyncSuccess: 'Synced successfully to your private GitHub Gist.',
      gistRestoreSuccess: 'Cloud backup restored cleanly from GitHub Gist.',
      gistLastSynced: 'Last synced',
    },
    inspector: {
      title: 'Context & Prompt Inspector',
      totalTokens: 'Total Estimated Tokens',
      systemTokens: 'System & Character',
      loreTokens: 'Triggered Lorebook',
      historyTokens: 'Chat History',
      triggeredList: 'Triggered Lorebook Entries',
      rawMessages: 'Assembled Payload Sent to AI Horde',
      close: 'Close',
    },
    common: {
      save: 'Save',
      delete: 'Delete',
      cancel: 'Cancel',
      close: 'Close',
      confirmDelete: 'Confirm delete?',
      search: 'Search...',
      none: 'None',
    },
    tags: {
      Character: 'Character',
      Location: 'Location',
      Magic: 'Magic',
      Faction: 'Faction',
      Lore: 'Lore',
      Secret: 'Secret',
      World: 'World',
      Relationship: 'Relationship',
      Item: 'Item',
    },
  },
};
