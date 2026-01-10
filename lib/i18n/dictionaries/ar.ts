import type { Dictionary } from "../types";

export const ar: Dictionary = {
  meta: {
    title: "برنامج هدف للحوافز | لوحة BAT",
    description:
      "تتبع المبيعات والأهداف لعمليات BAT الميدانية في الرياض بتجربة موبايل أولاً.",
  },
  brand: {
    programName: "برنامج هدف للحوافز",
    company: "BAT الرياض",
  },
  common: {
    notAvailable: "--",
    sapLabel: "SAP {code}",
    sapPlaceholder: "SAP --",
    outerUnit: "أوتر",
    optional: "اختياري",
    productFallback: "منتج",
    signedIn: "تم تسجيل الدخول",
    authenticatedUser: "مستخدم موثّق",
    close: "إغلاق",
  },
  nav: {
    dashboard: "لوحة التحكم",
    customers: "العملاء",
  },
  home: {
    badge: "أداة ميدانية للهاتف",
    headline: "بع بسرعة. وثّق كل زيارة.",
    description:
      "مسار عمل مركز لمندوبي مبيعات BAT في الرياض لتسجيل الزيارات اليومية وتتبع الأهداف والحفاظ على توثيق آمن أثناء التنقل بين العملاء.",
    highlights: {
      dailyVisits: {
        title: "زيارات يومية",
        description: "تسجيل بيع بنقرة واحدة لكل عميل.",
      },
      monthlyTargets: {
        title: "أهداف شهرية",
        description: "تتبع كميات الأوتر مع تقدم فوري.",
      },
      auditSafe: {
        title: "توثيق آمن",
        description: "الأسعار التاريخية تبقى ثابتة.",
      },
    },
    snapshot: {
      subtitle: "اليوم في الرياض",
      title: "لقطة خطة الزيارات",
      customersCount: "عدد العملاء: {count}",
    },
    speed: {
      overline: "مصمم للسرعة",
      title: "نقرات أقل، وضوح أكبر",
      description:
        "تسجل المبيعات اليومية خلال ثوانٍ، ويظهر التقدم الشهري فورًا، وتبقى الأسعار التاريخية ثابتة لأمان التدقيق.",
    },
    footer: "BAT الرياض · برنامج هدف للحوافز",
  },
  auth: {
    actions: {
      signIn: "تسجيل الدخول",
      signUp: "إنشاء حساب",
      signOut: "تسجيل الخروج",
      getStarted: "ابدأ الآن",
    },
    layout: {
      description: "ادخل إلى لوحة التحكم والمهام اليومية.",
    },
    login: {
      title: "تسجيل الدخول",
      description: "أدخل بريدك الإلكتروني لتسجيل الدخول إلى حسابك",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      forgotPassword: "نسيت كلمة المرور؟",
      button: {
        idle: "تسجيل الدخول",
        loading: "جارٍ تسجيل الدخول...",
      },
      noAccount: "ليس لديك حساب؟",
      signUpLink: "إنشاء حساب",
    },
    signUp: {
      title: "إنشاء حساب",
      description: "أنشئ حسابًا جديدًا",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      repeatPassword: "تأكيد كلمة المرور",
      button: {
        idle: "إنشاء حساب",
        loading: "جارٍ إنشاء الحساب...",
      },
      haveAccount: "لديك حساب بالفعل؟",
      loginLink: "تسجيل الدخول",
      passwordMismatch: "كلمتا المرور غير متطابقتين",
    },
    forgotPassword: {
      title: "إعادة تعيين كلمة المرور",
      description: "أدخل بريدك الإلكتروني وسنرسل لك رابطًا لإعادة التعيين",
      email: "البريد الإلكتروني",
      button: {
        idle: "إرسال رابط إعادة التعيين",
        loading: "جارٍ الإرسال...",
      },
      success: {
        title: "تحقق من بريدك الإلكتروني",
        description: "تم إرسال تعليمات إعادة التعيين",
        message:
          "إذا سجلت باستخدام بريدك الإلكتروني وكلمة المرور، فستتلقى رسالة لإعادة تعيين كلمة المرور.",
      },
      haveAccount: "لديك حساب بالفعل؟",
      loginLink: "تسجيل الدخول",
    },
    updatePassword: {
      title: "إعادة تعيين كلمة المرور",
      description: "يرجى إدخال كلمة المرور الجديدة أدناه.",
      password: "كلمة مرور جديدة",
      placeholder: "كلمة مرور جديدة",
      button: {
        idle: "حفظ كلمة المرور الجديدة",
        loading: "جارٍ الحفظ...",
      },
    },
    success: {
      title: "شكرًا لتسجيلك!",
      description: "تحقق من بريدك الإلكتروني للتأكيد",
      message:
        "تم إنشاء الحساب بنجاح. يرجى التحقق من بريدك الإلكتروني لتأكيد حسابك قبل تسجيل الدخول.",
    },
    error: {
      title: "عذرًا، حدث خطأ.",
      code: "رمز الخطأ: {code}",
      unspecified: "حدث خطأ غير محدد.",
    },
  },
  dashboard: {
    title: "لوحة التحكم الرئيسية",
    subtitle: "الزيارات اليومية",
    description: "شاشة العمليات اليومية لتسجيل المبيعات السريعة.",
    scheduledToday: "مجدول اليوم",
    scheduledCount: "عدد العملاء: {count}",
    achievedSummary: "المحقق {achieved} من {target} أوتر",
    noCustomers: "لا يوجد عملاء مجدولون لليوم.",
    saleRecorded: "تم تسجيل البيع",
    addSale: "+ إضافة بيع",
    monthlyTarget: "الهدف الشهري",
    achieved: "المحقق",
    monetaryTotal: "الإجمالي المالي",
    remainingTarget: "المتبقي من الهدف",
    visitsLeft: "الزيارات المتبقية",
    perVisitTarget: "الهدف لكل زيارة",
    visitPlan: "المخطط {planned} • المنجز {completed}",
    progress: "التقدم",
  },
  customers: {
    title: "العملاء",
    subtitle: "دليل العملاء",
    description: "إدارة العملاء والاطلاع على الزيارات المجدولة.",
    addCustomer: "+ إضافة عميل",
    searchPlaceholder: "ابحث بالاسم أو رقم SAP",
    sort: {
      name: "الترتيب حسب الاسم",
      sap: "الترتيب حسب SAP",
      rep: "الترتيب حسب المندوب",
      status: "الترتيب حسب الحالة",
      asc: "أ-ي",
      desc: "ي-أ",
    },
    noCustomers: "لا يوجد عملاء.",
    status: {
      active: "نشط",
      inactive: "غير نشط",
    },
    labels: {
      representative: "المندوب",
      visitDays: "أيام الزيارة",
    },
    actions: {
      viewDetails: "عرض التفاصيل",
      edit: "تعديل",
      delete: "حذف",
      deleting: "جارٍ الحذف...",
    },
    confirmDelete: "حذف هذا العميل؟ لا يمكن التراجع عن ذلك.",
    errors: {
      deleteFailed: "تعذر حذف العميل.",
    },
  },
  customerForm: {
    createTitle: "إضافة عميل",
    editTitle: "تعديل عميل",
    newProfile: "ملف عميل جديد",
    fields: {
      name: "اسم العميل",
      sapCode: "رمز SAP",
      representative: "المندوب",
      phone: "الهاتف",
      plannedVisits: "الزيارات المخطط لها شهريًا",
      monthlyTarget: "الهدف الشهري (أوتر)",
    },
    scheduleTitle: "أيام الزيارة المجدولة",
    targetsTitle: "الأهداف الشهرية",
    activeLabel: "عميل نشط",
    buttons: {
      cancel: "إلغاء",
      save: "حفظ العميل",
      saving: "جارٍ الحفظ...",
    },
    errors: {
      required: "اسم العميل ورمز SAP مطلوبان.",
      plannedVisits: "يجب أن يكون عدد الزيارات الشهرية المخطط لها عددًا صحيحًا موجبًا.",
      monthlyTarget: "يجب أن يكون الهدف الشهري عددًا صحيحًا موجبًا.",
      missingId: "معرّف العميل مفقود للتحديث.",
      saveFailed: "تعذر حفظ العميل.",
    },
  },
  saleEntry: {
    title: "إضافة بيع",
    noProducts: "لا توجد منتجات متاحة. أضف منتجات قبل تسجيل البيع.",
    fields: {
      product: "المنتج",
      quantity: "الكمية",
      price: "السعر",
    },
    placeholders: {
      selectProduct: "اختر المنتج",
    },
    buttons: {
      remove: "إزالة",
      addProduct: "+ إضافة منتج",
      cancel: "إلغاء",
      save: "حفظ البيع",
      saving: "جارٍ الحفظ...",
    },
    summary: {
      title: "الملخص",
      totalOuter: "{count} أوتر",
    },
    errors: {
      missingItems: "اختر منتجًا واحدًا على الأقل مع كمية.",
      alreadyRecorded: "تم تسجيل بيع لهذا اليوم بالفعل.",
      saveFailed: "تعذر تسجيل البيع.",
    },
  },
  targets: {
    actions: {
      edit: "تعديل الأهداف",
      set: "تحديد الأهداف",
      add: "إضافة أهداف",
    },
    description: "تنطبق الأهداف على الشهر الحالي.",
    fields: {
      monthlyTotal: "الهدف الشهري الإجمالي (أوتر)",
      plannedVisits: "الزيارات المخطط لها شهريًا",
      currency: "العملة",
      rewardAmount: "قيمة المكافأة ({currency})",
      rewardType: "نوع المكافأة",
      perProductTitle: "أهداف حسب المنتج",
      product: "المنتج",
      selectProduct: "اختر المنتج",
      target: "الهدف",
      reward: "المكافأة ({currency})",
      type: "النوع",
    },
    helper: {
      rewardsUseDefault: "تستخدم المكافآت العملة الافتراضية.",
    },
    buttons: {
      addProductTarget: "+ إضافة هدف منتج",
      remove: "إزالة",
      cancel: "إلغاء",
      save: "حفظ الأهداف",
      saving: "جارٍ الحفظ...",
    },
    empty: {
      noProducts:
        "لا توجد منتجات بعد. أضف منتجات قبل تحديد أهداف المنتجات.",
      noTargets: "لا توجد أهداف منتجات بعد.",
    },
    errors: {
      totalPositive: "يجب أن يكون الهدف الإجمالي عددًا صحيحًا موجبًا.",
      plannedVisits: "يجب أن يكون عدد الزيارات المخطط لها عددًا صحيحًا موجبًا.",
      rewardNumber: "يجب أن تكون قيمة المكافأة رقمًا.",
      productTargetInvalid: "كل هدف منتج يحتاج إلى منتج وكمية موجبة.",
      productUnique: "يمكن اختيار كل منتج مرة واحدة فقط.",
      missingTargets: "أضف هدفًا إجماليًا أو هدف منتج واحد على الأقل.",
      saveFailed: "تعذر حفظ الأهداف.",
    },
    rewardTypes: {
      fixed: "ثابتة",
      percentage: "نسبة مئوية",
      perUnit: "لكل وحدة",
      tiered: "شرائح",
    },
  },
  customerDetails: {
    backToCustomers: "العودة للعملاء",
    sections: {
      details: "تفاصيل العميل",
      info: "معلومات العميل",
      targetsProgress: "الأهداف والتقدم",
      perProductTargets: "أهداف حسب المنتج",
      salesHistory: "سجل المبيعات",
    },
    labels: {
      visitDays: "أيام الزيارة",
      representative: "المندوب",
      currentMonth: "الشهر الحالي",
      monthlyTarget: "الهدف الشهري",
      achieved: "المحقق {count} أوتر",
      reward: "المكافأة {amount} • {type}",
      monetaryProgress: "التقدم المالي",
      monthPace: "وتيرة الشهر",
      dayOfMonth: "اليوم {day} من {total}",
      visitsLeft: "الزيارات المتبقية",
      visitPlan: "المخطط {planned} • المنجز {completed}",
      remainingTarget: "المتبقي {count} أوتر",
      perVisitTarget: "الهدف لكل زيارة",
      target: "الهدف {count} أوتر",
    },
    empty: {
      noProductTargets: "لا توجد أهداف منتجات لهذا الشهر.",
      noSales: "لا توجد مبيعات مسجلة بعد.",
    },
  },
  errors: {
    dashboardLoad: "تعذر تحميل بعض بيانات اللوحة. تحقق من جداول Supabase.",
    generic: "حدث خطأ",
  },
  theme: {
    light: "فاتح",
    dark: "داكن",
    system: "النظام",
  },
  env: {
    supabaseRequired: "مطلوب متغيرات بيئة Supabase",
  },
  deploy: {
    deployToVercel: "النشر إلى Vercel",
  },
} as const;
