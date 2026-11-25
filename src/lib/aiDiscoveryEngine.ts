// محرك الذكاء الاصطناعي لاكتشاف التطبيقات (AI Discovery & Reasoning Engine)
import { apiClient } from './api';
import type { PwaItem, ApiResponse } from '../types/api';
import { normalizeArabic } from './searchUtils';

export interface AiRecommendation {
  app: PwaItem;
  reason: string;
  confidenceScore: number;
  highlightedFeatures: string[];
}

export interface AiResponse {
  answerText: string;
  recommendations: AiRecommendation[];
  followUpQuestion?: string;
  suggestedChips?: string[];
}

/**
 * جلب جميع التطبيقات المنشورة من قاعدة البيانات لتغذية المساعد الذكي
 * وضمان عدم اختلاق أي تطبيق غير موجود (Zero Hallucination)
 */
let cachedPwas: PwaItem[] | null = null;
let lastFetchTime = 0;
const CACHE_TTL = 3 * 60 * 1000; // 3 دقائق

export async function fetchCatalogPwas(): Promise<PwaItem[]> {
  const now = Date.now();
  if (cachedPwas && now - lastFetchTime < CACHE_TTL) {
    return cachedPwas;
  }

  try {
    const res = await apiClient.get<ApiResponse<PwaItem[]>>('/pwas', {
      params: { per_page: 50 },
    });
    if (res.data.success && Array.isArray(res.data.data)) {
      cachedPwas = res.data.data;
      lastFetchTime = now;
      return cachedPwas;
    }
  } catch (err) {
    console.warn('Failed to load apps catalog for AI Assistant:', err);
  }

  return cachedPwas || [];
}

/**
 * تحليل رسالة المستخدم وفهم المقصد وتوليد التوصيات مع التعليل الذكي
 */
