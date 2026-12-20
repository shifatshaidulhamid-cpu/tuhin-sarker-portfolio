export type PageId = 'home' | 'skills' | 'projects' | 'experience' | 'diploma';
export type ProjectCategory =
  | 'all'
  | 'sushi'
  | 'salads'
  | 'drinks'
  | 'kabab'
  | 'italian';

export interface NavItem {
  id: PageId;
  label: string;
}

export interface SkillItem {
  id: string;
  title: string;
  image?: string;
  imageAlt?: string;
  isPortrait?: boolean;
  description: string;
  points: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  image: string;
  summary: string;
  isPortrait?: boolean;
}

export interface ExperienceItem {
  organization: string;
  duration: string;
  location: string;
  role: string;
  description: string;
  highlights: string[];
  logoImage?: string;
  logoAlt?: string;
  photoImage?: string;
  photoAlt?: string;
}

export interface DiplomaItem {
  title: string;
  academy: string;
  principal: string;
  principalRole: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'diploma', label: 'Diploma' },
];

export const CONTACT_INFO = {
  name: 'Tuhin Sarker',
  email: 'myself.tuhin1122@gmail.com',
  location: 'Chandpur, Mutlab, Bangladesh',
};

export const SKILL_ITEMS: SkillItem[] = [
  {
    id: 'thai-chinese',
    title: 'Thai & Chinese',
    image: '/images/skills/thai-chinese.jpg',
    imageAlt: 'Thai and Chinese stir-fried noodles, steamed dumplings, and Thai basil dish',
    description:
      'Wok cooking, balanced sweet-sour-savory sauces, stir-fries, fried rice, noodles, and aromatic herb seasoning.',
    points: ['Wok heat control', 'Stir-fry & noodle dishes', 'Dim sum & sauce balance'],
  },
  {
    id: 'continental',
    title: 'Continental',
    image: '/images/skills/continental.jpg',
    imageAlt: 'Chef Tuhin Sarker presenting plated continental dishes including roasted vegetables, golden breaded cutlets, and sauce garnishes',
    isPortrait: true,
    description:
      'Classic continental kitchen fundamentals including stocks, sauces, soups, grilled proteins, pasta dishes, and clean plate presentation.',
    points: ['Mother sauces & stocks', 'Roasting & grilling', 'Clean classic plating'],
  },
  {
    id: 'knife-skill',
    title: 'Knife Skill',
    image: '/images/chef-knife-set.jpg',
    imageAlt: 'Professional chef knife set arranged on a wooden cutting board with honing steel',
    description:
      'Accurate prep cuts, steady pinch grip control, safe blade handling, honing, and organized station maintenance.',
    points: ['Julienne, brunoise & dice', 'Pinch grip & speed', 'Honing & kitchen safety'],
  },
  {
    id: 'butcher',
    title: 'Butcher',
    image: '/images/skills/butcher.jpg',
    imageAlt: 'Fresh salmon fish fillet and trimmed marbled beef cut on a wooden butcher block with boning knife',
    description:
      'Clean trimming, portioning, filleting, and hygienic prep for fresh fish and beef cuts prior to cooking.',
    points: ['Fish filleting & portioning', 'Beef trimming & cuts', 'Cold-chain hygiene'],
  },
  {
    id: 'japanese',
    title: 'Japanese',
    image: '/images/skills/japanese-ramen.jpg',
    imageAlt: 'Authentic Japanese ramen bowl with rich broth, sliced chashu, soft-boiled egg, scallions, and nori',
    description:
      'Ramen broth preparation, noodle timing, sushi rolling basics, delicate seasoning, and neat bowl assembly.',
    points: ['Ramen broth & toppings', 'Sushi & roll prep', 'Clean presentation'],
  },
];

