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
  ollama: {
    connected: string;
    disconnected: string;
    corsBlocked: string;
    checking: string;
    diagnosticsBtn: string;
    modalTitle: string;
    modalDesc: string;
    currentOrigin: string;
    targetEndpoint: string;
    windowsCmd: string;
    unixCmd: string;
    copyCmd: string;
    copied: string;
    recheck: string;
    pullPreferred: string;
    pullCmdLabel: string;
    preferredFound: string;
    preferredMissing: string;
    fallbackActive: string;
    noModels: string;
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
    ollamaSection: string;
    ollamaUrl: string;
    modelSelect: string;
    refreshModels: string;
    samplingSection: string;
    temperature: string;
    topP: string;
    topK: string;
    repeatPenalty: string;
    numCtx: string;
    numPredict: string;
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
      settings: 'إعدادات Ollama',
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
    ollama: {
      connected: 'متصل بـ Ollama',
      disconnected: 'Ollama غير متصل',
      corsBlocked: 'حظر CORS',
      checking: 'جارٍ الفحص...',
      diagnosticsBtn: 'تشخيص الاتصال و CORS',
      modalTitle: 'تشخيص اتصال Ollama وإعداد CORS',
      modalDesc:
        'عند تشغيل التطبيق محلياً أو عبر GitHub Pages (HTTPS)، يجب السماح بالاتصال من المتصفح عبر ضبط متغير البيئة OLLAMA_ORIGINS="*" قبل تشغيل Ollama.',
      currentOrigin: 'الأصل الحالي (Origin)',
      targetEndpoint: 'عنوان Ollama المستهدف',
      windowsCmd: 'أمر Windows PowerShell',
      unixCmd: 'أمر Linux / macOS',
      copyCmd: 'نسخ الأمر',
      copied: 'تم النسخ!',
      recheck: 'إعادة فحص الاتصال',
      pullPreferred: 'تثبيت النموذج المفضل',
      pullCmdLabel: 'أمر سحب وتشغيل النموذج الموصى به:',
      preferredFound: 'النموذج الموصى به (Stheno v3.2) متاح ومفعّل تلقائياً.',
      preferredMissing: 'النموذج الموصى به غير مثبت؛ تم التبديل تلقائياً لأول نموذج متاح.',
      fallbackActive: 'الوضع الاحتياطي التلقائي نشط',
      noModels: 'لم يتم العثور على نماذج مثبتة في Ollama.',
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
      streamingError: 'تعذر الاتصال بنموذج Ollama. تحقق من تشغيل الخادم وإعدادات CORS.',
      you: 'أنت',
      resetChat: 'إعادة ضبط المحادثة',
      greetingLabel: 'الافتتاحية',
      sessionMemoryTitle: 'ذاكرة الجلسة وملاحظات التوجيه',
      sessionSummaryLabel: 'ملخص الجلسة / الذاكرة طويلة المدى',
      sessionSummaryPlaceholder:
        'سجّل أهم الأحداث والعلاقات والأسرار التي حدثت حتى لا ينساها النموذج في المحادثات الطويلة...',
      autoSummarizeBtn: 'تلخيص المحادثة تلقائياً عبر Ollama',
      summarizing: 'جارٍ التلخيص...',
      summarizeError: 'تعذر تلخيص المحادثة عبر Ollama.',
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
    },
    personas: {
      title: 'إدارة البيرسونا (شخصيات المستخدم)',
      createNew: 'بيرسونا جديدة',
      setActive: 'تعيين كنشطة',
      activeBadge: 'نشطة',
      name: 'الاسم',
      pronouns: 'الضمائر',
      universe: 'العالم / القصة التابعة',
      universePlaceholder: 'مثال: عالم ناروتو (Naruto World)',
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
      title: 'إعدادات Ollama والمحرك',
      ollamaSection: 'اتصال خادم Ollama المحلي',
      ollamaUrl: 'عنوان API المحلي',
      modelSelect: 'النموذج النشط',
      refreshModels: 'تحديث النماذج',
      samplingSection: 'معاملات التوليد (Sampling)',
      temperature: 'درجة الإبداع (Temperature)',
      topP: 'Top-P',
      topK: 'Top-K',
      repeatPenalty: 'عقوبة التكرار (Repeat Penalty)',
      numCtx: 'طول السياق (num_ctx)',
      numPredict: 'الحد الأقصى للرد (num_predict)',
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
    },
    inspector: {
      title: 'فاحص السياق الكامل (Prompt Inspector)',
      totalTokens: 'إجمالي الرموز المقدرة',
      systemTokens: 'النظام والشخصية',
      loreTokens: 'الموسوعة المُفعّلة',
      historyTokens: 'سجل المحادثة',
      triggeredList: 'مدخلات الموسوعة المستدعاة',
      rawMessages: 'الرسائل المُرسلة إلى Ollama',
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
      settings: 'Ollama Settings',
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
    ollama: {
      connected: 'Ollama Connected',
      disconnected: 'Ollama Disconnected',
      corsBlocked: 'CORS Blocked',
      checking: 'Checking...',
      diagnosticsBtn: 'Connection & CORS Diagnostics',
      modalTitle: 'Ollama Connection & CORS Diagnostics',
      modalDesc:
        'When accessing localhost:11434 from a browser or GitHub Pages (HTTPS), Ollama must allow browser origins via OLLAMA_ORIGINS="*".',
      currentOrigin: 'Current Origin',
      targetEndpoint: 'Target Ollama Endpoint',
      windowsCmd: 'Windows PowerShell Command',
      unixCmd: 'Linux / macOS Command',
      copyCmd: 'Copy Command',
      copied: 'Copied!',
      recheck: 'Recheck Connection',
      pullPreferred: 'Pull Preferred Model',
      pullCmdLabel: 'Command to pull & run the recommended RP model:',
      preferredFound: 'Recommended model (Stheno v3.2) is installed and auto-selected.',
      preferredMissing: 'Preferred model not installed; automatically fell back to first available model.',
      fallbackActive: 'Auto-fallback active',
      noModels: 'No installed models found in Ollama.',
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
      streamingError: 'Failed to reach Ollama. Verify the server is running and CORS is enabled.',
      you: 'You',
      resetChat: 'Reset Chat',
      greetingLabel: 'Greeting',
      sessionMemoryTitle: "Session Memory & Author's Note",
      sessionSummaryLabel: 'Session Summary / Long-Term Memory',
      sessionSummaryPlaceholder:
        'Record key plot events, relationships, and secrets so the AI remembers them in long 200+ message roleplays...',
      autoSummarizeBtn: 'Auto-Summarize Chat via Ollama',
      summarizing: 'Summarizing...',
      summarizeError: 'Failed to summarize chat via Ollama.',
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
    },
    personas: {
      title: 'User Persona Manager',
      createNew: 'New Persona',
      setActive: 'Set Active',
      activeBadge: 'Active',
      name: 'Name',
      pronouns: 'Pronouns',
      universe: 'Universe / Story',
      universePlaceholder: 'e.g., Naruto World / Jujutsu Kaisen',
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
      title: 'Ollama & Engine Settings',
      ollamaSection: 'Local Ollama Connection',
      ollamaUrl: 'Ollama Base URL',
      modelSelect: 'Active Model',
      refreshModels: 'Refresh Models',
      samplingSection: 'Sampling Parameters',
      temperature: 'Temperature',
      topP: 'Top-P',
      topK: 'Top-K',
      repeatPenalty: 'Repeat Penalty',
      numCtx: 'Context Length (num_ctx)',
      numPredict: 'Max Response Tokens (num_predict)',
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
    },
    inspector: {
      title: 'Context & Prompt Inspector',
      totalTokens: 'Total Estimated Tokens',
      systemTokens: 'System & Character',
      loreTokens: 'Triggered Lorebook',
      historyTokens: 'Chat History',
      triggeredList: 'Triggered Lorebook Entries',
      rawMessages: 'Assembled Payload Sent to Ollama',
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