export async function processAiDiscoveryRequest(
  userPrompt: string,
  conversationHistory: { role: 'user' | 'assistant'; text: string }[] = []
): Promise<AiResponse> {
  const normPrompt = normalizeArabic(userPrompt);

  if (!normPrompt || normPrompt.length < 2) {
    return {
      answerText: 'أهلاً بك! تفضل بإخباري عما تبحث عنه أو نوع النشاط الذي تريد إنجازه، وسأقترح عليك التطبيق الأنسب فوراً.',
      recommendations: [],
      suggestedChips: [
        'أريد تطبيقاً لتنظيم مهامي اليومية',
        'أريد تطبيقاً لإدارة مصاريفي',
        'أبحث عن لعبة ذكاء وشطرنج',
        'أحتاج تطبيقاً تعليمياً',
      ],
    };
  }

  // 1. محاولة استدعاء محرك الذكاء الاصطناعي الخلفي المتصل بقاعدة البيانات مباشرة
  try {
    const res = await apiClient.post<ApiResponse<AiResponse>>('/ai/discover', {
      prompt: userPrompt,
      history: conversationHistory,
    });
    if (res.data.success && res.data.data && Array.isArray(res.data.data.recommendations)) {
      return res.data.data;
    }
  } catch (err) {
    console.warn('Backend AI discovery API request failed or offline, using robust client reasoning engine:', err);
  }

  // 2. المحرك الاحتياطي المدمج (Zero Hallucination Fallback): تقييم كتالوج التطبيقات الحقيقية محلياً
  const catalog = await fetchCatalogPwas();

  for (const app of catalog) {
    const normName = normalizeArabic(app.name || '');
    const normDesc = normalizeArabic(app.short_description || '') + ' ' + normalizeArabic(app.description || '');
    const normCat = normalizeArabic(app.category?.name_ar || '') + ' ' + normalizeArabic(app.category?.name || '');

    let score = 0;
    const reasons: string[] = [];
    const features: string[] = [];

    // مطابقة إدارة المهام والإنتاجية
    if (
      normPrompt.includes('مهام') ||
      normPrompt.includes('مهمة') ||
      normPrompt.includes('تنظيم') ||
      normPrompt.includes('بومودورو') ||
      normPrompt.includes('وقت') ||
      normPrompt.includes('انجاز') ||
      normPrompt.includes('task') ||
      normPrompt.includes('todo') ||
      normPrompt.includes('productivity')
    ) {
      if (normCat.includes('انتاجيه') || normCat.includes('productivity') || normName.includes('مهام') || normName.includes('منجز')) {
        score += 85;
        reasons.push('يتميز بأدوات تنظيم المهام وترتيب الأولويات اليومية مع تقنية بومودورو للتركيز');
        features.push('إدارة المهام اليومية', 'تقنية بومودورو', 'خفيف ويعمل فوراً');
      }
    }

    // مطابقة المصاريف والميزانية والمالية
    if (
      normPrompt.includes('مصاريف') ||
      normPrompt.includes('مصروف') ||
      normPrompt.includes('ميزانية') ||
      normPrompt.includes('حسابات') ||
      normPrompt.includes('نقود') ||
      normPrompt.includes('فلوس') ||
      normPrompt.includes('مال') ||
      normPrompt.includes('expense') ||
      normPrompt.includes('budget') ||
      normPrompt.includes('money')
    ) {
      if (normCat.includes('مالي') || normCat.includes('finance') || normName.includes('مصاريف')) {
        score += 90;
        reasons.push('مصمم خصيصاً لتسجيل المصروفات اليومية وتقديم رسوم بيانية توضح توزيع نفقاتك الشهرية بدقة');
        features.push('تتبع الميزانية الشهرية', 'رسوم بيانية توضيحية', 'حماية الخصوصية على الجهاز');
      }
    }

    // مطابقة الألعاب والشطرنج والتحديات
    if (
      normPrompt.includes('لعب') ||
      normPrompt.includes('العاب') ||
      normPrompt.includes('شطرنج') ||
      normPrompt.includes('تسليه') ||
      normPrompt.includes('الغاز') ||
      normPrompt.includes('تحدي') ||
      normPrompt.includes('game') ||
      normPrompt.includes('chess')
    ) {
      if (normCat.includes('العاب') || normCat.includes('games') || normName.includes('شطرنج') || normName.includes('كلمات')) {
        score += 85;
        if (normPrompt.includes('شطرنج') || normName.includes('شطرنج')) {
          score += 30;
          reasons.push('يتيح لك اللعب ضد الذكاء الاصطناعي وحل مسائل تكتيكية متجددة يومياً لصقل مهاراتك');
          features.push('لعب ضد الذكاء الاصطناعي', 'مسائل تكتيكية يومية', 'يعمل أوفلاين بدون نت');
        } else {
          reasons.push('يقدم تجربة تسلية وتحديات ذهنية سريعة بدون الحاجة لتنزيل ملفات ضخمة');
          features.push('ألغاز كلمات وتحديات يومية', 'لعب فوري خفيف');
        }
      }
    }

    // مطابقة التعليم والقرآن والبرمجة
    if (
      normPrompt.includes('تعليم') ||
      normPrompt.includes('اطفال') ||
      normPrompt.includes('دراسه') ||
      normPrompt.includes('قران') ||
      normPrompt.includes('برمجه') ||
      normPrompt.includes('كود') ||
      normPrompt.includes('learn') ||
      normPrompt.includes('education') ||
      normPrompt.includes('quran')
    ) {
      if (normCat.includes('تعليم') || normCat.includes('education')) {
        score += 80;
        if (normPrompt.includes('برمجه') || normName.includes('برمجه')) {
          score += 35;
          reasons.push('منصة تفاعلية ممتازة لتعلم البرمجة باللغة العربية مع محرر كود وتطبيق فوري');
          features.push('دروس كود تفاعلية', 'محرر برمجة فوري', 'محتوى عربي متكامل');
        } else if (normPrompt.includes('قران') || normName.includes('قران')) {
          score += 35;
          reasons.push('يقدم تفسيراً ميسراً وتدبراً للآيات مع معاني الكلمات بتصميم مريح للعين');
          features.push('تفسير مبسط وتدبر يومي', 'معاني الكلمات الصعبة');
        } else {
          reasons.push('تطبيق تعليمي مميز يثري المعرفة ويقدم تجربة تفاعلية ممتعة');
          features.push('محتوى تعليمي هادف', 'سهل الاستخدام');
        }
      }
    }

    // مطابقة الأدوات والمحولات والصلاة
    if (
      normPrompt.includes('ادوات') ||
      normPrompt.includes('تحويل') ||
      normPrompt.includes('عملات') ||
      normPrompt.includes('صلاه') ||
      normPrompt.includes('قبله') ||
      normPrompt.includes('اذان') ||
      normPrompt.includes('tool') ||
      normPrompt.includes('converter')
    ) {
      if (normCat.includes('ادوات') || normCat.includes('tools')) {
        score += 80;
        if (normPrompt.includes('صلاه') || normName.includes('صلاه')) {
          reasons.push('يوفر مواقيت صلاة دقيقة واتجاه القبلة مع تنبيهات مخصصة ويعمل بدون اتصال بالإنترنت');
          features.push('مواقيت الصلاة الدقيقة', 'تحديد القبلة', 'يعمل أوفلاين');
        } else if (normPrompt.includes('عملات') || normName.includes('عملات')) {
          reasons.push('أداة فورية لتحويل العملات والقياسات بسرعة وبدقة عالية دون استهلاك بيانات');
          features.push('تحويل أسعار الصرف فورياً', 'محول قياسات متكامل');
        }
      }
    }

    // مطابقة التواصل والبودكاست والمجتمعات
    if (
      normPrompt.includes('تواصل') ||
      normPrompt.includes('شات') ||
      normPrompt.includes('بودكاست') ||
      normPrompt.includes('صوت') ||
      normPrompt.includes('نقاش') ||
      normPrompt.includes('social') ||
      normPrompt.includes('podcast')
    ) {
      if (normCat.includes('تواصل') || normName.includes('بودكاست') || normName.includes('مجلس')) {
        score += 80;
        if (normName.includes('بودكاست')) {
          reasons.push('يمنحك مكتبة برامج صوتية وبودكاست عربي منتقى بدون إعلانات وبجودة عالية');
          features.push('استماع بدون إعلانات', 'برامج بودكاست عربية متنوعة');
        } else {
          reasons.push('منصة حوارية متخصصة للتواصل وتبادل الخبرات في بيئة محترفة');
          features.push('ديوانيات نقاش تخصصية', 'مجتمع تقني وريادي');
        }
      }
    }

    // مطابقة نصية إضافية عبر كلمات الوصف
    const words = normPrompt.split(' ').filter((w) => w.length > 2);
    for (const w of words) {
      if (normName.includes(w)) score += 25;
      if (normDesc.includes(w)) score += 15;
    }

    if (score > 20) {
      scoredApps.push({
        app,
        score,
        reasons: reasons.length ? reasons : ['تطبيق متوافق مع متطلباتك ويقدم أداءً فائق السرعة عبر تقنية الويب التقدمي'],
        features: features.length ? features : ['تطبيق ويب تقدمي', 'يعمل فوراً دون تثبيت معقد', 'خفيف جداً'],
      });
    }
  }

  // فرز النتائج تنازلياً حسب درجة المطابقة
  scoredApps.sort((a, b) => b.score - a.score);
  const topMatches = scoredApps.slice(0, 3);

  // صياغة الرد الذكي
  if (topMatches.length > 0) {
    const primaryMatch = topMatches[0];
    const recs: AiRecommendation[] = topMatches.map((m) => ({
      app: m.app,
      reason: m.reasons[0],
      confidenceScore: Math.min(Math.round((m.score / 120) * 100), 99),
      highlightedFeatures: m.features,
    }));

    let answerText = `بناءً على طلبك، وجدنا لك ${topMatches.length} ${topMatches.length === 1 ? 'تطبيق مثالي' : 'تطبيقات ممتازة'} تلبي احتياجك بدقة من التطبيقات المعتمدة في المتجر:`;

    // صياغة أسئلة متابعة ذكية لتعميق الحوار
    let followUpQuestion = 'هل تود معرفة المزيد عن ميزات أحد هذه التطبيقات، أم تفضل البحث بمواصفات إضافية؟';
    let suggestedChips = [
      'هل يعمل التطبيق بدون اتصال بالإنترنت؟',
      'كيف أقوم بتثبيته على هاتفي؟',
      'أريد ترشيح تطبيقات أخرى مشابهة',
    ];

    if (normPrompt.includes('مهام') || normPrompt.includes('تنظيم')) {
      followUpQuestion = 'هل تفضل تطبيقاً بسيطاً يركز على تدوين المهام بأسلوب بومودورو، أم تبحث عن أدوات تخطيط معقدة؟';
      suggestedChips = [
        'أفضل تطبيقاً بسيطاً وخفيفاً',
        'هل يدعم التنبيهات؟',
        'أريد بدائل أخرى للإنتاجية',
      ];
    } else if (normPrompt.includes('مصاريف') || normPrompt.includes('مال')) {
      followUpQuestion = 'هل تحتاج إلى تسجيل نفقات بسيطة، أم تريد رسوماً بيانية توضح تصنيفات الإنفاق الشهري؟';
      suggestedChips = [
        'رسوم بيانية وتحليلات شهرية',
        'حاسبة ومحول عملات',
        'هل بياناتي المالية آمنة؟',
      ];
    } else if (normPrompt.includes('لعب') || normPrompt.includes('شطرنج')) {
      followUpQuestion = 'هل تفضل الألعاب الإستراتيجية الذهنية كالشطرنج، أم ألعاب الكلمات والألغاز السريعة؟';
      suggestedChips = [
        'ألعاب شطرنج وتكتيك',
        'ألغاز كلمات متقاطعة',
        'ألعاب تلعب أوفلاين',
      ];
    }

    return {
      answerText,
      recommendations: recs,
      followUpQuestion,
      suggestedChips,
    };
  }

  // في حال لم نجد تطبيقاً مباشراً يطابق الكلمات:
  return {
    answerText: `بحثت لك في قاعدة بيانات تطبيقات المتجر الحالية، ولم أجد تطبيقاً مخصصاً بالكامل لـ «${userPrompt}». ولكن يمكنك تجربة أحد التطبيقات الأكثر تنوعاً في متجرنا:`,
    recommendations: catalog.slice(0, 2).map((app) => ({
      app,
      reason: 'تطبيق موثوق وعالي التقييم يوفر أدوات عملية ومتعددة الاستخدامات',
      confidenceScore: 65,
      highlightedFeatures: ['خفيف وسريع', 'معتمد في المتجر', 'PWA فوري'],
    })),
    followUpQuestion: 'هل ترغب في أن أرشح لك تطبيقات من تصنيف معين (أدوات، ألعاب، مالية، تعليم)؟',
    suggestedChips: [
      'تطبيقات الأدوات والمحولات',
      'تطبيقات الإنتاجية والمهام',
      'ألعاب خفيفة وتسلية',
      'تصفح كافة التصنيفات',
    ],
  };
}

