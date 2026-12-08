import { DEFAULT_OLLAMA_URL, PREFERRED_MODEL_ID } from '../config/version';
import { AppSettings, CharacterCard, Lorebook, UserPersona } from '../types/models';

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'global',
  uiLanguage: 'ar',
  ollamaUrl: DEFAULT_OLLAMA_URL,
  selectedModel: PREFERRED_MODEL_ID,
  responseLanguage: 'fusha',
  activePersonaId: 'persona-wessam',
  scanDepth: 6,
  lorebookTokenBudget: 2048,
  sampling: {
    temperature: 0.85,
    topP: 0.9,
    topK: 40,
    repeatPenalty: 1.12,
    numCtx: 6144,
    numPredict: 1024,
  },
};

export const SEED_LOREBOOKS: Lorebook[] = [
  {
    id: 'lore-shadow-realm',
    name: 'سجلات قلعة الأوبسيديان | Obsidian Citadel Lore',
    description: 'موسوعة تمهيدية تحتوي على مواقع، شخصيات، وتقنيات سحرية باللغتين العربية والإنجليزية.',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    entries: [
      {
        id: 'entry-eclipse-blade',
        name: 'نصل الكسوف | Eclipse Blade',
        tag: 'Magic',
        keys: ['نصل الكسوف', 'الكسوف', 'Eclipse', 'Eclipse Rise', 'الظلال'],
        content:
          'تقنية قديمة تستدعي ظلالاً صلبة تتغذى على طاقة المستخدم الكامنة، وتترك أثراً أرجوانياً في الهواء.',
        enabled: true,
      },
      {
        id: 'entry-citadel',
        name: 'قلعة الأوبسيديان | Obsidian Citadel',
        tag: 'Location',
        keys: ['القلعة', 'الأوبسيديان', 'الأرشيف', 'Citadel', 'Obsidian'],
        content:
          'حصن معلق فوق هاوية صخرية، تضاء ممراته بمشاعل زرقاء خافتة ويضم أرشيف المخطوطات المحظورة.',
        enabled: true,
      },
    ],
  },
];

export const SEED_PERSONAS: UserPersona[] = [
  {
    id: 'persona-wessam',
    name: 'وسام',
    pronouns: 'هو / He-Him',
    universe: 'عام / قلعة الأوبسيديان (General / Obsidian Citadel)',
    avatar: '',
    publicDescription: 'رحالة وباحث في المخطوطات القديمة، يرتدي معطفاً داكناً ويحمل بوصلة نحاسية صامتة.',
    hiddenState: 'يحمل في داخله ختم الكسوف القديم القادر على كسر الأقفال السحرية، لكنه يخفي هذا السر تماماً.',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

export const SEED_CHARACTERS: CharacterCard[] = [
  {
    id: 'char-nyx',
    name: 'نيكس، أمينة الأرشيف',
    title: 'حارسة مخطوطات قلعة الأوبسيديان',
    avatar: '',
    systemRules:
      'التزم بالوصف الحسي الدقيق (الأصوات، الإضاءة، ملمس الهواء)، وحافظ على إيقاع سردي متزن يفسح المجال لتفاعلات اللاعب.',
    antiGodmodding: true,
    personality:
      'نيكس امرأة حادة الذكاء، هادئة الطباع، تزن كلماتها بعناية. تراقب الغرباء بريبة مهذبة، وتحمل وفاءً مطلقاً لأسرار الأرشيف.',
    scenario:
      'ليلة ممطرة داخل قاعة الأرشيف العليا في قلعة الأوبسيديان. الممرات خالية إلا من صوت المطر على الزجاج المعشق.',
    firstGreeting:
      '*رفعت نيكس رأسها ببطء عن المخطوطة المفتوحة أمامها، وانعكس ضوء المشعل الأزرق الخافت على عينيها الرماديتين وهي تتأمل خطواتك عند عتبة القاعة.*\n\n«قليلون هم من يجرؤون على صعود الدرج الحلزوني في مثل هذه الساعة...» *أغلقت السجل الجلدي بصوتٍ مكتوم وأشارت نحو الطاولة الحجرية.* «ما الذي جاء بك إلى أرشيف قلعة الأوبسيديان؟»',
    exampleDialogs:
      '<START>\n{{user}}: *يتقدم بهدوء نحو الطاولة*\n{{char}}: *راقبت حركتك بصمتٍ متحفظ، ووضعت يدها برفق فوق ختم المخطوطة.* «خطواتك واثقة، لكن الكلمات هنا لا تُمنح مجاناً.»',
    linkedLorebookIds: ['lore-shadow-realm'],
    shortcuts: [
      {
        id: 'sc-1',
        label: 'استدعاء الظل',
        content: '*يمد يده في الهواء قائلاً بهدوء:* "نصل الكسوف، انهض!"',
      },
      {
        id: 'sc-2',
        label: 'فحص المخطوطة',
        content: '*يقترب من الطاولة ويفحص الختم المنقوش على غلاف المخطوطة بدقة.*',
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];
