import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Layer CMS capability: blog-paragraph-inline-v1
// Layer CMS capability: blog-paragraph-block-v1
import { blogParagraph } from './content/blog-paragraph';

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '*.json' }),
  schema: z.object({
    pageId: z.string(),
    seo: z.object({
      title: z.string().min(20).max(65),
      description: z.string().min(50).max(170),
      canonical: z.url(),
      keywords: z.array(z.string()).default([]),
    }),
    copy: z.record(z.string(), z.string()),
    imageAlt: z.record(z.string(), z.string()).optional(),
    copyLists: z.object({
      serviceTypes: z.array(z.string()),
      platforms: z.array(z.string()),
      glanceItems: z.array(z.object({ number: z.string(), title: z.string(), description: z.string(), href: z.string().optional() })),
      capabilities: z.array(z.object({ title: z.string(), description: z.string(), href: z.string() })),
      teamRoles: z.array(z.object({ role: z.string(), tasks: z.string() })),
      demoAgenda: z.array(z.object({ title: z.string(), description: z.string() })),
    }).optional(),
    billingLists: z.object({
      steps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      serviceTypes: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      details: z.array(z.object({ letter: z.string(), title: z.string(), description: z.string() })),
    }).optional(),
    splitLists: z.object({
      distinctions: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      paymentMethods: z.array(z.object({ title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    qrOrderingLists: z.object({
      guestSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      staffSteps: z.array(z.object({ title: z.string(), description: z.string() })),
      setupActions: z.array(z.object({ title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    gstLists: z.object({
      regimes: z.array(z.object({ title: z.string(), rateLabel: z.string(), description: z.string(), document: z.string() })),
      invoiceFields: z.array(z.object({ title: z.string(), description: z.string() })),
      sources: z.array(z.object({ title: z.string(), url: z.url() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    pricingOptions: z.object({
      coreAnnualPrice: z.number().int().positive(),
      coreInrRegularAnnualPrice: z.number().int().positive(),
      coreLaunchOfferLabel: z.string().min(1),
      coreLaunchOfferNote: z.string().min(1),
      coreUsdAnnualPrice: z.number().int().positive(),
      coreUsdRegularAnnualPrice: z.number().int().positive(),
      coreFeatures: z.array(z.string()),
      addOns: z.array(z.object({ title: z.string(), description: z.string() })),
      customOptions: z.array(z.object({ title: z.string(), description: z.string(), includes: z.array(z.string()) })),
      platforms: z.array(z.string()),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).refine(rates => rates.coreInrRegularAnnualPrice > rates.coreAnnualPrice, {
      path: ['coreInrRegularAnnualPrice'],
      message: 'The regular INR price must exceed the launch offer.',
    }).refine(rates => rates.coreUsdRegularAnnualPrice > rates.coreUsdAnnualPrice, {
      path: ['coreUsdRegularAnnualPrice'],
      message: 'The regular USD price must exceed the launch offer.',
    }).optional(),
    homePricing: z.object({
      coreFeatures: z.array(z.string()),
      addOns: z.array(z.object({ title: z.string(), description: z.string() })),
      customOptions: z.array(z.object({ title: z.string(), description: z.string() })),
    }).optional(),
    kitchenLists: z.object({
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      ticketDetails: z.array(z.object({ title: z.string(), description: z.string() })),
      stages: z.array(z.object({ title: z.string(), description: z.string() })),
      changeDetails: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
    }).optional(),
    kotLists: z.object({
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      ticketDetails: z.array(z.object({ title: z.string(), description: z.string() })),
      comparisonRows: z.array(z.object({ name: z.string(), purpose: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    menuLists: z.object({
      catalogParts: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      outletModes: z.array(z.object({ title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    orderLists: z.object({
      orderTypes: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    multiOutletLists: z.object({
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      operatingParts: z.array(z.object({ title: z.string(), description: z.string() })),
      scenarioSteps: z.array(z.object({ title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    tableLists: z.object({
      floorStates: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    cafeLists: z.object({
      serviceTypes: z.array(z.object({ title: z.string(), description: z.string() })),
      drinkSetup: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    qsrLists: z.object({
      serviceTypes: z.array(z.object({ title: z.string(), description: z.string() })),
      comboSetup: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    takeawayLists: z.object({
      serviceTypes: z.array(z.object({ title: z.string(), description: z.string() })),
      packagingSetup: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    cloudKitchenLists: z.object({
      serviceTypes: z.array(z.object({ title: z.string(), description: z.string() })),
      brandSetup: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    bakeryLists: z.object({
      serviceTypes: z.array(z.object({ title: z.string(), description: z.string() })),
      customOrders: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    cashLists: z.object({
      controls: z.array(z.object({ title: z.string(), description: z.string() })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    salesReportLists: z.object({
      reportGroups: z.array(z.object({ title: z.string(), reports: z.array(z.object({ title: z.string(), description: z.string() })) })),
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    managementPillarLists: z.object({
      workflowSteps: z.array(z.object({ number: z.string(), title: z.string(), description: z.string() })),
      workspaces: z.array(z.object({ title: z.string(), description: z.string(), href: z.string().startsWith('/'), linkLabel: z.string() })),
    }).optional(),
    featureDirectory: z.array(z.object({
      number: z.string(),
      category: z.string(),
      title: z.string(),
      description: z.string(),
      href: z.string().startsWith('/'),
      linkLabel: z.string(),
    })).optional(),
    solutionDirectory: z.array(z.object({
      title: z.string(),
      serviceType: z.string(),
      description: z.string(),
      href: z.string().startsWith('/'),
      linkLabel: z.string(),
    })).optional(),
    solutionWorkflowSteps: z.array(z.object({
      title: z.string(),
      description: z.string(),
      href: z.string().startsWith('/'),
      linkLabel: z.string(),
    })).optional(),
    solutionFitChecks: z.array(z.object({
      title: z.string(),
      description: z.string(),
      href: z.string().startsWith('/'),
      linkLabel: z.string(),
    })).optional(),
    staffLists: z.object({
      roles: z.array(z.object({ title: z.string(), description: z.string() })),
      controls: z.array(z.object({ title: z.string(), description: z.string() })),
      faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
    }).optional(),
    aboutLists: z.object({
      principles: z.array(z.object({ title: z.string(), description: z.string() })),
      products: z.array(z.object({ title: z.string(), description: z.string(), url: z.url() })),
    }).optional(),
    editorial: z.object({
      breadcrumb: z.string(),
      heroKicker: z.string(),
      heroTitle: z.string(),
      heroDescription: z.string(),
      ctaLabel: z.string(),
      sections: z.array(z.object({
        kicker: z.string().optional(),
        title: z.string(),
        paragraphs: z.array(z.string()),
      })),
    }).optional(),
    faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
    privacySections: z.array(z.object({ title: z.string(), paragraphs: z.array(z.string()) })).optional(),
  }).superRefine((page, ctx) => {
    if (page.pageId === 'pricing' && (!page.pricingOptions || page.pricingOptions.coreAnnualPrice <= 0 || page.pricingOptions.coreFeatures.length < 10 || page.pricingOptions.addOns.length < 2 || page.pricingOptions.customOptions.length < 2 || page.pricingOptions.faqs.length < 6)) {
      ctx.addIssue({ code: 'custom', path: ['pricingOptions'], message: 'Pricing page requires Core features, add-ons, custom options and plan FAQs.' });
    }
    if (page.pageId === 'home' && !page.homePricing) {
      ctx.addIssue({ code: 'custom', path: ['homePricing'], message: 'Homepage requires an editor-managed Core and custom pricing summary.' });
    }
    if (page.pageId === 'solutions-index' && (!page.solutionDirectory || page.solutionDirectory.length < 1)) {
      ctx.addIssue({ code: 'custom', path: ['solutionDirectory'], message: 'Solutions directory requires at least one linked solution page.' });
    }
    if (page.pageId === 'solutions-index' && (!page.solutionWorkflowSteps || page.solutionWorkflowSteps.length < 4 || !page.solutionFitChecks || page.solutionFitChecks.length < 4)) {
      ctx.addIssue({ code: 'custom', path: ['solutionWorkflowSteps'], message: 'Solutions directory requires a four-step workflow and four linked selection checks.' });
    }
    if (page.pageId === 'restaurant-staff-management' && (!page.staffLists || page.staffLists.roles.length < 4 || page.staffLists.controls.length < 3 || page.staffLists.faqs.length < 4)) {
      ctx.addIssue({ code: 'custom', path: ['staffLists'], message: 'Staff management page requires role, access-control and FAQ content.' });
    }
    if (page.pageId === 'restaurant-staff-management' && (!page.editorial || page.editorial.sections.length < 5)) {
      ctx.addIssue({ code: 'custom', path: ['editorial'], message: 'Staff management page requires a complete editorial section sequence.' });
    }
    if (page.pageId === 'about' && (!page.aboutLists || page.aboutLists.principles.length < 3 || page.aboutLists.products.length < 2)) {
      ctx.addIssue({ code: 'custom', path: ['aboutLists'], message: 'About page requires company principles and linked product examples.' });
    }
    if (page.pageId === 'about' && (!page.editorial || page.editorial.sections.length < 4)) {
      ctx.addIssue({ code: 'custom', path: ['editorial'], message: 'About page requires a complete company and product editorial sequence.' });
    }
    if (page.pageId === 'kot-management') {
      if (!page.kotLists) {
        ctx.addIssue({ code: 'custom', path: ['kotLists'], message: 'KOT page requires workflow, ticket details, comparison rows and FAQs.' });
      }
      if (!page.imageAlt?.kotKitchenQueue) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt', 'kotKitchenQueue'], message: 'KOT page requires descriptive Kitchen Queue screenshot alt text.' });
      }
    }
    if (page.pageId === 'restaurant-menu-management') {
      if (!page.menuLists) {
        ctx.addIssue({ code: 'custom', path: ['menuLists'], message: 'Menu page requires catalog parts, workflow steps, outlet modes and FAQs.' });
      }
      if (!page.imageAlt?.centralMenu || !page.imageAlt?.posMenu) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt'], message: 'Menu page requires descriptive central-menu and POS-menu screenshot alt text.' });
      }
    }
    if (page.pageId === 'multi-outlet-restaurant-management') {
      if (!page.multiOutletLists) {
        ctx.addIssue({ code: 'custom', path: ['multiOutletLists'], message: 'Multi-outlet page requires workflow, operating parts, scenario steps and FAQs.' });
      }
      if (!page.imageAlt?.centralMenu || !page.imageAlt?.reports) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt'], message: 'Multi-outlet page requires descriptive central-menu and reports screenshot alt text.' });
      }
    }
    if (page.pageId === 'restaurant-order-management') {
      if (!page.orderLists) {
        ctx.addIssue({ code: 'custom', path: ['orderLists'], message: 'Order management page requires service types, workflow steps and FAQs.' });
      }
      if (!page.imageAlt?.orderManagement) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt', 'orderManagement'], message: 'Order management page requires descriptive order-entry screenshot alt text.' });
      }
    }
    if (page.pageId === 'restaurant-table-management') {
      if (!page.tableLists || !page.tableLists.floorStates.length || !page.tableLists.workflowSteps.length || !page.tableLists.faqs.length) {
        ctx.addIssue({ code: 'custom', path: ['tableLists'], message: 'Table page requires floor states, workflow steps and FAQs.' });
      }
      if (!page.imageAlt?.floorView) ctx.addIssue({ code: 'custom', path: ['imageAlt', 'floorView'], message: 'Table page requires descriptive floor screenshot alt text.' });
    }
    if (page.pageId === 'cafe-pos') {
      if (!page.cafeLists || !page.cafeLists.serviceTypes.length || !page.cafeLists.drinkSetup.length || !page.cafeLists.workflowSteps.length || !page.cafeLists.faqs.length) {
        ctx.addIssue({ code: 'custom', path: ['cafeLists'], message: 'Cafe POS page requires service types, drink setup, workflow steps and FAQs.' });
      }
      if (!page.imageAlt?.cafePosMenu || !page.imageAlt?.cafePosReports) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt'], message: 'Cafe POS page requires descriptive menu and reports screenshot alt text.' });
      }
    }
    if (page.pageId === 'qsr-pos') {
      if (!page.qsrLists || !page.qsrLists.serviceTypes.length || !page.qsrLists.comboSetup.length || !page.qsrLists.workflowSteps.length || !page.qsrLists.faqs.length) {
        ctx.addIssue({ code: 'custom', path: ['qsrLists'], message: 'QSR POS page requires service types, combo setup, workflow steps and FAQs.' });
      }
      if (!page.imageAlt?.qsrPosMenu || !page.imageAlt?.qsrPosReports) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt'], message: 'QSR POS page requires descriptive menu and reports screenshot alt text.' });
      }
    }
    if (page.pageId === 'takeaway-pos') {
      if (!page.takeawayLists || !page.takeawayLists.serviceTypes.length || !page.takeawayLists.packagingSetup.length || !page.takeawayLists.workflowSteps.length || !page.takeawayLists.faqs.length) {
        ctx.addIssue({ code: 'custom', path: ['takeawayLists'], message: 'Takeaway POS page requires service types, packaging setup, workflow steps and FAQs.' });
      }
      if (!page.imageAlt?.takeawayPosMenu || !page.imageAlt?.takeawayPosReports) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt'], message: 'Takeaway POS page requires descriptive menu and reports screenshot alt text.' });
      }
    }
    if (page.pageId === 'cloud-kitchen-pos') {
      if (!page.cloudKitchenLists || !page.cloudKitchenLists.serviceTypes.length || !page.cloudKitchenLists.brandSetup.length || !page.cloudKitchenLists.workflowSteps.length || !page.cloudKitchenLists.faqs.length) {
        ctx.addIssue({ code: 'custom', path: ['cloudKitchenLists'], message: 'Cloud kitchen POS page requires service types, brand setup, workflow steps and FAQs.' });
      }
      if (!page.imageAlt?.cloudKitchenMenu || !page.imageAlt?.cloudKitchenReports) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt'], message: 'Cloud kitchen POS page requires descriptive menu and reports screenshot alt text.' });
      }
    }
    if (page.pageId === 'bakery-pos') {
      if (!page.bakeryLists || !page.bakeryLists.serviceTypes.length || !page.bakeryLists.customOrders.length || !page.bakeryLists.workflowSteps.length || !page.bakeryLists.faqs.length) {
        ctx.addIssue({ code: 'custom', path: ['bakeryLists'], message: 'Bakery POS page requires service types, custom orders, workflow steps and FAQs.' });
      }
      if (!page.imageAlt?.bakeryPosMenu || !page.imageAlt?.bakeryPosReports) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt'], message: 'Bakery POS page requires descriptive menu and reports screenshot alt text.' });
      }
    }
    if (page.pageId === 'restaurant-cash-management') {
      if (!page.cashLists || !page.cashLists.controls.length || !page.cashLists.workflowSteps.length || !page.cashLists.faqs.length) {
        ctx.addIssue({ code: 'custom', path: ['cashLists'], message: 'Cash management page requires controls, workflow steps and FAQs.' });
      }
      if (!page.imageAlt?.cashShiftPhone) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt', 'cashShiftPhone'], message: 'Cash management page requires descriptive My Shift screenshot alt text.' });
      }
    }
    if (page.pageId === 'restaurant-sales-reports') {
      if (!page.salesReportLists || !page.salesReportLists.reportGroups.length || page.salesReportLists.reportGroups.some(group => !group.reports.length) || !page.salesReportLists.workflowSteps.length || !page.salesReportLists.faqs.length) {
        ctx.addIssue({ code: 'custom', path: ['salesReportLists'], message: 'Sales reports page requires report views, review steps and FAQs.' });
      }
      if (!page.imageAlt?.salesReportsPhone) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt', 'salesReportsPhone'], message: 'Sales reports page requires descriptive Reports screenshot alt text.' });
      }
    }
    if (page.pageId === 'restaurant-management-software') {
      if (!page.managementPillarLists || page.managementPillarLists.workflowSteps.length < 3 || page.managementPillarLists.workspaces.length < 5) {
        ctx.addIssue({ code: 'custom', path: ['managementPillarLists'], message: 'Restaurant management pillar requires workflow steps and linked product workspaces.' });
      }
      if (!page.imageAlt?.managementPillarDesktop || !page.imageAlt?.managementPillarFloor || !page.imageAlt?.managementPillarKitchen) {
        ctx.addIssue({ code: 'custom', path: ['imageAlt'], message: 'Restaurant management pillar requires descriptions for its POS, floor and kitchen screenshots.' });
      }
    }
    if (page.pageId === 'split-billing' && (!page.splitLists || page.splitLists.distinctions.length < 2 || page.splitLists.workflowSteps.length < 3 || page.splitLists.paymentMethods.length < 2 || page.splitLists.faqs.length < 4 || !page.imageAlt?.splitBillingScreen)) {
      ctx.addIssue({ code: 'custom', path: ['splitLists'], message: 'Split billing page requires split-vs-payment distinctions, workflow, tender methods, FAQs and a product screenshot description.' });
    }
    if (page.pageId === 'qr-code-table-ordering' && (!page.qrOrderingLists || page.qrOrderingLists.guestSteps.length < 3 || page.qrOrderingLists.staffSteps.length < 3 || page.qrOrderingLists.setupActions.length < 3 || page.qrOrderingLists.faqs.length < 4 || !page.imageAlt?.qrOrderingMenu || !page.imageAlt?.qrOrderingCode)) {
      ctx.addIssue({ code: 'custom', path: ['qrOrderingLists'], message: 'Table QR ordering page requires guest steps, staff review steps, setup actions, FAQs and accessible menu/QR image descriptions.' });
    }
    if (page.pageId === 'restaurant-gst-billing' && (!page.gstLists || page.gstLists.regimes.length < 2 || page.gstLists.invoiceFields.length < 3 || page.gstLists.sources.length < 2 || page.gstLists.faqs.length < 4 || !page.imageAlt?.gstBillingScreen)) {
      ctx.addIssue({ code: 'custom', path: ['gstLists'], message: 'GST billing page requires regime comparisons, invoice fields, official sources, FAQs and a product screenshot description.' });
    }
  }),
});

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '*.json' }),
  schema: z.object({
    slug: z.string(),
    seo: z.object({
      title: z.string().min(20).max(75),
      description: z.string().min(50).max(170),
      canonical: z.url(),
      keywords: z.array(z.string()).default([]),
    }),
    title: z.string(),
    subtitle: z.string(),
    publishDate: z.string(),
    updatedDate: z.string().optional(),
    author: z.object({
      name: z.string(),
    }),
    category: z.string(),
    readTime: z.string(),
    featuredImage: z.object({
      src: z.string(),
      alt: z.string(),
      width: z.number(),
      height: z.number(),
      caption: z.string().optional(),
    }).optional(),
    excerpt: z.string(),
    recipeCostCalculator: z.object({
      heading: z.string().min(1),
      plate: z.string().min(1),
      batch: z.string().min(1),
      portions: z.string().min(1),
      dish: z.string().min(1),
      ingredient: z.string().min(1),
      quantity: z.string().min(1),
      unit: z.string().min(1),
      pack: z.string().min(1),
      price: z.string().min(1),
      yield: z.string().min(1),
      lineCost: z.string().min(1),
      remove: z.string().min(1),
      add: z.string().min(1),
      unitHelp: z.string().min(1),
      selling: z.string().min(1),
      target: z.string().min(1),
      extras: z.string().min(1),
      packaging: z.string().min(1),
      fuel: z.string().min(1),
      labour: z.string().min(1),
      plateExample: z.string().min(1),
      batchExample: z.string().min(1),
      clear: z.string().min(1),
      results: z.string().min(1),
      batchCost: z.string().min(1),
      ingredientCost: z.string().min(1),
      percentage: z.string().min(1),
      fullCost: z.string().min(1),
      remaining: z.string().min(1),
      targetPrice: z.string().min(1),
      initial: z.string().min(1),
      rowInvalid: z.string().min(1),
      portionsInvalid: z.string().min(1),
      pricingInvalid: z.string().min(1),
      noScript: z.string().min(1),
    }).optional(),
    foodCostCalculator: z.object({
      opening: z.string().min(1),
      purchases: z.string().min(1),
      closing: z.string().min(1),
      sales: z.string().min(1),
      calculate: z.string().min(1),
      example: z.string().min(1),
      initial: z.string().min(1),
      invalidStock: z.string().min(1),
      noScript: z.string().min(1),
      foodCost: z.string().min(1),
      percentage: z.string().min(1),
      afterFood: z.string().min(1),
    }).optional(),
    tableOfContents: z.array(z.object({
      id: z.string(),
      title: z.string(),
    })),
    sections: z.array(z.object({
      id: z.string(),
      heading: z.string(),
      paragraphs: z.array(blogParagraph).default([]),
      sourceIds: z.array(z.string()).optional(),
      paragraphs_after: z.array(blogParagraph).optional(),
      subsections: z.array(z.object({
        heading: z.string(),
        paragraphs: z.array(blogParagraph).default([]),
      })).optional(),
      callout: z.object({
        title: z.string(),
        text: z.string(),
      }).optional(),
      table: z.object({
        caption: z.string().optional(),
        headers: z.array(z.string()),
        rows: z.array(z.object({
          rowHeader: z.string(),
          column2: z.string(),
          column3: z.string().optional(),
          column4: z.string().optional(),
        })),
      }).optional(),
      checklist: z.array(z.object({
        item: z.string(),
        detail: z.string(),
      })).optional(),
    })),
    faqs: z.array(z.object({
      question: z.string(),
      answer: z.string(),
    })).default([]),
    relatedLinks: z.array(z.object({
      title: z.string(),
      href: z.string(),
      description: z.string(),
    })).default([]),
    sources: z.array(z.object({
      id: z.string(),
      title: z.string(),
      url: z.url(),
      accessedDate: z.string(),
    })).default([]),
  }).superRefine((article, ctx) => {
    const sourceIds = new Set(article.sources.map(source => source.id));
    article.sections.forEach((section, index) => {
      for (const sourceId of section.sourceIds ?? []) {
        if (!sourceIds.has(sourceId)) {
          ctx.addIssue({ code: 'custom', path: ['sections', index, 'sourceIds'], message: `Section references unknown research source: ${sourceId}` });
        }
      }
    });
  }),
});

export const collections = { pages, blog };
