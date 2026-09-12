/** DEMO content — fictional partners and placeholder resources. */

export type Benefit = {
  category: "Food" | "Fashion" | "Stationery" | "Lifestyle" | "Shopping";
  partner: string;
  offer: string;
  detail: string;
  code: string;
};

export const BENEFITS: Benefit[] = [
  {
    category: "Food",
    partner: "Brew & Beaker",
    offer: "15% off",
    detail: "On every coffee and study-hour combo, weekdays until 7 pm.",
    code: "CPNK-BREW15",
  },
  {
    category: "Food",
    partner: "Tandoor Lane",
    offer: "Free dessert",
    detail: "With any main course on orders above ₹399.",
    code: "CPNK-TLANE",
  },
  {
    category: "Fashion",
    partner: "North Thread",
    offer: "20% off",
    detail: "Full-price apparel, in-store on presenting your CPNK ID.",
    code: "CPNK-NTHREAD",
  },
  {
    category: "Fashion",
    partner: "Sole Theory",
    offer: "10% off",
    detail: "Sneakers and everyday footwear, excludes limited drops.",
    code: "CPNK-SOLE10",
  },
  {
    category: "Stationery",
    partner: "Graphite Studio",
    offer: "25% off",
    detail: "Notebooks, pens and exam stationery bundles.",
    code: "CPNK-GRAPH25",
  },
  {
    category: "Stationery",
    partner: "Paper Works NK",
    offer: "Buy 2 get 1",
    detail: "On practice registers and revision pads.",
    code: "CPNK-PWORKS",
  },
  {
    category: "Lifestyle",
    partner: "Quiet Hours Library",
    offer: "Free day pass",
    detail: "One silent study day pass every month.",
    code: "CPNK-QUIET",
  },
  {
    category: "Lifestyle",
    partner: "Pulse Fitness",
    offer: "No joining fee",
    detail: "Student membership with flexible morning slots.",
    code: "CPNK-PULSE",
  },
  {
    category: "Lifestyle",
    partner: "Clearmind Wellness",
    offer: "2 free sessions",
    detail: "Exam-season focus and stress workshops.",
    code: "CPNK-CLEAR",
  },
  {
    category: "Shopping",
    partner: "Nova Electronics",
    offer: "₹1,000 off",
    detail: "On tablets and e-readers above ₹15,000.",
    code: "CPNK-NOVA1K",
  },
  {
    category: "Shopping",
    partner: "Cartline Mart",
    offer: "12% off",
    detail: "Monthly essentials, one redemption per student.",
    code: "CPNK-CART12",
  },
];

export const BENEFIT_CATEGORIES = ["Food", "Fashion", "Stationery", "Lifestyle", "Shopping"] as const;

export type QuestionSubject = {
  subject: string;
  chapters: { name: string; questions: number; level: "Foundation" | "Standard" | "Advanced" }[];
};

export const QUESTION_BANK: Record<string, QuestionSubject[]> = {
  "Class 9": [
    {
      subject: "Chemistry",
      chapters: [
        { name: "Matter In Our Surroundings", questions: 40, level: "Foundation" },
        { name: "Is Matter Around Us Pure", questions: 35, level: "Foundation" },
        { name: "Atoms and Molecules", questions: 45, level: "Standard" },
      ],
    },
    {
      subject: "Physics",
      chapters: [
        { name: "Motion", questions: 38, level: "Foundation" },
        { name: "Force and Laws of Motion", questions: 32, level: "Standard" },
      ],
    },
    {
      subject: "Biology",
      chapters: [{ name: "The Fundamental Unit of Life", questions: 30, level: "Foundation" }],
    },
  ],
  "Class 10": [
    {
      subject: "Chemistry",
      chapters: [
        { name: "Chemical Reactions and Equations", questions: 50, level: "Standard" },
        { name: "Acids, Bases and Salts", questions: 44, level: "Standard" },
        { name: "Carbon and Its Compounds", questions: 48, level: "Advanced" },
      ],
    },
    {
      subject: "Physics",
      chapters: [
        { name: "Light — Reflection and Refraction", questions: 42, level: "Standard" },
        { name: "Electricity", questions: 46, level: "Advanced" },
      ],
    },
    {
      subject: "Maths",
      chapters: [{ name: "Quadratic Equations", questions: 40, level: "Standard" }],
    },
  ],
  "Class 11": [
    {
      subject: "Physical Chemistry",
      chapters: [
        { name: "Some Basic Concepts of Chemistry", questions: 55, level: "Standard" },
        { name: "Thermodynamics", questions: 60, level: "Advanced" },
      ],
    },
    {
      subject: "Organic Chemistry",
      chapters: [
        { name: "General Organic Chemistry", questions: 65, level: "Advanced" },
        { name: "Hydrocarbons", questions: 50, level: "Standard" },
      ],
    },
    {
      subject: "Inorganic Chemistry",
      chapters: [
        { name: "Chemical Bonding", questions: 58, level: "Advanced" },
        { name: "Periodic Classification", questions: 42, level: "Standard" },
      ],
    },
  ],
  "Class 12": [
    {
      subject: "Physical Chemistry",
      chapters: [
        { name: "Solutions", questions: 52, level: "Standard" },
        { name: "Electrochemistry", questions: 61, level: "Advanced" },
        { name: "Chemical Kinetics", questions: 47, level: "Advanced" },
      ],
    },
    {
      subject: "Organic Chemistry",
      chapters: [
        { name: "Aldehydes, Ketones and Acids", questions: 70, level: "Advanced" },
        { name: "Amines", questions: 44, level: "Standard" },
        { name: "Biomolecules", questions: 33, level: "Foundation" },
      ],
    },
    {
      subject: "Inorganic Chemistry",
      chapters: [
        { name: "The d- and f-Block Elements", questions: 49, level: "Standard" },
        { name: "Coordination Compounds", questions: 56, level: "Advanced" },
      ],
    },
  ],
};

export const MEMORY_CATEGORIES = [
  "Classroom Moments",
  "Friends",
  "Achievements",
  "Special Moments",
  "CPNK Memories",
] as const;
