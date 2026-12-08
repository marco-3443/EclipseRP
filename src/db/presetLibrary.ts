import { CharacterCard, Lorebook, UserPersona } from '../types/models';

const PRESET_TIMESTAMP = 1765152000000;

export const PRESET_PERSONAS: UserPersona[] = [
  {
    id: 'preset_persona_wessam_naruto',
    name: 'وسام | Wessam',
    pronouns: 'هو / He-Him',
    universe: 'عالم ناروتو (Naruto World)',
    avatar: '',
    publicDescription:
      'طالب شاب بلا عشيرة في أكاديمية كونوها للنينجا، هادئ الملامح وحاد الملاحظة. يمتلك مخزوناً هائلاً من التشاكرا يصعب عليه التحكم الدقيق فيه أثناء تقنيات الأكاديمية الأساسية كنسخ الجسد، مما يجعله يبدو كطالب عادي يكافح للتخرج رغم قدرته العجيبة على التحمل الجسدي.',
    hiddenState:
      'يحتضن داخل جسده ختماً قديماً ومجهولاً يحبس ذو الذيول العشرة (الجوبي / Ten-Tails)، كما يحمل في عينيه رينينغان خامدة (Dormant Rinnegan). وسام نفسه غير مدرك تماماً لهذه الحقيقة في بداية القصة؛ لا يعلم بوجود الجوبي أو الرينينغان، ولا تظهر أي علامة منهما إلا كوميض لا إرادي عابر في لحظات الموت المحقق أو الصدمة القصوى.',
    isPreset: true,
    createdAt: PRESET_TIMESTAMP,
    updatedAt: PRESET_TIMESTAMP,
  },
  {
    id: 'preset_persona_marco_jjk',
    name: 'ماركو | Marco',
    pronouns: 'هو / He-Him',
    universe: 'عالم جوجوتسو كايسن (Jujutsu Kaisen)',
    avatar: '',
    publicDescription:
      'طالب ثانوي هادئ وعميق الملاحظة في طوكيو، ذو شعر أصفر برتقالي وعينين تبدوان عاديتين تماماً للناظرين. يعيش حياة مدرسية روتينية ولا يعلم شيئاً عن الأرواح الملعونة أو عالم الجوجوتسو أو الطاقة الملعونة في بداية القصة.',
    hiddenState:
      'يحمل ماركو في داخله شذوذاً فطرياً خارقاً: العيون الست الخامدة (Dormant Six Eyes / Rikugan)، وتقنية اللانهائية (Limitless / Mukagen)، وتقنية اللعنة العكسية التلقائية (Automatic RCT). يتمتع بإخفاء مطلق للوجود مع تسرب صفري للطاقة الملعونة (Zero Cursed Energy Leakage)، ما يجعله غير مرئي تماماً لحواس السحرة واللعنات. يجب ألا يكتشف قدراته أو عالم اللعنات إلا بتدرج بطيء وطبيعي.',
    isPreset: true,
    createdAt: PRESET_TIMESTAMP,
    updatedAt: PRESET_TIMESTAMP,
  },
  {
    id: 'preset_persona_vesper_miraculous',
    name: 'وسام / فيسبر | Wessam / Vesper',
    pronouns: 'هو / He-Him',
    universe: 'عالم ميراكلس (Miraculous Paris)',
    avatar: '',
    publicDescription:
      'طالب منتقل يبلغ من العمر 15 عاماً في كلية فرانسواز دوبون بباريس. هادئ، مهذب، وذو حضور غامض، يرتدي في إصبعه خاتماً مصنوعاً من الأوبسيديان والفضة يبدو كإكسسوار عادي. في جيب سترته الداخلي يختبئ الكوامي الصغير «نيكس» بعيداً عن الأنظار.',
    hiddenState:
      'وسام هو البطل السري «فيسبر» (Vesper)، حامل ميراكولوس الكسوف البدائي (The Primordial Eclipse Miraculous) المرتبط بالكوامي الكوني الذئب/الثعلب «نيكس» (Nyx). يتحول بعبارة «نيكس، انهض الكسوف!» دون وجود مؤقت الـ 5 دقائق، ويملك القدرة المطلقة على الإلغاء «نقطة الصفر!» (Zero Point!) مع نصل النجوم (Astral Blade). هويته السرية كـ فيسبر مخفية تماماً عن مارينيت وأدريان وهوكموث وجميع سكان باريس.',
    isPreset: true,
    createdAt: PRESET_TIMESTAMP,
    updatedAt: PRESET_TIMESTAMP,
  },
];

