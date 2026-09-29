/**
 * Page singletons, seeded word-for-word from the pages as they were hand-coded.
 * `_key`s are added by the builder.
 */

const card = (icon: string, title: string, text: string) => ({ _type: "iconCard", icon, title, text });
const faq = (question: string, answer: string) => ({ _type: "faq", question, answer });
const cta = (label: string, href: string) => ({ _type: "cta", label, href });
const stat = (value: string, label: string) => ({ _type: "stat", value, label });
const header = (heading: string, intro?: string, eyebrow?: string) => ({ _type: "sectionHeader", eyebrow, heading, intro });
const form = (heading: string, subheading: string, submitLabel: string) => ({ _type: "formBlock", heading, subheading, submitLabel });

export const pageSeeds: Record<string, Record<string, unknown>> = {
  homePage: {
    hero: {
      _type: "hero",
      badge: "Admissions open for {year}",
      heading: "Compare India’s top",
      headingHighlight: "UGC-approved online degrees",
      intro:
        "Online MBA, MCA, BBA and more from {universityCount} UGC-DEB entitled universities — with published fees, accreditation and eligibility side by side. Counselling is free: we’re paid by the universities, never by you.",
      bullets: ["100% online classes & exams", "0% interest EMI available", "Degrees valid for government jobs"],
      primaryCta: cta("Compare universities", "/universities"),
      secondaryCta: cta("Browse degrees", "/courses"),
      whatsappLabel: "Ask on WhatsApp",
      whatsappMessage: "Hi, I'd like help choosing an online degree.",
      stats: [
        stat("{universityCount}", "Universities"),
        stat("{degreeCount}", "Degree programmes"),
        stat("{studentsHelped}", "Students advised"),
        stat("₹0", "Cost to you"),
      ],
      form: form(
        "Get a free shortlist",
        "Tell us your goal — we'll send matching programmes and fees on WhatsApp.",
        "Get my shortlist"
      ),
    },
    universities: {
      _type: "listingSection",
      header: header("Where most students start", "The universities most of our students choose. All are UGC-DEB entitled.", "Partner universities"),
      linkLabel: "See all {universityCount} universities →",
      limit: 3,
    },
    degrees: {
      _type: "listingSection",
      header: header("Popular degree programmes", "Each page compares every university offering that degree.", "Degrees"),
      linkLabel: "All {degreeCount} degrees →",
      limit: 4,
    },
    whyOnline: {
      _type: "cardsSection",
      header: header(
        "An online degree is not a lesser degree",
        "Provided the university is UGC-DEB entitled, the qualification you earn is the same one awarded on campus — at a fraction of the cost, without leaving your job.",
        "Why online"
      ),
      cards: [
        card("💰", "Lower total cost", "No hostel fees, no relocation, no daily commute — and tuition is typically well below the on-campus equivalent, with EMI available."),
        card("💼", "Keep earning while you study", "Weekend live sessions and recorded lectures are built around a full-time job, so you don't trade income for a qualification."),
        card("🏛️", "The same degree validity", "A UGC-DEB entitled online degree carries identical standing to an on-campus one for employment, government exams and further study."),
      ],
    },
    budgetCallout: {
      enabled: true,
      heading: "Working to a budget? Start with {university}",
      text: "At {fee} total it has the lowest published Online MBA fee here, and it is {naac} and UGC-DEB entitled — so the degree carries the same standing as far more expensive options.",
      buttonLabel: "See {shortName} fees",
    },
    faq: {
      _type: "faqSection",
      eyebrow: "Answers",
      heading: "Frequently asked questions",
      faqs: [
        faq("Are online degrees from these universities valid for government and MNC jobs?", "Yes. Under UGC-DEB rules, online degrees from entitled universities hold the same status as regular on-campus degrees for Central and State government exams (UPSC, SSC, banking), higher study, and corporate hiring."),
        faq("Does SuccessMentorix charge students for counselling or admission support?", "No. Counselling, university fee comparison, scholarship assistance and admission processing are free for students. We are authorised admission partners and are paid by the universities on enrolment."),
        faq("How do online classes and exams work?", "Lectures are delivered live, usually at weekends, and recorded to your LMS for self-paced viewing. Semester examinations are conducted online through AI-proctored software, which you can sit from home."),
        faq("Can I pay my degree fee in monthly installments?", "Yes. Every partner university offers semester installment plans, and most offer 0% interest no-cost EMI. Paying the full fee upfront usually attracts a discount."),
        faq("How do I know a university is genuinely approved?", "Check that it is UGC-DEB entitled for online mode specifically — not simply 'UGC recognised' for on-campus programmes. Each university page here lists its accreditations, and you can verify them on the UGC DEB public list."),
      ],
    },
    autoCheapestMbaFaq: true,
    sideCta: {
      _type: "ctaSection",
      heading: "Still weighing options?",
      text: "A counsellor will go through eligibility, fees and timing with you — free, with no obligation to apply.",
      button: cta("Book free counselling", "/career-counselling"),
    },
  },

  aboutPage: {
    hero: {
      _type: "hero",
      heading: "Bridging ambition and accredited universities",
      intro:
        "{siteName} is an admission discovery service for online and distance higher education. We help students and working professionals compare UGC-DEB entitled degrees across {universityCount} universities and enrol in the one that actually fits — with free counselling throughout.",
      primaryCta: cta("Explore universities", "/universities"),
      secondaryCta: cta("Browse degrees", "/courses"),
    },
    story: {
      _type: "textSection",
      header: header("Transforming how Indians choose a degree"),
      paragraphs: [
        "Choosing a degree online is a pivotal decision made badly by most portals. Students face inconsistent fee information, unclear accreditation claims and admission funnels designed to convert rather than advise.",
        "We simplify that: career profiling, side-by-side fee comparison, 0% EMI options and complete application support for India’s UGC-DEB entitled universities. Every fee on this site is the published figure, and every accreditation badge is one the university actually holds.",
      ],
      quote: "Democratising access to prestigious higher education for everyone, everywhere.",
      stats: [
        stat("{foundingYear}", "Founded"),
        stat("{universityCount}", "Universities"),
        stat("{studentsHelped}", "Students advised"),
        stat("₹0", "Cost to students"),
      ],
    },
    values: {
      _type: "cardsSection",
      header: header("How we work"),
      cards: [
        card("🎯", "Student-first, and paid accordingly", "We're paid by universities on enrolment, never by students. That's why counselling, fee comparison and application support cost you nothing — and why we'll tell you when a cheaper university is the better fit."),
        card("🏛️", "Accredited institutions only", "We work exclusively with universities that are UGC-DEB entitled for online mode and hold NAAC accreditation. If a degree wouldn't be accepted for a government job or further study, we won't place you in it."),
        card("💳", "Fees shown in full", "Published total fee, semester fee and EMI on every programme page — before you speak to anyone. No hidden processing charges."),
        card("🧭", "Guidance past enrolment", "Document verification, LMS access, exam scheduling and re-registration questions don't stop after admission, so neither do we."),
      ],
    },
    team: {
      _type: "cardsSection",
      header: header("Who you’ll deal with", "The functions that handle your application, from first call to final semester."),
      cards: [
        card("🏛️", "Academic advisory", "Curriculum and accreditation specialists who verify that a programme is entitled for the mode it's sold in."),
        card("🎓", "Student counsellors", "Advisors who take you through course fit, eligibility and fee planning one-to-one."),
        card("💼", "Placement liaison", "The team that connects students to university career services and hiring partners."),
        card("💻", "Student support", "Help with document processing, portal verification and online exam access."),
      ],
    },
    cta: {
      _type: "ctaSection",
      heading: "Start with a conversation, not a form",
      text: "Tell us what you want your degree to do for you. We’ll shortlist the universities that fit — and say so if none of them do.",
      form: form("Free counselling", "No charge, no obligation.", "Request a callback"),
    },
  },

  contactPage: {
    hero: {
      _type: "hero",
      heading: "Talk to an admission counsellor",
      whatsappMessage: "Hi, I'd like admission guidance.",
      intro:
        "Questions about eligibility, accreditation, or semester fee installments? Reach us on any channel below. Counselling is free — we’re paid by the universities, never by students.",
    },
    channels: {
      callTitle: "Call our advisors",
      whatsappTitle: "WhatsApp",
      whatsappNote: "Fastest way to get fee sheets",
      emailTitle: "Email",
      emailNote: "Replies within one working day",
      officeTitle: "Our offices",
      hoursNote: "Sunday appointments on request.",
    },
    map: { heading: "Visit our {office}", linkLabel: "Open in Google Maps →" },
    form: form("Send us your question", "We'll call you back, usually within 15 minutes during working hours.", "Request a callback"),
    faq: {
      _type: "faqSection",
      heading: "Admission counselling — frequently asked questions",
      faqs: [
        faq("How soon will I receive a call from an admission counsellor?", "Our advisors usually call back within 15 minutes during working hours (10:00 AM to 7:00 PM IST, Monday to Saturday). Enquiries sent outside those hours are answered the next working morning."),
        faq("Can I get a detailed brochure with semester-by-semester fees?", "Yes. Mention your preferred university and degree in the form and we'll send the complete curriculum, semester fee breakdown and EMI options to your WhatsApp."),
        faq("Are the consultation and admission services really free?", "Yes. We are authorised admission partners with the universities and are paid by them. We do not charge students any counselling or processing fee."),
        faq("Which universities can you help me apply to?", "Amity University Online, Manipal University Jaipur, Sikkim Manipal University and Uttaranchal University — all UGC-DEB entitled for online mode."),
      ],
    },
  },

  careerCounsellingPage: {
    hero: {
      _type: "hero",
      badge: "✓ Free for students",
      heading: "Free career counselling",
      intro:
        "Talk to a counsellor before you pick a degree. We’ll go through eligibility, accreditation, published fees and how the programme fits around your job — and tell you honestly if none of them suit you.",
      primaryCta: cta("Book a free session", "#book"),
      whatsappLabel: "Chat on WhatsApp",
      whatsappMessage: "Hi, I'd like a free career counselling session.",
      form: form("Book your free session", "Tell us a little, and a counsellor will call you back.", "Book free counselling"),
    },
    help: {
      _type: "cardsSection",
      header: header("What we’ll work through with you"),
      cards: [
        card("🎯", "Which degree actually fits", "An MBA is not automatically the answer. We start from the role you want and work backwards to the qualification that gets you there."),
        card("🏛️", "Whether the degree will be accepted", "UGC-DEB entitlement, NAAC grade, AICTE approval and WES recognition each decide something different. We check them against your plans, including government exams and study abroad."),
        card("💳", "What it really costs", "Total fee, semester fee, one-time-payment discounts and EMI, compared across universities before you commit to anything."),
        card("📅", "Whether you can sustain it", "Live class timings, recorded lecture access and online exam scheduling, matched against your working week."),
      ],
    },
    steps: {
      _type: "stepsSection",
      header: header("How it works"),
      steps: [
        "Share your background, working hours and what you want the degree to change.",
        "A counsellor calls you back — usually within 15 minutes during working hours.",
        "We shortlist programmes that fit your eligibility, budget and schedule.",
        "You compare published fees and EMI options side by side, with no pressure.",
        "If you choose to apply, we handle documentation and the university application.",
      ],
    },
    browse: {
      _type: "listingSection",
      header: header(
        "Or start browsing yourself",
        "Every fee and accreditation on this site is published up front, so you can do your own comparison before you talk to anyone."
      ),
      limit: 4,
    },
    faq: {
      _type: "faqSection",
      heading: "Counselling — frequently asked questions",
      faqs: [
        faq("Is career counselling really free?", "Yes. We are authorised admission partners and are paid by the universities when a student enrols. Students pay us nothing for counselling, comparison or application support."),
        faq("What happens on the counselling call?", "The counsellor asks about your qualifications, current work, budget and what you want the degree to do for you, then shortlists programmes that match. You get the published fee structure and eligibility criteria for each, in writing on WhatsApp."),
        faq("Will you push me toward the most expensive university?", "No. Several of the most affordable programmes on this site — Sikkim Manipal and Uttaranchal in particular — are the right answer for many students, and we say so. The comparison tables show published fees precisely so you can check our advice."),
        faq("I'm working full time. Can I manage an online degree?", "Most students on these programmes are working professionals. Live sessions are usually at weekends and all lectures are recorded for later viewing; examinations are conducted online with flexible scheduling."),
        faq("How quickly can I start?", "Admissions run in cycles through the year. Once your documents are ready, an application typically takes a few days to process, and LMS access follows fee confirmation. A counsellor can tell you the current intake dates for your chosen university."),
      ],
    },
  },

  collaboratePage: {
    hero: {
      _type: "hero",
      badge: "B2B partner programme",
      heading: "Partner with us",
      intro:
        "If you already advise students, add a portfolio of UGC-DEB entitled online degrees from {universityCount} universities — with the systems, collateral and support to place them properly. No joining fee.",
      primaryCta: cta("Apply to partner", "#apply"),
      whatsappLabel: "Ask on WhatsApp",
      whatsappMessage: "Hi, I'd like to know more about the partner programme.",
    },
    benefits: {
      _type: "cardsSection",
      header: header("What partners get"),
      cards: [
        card("💰", "Transparent commission payouts", "Competitive, on-time payouts for every verified admission, with real-time tracking in the partner portal."),
        card("📊", "Partner CRM & lead tracking", "Track lead status, documentation and payouts live, so you always know where each application stands."),
        card("🏛️", "{universityCount} UGC-DEB entitled universities", "Offer NAAC A+ and A++ programmes from Amity, Manipal Jaipur, Sikkim Manipal and Uttaranchal."),
        card("🚀", "Marketing collateral", "Digital brochures, fee comparison sheets, social media creatives and campaign-ready landing pages."),
        card("🤝", "Dedicated account manager", "Direct access to a senior relationship manager to expedite application processing and counselling."),
        card("💳", "Student EMI support", "Close more admissions with 0% interest no-cost EMI options and semester installment plans for students."),
      ],
    },
    universities: {
      _type: "listingSection",
      header: header("The universities you’ll represent", "Every one is UGC-DEB entitled for online mode."),
    },
    steps: {
      _type: "stepsSection",
      header: header("How onboarding works"),
      steps: [
        "Submit the partner application form with your business details.",
        "Our partnership team reviews and calls you, usually within one working day.",
        "Sign the partner agreement and receive your portal credentials.",
        "Get onboarded with collateral, fee sheets and your account manager.",
        "Start submitting student applications and tracking payouts.",
      ],
    },
    faq: {
      _type: "faqSection",
      heading: "Partner programme FAQs",
      faqs: [
        faq("Who can become an admission partner?", "Education consultants, coaching institutes, training centres, career counsellors and individual advisors with access to students seeking higher education. You need a legitimate business presence and the ability to counsel students honestly."),
        faq("Is there a joining fee?", "No. There is no fee to join the partner programme. You earn on verified admissions."),
        faq("Which programmes can I offer?", "All UGC-DEB entitled online degrees from our {universityCount} partner universities — MBA, MCA, BBA, BCA, B.Com, M.Com, BA and MA, across management, technology, commerce and humanities."),
        faq("How are payouts calculated and released?", "Payouts are tied to verified admissions and confirmed fee payment by the student. Rates and the payout cycle are set out in the partner agreement, and every transaction is visible in the partner portal."),
        faq("Do you provide training and support?", "Yes. Partners receive onboarding on programme details, fee structures and eligibility, plus continuing support from a dedicated account manager."),
      ],
    },
  },

  coursesPage: {
    hero: {
      _type: "hero",
      heading: "Online degree courses in India",
      intro:
        "{degreeCount} UGC-DEB entitled degrees, offered across {universityCount} universities. Start with the degree, then compare which university offers it best — on published fee, curriculum and accreditation.",
    },
    degrees: {
      _type: "listingSection",
      header: header("Choose your online degree", "Each degree page compares every university offering it, with fees side by side."),
    },
    allProgrammes: {
      _type: "listingSection",
      header: header("All {programmeCount} online degree programmes & fees", "Every degree-and-university combination we handle admissions for."),
    },
    faq: {
      _type: "faqSection",
      heading: "Online degree courses — frequently asked questions",
      faqs: [
        faq("Which online degree should I choose?", "Match the degree to the role you want. An MBA suits management and leadership tracks; MCA and BCA suit software, cloud and data roles; B.Com and M.Com suit finance, accounting and audit; BA and MA suit civil services preparation, teaching and communications. Every programme listed here is UGC-DEB entitled, so the difference is subject fit rather than validity."),
        faq("Is an online degree treated the same as a regular degree?", "Yes, provided the university is UGC-DEB entitled for online or distance mode. Under UGC rules the degree carries the same status as an on-campus degree for government recruitment, higher study and private employment."),
        faq("How long do these programmes take?", "Undergraduate programmes (BBA, BCA, B.Com, BA) run three years across six semesters. Postgraduate programmes (MBA, MCA, M.Com, MA) run two years across four semesters."),
        faq("What are the minimum eligibility requirements?", "Undergraduate programmes require a 10+2 pass from a recognised board. Postgraduate programmes require a bachelor's degree, typically with at least 50% marks (45% for reserved categories). Some technical programmes expect mathematics at 10+2 level."),
        faq("Can I pay the fee in installments?", "Yes. Every university here offers semester-wise payment, and most offer 0% interest no-cost EMI. Paying the full fee upfront usually attracts a discount, which is shown on each university page."),
      ],
    },
    form: form("Which degree fits your goal?", "Tell us where you want to be in three years. Free, no obligation.", "Get a recommendation"),
  },

  universitiesPage: {
    hero: {
      _type: "hero",
      heading: "Top online universities in India",
      intro:
        "{universityCount} UGC-DEB entitled universities, compared on the things that actually decide the outcome: accreditation, published fees, programmes offered and how admission works. {siteName} counselling is free — we are paid by the universities, never by students.",
    },
    table: {
      _type: "listingSection",
      header: header("Compare at a glance", "Starting fee is the lowest published semester fee across that university’s programmes."),
    },
    cards: { _type: "listingSection", header: header("Every university in detail") },
    glossary: {
      _type: "cardsSection",
      header: header(
        "What the accreditations mean",
        "These are the credentials that decide whether your degree is accepted for government jobs, further study, or work abroad. Check them before you check the fee."
      ),
      cards: [
        card("", "UGC-DEB", "Distance Education Bureau entitlement — required for a valid online degree."),
        card("", "NAAC A+ / A++", "National assessment grade reflecting institutional quality."),
        card("", "AICTE", "Approval for technical and management programmes."),
        card("", "AIU", "Association of Indian Universities — degree equivalence."),
        card("", "WES", "Credential evaluation accepted in the USA and Canada."),
        card("", "NIRF", "Government of India national institutional ranking framework."),
      ],
    },
    faq: {
      _type: "faqSection",
      heading: "Frequently asked questions",
      faqs: [
        faq("Are online degrees valid for government and private sector jobs?", "Yes. As per UGC notification, online degrees awarded by UGC-DEB recognised universities hold equal value and validity to on-campus degrees for Central and State government jobs, higher studies, and corporate hiring."),
        faq("How are examinations conducted in online universities?", "Examinations are conducted online through AI-proctored secure examination portals. You can take exams from home, with flexible scheduling options including weekends."),
        faq("Can I pay the fees in monthly installments or via EMI?", "Yes. All partner universities provide semester payment plans and 0% interest no-cost EMI options through leading banking partners."),
        faq("Do online universities provide placement assistance?", "Yes. Universities such as Amity, Manipal Jaipur and Sikkim Manipal offer career services including resume support, virtual job fairs, mock interviews and access to hiring partners."),
        faq("Which accreditation should I check before enrolling?", "Check that the university is UGC-entitled for online or distance mode (UGC-DEB), and look at its NAAC grade. AICTE approval matters for technical and management programmes, and WES recognition matters if you plan to work or study abroad."),
      ],
    },
    form: form("Not sure which university?", "Tell us your goal and budget — we'll shortlist the right fit, free.", "Get a free shortlist"),
  },
};
