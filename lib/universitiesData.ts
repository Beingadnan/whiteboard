/**
 * Single source of truth for university data.
 *
 * Previously this lived twice — once inline in app/universities/page.tsx and
 * again in app/universities/[id]/page.tsx — inside "use client" components.
 * That meant (a) the whole dataset shipped to the browser as JS, (b) the server
 * could not use it for metadata/schema/sitemaps, and (c) the two copies had
 * drifted apart (Amity was rated 4.8 on one page and 4.9 on the other, MUJ and
 * MIT pointed at different images, MIT had two different names).
 *
 * Divergences were reconciled in favour of the detail page, which carried the
 * richer record; the listing-only fields (reviewsCount, startingFee,
 * highlightPill, keyHighlights) are preserved here.
 *
 * NOTE ON `rating` / `reviewsCount`: these are UI marketing figures. They are
 * intentionally NOT emitted as AggregateRating schema — see lib/schema.ts.
 */

export interface UniversityCourse {
  name: string;
  duration: string;
  fullFee: string;
  discountFee: string;
}

export interface FeeTable {
  title: string;
  headers: string[];
  rows: Record<string, string>[];
}

export interface UniversityFaq {
  question: string;
  answer: string;
}

export interface University {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  /** Name used in the listing grid, where it differs from the canonical name. */
  listingName?: string;
  tagline: string;
  description: string;
  fullDescription: string;
  programs: string[];
  location: string;
  /** Marketing figure — never emitted as schema. */
  rating: number;
  /** Marketing figure — never emitted as schema. */
  reviewsCount: number;
  students: string;
  established: string;
  image: string;
  naacGrade: string;
  ugcApproved: boolean;
  highlightPill: string;
  startingFee: string;
  emiAvailable: boolean;
  keyHighlights: string[];
  accreditations: string[];
  keyFeatures: string[];
  courses: UniversityCourse[];
  benefits: string[];
  placementPartners: string[];
  faqs: UniversityFaq[];
  /** Present for 4 of 6 universities. */
  feeTables?: FeeTable[];
  /** Present only for Uttaranchal. */
  feeNote?: string;
  /** Present for 4 of 6 universities. */
  admissionProcess?: string[];
  /** Present for 4 of 6 universities. */
  programBenefits?: string[];
}