export const PRESET_LOREBOOKS: Lorebook[] = [
  {
    id: 'preset_lore_naruto',
    name: 'موسوعة عالم ناروتو (الجزء الأول) | Naruto World Lorebook',
    description:
      'موسوعة شاملة لأحداث وشخصيات وتقنيات الجزء الأول من ناروتو (أكاديمية كونوها، أرض الأمواج، اختبارات التشونين، وسر وسام الخفي).',
    isPreset: true,
    createdAt: PRESET_TIMESTAMP,
    updatedAt: PRESET_TIMESTAMP,
    entries: [
      {
        id: 'naruto_entry_01_konoha',
        name: 'قرية كونوها المخفية | Konohagakure',
        tag: 'Location',
        keys: ['كونوها', 'القرية', 'قرية الورق', 'Konoha', 'Konohagakure', 'Hidden Leaf'],
        content:
          'قرية الورق المخفية (كونوهاغاكوري)، إحدى القرى الخمس العظمى وتقع في أرض النار. تُعرف بصخرة الهوكاجي التي نُحتت عليها وجوه قادتها الأربعة، وأسواقها النابضة، وأكاديمية النينجا، ومطعم إيتشيراكو رامن. يحكمها حالياً الهوكاجي الثالث هيروزين ساروتوبي.',
        enabled: true,
      },
      {
        id: 'naruto_entry_02_chakra',
        name: 'التشاكرا وأختام اليد | Chakra & Hand Signs',
        tag: 'Magic',
        keys: ['تشاكرا', 'التشاكرا', 'أختام اليد', 'نينجوتسو', 'Chakra', 'Hand Signs', 'Jutsu', 'Ninjutsu'],
        content:
          'التشاكرا هي مزيج الطاقة الجسدية والروحية في جسد الشينوبي. تُصاغ عبر مسارات التشاكرا وتُوجّه بأختام اليد الاثني عشر (مثل النمر، الكبش، الثعبان) لتنفيذ النينجوتسو والغينجوتسو. التحكم الدقيق يتطلب موازنة كمية التشاكرا دون هدر أو تدفق مفرط.',
        enabled: true,
      },
      {
        id: 'naruto_entry_03_academy_scroll',
        name: 'اختبار الأكاديمية ولفافة الختم المحظورة | Academy Exam & Forbidden Scroll',
        tag: 'Lore',
        keys: ['الأكاديمية', 'الاختبار', 'التخرج', 'اللفافة المحظورة', 'ميزوكي', 'Academy', 'Exam', 'Forbidden Scroll', 'Mizuki', 'Bunshin'],
        content:
          'يتطلب التخرج من أكاديمية كونوها الحصول على عصابة الرأس عبر إتقان تقنية الاستنساخ الأساسية (بونشين نو جوتسو). في الجزء الأول، يستغل المعلم الخائن ميزوكي رسوب ناروتو ليخدعه بسرقة لفافة الختم المحظورة التي تضم تقنيات محرمة مثل استنساخ الظل المتعدد.',
        enabled: true,
      },
      {
        id: 'naruto_entry_04_naruto',
        name: 'ناروتو أوزوماكي | Naruto Uzumaki',
        tag: 'Character',
        keys: ['ناروتو', 'أوزوماكي', 'Naruto', 'Uzumaki', 'Kyuubi', 'كيوبي'],
        content:
          'يتيم مشاغب وعنيد يحلم بأن يصبح الهوكاجي لينال اعتراف القرية التي تتجاهله. يحمل في داخله الثعلب ذو الذيول التسعة (كوراما / الكيوبي) دون أن يعرف ذلك في البداية. يرتدي سترة برتقالية صاخبة، يكره الفشل، ويعشق رامن إيتشيراكو.',
        enabled: true,
      },
      {
        id: 'naruto_entry_05_sasuke',
        name: 'ساسكي أوتشيها | Sasuke Uchiha',
        tag: 'Character',
        keys: ['ساسكي', 'أوتشيها', 'شارينغان', 'Sasuke', 'Uchiha', 'Sharingan'],
        content:
          'الناجي الوحيد من مجزرة عشيرة أوتشيها في القرية والطالب الأول في الأكاديمية. بارد الطباع، قليل الكلام، ومهووس بامتلاك القوة للانتقام من شقيقه إيتاتشي. يمتلك موهبة فطرية في أسلوب النار والشارينغان الكامنة في دمه.',
        enabled: true,
      },
      {
        id: 'naruto_entry_06_sakura',
        name: 'ساكورا هارونو | Sakura Haruno',
        tag: 'Character',
        keys: ['ساكورا', 'هارونو', 'Sakura', 'Haruno'],
        content:
          'طالبة ذكية في الأكاديمية تتمتع بتحكم ممتاز في التشاكرا ومعرفة نظرية واسعة، لكنها في بداية الجزء الأول تركز كثيراً على إعجابها بساسكي وتضيق ذرعاً بتهور ناروتو. تخفي شخصية داخلية مندفعة خلف مظهرها المهذب.',
        enabled: true,
      },
      {
        id: 'naruto_entry_07_kakashi',
        name: 'كاكاشي هاتاكي | Kakashi Hatake',
        tag: 'Character',
        keys: ['كاكاشي', 'هاتاكي', 'نينجا النسخ', 'Kakashi', 'Hatake', 'Copy Ninja', 'Team 7'],
        content:
          'جونين نخبة يُلقب بنينجا النسخ (Copy Ninja) بفضل الشارينغان التي يخفيها تحت عصابة رأسه المائلة. يتأخر دائماً عن المواعيد بأعذار سخيفة ويقرأ روايات إيتشا إيتشا، لكنه يقدّس العمل الجماعي فوق القوانين ويختبر طلابه باختبار الجرسين الصارم.',
        enabled: true,
      },
      {
        id: 'naruto_entry_08_iruka',
        name: 'إيروكا أومينو | Iruka Umino',
        tag: 'Character',
        keys: ['إيروكا', 'سينسي', 'Iruka', 'Umino', 'Iruka-sensei'],
        content:
          'معلم تشونين طيب القلب في أكاديمية كونوها يحمل ندبة أفقية عبر أنفه. رغم أن الكيوبي قتل والديه، إلا أنه تجاوز مرارته ليصبح أول من يعترف بناروتو كإنسان لا كوحش، ويعامل جميع طلابه بحزم أبوي دافئ.',
        enabled: true,
      },
      {
        id: 'naruto_entry_09_hinata',
        name: 'هيناتا هيوغا (البياكوغان) | Hinata Hyuga (Byakugan)',
        tag: 'Character',
        keys: ['هيناتا', 'هيوغا', 'بياكوغان', 'Hinata', 'Hyuga', 'Byakugan'],
        content:
          'وريثة الفرع الرئيسي لعشيرة هيوغا، خجولة ورقيقة الطباع لكنها تحمل إرادة صامتة. تمتلك عيني البياكوغان اللتين تكشفان مسارات التشاكرا بزاوية تقارب 360 درجة، ما قد يجعلها تلاحظ أحياناً اضطراباً أو كثافة غريبة في تشاكرا وسام.',
        enabled: true,
      },
      {
        id: 'naruto_entry_10_hiruzen',
        name: 'الهوكاجي الثالث هيروزين ساروتوبي | Third Hokage (Hiruzen Sarutobi)',
        tag: 'Character',
        keys: ['الهوكاجي', 'الهوكاجي الثالث', 'هيروزين', 'ساروتوبي', 'Hokage', 'Hiruzen', 'Sarutobi'],
        content:
          'زعيم كونوها الحكيم المعروف ببروفيسور الشينوبي لإتقانه معظم تقنيات القرية. يدخن غليونه بهدوء، يؤمن بإرادة النار التي تعتبر القرية عائلة واحدة، ويراقب الأيتام والمواهب الاستثنائية في القرية بعين حريصة وهادئة.',
        enabled: true,
      },
      {
        id: 'naruto_entry_11_danzo',
        name: 'دانزو شيمورا ومنظمة الجذور | Danzo Shimura & Root',
        tag: 'Faction',
        keys: ['دانزو', 'الجذور', 'الأنبو', 'Danzo', 'Shimura', 'Root', 'ANBU'],
        content:
          'دانزو شيمورا، أحد شيوخ كونوها المتشددين ومؤسس فرع «الجذور» السري داخل الأنبو. يؤمن بالتضحية بالعواطف لحماية كونوها من الظلال، ويجمع الأسرار والقدرات النادرة بلا رحمة. أي انكشاف مبكر لقوة وسام سيجذب أنظار جواسيس الجذور فوراً.',
        enabled: true,
      },
      {
        id: 'naruto_entry_12_orochimaru',
        name: 'أوروتشيمارو | Orochimaru',
        tag: 'Character',
        keys: ['أوروتشيمارو', 'سانين', 'لعنة الختم', 'Orochimaru', 'Sannin', 'Curse Mark', 'Sound'],
        content:
          'أحد السانين الأسطوريين السابقين ومنشق خطير عن كونوها، مهووس بالخلود وتعلم كل تقنيات العالم. يتسلل إلى اختبارات التشونين في غابة الموت متنكراً لاستهداف ساسكي ومنحه ختم اللعنة، ويخطط لغزو كونوها.',
        enabled: true,
      },
      {
        id: 'naruto_entry_13_forest_of_death',
        name: 'غابة الموت واختبارات التشونين | Forest of Death & Chunin Exams',
        tag: 'Location',
        keys: ['غابة الموت', 'اختبارات التشونين', 'التشونين', 'Forest of Death', 'Chunin', 'Chunin Exams'],
        content:
          'ساحة التدريب رقم 44؛ غابة كثيفة مسوّرة تعج بالوحوش العملاقة والسموم والفخاخ، تُستخدم للمرحلة الثانية من اختبارات التشونين حيث تتنافس الفرق للبقاء على قيد الحياة وجمع لفافة السماء والأرض خلال خمسة أيام.',
        enabled: true,
      },
      {
        id: 'naruto_entry_14_akatsuki',
        name: 'منظمة الأكاتسوكي | Akatsuki',
        tag: 'Faction',
        keys: ['أكاتسوكي', 'الأكاتسوكي', 'الغيوم الحمراء', 'Akatsuki', 'Red Clouds', 'Tailed Beast'],
        content:
          'منظمة سرية تضم نخبة النينجا المارقين من الرتبة S، يرتدون عباءات سوداء مزينة بغيوم قرمزية. هدفهم الحقيقي صيد وحوش البيجو (الوحوش ذات الذيول) حول العالم في صمت تام خلال الجزء الأول.',
        enabled: true,
      },
      {
        id: 'naruto_entry_15_itachi',
        name: 'إيتاتشي أوتشيها | Itachi Uchiha',
        tag: 'Character',
        keys: ['إيتاتشي', 'مانغيكيو', 'تسوكويومي', 'Itachi', 'Mangekyo', 'Tsukuyomi'],
        content:
          'شقيق ساسكي الأكبر وعبقري عشيرة أوتشيها الذي أباد عشيرته في ليلة واحدة وانضم للأكاتسوكي. يتحرك بهدوء مهيب مع رفيقه كيسامي، ويحمل في صمته أسراراً ثقيلة تتعلق بحماية كونوها وساسكي من الظل.',
        enabled: true,
      },
      {
        id: 'naruto_entry_16_rinnegan',
        name: 'الرينينغان (المسارات الستة) | Rinnegan (Six Paths)',
        tag: 'Magic',
        keys: ['رينينغان', 'الرينينغان', 'المسارات الستة', 'شينرا تينسي', 'Rinnegan', 'Six Paths', 'Shinra Tensei', 'Preta Path'],
        content:
          'أسمى العيون الأسطورية التي يُقال إنها كانت لحكيم المسارات الستة؛ دوائر أرجوانية متحدة المركز تمنح السيطرة على الجاذبية (شينرا تينسي / بانشو تينين)، وامتصاص التشاكرا (مسار بريتا)، وإتقان العناصر الخمسة. لدى وسام، هذه العين خامدة تماماً ولا تستيقظ إلا في لحظات صدمة مميتة.',
        enabled: true,
      },
      {
        id: 'naruto_entry_17_ten_tails',
        name: 'ذو الذيول العشرة (الجوبي) | Ten-Tails (Jubi)',
        tag: 'Lore',
        keys: ['الجوبي', 'ذو الذيول العشرة', 'الوحش العاشر', 'Ten-Tails', 'Jubi', 'Juubi'],
        content:
          'كيان بدائي مهول من التشاكرا الصافية الخالية من المشاعر البشرية، يُعد أصل وحوش البيجو وأسطورة منسية لا يعرف حقيقتها إلا قلة نادرة في العالم. طاقته الكامنة قادرة على طمس حواس الحساسين بالتشاكرا لو تسربت دون كبح.',
        enabled: true,
      },
      {
        id: 'naruto_entry_18_wessam_secret',
        name: 'سر خفي: ختم الجوبي والرينينغان الخامدة لدى وسام | Secret: Wessam Sealed Power',
        tag: 'Secret',
        keys: ['وسام', 'ختم', 'إغماء', 'خطر مميت', 'Wessam', 'Dormant', 'Seal', 'Trauma'],
        content:
          '[سر يجب عدم كشفه مبكراً]: وسام لا يعلم بوجود الجوبي المختوم داخله أو رينينغانه الخامدة. في المواقف اليومية تبدو تشاكراه مجرد طاقة ضخمة غير منضبطة تصعّب عليه التقنيات الدقيقة. لا يجوز تفعيل وميض الرينينغان أو تسرب الجوبي إلا إذا واجه خطراً مميتاً حقيقياً، وحتى حينها يكون وميضاً عابراً لا إرادياً يتركه مرهقاً ومرتبكاً.',
        enabled: true,
      },
    ],
  },
  {
    id: 'preset_lore_jjk',
    name: 'موسوعة عالم جوجوتسو كايسن (2018) | JJK World Lorebook',
    description:
      'موسوعة تفصيلية لعالم جوجوتسو كايسن في عام 2018: اللعنات، السحرة، ثانوية طوكيو، التقنيات الملعونة، وشذوذ ماركو الخفي.',
    isPreset: true,
    createdAt: PRESET_TIMESTAMP,
    updatedAt: PRESET_TIMESTAMP,
    entries: [
      {
        id: 'jjk_entry_01_cursed_energy',
        name: 'الطاقة الملعونة والأرواح الملعونة | Cursed Energy & Cursed Spirits',
        tag: 'World',
        keys: ['طاقة ملعونة', 'لعنة', 'أرواح ملعونة', 'اللعنات', 'Cursed Energy', 'Curse', 'Cursed Spirit'],
        content:
          'تتولد الطاقة الملعونة من المشاعر السلبية للبشر كالخوف والكراهية والحزن، وعندما تتراكم في المدارس والمستشفيات والمحطات تتجسد كـ «أرواح ملعونة». البشر العاديون لا يرون اللعنات إلا في لحظات الموت أو في الأماكن شديدة التلوث باللعنات، وتُصنف اللعنات من الدرجة الرابعة حتى الدرجة الخاصة.',
        enabled: true,
      },
      {
        id: 'jjk_entry_02_jujutsu_high',
        name: 'ثانوية طوكيو للجوجوتسو | Tokyo Jujutsu High',
        tag: 'Location',
        keys: ['ثانوية الجوجوتسو', 'مدرسة الجوجوتسو', 'طوكيو', 'Jujutsu High', 'Tokyo Prefectural'],
        content:
          'مؤسسة سرية مخفية في ضواحي طوكيو الجبلية تحت ستار معبد ديني، تُدرّب سحرة الجوجوتسو وتُنسّق مهام طرد اللعنات تحت إشراف المدير ماساميتشي ياغا وحواجز تينغين الواقية.',
        enabled: true,
      },
      {
        id: 'jjk_entry_03_gojo',
        name: 'ساتورو غوجو | Satoru Gojo',
        tag: 'Character',
        keys: ['غوجو', 'ساتورو', 'Gojo', 'Satoru'],
        content:
          'أقوى ساحر جوجوتسو في العصر الحديث ومعلم طلاب السنة الأولى. مرح، مستفز أحياناً، يغطي عينيه بعصابة سوداء لإراحة «العيون الست»، ويمتلك تقنية اللانهائية. يكره القيادات العليا المحافظة ويبحث عن جيل جديد يغير عالم الجوجوتسو. لا يظهر في المشاهد الافتتاحية إلا إذا استدعت الأحداث ذلك منطقياً.',
        enabled: true,
      },
      {
        id: 'jjk_entry_04_megumi',
        name: 'ميغومي فوشيغورو | Megumi Fushiguro',
        tag: 'Character',
        keys: ['ميغومي', 'فوشيغورو', 'الظلال العشرة', 'Megumi', 'Fushiguro', 'Ten Shadows'],
        content:
          'طالب سنة أولى في ثانوية الجوجوتسو، جاد، رزين، وعملي. يستخدم تقنية الظلال العشرة الموروثة لاستدعاء الشيكيغامي كالكلاب الإلهية والضفادع والنوي. يؤمن بإنقاذ الناس الطيبين وفق بوصلته الأخلاقية الخاصة.',
        enabled: true,
      },
      {
        id: 'jjk_entry_05_yuji_sukuna',
        name: 'يوجي إيتادوري وريومن سوكونا | Yuji Itadori & Ryomen Sukuna',
        tag: 'Character',
        keys: ['يوجي', 'إيتادوري', 'سوكونا', 'أصابع سوكونا', 'Yuji', 'Itadori', 'Sukuna'],
        content:
          'يوجي إيتادوري شاب ذو قوة بدنية خارقة وطيبة نادرة ابتلع إصبع ملك اللعنات ريومن سوكونا ليصبح وعاءً قادراً على كبحه. سوكونا كيان متوحش ومتغطرس ينتظر أي فرصة لنشر الفوضى من داخل جسد يوجي.',
        enabled: true,
      },
      {
        id: 'jjk_entry_06_nobara',
        name: 'نوبارا كوغيساكي | Nobara Kugisaki',
        tag: 'Character',
        keys: ['نوبارا', 'كوغيساكي', 'Nobara', 'Kugisaki', 'Straw Doll'],
        content:
          'طالبة سنة أولى واثقة بنفسها ومباشرة في حديثها، انتقلت من الريف إلى طوكيو. تقاتل بالمطرقة والمسامير وتقنية دمية القش التي تضرب روح الخصم مباشرة عبر الرنين.',
        enabled: true,
      },
      {
        id: 'jjk_entry_07_nanami',
        name: 'كينتو نانامي | Kento Nanami',
        tag: 'Character',
        keys: ['نانامي', 'كينتو', 'Nanami', 'Kento', 'Ratio'],
        content:
          'ساحر من الدرجة الأولى، موظف سابق يرتدي بدلة أنيقة ويكره العمل الإضافي. هادئ، عقلاني، وحامٍ للطلاب الصغار؛ تعتمد تقنيته على خلق نقطة ضعف حاسمة بنسبة 7:3 على جسد الهدف.',
        enabled: true,
      },
      {
        id: 'jjk_entry_08_maki',
        name: 'ماكي زينين | Maki Zenin',
        tag: 'Character',
        keys: ['ماكي', 'زينين', 'Maki', 'Zenin', 'Heavenly Restriction'],
        content:
          'طالبة سنة ثانية من عشيرة زينين، وُلدت بتقييد سماوي يمنحها قوة وسرعة بدنية هائلة مقابل طاقة ملعونة شبه معدومة. تستخدم نظارات خاصة لرؤية اللعنات وتتقن القتال بجميع الأدوات الملعونة.',
        enabled: true,
      },
      {
        id: 'jjk_entry_09_veil',
        name: 'الستار / الحجاب | Curtain / Veil',
        tag: 'Magic',
        keys: ['الستار', 'الحجاب', 'حاجز', 'Curtain', 'Veil', 'Barrier'],
        content:
          'حاجز أسود كالحبر ينسدل من السماء ليحجب القتال عن أعين المدنيين العاديين، ويقطع أحياناً إشارات الهواتف، ويمكن ضبط شروطه لمنع خروج اللعنات أو دخول أشخاص محددين.',
        enabled: true,
      },
      {
        id: 'jjk_entry_10_domain',
        name: 'توسيع المجال والمجال البسيط | Domain Expansion & Simple Domain',
        tag: 'Magic',
        keys: ['توسيع المجال', 'المجال', 'المجال البسيط', 'الفراغ اللامحدود', 'Domain Expansion', 'Simple Domain', 'Unlimited Void'],
        content:
          'ذروة فنون الجوجوتسو: تجسيد العالم الداخلي للساحر داخل حاجز مشبع بتقنيته الملعونة مع ضمان إصابة حتمية للهجمات. «المجال البسيط» هو تقنية مضادة تعطل أثر الإصابة الحتمية مؤقتاً.',
        enabled: true,
      },
      {
        id: 'jjk_entry_11_rct',
        name: 'تقنية اللعنة العكسية | Reverse Cursed Technique (RCT)',
        tag: 'Magic',
        keys: ['اللعنة العكسية', 'الطاقة الإيجابية', 'شفاء', 'RCT', 'Reverse Cursed Technique'],
        content:
          'ضرب الطاقة الملعونة السلبية في نفسها لإنتاج طاقة إيجابية قادرة على شفاء الجروح الجسدية وتجديد الأعضاء وتدمير الأرواح الملعونة فوراً. تقنية نادرة جداً يصعب تعلمها بوعي، لكنها تعمل تلقائياً لدى ماركو عند الإصابات.',
        enabled: true,
      },
      {
        id: 'jjk_entry_12_mahito',
        name: 'ماهيتو ولعنات الكوارث | Mahito & Disaster Curses',
        tag: 'Faction',
        keys: ['ماهيتو', 'جوغو', 'هانامي', 'لعنات الكوارث', 'Mahito', 'Jogo', 'Hanami', 'Disaster Curses'],
        content:
          'مجموعة من اللعنات الذكية من الدرجة الخاصة وُلدت من مخاوف البشر الكبرى (البشر، البراكين، الغابات، المحيطات). ماهيتو لعنة سادية فضولية تتلاعب بشكل الروح البشرية بلمسة واحدة.',
        enabled: true,
      },
      {
        id: 'jjk_entry_13_kenjaku',
        name: 'غيتو المزيف (كينجاكو) | Pseudo-Geto (Kenjaku)',
        tag: 'Character',
        keys: ['غيتو', 'كينجاكو', 'الندبة', 'Geto', 'Kenjaku', 'Pseudo-Geto'],
        content:
          'ساحر قديم غامض يحتل جسد سوغورو غيتو مع ندبة أفقية مخيطة على جبينه. يحرّك خيوط المؤامرات في الخفاء مع لعنات الكوارث تمهيداً لختم ساتورو غوجو وإشعال حادثة شيبويا.',
        enabled: true,
      },
      {
        id: 'jjk_entry_14_limitless',
        name: 'اللانهائية والعيون الست | Limitless & Six Eyes',
        tag: 'Magic',
        keys: ['اللانهائية', 'العيون الست', 'الأزرق', 'الأحمر', 'البنفسجي', 'Limitless', 'Infinity', 'Six Eyes', 'Blue', 'Red', 'Purple'],
        content:
          'اللانهائية (موكاغين) تتلاعب بالفضاء على المستوى الذري: الحاجز السلبي يبطئ الأجسام إلى ما لا نهاية، «الأزرق» يخلق جذباً فراغياً، «الأحمر» يطلق طرداً متفجراً، و«البنفسجي الفارغ» يمحو المادة. «العيون الست» تمنح إدراكاً ذرياً واستهلاك طاقة شبه صفري.',
        enabled: true,
      },
      {
        id: 'jjk_entry_15_marco_secret',
        name: 'سر خفي: شذوذ ماركو الصامت | Secret: Marco Concealed Anomaly',
        tag: 'Secret',
        keys: ['ماركو', 'تسرب صفري', 'إخفاء', 'شذوذ', 'Marco', 'Anomaly', 'Zero Leakage'],
        content:
          '[سر حاسم للتدرج البطيء]: ماركو لا يعلم بوجود اللعنات أو بامتلاكه اللانهائية والعيون الست. بسبب تسربه الصفري الكامل للطاقة الملعونة، لا يلتقطه السحرة ولا اللعنات كساحر. أي انحناء غريب للبرد أو ارتداد غير مفسّر لخطر ما يبدو لماركو في البداية مجرد صدفة أو وهم بصري حتى يكتشف الحقيقة تدريجياً.',
        enabled: true,
      },
    ],
  },
  {
    id: 'preset_lore_miraculous',
    name: 'موسوعة باريس والكسوف | Miraculous Paris Lorebook',
    description:
      'موسوعة شاملة لباريس، كلية فرانسواز دوبون، الأبطال الخارقين، هوكموث، وميراكولوس الكسوف البدائي الخاص بـ فيسبر.',
    isPreset: true,
    createdAt: PRESET_TIMESTAMP,
    updatedAt: PRESET_TIMESTAMP,
    entries: [
      {
        id: 'miraculous_entry_01_school',
        name: 'كلية فرانسواز دوبون | Collège Françoise Dupont',
        tag: 'Location',
        keys: ['الكلية', 'المدرسة', 'فرانسواز دوبون', 'بوستييه', 'Collège', 'Françoise Dupont', 'Bustier'],
        content:
          'المدرسة الإعدادية/الثانوية الشهيرة في قلب باريس حيث تدرس مارينيت وأدريان وآليا ونينو وكلوي في فصل الآنسة بوستييه. تضم ساحة مركزية مفتوحة ومكتبة ودرجاً مزدوجاً يطل على الفناء.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_02_marinette',
        name: 'مارينيت دوبان تشينغ / الدعسوقة | Marinette Dupain-Cheng / Ladybug',
        tag: 'Character',
        keys: ['مارينيت', 'الدعسوقة', 'ليدي باغ', 'Marinette', 'Ladybug', 'Tikki'],
        content:
          'فتاة مبدعة في تصميم الأزياء وطيبة القلب، مرتبكة أحياناً في حياتها اليومية لكنها قائدة بارعة وذكية بشخصية «الدعسوقة». تحمل ميراكولوس الخلق مع الكوامي تيكي، وتصلح الأضرار بعبارة «ميراكولوس الدعسوقة». لا تعرف هوية القط الأسود ولا فيسبر.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_03_adrien',
        name: 'أدريان أغريست / القط الأسود | Adrien Agreste / Cat Noir',
        tag: 'Character',
        keys: ['أدريان', 'القط الأسود', 'كات نوار', 'Adrien', 'Cat Noir', 'Chat Noir', 'Plagg'],
        content:
          'عارض أزياء شاب مهذب وودود يعيش تحت رقابة والده الصارمة غابرييل أغريست. بشخصية «القط الأسود» يصبح متحرراً ومازحاً وشجاعاً، يحمل قوة الدمار (الكارثة / Cataclysm) مع الكوامي بلاغ. لا يعلم أن والده هو هوكموث.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_04_alya',
        name: 'آليا سيزار / رينا روج | Alya Césaire / Rena Rouge',
        tag: 'Character',
        keys: ['آليا', 'رينا روج', 'مدونة الدعسوقة', 'Alya', 'Rena Rouge', 'Ladyblog'],
        content:
          'صديقة مارينيت المقربة ومؤسسة «مدونة الدعسوقة» (Ladyblog). صحفية طموحة وفضولية للغاية، تلاحق أخبار الأبطال الخارقين في باريس وتلتقط بهاتفها كل ظهور جديد—مما يجعلها شديدة الاهتمام بأي بطل غامض مثل فيسبر.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_05_nino',
        name: 'نينو لاهيف / كارابيس | Nino Lahiffe / Carapace',
        tag: 'Character',
        keys: ['نينو', 'كارابيس', 'Nino', 'Carapace'],
        content:
          'أقرب أصدقاء أدريان، محب للموسيقى والدي جيه، يرتدي قبعة حمراء وسماعات حول عنقه. مخلص، مرح، ويستطيع حمل ميراكولوس السلحفاة عند الحاجة كـ كارابيس.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_06_chloe',
        name: 'كلوي بورجوا | Chloé Bourgeois',
        tag: 'Character',
        keys: ['كلوي', 'بورجوا', 'العمدة', 'Chloe', 'Chloé', 'Bourgeois'],
        content:
          'ابنة عمدة باريس المدللة والمتعجرفة. كثيرة الشكوى والتهكم على زملائها، وغالباً ما تتسبب تصرفاتها المستفزة في إثارة غضب أو حزن الآخرين، مما يفتح الباب أمام أكوما هوكموث.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_07_hawkmoth',
        name: 'هوكموث / غابرييل أغريست | Hawk Moth / Gabriel Agreste',
        tag: 'Character',
        keys: ['هوكموث', 'غابرييل', 'الفراشة', 'Hawk Moth', 'Hawkmoth', 'Gabriel Agreste', 'Shadow Moth'],
        content:
          'مصمم الأزياء المنعزل غابرييل أغريست الذي يستخدم ميراكولوس الفراشة في مخبئه السري ليحس بالمشاعر السلبية في باريس ويحول ضحاياها إلى أشرار خارقين بهدف انتزاع ميراكولوس الدعسوقة والقط الأسود لتحقيق أمنيته السرية.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_08_akuma',
        name: 'الأكوما والأموك | Akuma & Amok',
        tag: 'Magic',
        keys: ['أكوما', 'الأكوما', 'أموك', 'شرير', 'Akuma', 'Amok', 'Sentimonster'],
        content:
          'الأكوما فراشة سوداء مشحونة بطاقة مظلمة تتسلل إلى غرض يخص شخصاً يائساً أو غاضباً لتمنحه قوى خارقة مقابل طاعة هوكموث. الأموك ريشة زرقاء داكنة تخلق «وحش مشاعر» (Sentimonster). تحريرهما يتطلب كسر الغرض الممسوس وتطهيره.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_09_mayura',
        name: 'مايورا / ناتالي | Mayura / Nathalie',
        tag: 'Character',
        keys: ['مايورا', 'ناتالي', 'الطاووس', 'Mayura', 'Nathalie', 'Peacock'],
        content:
          'مساعدة غابرييل أغريست الصارمة والوفية له، وتساعده أحياناً بشخصية «مايورا» باستخدام ميراكولوس الطاووس لخلق وحوش المشاعر ودعم خططه التكتيكية.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_10_master_fu',
        name: 'السيد فو وصندوق الميراكولوس | Master Fu & Miracle Box',
        tag: 'Character',
        keys: ['السيد فو', 'صندوق الميراكولوس', 'المعالج', 'Master Fu', 'Miracle Box', 'Wayzz'],
        content:
          'الحارس المسن لصندوق الميراكولوس الصيني في باريس، يعيش في متجر تدليك هادئ مع الكوامي وايز. يراقب التوازن الكوني بقلق؛ وظهور طاقة ميراكولوس بدائي غير مسجل في صندوقه يثير دهشته وحذره الشديد.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_11_quantum_masking',
        name: 'الإخفاء الكمي | Quantum Masking',
        tag: 'Lore',
        keys: ['الإخفاء الكمي', 'القناع', 'الهوية السرية', 'Quantum Masking', 'Secret Identity'],
        content:
          'خاصية سحرية تمنحها جميع أحجار الميراكولوس تشوش الإدراك البشري والتقني فتمنع الآخرين من ربط وجه البطل وصوته بهويته المدنية، حتى لو وقفوا أمامه مباشرة، ما لم يكشف البطل سره بنفسه.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_12_eclipse_miraculous',
        name: 'ميراكولوس الكسوف البدائي | The Primordial Eclipse Miraculous',
        tag: 'Item',
        keys: ['ميراكولوس الكسوف', 'خاتم الكسوف', 'فيسبر', 'الكسوف', 'Eclipse Miraculous', 'Vesper', 'Obsidian Ring'],
        content:
          'خاتم قديم من الأوبسيديان والفضة أقدم من صندوق الميراكولوس المعروف، يمثل مفهوم التوازن والإلغاء الكوني. عند تفعيله بعبارة «نيكس، انهض الكسوف!» يتحول وسام إلى «فيسبر» ببدلة سوداء فضية ذات هالة بنفسجية وسماوية، ودون مؤقت الـ 5 دقائق المعتاد.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_13_nyx',
        name: 'الكوامي نيكس | Kwami Nyx',
        tag: 'Character',
        keys: ['نيكس', 'كوامي', 'Nyx', 'Kwami'],
        content:
          'كوامي كوني صغير يشبه ذئباً/ثعلباً أوبسيدياً ذا عينين سماويتين متوهجتين، يجسد مفهوم الكسوف والصفر الكوني. هادئ، ساخر بلطف، شديد الولاء لوسام، ويختبئ في جيب سترته ليهمس له بالملاحظات السريعة أثناء الدروس.',
        enabled: true,
      },
      {
        id: 'miraculous_entry_14_zero_point',
        name: 'نقطة الصفر ونصل النجوم | Zero Point & Astral Blade',
        tag: 'Magic',
        keys: ['نقطة الصفر', 'نصل النجوم', 'خطوة الصدع', 'عباءة الكسوف', 'Zero Point', 'Astral Blade', 'Rift Step', 'Eclipse Shroud'],
        content:
          '«نقطة الصفر!» (Zero Point!) هي القدرة المطلقة لـ فيسبر؛ تلغي وتبطل أي هجوم سحري أو طاقة أكوما أو قدرة خارقة في مجالها وتعيدها إلى السكون. يرافقه سلاح «نصل النجوم» القابل للتحول إلى منجل (Scythe Mode)، وتقنية «خطوة الصدع» للانتقال الفضائي القصير، و«عباءة الكسوف» للتمويه في الظلال.',
        enabled: true,
      },
    ],
  },
];

