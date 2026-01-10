export const en = {
  meta: {
    title: "Hadaf Incentive Program | BAT Dashboard",
    description:
      "Mobile-first sales tracking and targets for BAT field operations in Riyadh.",
  },
  brand: {
    programName: "Hadaf Incentive Program",
    company: "BAT Riyadh",
  },
  common: {
    notAvailable: "--",
    sapLabel: "SAP {code}",
    sapPlaceholder: "SAP --",
    outerUnit: "outer",
    optional: "Optional",
    productFallback: "Product",
    signedIn: "Signed in",
    authenticatedUser: "Authenticated user",
    close: "Close",
  },
  nav: {
    dashboard: "Dashboard",
    customers: "Customers",
  },
  home: {
    badge: "Mobile-first field tool",
    headline: "Sell fast. Capture every visit.",
    description:
      "A focused workflow for BAT salesmen in Riyadh to log daily visits, track targets, and stay audit-safe while moving between customers.",
    highlights: {
      dailyVisits: {
        title: "Daily Visits",
        description: "Single-tap sale entry per customer.",
      },
      monthlyTargets: {
        title: "Monthly Targets",
        description: "Track outer quantities with instant progress.",
      },
      auditSafe: {
        title: "Audit Safe",
        description: "Historical prices stay locked.",
      },
    },
    snapshot: {
      subtitle: "Today in Riyadh",
      title: "Visit plan snapshot",
      customersCount: "{count} Customers",
    },
    speed: {
      overline: "Built for speed",
      title: "Minimal taps, maximum clarity",
      description:
        "Daily sales are captured in seconds, monthly progress updates in real time, and historical pricing stays locked for audit safety.",
    },
    footer: "BAT Riyadh · Hadaf Incentive Program",
  },
  auth: {
    actions: {
      signIn: "Sign in",
      signUp: "Sign up",
      signOut: "Sign out",
      getStarted: "Get started",
    },
    layout: {
      description: "Access your BAT dashboard and daily workflow.",
    },
    login: {
      title: "Login",
      description: "Enter your email below to login to your account",
      email: "Email",
      password: "Password",
      forgotPassword: "Forgot your password?",
      button: {
        idle: "Login",
        loading: "Logging in...",
      },
      noAccount: "Don\'t have an account?",
      signUpLink: "Sign up",
    },
    signUp: {
      title: "Sign up",
      description: "Create a new account",
      email: "Email",
      password: "Password",
      repeatPassword: "Repeat Password",
      button: {
        idle: "Sign up",
        loading: "Creating an account...",
      },
      haveAccount: "Already have an account?",
      loginLink: "Login",
      passwordMismatch: "Passwords do not match",
    },
    forgotPassword: {
      title: "Reset Your Password",
      description:
        "Type in your email and we\'ll send you a link to reset your password",
      email: "Email",
      button: {
        idle: "Send reset email",
        loading: "Sending...",
      },
      success: {
        title: "Check Your Email",
        description: "Password reset instructions sent",
        message:
          "If you registered using your email and password, you will receive a password reset email.",
      },
      haveAccount: "Already have an account?",
      loginLink: "Login",
    },
    updatePassword: {
      title: "Reset Your Password",
      description: "Please enter your new password below.",
      password: "New password",
      placeholder: "New password",
      button: {
        idle: "Save new password",
        loading: "Saving...",
      },
    },
    success: {
      title: "Thank you for signing up!",
      description: "Check your email to confirm",
      message:
        "You\'ve successfully signed up. Please check your email to confirm your account before signing in.",
    },
    error: {
      title: "Sorry, something went wrong.",
      code: "Code error: {code}",
      unspecified: "An unspecified error occurred.",
    },
  },
  dashboard: {
    title: "Main Dashboard",
    subtitle: "Daily Visits",
    description: "Daily operations screen for quick sales logging.",
    scheduledToday: "Scheduled today",
    scheduledCount: "{count} customers",
    achievedSummary: "Achieved {achieved} / {target} outer",
    noCustomers: "No customers scheduled for today.",
    saleRecorded: "Sale recorded",
    addSale: "+ Add Sale",
    monthlyTarget: "Monthly target",
    achieved: "Achieved",
    monetaryTotal: "Monetary total",
    remainingTarget: "Remaining target",
    visitsLeft: "Visits left",
    perVisitTarget: "Per-visit target",
    visitPlan: "Planned {planned} • Completed {completed}",
    progress: "Progress",
  },
  customers: {
    title: "Customers",
    subtitle: "Customer Directory",
    description: "Manage customers and review scheduled visits.",
    addCustomer: "+ Add customer",
    searchPlaceholder: "Search by name or SAP",
    sort: {
      name: "Sort by name",
      sap: "Sort by SAP",
      rep: "Sort by representative",
      status: "Sort by status",
      asc: "A-Z",
      desc: "Z-A",
    },
    noCustomers: "No customers found.",
    status: {
      active: "Active",
      inactive: "Inactive",
    },
    labels: {
      representative: "Representative",
      visitDays: "Visit days",
    },
    actions: {
      viewDetails: "View details",
      edit: "Edit",
      delete: "Delete",
      deleting: "Deleting...",
    },
    confirmDelete: "Delete this customer? This cannot be undone.",
    errors: {
      deleteFailed: "Unable to delete customer.",
    },
  },
  customerForm: {
    createTitle: "Add customer",
    editTitle: "Edit customer",
    newProfile: "New customer profile",
    fields: {
      name: "Customer name",
      sapCode: "SAP code",
      representative: "Representative",
      phone: "Phone",
      plannedVisits: "Planned visits (monthly)",
      monthlyTarget: "Monthly target (outer)",
    },
    scheduleTitle: "Scheduled visit days",
    targetsTitle: "Monthly targets",
    activeLabel: "Active customer",
    buttons: {
      cancel: "Cancel",
      save: "Save customer",
      saving: "Saving...",
    },
    errors: {
      required: "Customer name and SAP code are required.",
      plannedVisits: "Monthly planned visits must be a positive integer.",
      monthlyTarget: "Monthly target must be a positive integer.",
      missingId: "Missing customer id for update.",
      saveFailed: "Unable to save customer.",
    },
  },
  saleEntry: {
    title: "Add sale",
    noProducts: "No products available. Add products before recording sales.",
    fields: {
      product: "Product",
      quantity: "Quantity",
      price: "Price",
    },
    placeholders: {
      selectProduct: "Select product",
    },
    buttons: {
      remove: "Remove",
      addProduct: "+ Add product",
      cancel: "Cancel",
      save: "Save sale",
      saving: "Saving...",
    },
    summary: {
      title: "Summary",
      totalOuter: "{count} outer",
    },
    errors: {
      missingItems: "Select at least one product and quantity.",
      alreadyRecorded: "Sale already recorded for today.",
      saveFailed: "Unable to record sale.",
    },
  },
  targets: {
    actions: {
      edit: "Edit targets",
      set: "Set targets",
      add: "Add targets",
    },
    description: "Targets apply to the current month.",
    fields: {
      monthlyTotal: "Monthly total target (outer)",
      plannedVisits: "Planned visits (monthly)",
      currency: "Currency",
      rewardAmount: "Reward amount ({currency})",
      rewardType: "Reward type",
      perProductTitle: "Per-product targets",
      product: "Product",
      selectProduct: "Select product",
      target: "Target",
      reward: "Reward ({currency})",
      type: "Type",
    },
    helper: {
      rewardsUseDefault: "Rewards use the default currency.",
    },
    buttons: {
      addProductTarget: "+ Add product target",
      remove: "Remove",
      cancel: "Cancel",
      save: "Save targets",
      saving: "Saving...",
    },
    empty: {
      noProducts:
        "No products available yet. Add products before setting per-product targets.",
      noTargets: "No per-product targets yet.",
    },
    errors: {
      totalPositive: "Total target must be a positive integer.",
      plannedVisits: "Planned visits must be a positive integer.",
      rewardNumber: "Reward amount must be a number.",
      productTargetInvalid:
        "Each product target needs a product and positive quantity.",
      productUnique: "Each product can only appear once.",
      missingTargets: "Add a total target or at least one product target.",
      saveFailed: "Unable to save targets.",
    },
    rewardTypes: {
      fixed: "Fixed",
      percentage: "Percentage",
      perUnit: "Per unit",
      tiered: "Tiered",
    },
  },
  customerDetails: {
    backToCustomers: "Back to customers",
    sections: {
      details: "Customer details",
      info: "Customer info",
      targetsProgress: "Targets & progress",
      perProductTargets: "Per-product targets",
      salesHistory: "Sales history",
    },
    labels: {
      visitDays: "Visit days",
      representative: "Representative",
      currentMonth: "Current month",
      monthlyTarget: "Monthly target",
      achieved: "Achieved {count} outer",
      reward: "Reward {amount} • {type}",
      monetaryProgress: "Monetary progress",
      monthPace: "Month pace",
      dayOfMonth: "Day {day} of {total}",
      visitsLeft: "Visits left",
      visitPlan: "Planned {planned} • Completed {completed}",
      remainingTarget: "Remaining {count} outer",
      perVisitTarget: "Target per visit",
      target: "Target {count} outer",
    },
    empty: {
      noProductTargets: "No per-product targets set for this month.",
      noSales: "No sales recorded yet.",
    },
  },
  errors: {
    dashboardLoad:
      "Some dashboard data could not be loaded. Verify the Supabase tables.",
    generic: "An error occurred",
  },
  theme: {
    light: "Light",
    dark: "Dark",
    system: "System",
  },
  env: {
    supabaseRequired: "Supabase environment variables required",
  },
  deploy: {
    deployToVercel: "Deploy to Vercel",
  },
} as const;