export const universities: University[] = [
  {
    id: 1,
    slug: "amity-university",
    name: "Amity University Online",
    shortName: "Amity",
    tagline: "India's #1 Ranked Online University by QS World Ranking",
    description:
      "Amity University Online provides UGC-accredited online degrees with globally recognized curriculum, international faculty, and strong industry placements across 300+ corporate partners.",
    fullDescription:
      "Amity University Online offers UGC-accredited online degrees, diplomas, and certifications in India, providing learners with a digitally advanced platform and globally recognized education designed to meet modern industry needs and support career growth.",
    programs: ["Online MBA", "Online MCA", "Online BBA", "Online BCA", "Online B.Com", "Online MA"],
    location: "Noida / Pan India",
    rating: 4.9,
    reviewsCount: 2450,
    students: "50,000+",
    established: "2005",
    image: "/university/amity-noida-campus.jpg",
    naacGrade: "NAAC A+",
    ugcApproved: true,
    highlightPill: "QS Top 3% Globally",
    startingFee: "₹16,500/Sem",
    emiAvailable: true,
    keyHighlights: [
      "First in India to receive UGC approval for online degrees",
      "WES recognized in USA & Canada for global mobility",
      "300+ Fortune 500 hiring partners & virtual job fairs",
      "Live interactive lectures with international faculty",
    ],
    accreditations: ["NAAC A+", "WES", "QS WUR", "NIRF Top", "AICTE", "AIU", "UGC DEB"],
    keyFeatures: [
      "Recognized by UGC, AIU, WES, and others, holding an A+ NAAC accreditation and ranked among top universities globally by NIRF and QS World Ranking",
      "Amity Online is placed within the top 3% globally by QS, with its online MBA ranked #1 in India and #37 worldwide",
      "Global exposure through renowned international faculty members and industry leaders from across the globe",
      "Programs at Amity University Online hold full credential accreditation from WES in both the US and Canada",
      "With over 300+ hiring partners, the university facilitates placements through exclusive virtual job fairs and mock interviews",
    ],
    feeTables: [
      {
        title: "Undergraduate (UG) – Fee Structure (INR)",
        headers: ["Program", "Retail Price", "One Time Fee", "Semester Fee", "Yearly Installment"],
        rows: [
          { Program: "BA (Bachelor of Arts)", "Retail Price": "₹99,000", "One Time Fee": "₹87,120", "Semester Fee": "₹16,500 x 6", "Yearly Installment": "₹31,350/yr" },
          { Program: "BA (Vernacular)", "Retail Price": "₹85,000", "One Time Fee": "₹85,000", "Semester Fee": "₹14,500 x 6", "Yearly Installment": "₹28,340/yr" },
          { Program: "BBA (Bachelor of Business Admin)", "Retail Price": "₹1,65,000", "One Time Fee": "₹1,45,200", "Semester Fee": "₹27,500 x 6", "Yearly Installment": "₹52,250/yr" },
          { Program: "BBA (HCLTech Data Analytics)", "Retail Price": "₹2,25,000", "One Time Fee": "₹1,98,000", "Semester Fee": "₹37,500 x 6", "Yearly Installment": "₹71,250/yr" },
          { Program: "B.Com (Bachelor of Commerce)", "Retail Price": "₹99,000", "One Time Fee": "₹87,120", "Semester Fee": "₹16,500 x 6", "Yearly Installment": "₹31,350/yr" },
          { Program: "B.Com (ACCA)", "Retail Price": "₹2,50,000", "One Time Fee": "₹2,20,000", "Semester Fee": "₹41,700 x 6", "Yearly Installment": "₹79,170/yr" },
          { Program: "BCA (Computer Applications)", "Retail Price": "₹1,50,000", "One Time Fee": "₹1,32,000", "Semester Fee": "₹25,000 x 6", "Yearly Installment": "₹47,500/yr" },
          { Program: "BCA (HCLTech / TCS iON)", "Retail Price": "₹2,25,000", "One Time Fee": "₹1,98,000", "Semester Fee": "₹37,500 x 6", "Yearly Installment": "₹71,250/yr" },
        ],
      },
      {
        title: "Postgraduate (PG) – Fee Structure (INR)",
        headers: ["Program", "Retail Price", "One Time Fee", "Semester Fee", "Specialization"],
        rows: [
          { Program: "Online MBA (General)", "Retail Price": "₹1,99,000", "One Time Fee": "₹1,83,080", "Semester Fee": "₹49,750 x 4", Specialization: "Marketing, Finance, HR, Ops" },
          { Program: "Online MBA (Dual Specialization)", "Retail Price": "₹2,99,000", "One Time Fee": "₹2,75,080", "Semester Fee": "₹74,750 x 4", Specialization: "Dual Core Choice" },
          { Program: "Online MBA (Immersion)", "Retail Price": "₹4,75,000", "One Time Fee": "₹4,37,000", "Semester Fee": "₹1,18,750 x 4", Specialization: "Global Campus Immersion" },
          { Program: "Online MCA (General)", "Retail Price": "₹1,70,000", "One Time Fee": "₹1,56,400", "Semester Fee": "₹42,500 x 4", Specialization: "Full Stack & Cloud" },
          { Program: "Online MCA (Data Science / AI)", "Retail Price": "₹2,50,000", "One Time Fee": "₹2,30,000", "Semester Fee": "₹62,500 x 4", Specialization: "AI, ML, Cybersecurity" },
          { Program: "Online M.Com (Fin & Acct)", "Retail Price": "₹1,20,000", "One Time Fee": "₹1,10,400", "Semester Fee": "₹30,000 x 4", Specialization: "Corporate Finance" },
          { Program: "Online MA (English / Sociology)", "Retail Price": "₹1,30,000", "One Time Fee": "₹1,19,600", "Semester Fee": "₹32,500 x 4", Specialization: "Humanities" },
        ],
      },
    ],
    courses: [
      { name: "Online MBA", duration: "2 years", fullFee: "₹1,99,000", discountFee: "Sem ₹49,750 / One-Time ₹1,83,080" },
      { name: "Online MBA (Dual Specialization)", duration: "2 years", fullFee: "₹2,99,000", discountFee: "Sem ₹74,750 / One-Time ₹2,75,080" },
      { name: "Online BBA", duration: "3 years", fullFee: "₹1,65,000", discountFee: "Sem ₹27,500 x 6" },
      { name: "Online MCA", duration: "2 years", fullFee: "₹1,70,000", discountFee: "Sem ₹42,500 x 4" },
      { name: "Online BCA", duration: "3 years", fullFee: "₹1,50,000", discountFee: "Sem ₹25,000 x 6" },
      { name: "Online B.Com", duration: "3 years", fullFee: "₹99,000", discountFee: "Sem ₹16,500 x 6" },
      { name: "Online M.Com", duration: "2 years", fullFee: "₹1,20,000", discountFee: "Sem ₹30,000 x 4" },
      { name: "Online BA", duration: "3 years", fullFee: "₹99,000", discountFee: "Sem ₹16,500 x 6" },
      { name: "Online MA", duration: "2 years", fullFee: "₹1,30,000", discountFee: "Sem ₹32,500 x 4" },
    ],
    admissionProcess: [
      "Step 1: Application Form - Click Apply Now and fill basic academic & personal details.",
      "Step 2: Document Verification - Upload 10th, 12th, or Graduation marksheets with government ID.",
      "Step 3: Fee Payment - Choose full payment discount or simple 0% interest semester installment.",
      "Step 4: Student Portal (LMS) Access - Receive student ID, portal login, and study materials immediately.",
    ],
    benefits: [
      "UGC-DEB entitled online degrees recognized worldwide for Govt jobs and overseas education",
      "Ranked #1 in India and #37 worldwide in QS World Online MBA rankings",
      "WES recognized in USA & Canada for smooth permanent residency and work visa evaluation",
      "300+ Corporate Hiring Partners with 100% placement and mock interview support",
      "Learn from top global faculty with live interactive doubt-clearing sessions",
    ],
    programBenefits: [
      "First in India to receive UGC approval for online programs",
      "Ranked among the top 3% of universities worldwide",
      "Dedicated student relationship managers for continuous guidance",
      "AI-enabled proctored online examinations from the comfort of home",
    ],
    placementPartners: ["Amazon", "Deloitte", "Tech Mahindra", "Wipro", "Infosys", "TCS", "Accenture", "Capgemini", "Cognizant", "HCL", "IBM", "Microsoft", "Oracle", "SAP", "L&T", "Reliance", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak"],
    faqs: [
      {
        question: "Is Amity Online degree valid for UPSC and government jobs?",
        answer:
          "Yes, absolutely. Amity Online is accredited by NAAC with an 'A+' grade and entitled by UGC-DEB. Its degrees have equal validity to traditional regular degrees for UPSC, SSC, banking, state PSCs, and overseas studies.",
      },
      {
        question: "How are exams conducted at Amity University Online?",
        answer:
          "All semester examinations are conducted 100% online through an AI-proctored secure portal. You can schedule and appear for exams from home with a computer and stable internet connection.",
      },
      {
        question: "Can I pay the tuition fee in monthly installments?",
        answer:
          "Yes! Amity Online offers easy semester payment plans as well as 0% interest No-Cost EMI options starting from as low as ₹3,500/month.",
      },
      {
        question: "Are live lectures recorded for later viewing?",
        answer:
          "Yes. All live sessions are recorded and archived in your Learning Management System (LMS) portal so you can watch them anytime, anywhere at your convenience.",
      },
    ],
  },
  {
    id: 2,
    slug: "manipal-university-jaipur",
    name: "Manipal University Jaipur",
    shortName: "MUJ",
    listingName: "Manipal University Jaipur",
    tagline: "NAAC A++ Accredited Excellence with Coursera Certifications",
    description:
      "Manipal University Jaipur Online offers world-class flexible learning with high-demand specializations, state-of-the-art LMS, and premier placement opportunities in top tech and management giants.",
    fullDescription:
      "Online Manipal University is a division of the prestigious Manipal University Jaipur (MUJ). UGC authorized and NAAC A++ accredited, it delivers career-focused online degrees with 13+ specializations and free Coursera access.",
    programs: ["Online MBA", "Online MCA", "Online BBA", "Online BCA", "Online B.Com", "Online M.Com"],
    location: "Jaipur, Rajasthan",
    rating: 4.8,
    reviewsCount: 1890,
    students: "25,000+",
    established: "2011",
    image: "/university/manipal_campus_premium.jpg",
    naacGrade: "NAAC A++",
    ugcApproved: true,
    highlightPill: "Top Ranked Tech & MBA",
    startingFee: "₹17,500/Sem",
    emiAvailable: true,
    keyHighlights: [
      "Prestigious NAAC A++ accreditation with high CGPA",
      "13+ In-demand MBA & MCA specializations",
      "Free access to Coursera certifications and Coursera for Campus",
      "Dedicated placement cell with mock interview bootcamps",
    ],
    accreditations: ["NAAC A++", "NIRF", "UGC DEB", "AICTE", "NBA", "WES", "THE WEEK", "QS-WUR"],
    keyFeatures: [
      "UGC-entitled state private university with highest NAAC A++ rating",
      "13 Career-Focused electives including Analytics, FinTech, and Digital Marketing",
      "Free access to Coursera for Campus certification programs",
      "Prestigious Manipal global alumni network of over 300,000 leaders",
    ],
    feeTables: [
      {
        title: "Manipal University Jaipur (MUJ Online) – Fee Structure (INR)",
        headers: ["Program", "Total Course Fee", "Semester Fee", "Duration"],
        rows: [
          { Program: "Online BCA", "Total Course Fee": "₹1,35,000", "Semester Fee": "₹22,500 x 6", Duration: "3 Years" },
          { Program: "Online BBA", "Total Course Fee": "₹1,35,000", "Semester Fee": "₹22,500 x 6", Duration: "3 Years" },
          { Program: "Online MBA", "Total Course Fee": "₹1,75,000", "Semester Fee": "₹43,750 x 4", Duration: "2 Years" },
          { Program: "Online B.Com", "Total Course Fee": "₹99,000", "Semester Fee": "₹16,500 x 6", Duration: "3 Years" },
          { Program: "Online MCA", "Total Course Fee": "₹1,58,000", "Semester Fee": "₹39,500 x 4", Duration: "2 Years" },
          { Program: "Online M.Com", "Total Course Fee": "₹1,08,000", "Semester Fee": "₹27,000 x 4", Duration: "2 Years" },
          { Program: "Online MA (J&MC)", "Total Course Fee": "₹1,40,000", "Semester Fee": "₹35,000 x 4", Duration: "2 Years" },
        ],
      },
    ],
    courses: [
      { name: "Online BCA", duration: "3 years", fullFee: "₹1,35,000", discountFee: "₹22,500/sem" },
      { name: "Online BBA", duration: "3 years", fullFee: "₹1,35,000", discountFee: "₹22,500/sem" },
      { name: "Online MBA", duration: "2 years", fullFee: "₹1,75,000", discountFee: "₹43,750/sem" },
      { name: "Online B.Com", duration: "3 years", fullFee: "₹99,000", discountFee: "₹16,500/sem" },
      { name: "Online MCA", duration: "2 years", fullFee: "₹1,58,000", discountFee: "₹39,500/sem" },
      { name: "Online M.Com", duration: "2 years", fullFee: "₹1,08,000", discountFee: "₹27,000/sem" },
      { name: "Online MA (J&MC)", duration: "2 years", fullFee: "₹1,40,000", discountFee: "₹35,000/sem" },
    ],
    admissionProcess: [
      "Select your preferred program and register online",
      "Upload required qualification certificates for eligibility check",
      "Pay application/semester fee securely with multiple EMI options",
      "Get access to learning platform, live webinar schedule, and Coursera bundle",
    ],
    benefits: [
      "Highest NAAC A++ accreditation ensuring unmatched degree value",
      "13 industry-aligned specializations tailored for modern business challenges",
      "Dedicated placement assistance with career readiness bootcamps",
      "Optional on-campus immersion to connect with faculty and fellow peers",
    ],
    programBenefits: ["NAAC A++ highest accredited", "WES & AICTE approved", "Award winning digital education platform"],
    placementPartners: ["Amazon", "Deloitte", "Tech Mahindra", "Wipro", "Infosys", "TCS", "Accenture", "Capgemini", "Cognizant", "HCL", "IBM", "Microsoft", "Oracle", "SAP", "L&T", "Reliance", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak"],
    faqs: [
      {
        question: "Does Online Manipal provide career support?",
        answer:
          "Yes, MUJ Online provides full placement assistance including resume building, mock interviews, career mentoring, and direct interview opportunities with over 300+ recruiters.",
      },
      {
        question: "Is Manipal Online MBA recognized by WES for abroad visas?",
        answer:
          "Yes, Manipal University Jaipur is approved by WES, ensuring seamless credential evaluation for higher studies or immigration in the US and Canada.",
      },
    ],
  },
  {
    id: 3,
    slug: "sikkim-manipal-university",
    name: "Sikkim Manipal University",
    shortName: "SMU",
    tagline: "Pioneer in Distance & Online Education Since 1995",
    description:
      "A pioneer in distance higher education with decades of excellence, offering UGC-DEB recognized online MBA, MCA, and graduate programs designed for working professionals.",
    fullDescription:
      "Established in 1995, Sikkim Manipal University (SMU) aims to strengthen education and skill development, especially in the Northeast. NAAC A+ accredited and UGC-entitled, SMU offers affordable online degree programs.",
    programs: ["Distance MBA", "Online MCA", "Distance BBA", "Online BCA", "Online B.Com"],
    location: "Gangtok, Sikkim",
    rating: 4.7,
    reviewsCount: 1620,
    students: "35,000+",
    established: "1995",
    image: "/university/sikkim-manipal-campus.jpg",
    naacGrade: "NAAC A+",
    ugcApproved: true,
    highlightPill: "Most Affordable & Trusted",
    startingFee: "₹12,500/Sem",
    emiAvailable: true,
    keyHighlights: [
      "Over 28 years of academic excellence and trusted alumni network",
      "UGC and AICTE recognized programs valid globally and for Govt jobs",
      "Cost-effective fee structure with simple no-cost EMI options",
      "Robust alumni network of 5,00,000+ professionals worldwide",
    ],
    accreditations: ["UGC DEB", "NIRF", "NAAC A+", "AICTE", "AIU", "THE WEEK", "QS-WUR"],
    keyFeatures: [
      "Established in 1995 in partnership with the Manipal Pai Foundation",
      "Over 28 years of trusted academic excellence",
      "5,00,000+ alumni network working across global organizations",
      "Ranked 51st among India's Best Multidisciplinary Universities",
    ],
    feeTables: [
      {
        title: "Sikkim Manipal University – Fee Structure (INR)",
        headers: ["Program", "Semester Fee", "Annual Fee", "Total Program Fee"],
        rows: [
          { Program: "Online BA", "Semester Fee": "₹12,500", "Annual Fee": "₹25,000", "Total Program Fee": "₹75,000" },
          { Program: "Online B.Com", "Semester Fee": "₹12,500", "Annual Fee": "₹25,000", "Total Program Fee": "₹75,000" },
          { Program: "Online MA (English / Sociology)", "Semester Fee": "₹18,750", "Annual Fee": "₹37,500", "Total Program Fee": "₹75,000" },
          { Program: "Online MBA", "Semester Fee": "₹27,500", "Annual Fee": "₹55,000", "Total Program Fee": "₹1,10,000" },
          { Program: "Online MCA", "Semester Fee": "₹24,500", "Annual Fee": "₹49,000", "Total Program Fee": "₹98,000" },
        ],
      },
    ],
    courses: [
      { name: "Online BA", duration: "3 years", fullFee: "₹75,000", discountFee: "Sem ₹12,500" },
      { name: "Online B.Com", duration: "3 years", fullFee: "₹75,000", discountFee: "Sem ₹12,500" },
      { name: "Online MA", duration: "2 years", fullFee: "₹75,000", discountFee: "Sem ₹18,750" },
      { name: "Online MBA", duration: "2 years", fullFee: "₹1,10,000", discountFee: "Sem ₹27,500" },
      { name: "Online MCA", duration: "2 years", fullFee: "₹98,000", discountFee: "Sem ₹24,500" },
    ],
    admissionProcess: [
      "Choose your degree program and check eligibility",
      "Fill the online registration form and upload clear scanned certificates",
      "Complete fee verification and secure your seat",
      "Receive LMS login credentials with 24/7 student support",
    ],
    benefits: [
      "Decades of trusted legacy with high employer recognition",
      "Accredited by UGC, AICTE, AIU and NAAC with A+ grade",
      "Affordable fee structure with straightforward installment plans",
      "Comprehensive digital learning platform with access from phone or PC",
    ],
    programBenefits: ["Approved by UGC DEB", "Recognized by NIRF and AIU", "Decades of academic legacy"],
    placementPartners: ["Amazon", "Deloitte", "Tech Mahindra", "Wipro", "Infosys", "TCS", "Accenture", "Capgemini", "Cognizant", "HCL", "IBM", "Reliance", "HDFC Bank", "ICICI Bank"],
    faqs: [
      {
        question: "Is SMU online degree recognized for employment?",
        answer:
          "Yes, Sikkim Manipal University degrees are recognized by UGC, AICTE, and AIU, making them fully accepted for private corporate jobs as well as government examinations.",
      },
      {
        question: "Do I need to visit the campus for exams?",
        answer: "No, exams and academic sessions are conducted completely online, making it ideal for working professionals.",
      },
    ],
  },
  {
    id: 4,
    slug: "uttaranchal-university",
    name: "Uttaranchal University",
    shortName: "Uttaranchal",
    listingName: "Uttaranchal University",
    tagline: "Premier NAAC A+ Accredited University with High ROI",
    description:
      "Recognized with NAAC A+ accreditation, Uttaranchal University Online delivers modern curriculum, industry-oriented project work, and flexible weekend exam schedules.",
    fullDescription:
      "Established in 2013, Uttaranchal University, located in Dehradun, Uttarakhand, is recognized by NAAC as an esteemed institution offering quality higher education through affordable online programs.",
    programs: ["Online MBA", "Online MCA", "Online BBA", "Online BCA", "Online BA"],
    location: "Dehradun, Uttarakhand",
    rating: 4.7,
    reviewsCount: 1150,
    students: "15,000+",
    established: "2013",
    image: "/university/uttaranchal_campus_premium.jpg",
    naacGrade: "NAAC A+",
    ugcApproved: true,
    highlightPill: "High Return on Investment",
    startingFee: "₹10,200/Sem",
    emiAvailable: true,
    keyHighlights: [
      "NAAC A+ Accredited institution recognized by UGC & AICTE",
      "Affordable semester fee plans starting from ₹10,200",
      "Career services department assisting with resume and interviews",
      "Complete digital library with access to thousands of e-journals",
    ],
    accreditations: ["UGC", "AICTE", "NAAC A+", "AIU", "WES", "ISO 9001", "UNAI", "ASSOCHAM"],
    keyFeatures: [
      "NAAC A+ Accredited premier university in Dehradun, Uttarakhand",
      "Online degrees officially recognized by UGC & AICTE for govt & corporate jobs",
      "Pocket-friendly fee structure with semester fees starting from ₹10,200",
      "Comprehensive LMS with high-quality recorded lectures and e-books",
    ],
    feeTables: [
      {
        title: "Uttaranchal University Online – Fee Structure (INR)",
        headers: ["Course", "Total Fee", "Semester Fee", "Annual Fee", "One Time Special"],
        rows: [
          { Course: "Online BA", "Total Fee": "₹72,000", "Semester Fee": "₹10,200", "Annual Fee": "₹18,400", "One Time Special": "₹55,200" },
          { Course: "Online BBA", "Total Fee": "₹1,20,000", "Semester Fee": "₹17,000", "Annual Fee": "₹32,000", "One Time Special": "₹96,000" },
          { Course: "Online BCA", "Total Fee": "₹1,20,000", "Semester Fee": "₹17,000", "Annual Fee": "₹32,000", "One Time Special": "₹96,000" },
          { Course: "Online MBA", "Total Fee": "₹1,40,000", "Semester Fee": "₹24,500", "Annual Fee": "₹47,000", "One Time Special": "₹94,000" },
          { Course: "Online MCA", "Total Fee": "₹1,20,000", "Semester Fee": "₹24,000", "Annual Fee": "₹46,000", "One Time Special": "₹92,000" },
        ],
      },
    ],
    feeNote: "Exam Fee: ₹2,500 per semester",
    courses: [
      { name: "Online BA", duration: "3 years", fullFee: "₹72,000", discountFee: "Sem ₹10,200 / One-Time ₹55,200" },
      { name: "Online BBA", duration: "3 years", fullFee: "₹1,20,000", discountFee: "Sem ₹17,000 / One-Time ₹96,000" },
      { name: "Online BCA", duration: "3 years", fullFee: "₹1,20,000", discountFee: "Sem ₹17,000 / One-Time ₹96,000" },
      { name: "Online MBA", duration: "2 years", fullFee: "₹1,40,000", discountFee: "Sem ₹24,500 / One-Time ₹94,000" },
      { name: "Online MCA", duration: "2 years", fullFee: "₹1,20,000", discountFee: "Sem ₹24,000 / One-Time ₹92,000" },
    ],
    admissionProcess: [
      "Select your course and complete digital registration on the portal",
      "Verify contact information and mobile OTP",
      "Submit academic credentials and identification documents",
      "Pay the initial semester fee or apply for 0% interest EMI",
      "Receive your student registration number and start learning",
    ],
    benefits: [
      "UGC and AICTE recognized online degree programs",
      "NAAC A+ Accredited University with high academic standards",
      "Most affordable fee structure in northern India",
      "Career services department providing resume building and interview prep",
    ],
    programBenefits: ["UGC-recognized state private university", "NAAC A+ Accredited", "AICTE Approved online programs"],
    placementPartners: ["Amazon", "Deloitte", "Tech Mahindra", "Wipro", "Infosys", "TCS", "Accenture", "Capgemini", "Cognizant", "HCL", "IBM"],
    faqs: [
      {
        question: "What are the advantages of Uttaranchal University Online?",
        answer:
          "Uttaranchal University offers UGC and AICTE recognized programs with NAAC A+ accreditation at an extremely competitive cost, making quality education accessible to all.",
      },
      {
        question: "Is Online MBA at Uttaranchal University good for career growth?",
        answer:
          "Yes, the 2-year Online MBA is AICTE approved, covers industry-relevant management fundamentals, and connects students with corporate placement opportunities across IT, BFSI, and FMCG sectors.",
      },
    ],
  },
  {
    id: 5,
    slug: "mit-university",
    name: "MIT University (MIT)",
    shortName: "MIT",
    listingName: "MIT University (MIT Pune / MIT)",
    tagline: "Excellence in Engineering, Tech & Applied Management",
    description:
      "Prestigious institution renowned for technical innovation, practical project based learning, and deep corporate integrations across leading manufacturing and tech sectors.",
    fullDescription:
      "MIT University is a prestigious institution known for excellence in engineering and technology education with strong industry connections.",
    programs: ["Executive MBA", "B.Tech / Technology", "MCA", "Applied Management"],
    location: "Pune / Chennai",
    rating: 4.9,
    reviewsCount: 1420,
    students: "18,000+",
    established: "1983",
    image: "/university/MITUniversity.jpeg",
    naacGrade: "NAAC A+",
    ugcApproved: true,
    highlightPill: "Top Engineering & Leadership",
    startingFee: "₹24,000/Sem",
    emiAvailable: true,
    keyHighlights: [
      "Renowned academic legacy with state-of-the-art tech curriculum",
      "Collaborations with multinational corporations for live capstones",
      "Active incubation center and entrepreneurship mentorship",
      "High average placement packages in top tech firms",
    ],
    accreditations: ["NAAC A+", "UGC", "AICTE", "NBA", "AIU"],
    keyFeatures: [
      "Prestigious technical legacy with high industry recognition",
      "Excellence in applied engineering, IT, and management",
      "High average placement packages in top tech firms",
      "Industry-mentored capstone projects and internships",
    ],
    courses: [
      { name: "Online MBA", duration: "2 years", fullFee: "₹1,18,000", discountFee: "₹88,500 Special" },
      { name: "Executive MCA", duration: "2 years", fullFee: "₹1,45,000", discountFee: "₹36,250/sem" },
    ],
    benefits: [
      "Robust corporate network across top tech and manufacturing organizations",
      "Curriculum designed by premier academic and industry veterans",
      "Hands-on practical assessments with real-world case studies",
    ],
    placementPartners: ["Tech Mahindra", "Wipro", "Infosys", "Tata Motors", "Capgemini", "Cognizant"],
    faqs: [
      {
        question: "What programs are offered by MIT University?",
        answer:
          "MIT University offers recognized programs across Management (Online MBA), Computer Applications (MCA), and specialized technical fields.",
      },
    ],
  },
  {
    id: 6,
    slug: "mangalayatan-university",
    name: "Mangalayatan University",
    shortName: "Mangalayatan",
    tagline: "Empowering Futures with Student-Centric Accessible Education",
    description:
      "A progressive UGC-approved university offering student-friendly degree programs with holistic career guidance, affordable fee structure, and accessible digital learning.",
    fullDescription:
      "Mangalayatan University is a progressive university offering diverse programs with focus on holistic development. The university is UGC recognized.",
    programs: ["Online MBA", "Online MCA", "Online BBA", "Online BCA", "Online BA", "Online B.Com"],
    location: "Aligarh, Uttar Pradesh",
    rating: 4.6,
    reviewsCount: 980,
    students: "12,000+",
    established: "2006",
    image: "/university/MangalayatanUniversity.png",
    naacGrade: "NAAC A+",
    ugcApproved: true,
    highlightPill: "Flexible & Student Centric",
    startingFee: "₹9,500/Sem",
    emiAvailable: true,
    keyHighlights: [
      "UGC-DEB and AICTE approved programs with degree equivalence",
      "Tailored for working individuals, housewives, and remote learners",
      "Easy online examination portal with flexible slots",
      "Dedicated student relationship managers for end-to-end guidance",
    ],
    accreditations: ["UGC DEB", "NAAC A+", "AICTE", "AIU"],
    keyFeatures: [
      "UGC recognized programs valid for all state and central govt exams",
      "Designed specifically for working individuals and remote learners",
      "Affordable annual fee structure with simple installment schedules",
      "Flexible online examination slots",
    ],
    courses: [
      { name: "Online B.Com", duration: "3 years", fullFee: "₹1,20,000", discountFee: "₹40,000/year" },
      { name: "Online M.Com", duration: "2 years", fullFee: "₹60,000", discountFee: "₹30,000/year" },
      { name: "Online BBA", duration: "3 years", fullFee: "₹2,25,000", discountFee: "₹75,000/year" },
      { name: "Online MBA", duration: "2 years", fullFee: "₹2,70,000", discountFee: "₹1,35,000/year" },
    ],
    benefits: [
      "UGC-DEB recognized degree programs",
      "Focus on holistic career enhancement",
      "Accessible study material and live doubt resolution",
    ],
    placementPartners: ["Wipro", "Infosys", "TCS", "ICICI Bank", "HDFC Bank"],
    faqs: [
      {
        question: "Is Mangalayatan University UGC Recognized?",
        answer:
          "Yes, Mangalayatan University is fully recognized by the University Grants Commission (UGC) and Distance Education Bureau (DEB).",
      },
    ],
  },
];

/** Resolve by slug, legacy `<slug>-online` form, or numeric id. */
export function getUniversityBySlug(idOrSlug: string): University | undefined {
  const clean = (idOrSlug || "").toLowerCase().trim();
  const withoutOnline = clean.replace(/-online$/, "");
  const numId = parseInt(clean, 10);
  return universities.find(
    (u) =>
      u.slug === clean ||
      u.slug === withoutOnline ||
      `${u.slug}-online` === clean ||
      (!Number.isNaN(numId) && u.id === numId)
  );
}

export const universitySlugs = universities.map((u) => u.slug);
