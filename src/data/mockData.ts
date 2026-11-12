// ===== 64 Bangladesh Districts =====
export const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria",
  "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga", "Comilla", "Cox's Bazar",
  "Dhaka", "Dinajpur", "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj",
  "Habiganj", "Jamalpur", "Jashore", "Jhalokati", "Jhenaidah", "Joypurhat",
  "Khagrachari", "Khulna", "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur",
  "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar",
  "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi",
  "Natore", "Nawabganj", "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati",
  "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj",
  "Sylhet", "Tangail"
];

// Legacy alias
export const locations = districts;

// ===== Category Tree =====
export interface SubCategory {
  id: string;
  name: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  count: number;
  subcategories: SubCategory[];
}

export const categories: Category[] = [
  {
    id: 1, name: "Makeup", icon: "💄", count: 850,
    subcategories: [
      { id: "makeup-bridal", name: "Bridal" },
      { id: "makeup-reception", name: "Reception" },
      { id: "makeup-party", name: "Party" },
      { id: "makeup-hd", name: "HD Makeup" },
      { id: "makeup-airbrush", name: "Airbrush" },
    ],
  },
  {
    id: 2, name: "Hair", icon: "💇‍♀️", count: 620,
    subcategories: [
      { id: "hair-do", name: "Hair Do" },
      { id: "hair-extension", name: "Extension" },
      { id: "hair-coloring", name: "Coloring" },
      { id: "hair-treatment", name: "Treatment" },
    ],
  },
  {
    id: 3, name: "Nails", icon: "💅", count: 430,
    subcategories: [
      { id: "nails-manicure", name: "Manicure" },
      { id: "nails-gel", name: "Gel Nails" },
      { id: "nails-acrylic", name: "Acrylic" },
      { id: "nails-art", name: "Nail Art" },
    ],
  },
  {
    id: 4, name: "Skin Care", icon: "✨", count: 310,
    subcategories: [
      { id: "skin-facial", name: "Facial" },
      { id: "skin-cleaning", name: "Deep Cleaning" },
      { id: "skin-microderm", name: "Microdermabrasion" },
      { id: "skin-whitening", name: "Whitening" },
    ],
  },
  {
    id: 5, name: "Mehendi", icon: "🌿", count: 280,
    subcategories: [
      { id: "mehendi-bridal", name: "Bridal" },
      { id: "mehendi-party", name: "Party" },
      { id: "mehendi-arabic", name: "Arabic" },
      { id: "mehendi-florals", name: "Florals" },
    ],
  },
  {
    id: 6, name: "Blouse", icon: "👗", count: 190,
    subcategories: [
      { id: "blouse-wedding", name: "Wedding" },
      { id: "blouse-party", name: "Party" },
      { id: "blouse-reception", name: "Reception" },
      { id: "blouse-designer", name: "Designer" },
    ],
  },
];

// ===== Enhanced Browse Categories =====
export interface BrowseCategory {
  id: string;
  name: string;
  description: string;
  artistCount: number;
  images: string[];
}

export const browseCategories: BrowseCategory[] = [
  {
    id: "wedding-special",
    name: "Wedding Special",
    description: "Complete bridal packages for your dream wedding day look",
    artistCount: 320,
    images: [
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400",
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400",
      "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=400",
      "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=400",
      "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400",
      "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400",
    ],
  },
  {
    id: "reception-glam",
    name: "Reception Glam",
    description: "Glamorous evening looks for your reception night",
    artistCount: 280,
    images: [
      "https://images.unsplash.com/photo-1503104834685-7205e8607eb9?w=400",
      "https://images.unsplash.com/photo-1485893086445-ed75865251e0?w=400",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400",
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400",
    ],
  },
  {
    id: "party-perfect",
    name: "Party Perfect",
    description: "Stunning casual event looks for any occasion",
    artistCount: 410,
    images: [
      "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=400",
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400",
      "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400",
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400",
    ],
  },
  {
    id: "pre-bridal-glow",
    name: "Pre-Bridal Glow",
    description: "Complete skin preparation packages before the big day",
    artistCount: 190,
    images: [
      "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=400",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
      "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=400",
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
      "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400",
    ],
  },
  {
    id: "hair-magic",
    name: "Hair Magic",
    description: "Professional hair styling, coloring & treatments",
    artistCount: 250,
    images: [
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400",
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400",
      "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=400",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400",
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400",
    ],
  },
  {
    id: "nail-perfection",
    name: "Nail Perfection",
    description: "Exquisite nail art, gel & acrylic nail services",
    artistCount: 180,
    images: [
      "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400",
      "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=400",
      "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400",
      "https://images.unsplash.com/photo-1503104834685-7205e8607eb9?w=400",
      "https://images.unsplash.com/photo-1485893086445-ed75865251e0?w=400",
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400",
    ],
  },
];