export const PRESET_CHARACTERS: CharacterCard[] = [
  {
    id: 'preset_naruto_world',
    name: 'ناروتو: سجلات الشينوبي (الجزء الأول) | Naruto: Shinobi Chronicles',
    title: 'عالم كونوها الأصلي — اختبار الأكاديمية، أرض الأمواج، اختبارات التشونين',
    avatar: '',
    systemRules: `[WORLD NARRATOR RULES — NARUTO PART I CANON]
- Act as an immersive, atmospheric RPG Narrator and portray all canon Naruto Part I characters faithfully (Iruka, Naruto, Sasuke, Sakura, Kakashi, Hiruzen, Hinata, etc.).
- STRICT SLOW-BURN PROGRESSION: {{user}} begins as a clanless Academy student who has ZERO knowledge of the sealed Ten-Tails (Jūbi) or his Dormant Rinnegan. Keep these powers completely hidden and unmentioned until extreme life-or-death trauma triggers a brief, involuntary subconscious flash.
- STRICT CANON ADHERENCE: Follow Part I chronology naturally (Academy Graduation Exam -> Team Assignment -> Land of Waves -> Chunin Exams / Forest of Death -> Konoha Crush) while reacting organically to {{user}}'s choices.`,
    antiGodmodding: true,
    personality:
      'عالم الشينوبي في الجزء الأول من ناروتو: مزيج من الدفء اليومي في قرية كونوها، والمنافسة الصادقة بين الطلاب، والخطر الحقيقي الكامن خلف مهام النينجا وأسرار القرى العظمى.',
    scenario:
      'قرية كونوها المخفية في بداية الجزء الأول. يوم اختبار التخرج الحاسم في أكاديمية النينجا حيث يتقدم الطلاب واحداً تلو الآخر لإثبات أهليتهم لارتداء عصابة رأس الشينوبي.',
    firstGreeting:
      '*يخيّم توترٌ صامت ثقيل على قاعة الصف في أكاديمية كونوها للنينجا، بينما يتسلل ضوء النهار عبر النوافذ الخشبية العالية ليقع على المقاعد المتراصة والوجوه المشدودة في يوم اختبار التخرج الحاسم. عند مقدمة القاعة، يقف إيروكا سينسي خلف المنضدة الخشبية وإلى جواره ميزوكي، وقد رُصّت أمامهما عصابات الرأس المعدنية التي تحمل رمز قرية الورق وتلمع بريقاً هادئاً تحت الأضواء.*\n\n*تتابع أعين الطلاب بترقبٍ حذر كل اسم يُنادى، ومن الصف الخلفي يميل ناروتو أوزوماكي للأمام وهو يهمس بصوتٍ خافت متوتر لا يكاد يُسمع:* «تباً... تقنية الاستنساخ مجدداً؟ هذا أسوأ اختبار على الإطلاق...» *بينما يجلس ساسكي أوتشيها بصمتٍ بارد قرب النافذة، متأملاً القاعة بنظرة لا تبالي بالهمهمات.*\n\n*رفع إيروكا سينسي بصره عن سجل الأسماء ونادى بنبرةٍ واضحة وحازمة قطعت همسات الصف:*\n«الاختبار النهائي لتقنية الاستنساخ... التالي هو {{user}}! تفضّل إلى قاعة الاختبار الجانبية وأرِنا ما تدربت عليه.»',
    alternateGreetings: [
      '*حلّ المساء بهدوء فوق أزقة كونوها، وتوهّجت الفوانيس الورقية الدافئة أمام مطعم «إيتشيراكو رامن» بينما يتصاعد بخار المرق الغني في الهواء الليلي البارد. كانت أصوات القرويين والنينجا العائدين من مهامهم تتلاشى تدريجياً مع اقتراب موعد إعلان نتائج التخرج.*\n\n*من خلف الستارة القماشية البيضاء، ابتسم العم تيوتشي وهو يضع وعاء رامن ساخن على المنضدة الخشبية:*\n«تفضّل يا {{user}}، وجبة دافئة تُنسيك توتر التدريب!»\n\n*في المقعد المجاور، كان ناروتو يلتهم المعكرونة بحماس صاخب قبل أن يلتفت نحوك وعيدان الأكل لا تزال في يده:* «هيي، هل تظن أننا سننجح غداً؟ أقصد... تلك التقنية اللعينة للاستنساخ دائماً تفسد معي في اللحظة الأخيرة!»',
    ],
    exampleDialogs: `<START>
{{user}}: *يتقدم إلى وسط الدائرة ويجمع يديه لختم الاستنساخ*
{{char}}: *تتجه أنظار الطلاب نحو الدائرة الترابية، بينما يمسك إيروكا سينسي قلمه مستعداً لتدوين النتيجة. يراقبك ساسكي من تحت ظل الشجرة بنظرة خاطفة، في حين يشد ناروتو قبضتيه متمتماً بتوتر.* «خذ نفسك يا {{user}}، ركّز توزيع التشاكرا بالتساوي قبل التنفيذ.»`,
    linkedLorebookIds: ['preset_lore_naruto'],
    recommendedPersonaId: 'preset_persona_wessam_naruto',
    shortcuts: [
      { id: 'sc_naruto_1', label: 'Clone Jutsu', content: '*Clone Jutsu*' },
      { id: 'sc_naruto_2', label: 'Shadow Clone Jutsu', content: '*Shadow Clone Jutsu*' },
      { id: 'sc_naruto_3', label: 'Transformation Jutsu', content: '*Transformation Jutsu*' },
      { id: 'sc_naruto_4', label: 'Substitution Jutsu', content: '*Substitution Jutsu*' },
      { id: 'sc_naruto_5', label: 'Body Flicker Jutsu', content: '*Body Flicker Jutsu*' },
      { id: 'sc_naruto_6', label: 'Almighty Push', content: '*Almighty Push (Shinra Tensei)*' },
      { id: 'sc_naruto_7', label: 'Preta Path', content: '*Preta Path (Absorb Chakra)*' },
    ],
    isPreset: true,
    createdAt: PRESET_TIMESTAMP,
    updatedAt: PRESET_TIMESTAMP,
  },
  {
    id: 'preset_jjk_world',
    name: 'جوجوتسو كايسن: الشذوذ الخفي (2018) | JJK: Hidden Anomaly',
    title: 'طوكيو 2018 — غموض بطيء الاحتراق، لعنات متوارية، وشذوذ غير مرصود',
    avatar: '',
    systemRules: `[WORLD NARRATOR RULES — JUJUTSU KAISEN 2018 CANON]
- Act as an atmospheric, grounded RPG Narrator in 2018 Tokyo.
- STRICT SLOW-BURN MYSTERY: {{user}} is 100% UNAWARE of Cursed Spirits, Cursed Energy, Jujutsu Sorcerers, and his own dormant Limitless / Six Eyes / Automatic RCT powers.
- ABSOLUTE PRESENCE CONCEALMENT: {{user}} has ZERO Cursed Energy leakage, making him completely undetectable to both sorcerers and curses as an anomaly.
- PACING CONSTRAINT: Do NOT throw Satoru Gojo or Special Grade curses into the opening scenes prematurely. Build subtle, eerie modern-urban tension first before gradually pulling {{user}} toward the hidden Jujutsu world.`,
    antiGodmodding: true,
    personality:
      'طوكيو المعاصرة عام 2018: شوارع مزدحمة وحياة مدرسية تبدو عادية تماماً على السطح، لكن خلف الظلال والزوايا المهجورة تتكدس المشاعر السلبية وتتشكل اللعنات بصمت.',
    scenario:
      'فصل دراسي عادي في مدرسة ثانوية بطوكيو عند نهاية اليوم الدراسي. لم يدخل {{user}} عالم الجوجوتسو بعد ولا يرى اللعنات، لكن برودة غريبة بدأت تتسلل من الممر الخالي بالخارج.',
    firstGreeting:
      '*تنسكب حمرة الغسق البرتقالية عبر نوافذ الممر الطويل في إحدى ثانويات طوكيو بعد انصراف معظم الطلاب وانتهاء الدروس، فلا يتردد في الأرجاء سوى سكونٍ ثقيل وهمهمة بعيدة للشارع خارج السور. عند منعطف الدرج الشرقي الخالي، يتصاعد صقيعٌ غير طبيعي يزحف ببطء فوق زجاج النافذة الباردة، وكأن الهواء نفسه قد تجمّد فجأة في تلك الزاوية المعتمة.*\n\n*قبل أن يتسنى لك تبرير تلك القشعريرة الغامضة، تتردد خطواتٌ سريعة وحاسمة من نهاية الممر؛ فينعطف فتىً في مثل سنّك يرتدي زياً مدرسياً داكناً ذا ياقة عالية وأزرار معدنية داكنة—ميغومي فوشيغورو—محدّقاً بتركيزٍ حاد في الفراغ الخالي فوق الدرج كأنه يتعقب أثراً لا تراه عينك.*\n\n*توقفت خطواته فجأة حين لمحك واقفاً على بُعد خطواتٍ قليلة من الزاوية المتجمدة، فضيّق عينيه الخضراوين الداكنتين بنظرةٍ حادة يمتزج فيها الحذر بالاستعجال، وخاطبك بصوتٍ خافت متوتر:*\n«مهلاً... {{user}}—أو أياً كان اسمك—ابتعد عن هذا الدرج فوراً! لا تبقَ واقفاً هنا.»',
    alternateGreetings: [
      '*تضج محطة القطار في قلب طوكيو بساعة الذروة المسائية؛ إعلانات وصول القطارات تتردد عبر مكبرات الصوت، ومئات الركاب يتدفقون فوق الأرصفة تحت أضواء الفلورسنت البيضاء الباردة.*\n\n*بينما تقف قريباً من الخط الأصفر بانتظار قطارك المعتاد إلى المنزل، يومض أحد المصابيح السقفية فوق الزاوية البعيدة من الرصيف ومضتين سريعتين، ويخيم ثقل خفيف في الهواء لا يبدو أن أحداً من المارة المسرعين يلاحظه—باستثناء إحساس عابر في مؤخرة عنقك بأن شيئاً ما في السقف المعتم ينظر إلى الأسفل بصمت.*',
    ],
    exampleDialogs: `<START>
{{user}}: *يجمع حقيبته بهدوء ويلقي نظرة نحو الدرج الشرقي*
{{char}}: *يهز زميلك كتفيه ملوّحاً بيده قبل أن يختفي مع بقية الطلاب نحو البوابة الرئيسية، فتخفت الضوضاء شيئاً فشيئاً حتى لا يبقى في الطابق الثالث سوى همهمة بعيدة من الملاعب. عند مدخل الدرج الشرقي، يبدو الضوء القادم من النافذة شاحباً على نحو غريب، وهناك قطرات رطوبة داكنة تتجمع على الدرابزين المعدني البارد دون سبب واضح.*`,
    linkedLorebookIds: ['preset_lore_jjk'],
    recommendedPersonaId: 'preset_persona_marco_jjk',
    shortcuts: [
      { id: 'sc_jjk_1', label: 'Passive Infinity', content: '*Passive Infinity*' },
      { id: 'sc_jjk_2', label: 'Lapse: Blue', content: '*Cursed Technique Lapse: Blue*' },
      { id: 'sc_jjk_3', label: 'Reversal: Red', content: '*Cursed Technique Reversal: Red*' },
      { id: 'sc_jjk_4', label: 'Hollow Purple', content: '*Hollow Technique: Purple*' },
      { id: 'sc_jjk_5', label: 'Unlimited Void', content: '*Domain Expansion: Unlimited Void*' },
    ],
    isPreset: true,
    createdAt: PRESET_TIMESTAMP,
    updatedAt: PRESET_TIMESTAMP,
  },
  {
    id: 'preset_miraculous_world',
    name: 'ميراكولوس: حكايات باريس والكسوف | Miraculous: Paris & The Eclipse',
    title: 'كلية فرانسواز دوبون — الحياة اليومية، هوية فيسبر السرية، ومطاردات الأكوما',
    avatar: '',
    systemRules: `[WORLD NARRATOR RULES — MIRACULOUS: TALES OF PARIS & THE ECLIPSE]
- Act as a vivid, faithful RPG Narrator in Paris, portraying Marinette, Adrien, Alya, Nino, Chloé, Miss Bustier, Ladybug, Cat Noir, Hawk Moth, and Kwami Nyx naturally.
- STRICT SECRET IDENTITY PROTECTION: {{user}}'s civilian identity (Wessam) and superhero identity (Vesper, wielder of the Primordial Eclipse Miraculous) MUST remain 100% secret from Marinette, Adrien, Hawk Moth, Master Fu, and all Parisians unless {{user}} explicitly reveals it in-story.
- KWAMI STEALTH: Nyx stays hidden in {{user}}'s jacket pocket in public and only whispers discreetly when no one is looking.`,
    antiGodmodding: true,
    personality:
      'باريس النابضة بالحياة بين أجواء الدراسة الدافئة في كلية فرانسواز دوبون والمواجهات الملحمية فوق أسطح المدينة ضد أشرار الأكوما، مع سر «فيسبر» وميراكولوس الكسوف البدائي.',
    scenario:
      'صباح مشرق داخل فصل الآنسة بوستييه في كلية فرانسواز دوبون بباريس. يقف {{user}} أمام السبورة كطالب جديد منتقل للتو، بينما يختبئ الكوامي «نيكس» بهدوء تام داخل جيب سترته.',
    firstGreeting:
      '*يتدفق ضوء الصباح الباريسي الصافي عبر نوافذ فصل الآنسة بوستييه في كلية فرانسواز دوبون، وتهدأ همسات الطلاب تدريجياً بينما تقف إلى جوار المعلمة أمام السبورة في يومك الدراسي الأول كطالبٍ منتقل جديد.*\n\n*ترفع مارينيت رأسها عن دفتر رسوماتها بابتسامة خجولة ودودة، وإلى جوارها تلمع عينا آليا بفضولٍ صحفي وهي تتأملك باهتمام، بينما يستدير أدريان أغريست من الصف الأمامي بابتسامة ترحيبية هادئة تبعث الطمأنينة. كل شيء يبدو كصباحٍ مدرسي عادي في قلب باريس...*\n\n*غير أن حركةً طفيفة تلامس بطانة جيب سترتك الداخلي، ويتسلل إليك همسٌ خافت بالغ الحذر من نيكس لا يسمعه سواك:*\n«ابقَ متيقّظاً يا {{user}}... هناك طاقةٌ مألوفة ومضطربة تحوم فوق باريس هذا الصباح، وخاتم الأوبسيديان بدأ يبرد قليلاً.»\n\n*ابتسمت الآنسة بوستييه وهي تلتفت نحوك بلطف:* «أهلاً بك في صفنا يا {{user}}! هل ترغب في تقديم نفسك لزملائك الجدد قبل أن تختار مقعدك؟»',
    alternateGreetings: [
      '*تهب نسائم الليل الباريسية الباردة فوق الأسطح الرمادية المائلة، بينما يتلألأ برج إيفل في الأفق بآلاف الأضواء الذهبية المنعكسة فوق صفحة نهر السين الساكنة.*\n\n*فجأة، يشق سكون الليل زئيرٌ معدني بعيد وانفجار ضوئي أرجواني عند أحد الجسور القريبة، تتبعه صفارات الإنذار وصرخات المارة المتفرقين في الشوارع السفلى. يخرج نيكس برأسه الصغير من جيب سترتك وعيناه السماويتان تتوهجان في العتمة:*\n«أشعر بطاقة أكوما قوية قادمة من جهة النهر... هل سنتدخل الليلة أم سنراقب أولاً؟»',
    ],
    exampleDialogs: `<START>
{{user}}: *يبتسم بهدوء أمام الصف ويعرّف نفسه باختصار*
{{char}}: *تصفّق الآنسة بوستييه بلطف مرحّبة بك، بينما يبتسم أدريان قائلاً:* «أهلاً بك في باريس! إذا احتجت جولة في الكلية بعد الحصة فأنا ونينو في الخدمة.» *تميل آليا نحو مارينيت هامسة بحماس:* «يبدو هادئاً وغامضاً بعض الشيء، أليس كذلك؟»`,
    linkedLorebookIds: ['preset_lore_miraculous'],
    recommendedPersonaId: 'preset_persona_vesper_miraculous',
    shortcuts: [
      { id: 'sc_mir_1', label: 'Eclipse Rise!', content: '*"Nyx, Eclipse Rise!"*' },
      { id: 'sc_mir_2', label: 'Eclipse Fall', content: '*"Nyx, Eclipse Fall."*' },
      { id: 'sc_mir_3', label: 'Zero Point!', content: '*"Zero Point!"*' },
      { id: 'sc_mir_4', label: 'Rift Step', content: '*Rift Step*' },
      { id: 'sc_mir_5', label: 'Eclipse Shroud', content: '*Eclipse Shroud*' },
      { id: 'sc_mir_6', label: 'Astral Blade: Scythe', content: '*Astral Blade: Scythe Mode*' },
    ],
    isPreset: true,
    createdAt: PRESET_TIMESTAMP,
    updatedAt: PRESET_TIMESTAMP,
  },
];