export const PROJECT_CATEGORIES: { value: ProjectCategory; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'sushi', label: 'Sushi' },
  { value: 'salads', label: 'Salads' },
  { value: 'drinks', label: 'Drinks' },
  { value: 'kabab', label: 'Kabab' },
  { value: 'italian', label: 'Italian Dishes' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'sushi-sashimi-platter',
    title: 'Sashimi & Prawn Platter',
    category: 'sushi',
    categoryLabel: 'Sushi',
    image: '/images/projects/sushi-sashimi-platter.jpg',
    summary: 'Sliced salmon, tuna, crab stick, prawn, and asparagus over a bamboo mat with garnish salad and sesame soy dip.',
    isPortrait: true,
  },
  {
    id: 'sushi-tempura-roll',
    title: 'Crispy Tempura Sushi Roll',
    category: 'sushi',
    categoryLabel: 'Sushi',
    image: '/images/projects/sushi-tempura-roll.jpg',
    summary: 'Golden panko-crusted sushi rolls filled with crab, cucumber, and mango, served with sesame soy and chili sauce.',
  },
  {
    id: 'sushi-maki-roll',
    title: 'Classic Maki Roll',
    category: 'sushi',
    categoryLabel: 'Sushi',
    image: '/images/projects/sushi-maki-roll.jpg',
    summary: 'Freshly rolled nori maki plated with chili sauce dots, parsley garnish, and sesame soy dip.',
    isPortrait: true,
  },
  {
    id: 'sushi-platter',
    title: 'Sushi Presentation',
    category: 'sushi',
    categoryLabel: 'Sushi',
    image: '/images/projects/sushi-platter.jpg',
    summary: 'Assorted hand rolls, nigiri, crispy tempura rolls, and fresh maki plating presented by Chef Tuhin.',
    isPortrait: true,
  },
  {
    id: 'salad-cashew',
    title: 'Cashew & Bell Pepper Salad',
    category: 'salads',
    categoryLabel: 'Salads',
    image: '/images/projects/salad-cashew.jpg',
    summary: 'Tossed colorful peppers, diced fruit, chicken, and fresh herbs over crisp lettuce.',
  },
  {
    id: 'salad-greek',
    title: 'Greek Garden Salad',
    category: 'salads',
    categoryLabel: 'Salads',
    image: '/images/projects/salad-greek.jpg',
    summary: 'Tomato wedges, cucumber, black olives, red onion, green pepper, and feta cheese.',
  },
  {
    id: 'drinks-spread',
    title: 'Signature Mocktails & Drinks',
    category: 'drinks',
    categoryLabel: 'Drinks',
    image: '/images/projects/drinks-spread.jpg',
    summary: 'Layered citrus coolers, smoothies, infused lemonades, and chocolate milkshake display.',
    isPortrait: true,
  },
  {
    id: 'kabab-chicken-tikka',
    title: 'Golden Grilled Chicken Kabab',
    category: 'kabab',
    categoryLabel: 'Kabab',
    image: '/images/projects/kabab-chicken-tikka.jpg',
    summary: 'Char-grilled spiced chicken skewers served with dipping sauce, crisp lettuce, and peppers.',
  },
  {
    id: 'kabab-green-herb',
    title: 'Green Herb Chicken Kabab',
    category: 'kabab',
    categoryLabel: 'Kabab',
    image: '/images/projects/kabab-green-herb.jpg',
    summary: 'Marinated green herb skewers plated beside charred bell pepper and onion skewers.',
  },
  {
    id: 'italian-dishes',
    title: 'Italian Dishes Showcase',
    category: 'italian',
    categoryLabel: 'Italian Dishes',
    image: '/images/projects/italian-dishes.jpg',
    summary: 'Full table presentation of plated Italian starters, mains, and crisp garnish accents.',
    isPortrait: true,
  },
  {
    id: 'italian-watermelon-feta',
    title: 'Watermelon & Feta Antipasto',
    category: 'italian',
    categoryLabel: 'Italian Dishes',
    image: '/images/projects/italian-watermelon-feta.jpg',
    summary: 'Glazed watermelon bars plated on dark slate with feta cheese, fresh mint, cherry tomato, cucumber, and dressed greens.',
    isPortrait: true,
  },
  {
    id: 'italian-spaghetti-bolognese',
    title: 'Spaghetti Bolognese',
    category: 'italian',
    categoryLabel: 'Italian Dishes',
    image: '/images/projects/italian-spaghetti-bolognese.jpg',
    summary: 'Classic spaghetti topped with rich savory meat sauce, black olive slices, diced peppers, and fresh basil.',
  },
  {
    id: 'italian-tagliatelle',
    title: 'Fresh Tagliatelle Pasta',
    category: 'italian',
    categoryLabel: 'Italian Dishes',
    image: '/images/projects/italian-tagliatelle.jpg',
    summary: 'Wide ribbon pasta tossed in seasoned sauce and finished with grated parmesan and fresh basil.',
    isPortrait: true,
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    organization: 'SARA Resort',
    duration: '1 Year',
    location: 'Gazipur, Bangladesh',
    role: 'Culinary & Kitchen Experience',
    description:
      'Completed 1 year of hands-on kitchen and food preparation experience at SARA Resort in Gazipur, supporting daily hospitality service, ingredient preparation, station organization, and plating consistency.',
    highlights: [
      'Daily food preparation and mise en place',
      'Clean and organized kitchen workstation',
      'Team coordination during resort dining service',
    ],
    logoImage: '/images/experience/sara-resort-logo.jpg',
    logoAlt: 'Sarah Resort by Fortis Group logo',
    photoImage: '/images/experience/sara-resort-aerial.jpg',
    photoAlt: 'Aerial view of Sarah Resort in Gazipur surrounded by lush greenery and swimming pools',
  },
];

export const DIPLOMA_ITEMS: DiplomaItem[] = [
  {
    title: 'Diploma & Certificate',
    academy: "Titu's Culinary Center",
    principal: 'Mr. Titu',
    principalRole: 'Master Chef & Principal',
    description:
      "Completed culinary diploma training at Titu's Culinary Center under the guidance of Master Chef and Principal Mr. Titu. Training focused on cooking techniques, food preparation, knife handling, kitchen hygiene, and presentation — along with a Certificate of Appreciation for completing the 16-hour Japanese Sushi Masterclass Workshop.",
    highlights: [
      "Academy: Titu's Culinary Center",
      'Master Chef & Principal: Mr. Titu',
      'Certificate of Appreciation: 16-hour Japanese Sushi Masterclass Workshop',
      'Core focus: Cooking techniques, food preparation, hygiene, and presentation',
    ],
    image: '/assets/aistudio/IMG-20261219-WA0051_65249240.jpg',
    imageAlt:
      "Chef Tuhin Sarker receiving his Certificate of Appreciation from Master Chef and Principal Mr. Titu at Titu's Culinary Center",
  },
];