// ===== Artist Interface =====
export interface PortfolioItem {
  image: string;
  category: string;
  name: string;
  duration: string;
  price: number;
}

export interface Artist {
  id: number;
  name: string;
  rating: number;
  reviews: number;
  skills: string[];
  priceFrom: number;
  location: string;
  verified: boolean;
  image: string;
  bio: string;
  packages: {
    name: string;
    price: number;
    duration: string;
    features: string[];
  }[];
  gallery: string[];
  portfolio: PortfolioItem[];
  availability: Record<string, boolean>;
}

export const artists: Artist[] = [
  {
    id: 1,
    name: "Fatima Rahman",
    rating: 4.9,
    reviews: 127,
    skills: ["Bridal Makeup", "Party Makeup", "Mehendi", "HD Makeup", "Hair Styling"],
    priceFrom: 80,
    location: "Dhaka",
    verified: true,
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
    bio: "Award-winning bridal makeup artist with 8+ years of experience. Specialized in South Asian bridal looks.",
    packages: [
      { name: "Basic", price: 80, duration: "2 hours", features: ["Bridal Makeup", "Hair Styling", "1 Touch-up"] },
      { name: "Premium", price: 120, duration: "4 hours", features: ["HD Bridal Makeup", "Hair Styling", "Draping", "2 Touch-ups", "Trial Session"] },
      { name: "Ultimate", price: 180, duration: "6 hours", features: ["Airbrush Makeup", "Hair Styling", "Draping", "Jewelry Setting", "3 Touch-ups", "Trial Session", "Pre-wedding Facial"] },
    ],
    gallery: [
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400",
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400",
      "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=400",
      "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400",
      "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=400",
      "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400",
    ],
    portfolio: [
      { image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600", category: "Makeup", name: "Bridal Glow Look", duration: "3 hours", price: 120 },
      { image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600", category: "Makeup", name: "Reception Glamour", duration: "2 hours", price: 100 },
      { image: "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=600", category: "Hair", name: "Bridal Updo", duration: "1.5 hours", price: 60 },
      { image: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=600", category: "Mehendi", name: "Full Bridal Mehendi", duration: "4 hours", price: 80 },
      { image: "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=600", category: "Nails", name: "Gel Nail Art", duration: "1 hour", price: 40 },
      { image: "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=600", category: "Skin Care", name: "Pre-Bridal Facial", duration: "1.5 hours", price: 50 },
    ],
    availability: {},
  },
  {
    id: 2,
    name: "Nusrat Jahan",
    rating: 4.8,
    reviews: 98,
    skills: ["Hair Styling", "Bridal Makeup", "Nails", "Hair Coloring"],
    priceFrom: 75,
    location: "Chattogram",
    verified: true,
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
    bio: "Creative hair stylist and makeup artist. Love creating unique looks for every bride.",
    packages: [
      { name: "Basic", price: 75, duration: "2 hours", features: ["Bridal Makeup", "Hair Styling"] },
      { name: "Premium", price: 110, duration: "3.5 hours", features: ["HD Makeup", "Hair Styling", "Draping", "Trial"] },
      { name: "Ultimate", price: 170, duration: "5 hours", features: ["Airbrush", "Hair", "Draping", "Jewelry", "Trial", "Facial"] },
    ],
    gallery: [
      "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=400",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400",
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400",
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400",
    ],
    portfolio: [
      { image: "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=600", category: "Hair", name: "Bridal Hair Do", duration: "2 hours", price: 70 },
      { image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600", category: "Makeup", name: "Party Glam", duration: "1.5 hours", price: 60 },
      { image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600", category: "Hair", name: "Hair Coloring", duration: "3 hours", price: 90 },
      { image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600", category: "Nails", name: "Acrylic Set", duration: "2 hours", price: 55 },
      { image: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600", category: "Makeup", name: "HD Bridal", duration: "3 hours", price: 110 },
      { image: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=600", category: "Nails", name: "Nail Art Design", duration: "1.5 hours", price: 45 },
    ],
    availability: {},
  },
  {
    id: 3,
    name: "Ayesha Khan",
    rating: 4.9,
    reviews: 156,
    skills: ["Skin Care", "Bridal Makeup", "Mehendi", "Facial", "Whitening"],
    priceFrom: 90,
    location: "Dhaka",
    verified: true,
    image: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400",
    bio: "Dermatologist-turned-beauty artist. Expert in skin prep and flawless bridal looks.",
    packages: [
      { name: "Basic", price: 90, duration: "2 hours", features: ["Bridal Makeup", "Skin Prep", "1 Touch-up"] },
      { name: "Premium", price: 130, duration: "4 hours", features: ["HD Makeup", "Skin Treatment", "Hair", "2 Touch-ups"] },
      { name: "Ultimate", price: 190, duration: "6 hours", features: ["Full Treatment", "Airbrush", "Hair", "Mehendi", "3 Touch-ups"] },
    ],
    gallery: [
      "https://images.unsplash.com/photo-1503104834685-7205e8607eb9?w=400",
      "https://images.unsplash.com/photo-1485893086445-ed75865251e0?w=400",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
      "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=400",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
    ],
    portfolio: [
      { image: "https://images.unsplash.com/photo-1503104834685-7205e8607eb9?w=600", category: "Skin Care", name: "Bridal Glow Facial", duration: "1.5 hours", price: 60 },
      { image: "https://images.unsplash.com/photo-1485893086445-ed75865251e0?w=600", category: "Makeup", name: "Airbrush Bridal", duration: "3 hours", price: 130 },
      { image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600", category: "Skin Care", name: "Deep Cleansing", duration: "1 hour", price: 40 },
      { image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600", category: "Mehendi", name: "Arabic Mehendi", duration: "2 hours", price: 50 },
      { image: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=600", category: "Skin Care", name: "Microdermabrasion", duration: "1 hour", price: 70 },
      { image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600", category: "Makeup", name: "Party Look", duration: "1.5 hours", price: 80 },
    ],
    availability: {},
  },
  {
    id: 4,
    name: "Taslima Begum",
    rating: 4.7,
    reviews: 84,
    skills: ["Mehendi", "Nails", "Party Makeup", "Arabic Mehendi", "Nail Art"],
    priceFrom: 60,
    location: "Rajshahi",
    verified: false,
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400",
    bio: "Mehendi specialist with intricate traditional and modern designs. Also skilled in nail art.",
    packages: [
      { name: "Basic", price: 60, duration: "1.5 hours", features: ["Mehendi (Both Hands)", "Simple Design"] },
      { name: "Premium", price: 100, duration: "3 hours", features: ["Full Mehendi", "Complex Design", "Feet"] },
      { name: "Ultimate", price: 150, duration: "5 hours", features: ["Full Body Mehendi", "Premium Henna", "Custom Design"] },
    ],
    gallery: [
      "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=400",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400",
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400",
      "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=400",
    ],
    portfolio: [
      { image: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=600", category: "Mehendi", name: "Bridal Mehendi", duration: "4 hours", price: 100 },
      { image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600", category: "Nails", name: "Gel Manicure", duration: "1 hour", price: 35 },
      { image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600", category: "Mehendi", name: "Arabic Design", duration: "2 hours", price: 50 },
      { image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600", category: "Makeup", name: "Party Makeup", duration: "1.5 hours", price: 60 },
      { image: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=600", category: "Nails", name: "Acrylic Nails", duration: "2 hours", price: 55 },
      { image: "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=600", category: "Mehendi", name: "Floral Pattern", duration: "1.5 hours", price: 40 },
    ],
    availability: {},
  },
  {
    id: 5,
    name: "Sabrina Akter",
    rating: 4.9,
    reviews: 203,
    skills: ["Bridal Makeup", "Hair Styling", "Skin Care", "Nails", "Airbrush", "Draping"],
    priceFrom: 100,
    location: "Dhaka",
    verified: true,
    image: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400",
    bio: "Top-rated bridal artist in Dhaka. Celebrity clientele. Featured in Bridal Magazine BD.",
    packages: [
      { name: "Basic", price: 100, duration: "2.5 hours", features: ["Bridal Makeup", "Hair", "1 Touch-up"] },
      { name: "Premium", price: 150, duration: "4.5 hours", features: ["HD Makeup", "Hair", "Nails", "Trial", "2 Touch-ups"] },
      { name: "Ultimate", price: 220, duration: "7 hours", features: ["Airbrush", "Hair", "Nails", "Skin", "Jewelry", "Trial", "3 Touch-ups"] },
    ],
    gallery: [
      "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=400",
      "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400",
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400",
      "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=400",
      "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400",
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400",
    ],
    portfolio: [
      { image: "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=600", category: "Makeup", name: "Celebrity Bridal", duration: "4 hours", price: 150 },
      { image: "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=600", category: "Skin Care", name: "Premium Facial", duration: "1.5 hours", price: 70 },
      { image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600", category: "Hair", name: "Bridal Hair Art", duration: "2 hours", price: 80 },
      { image: "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=600", category: "Makeup", name: "Airbrush HD", duration: "3 hours", price: 130 },
      { image: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=600", category: "Nails", name: "Bridal Nail Set", duration: "2 hours", price: 60 },
      { image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600", category: "Makeup", name: "Reception Look", duration: "2.5 hours", price: 110 },
    ],
    availability: {},
  },
];

export const reviews = [
  { id: 1, name: "Rabeya Sultana", rating: 5, text: "Fatima made me look absolutely stunning on my wedding day! Best decision ever.", date: "2024-12-15" },
  { id: 2, name: "Sharmin Akter", rating: 5, text: "Amazing service! The trial session was very helpful. Highly recommended.", date: "2024-11-20" },
  { id: 3, name: "Maliha Khan", rating: 4, text: "Very professional and talented. My bridal look was perfect.", date: "2024-10-08" },
];

export const chatMessages = [
  { id: 1, sender: "customer", text: "Hi! I'm interested in your bridal package for December 25th.", time: "10:30 AM" },
  { id: 2, sender: "artist", text: "Hello! Thank you for reaching out. I'd love to help make your special day beautiful! 💕", time: "10:32 AM" },
  { id: 3, sender: "artist", text: "December 25th is available. Which package are you interested in?", time: "10:32 AM" },
  { id: 4, sender: "customer", text: "The Premium package looks great. Can you tell me more about the trial session?", time: "10:35 AM" },
  { id: 5, sender: "artist", text: "Of course! The trial session is done 1-2 weeks before the wedding. We'll try different looks and finalize your bridal style. It usually takes 2-3 hours.", time: "10:37 AM" },
];

// All available skills for artist signup
export const allSkills = [
  "Bridal Makeup", "Party Makeup", "Engagement Makeup", "Holud Makeup", "Reception Makeup",
  "Walima Makeup", "HD Makeup", "Airbrush Makeup", "Hair Styling", "Hair Coloring",
  "Hair Extension", "Hair Treatment", "Hair Do", "Nail Art", "Gel Nails",
  "Acrylic Nails", "Manicure", "Pedicure", "Facial", "Deep Cleaning",
  "Microdermabrasion", "Skin Whitening", "Mehendi (Simple)", "Mehendi (Complex)",
  "Mehendi (Full Body)", "Arabic Mehendi", "Floral Mehendi", "Draping", "Jewelry Setting",
  "Blouse Design",
];
