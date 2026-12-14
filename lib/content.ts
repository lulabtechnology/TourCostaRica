import { BRAND_NAME } from "@/lib/brand";
import { createSpanishDictionary } from "@/lib/content-es";

export const locales = ["en", "es"] as const;
export type Locale = (typeof locales)[number];

export const WHATSAPP_NUMBER = "50763562486";
export const CONTACT_EMAIL = "info@costaricatravelandliving.com";
export const CONTACT_LINK = `mailto:${CONTACT_EMAIL}`;
export const PHONE_CONTACTS = [
  { country: "Costa Rica", label: "+506 7024-7832", whatsappNumber: "50670247832" },
  { country: "Costa Rica", label: "+506 6151-0310", whatsappNumber: "50661510310" },
  { country: "Panamá", label: "+507 6356-2486", whatsappNumber: WHATSAPP_NUMBER }
] as const;

export type DestinationItem = { name: string; description: string };
export type DestinationSection = {
  title: string;
  kind?: "attractions" | "tours" | "beaches";
  items: DestinationItem[];
};
export type PlanningBlock = { title: string; body?: string; questions: string[] };
export type Destination = {
  slug: string;
  title: string;
  region: string;
  summary: string;
  image: string;
  bestFor: string[];
  sections: DestinationSection[];
  planningBlocks: PlanningBlock[];
};
export type ConciergeService = {
  title: string;
  description: string;
  image: string;
  items: DestinationItem[];
};

export type Dictionary = {
  locale: Locale;
  seo: { title: string; description: string };
  nav: {
    home: string;
    tours: string;
    concierge: string;
    contact: string;
    whatsapp: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primary: string;
    secondary: string;
  };
  intro: { title: string; body: string };
  tours: { eyebrow: string; title: string; body: string; cta: string; contact: string; details: string };
  parallax: { eyebrow: string; title: string; body: string; cta: string; contact: string };
  planner: {
    eyebrow: string;
    title: string;
    body: string;
    questions: string[];
    cta: string;
    contact: string;
  };
  concierge: {
    title: string;
    subtitle: string;
    intro: string;
    statement: string;
    signatureTitle: string;
    services: ConciergeService[];
    advantageTitle: string;
    advantageBody: string;
    cta: string;
  };
  destinationPage: { back: string; overview: string; whatsapp: string; contact: string; planning: string };
  footer: { tagline: string; rights: string };
  destinations: Destination[];
};

const images = {
  arenal: "/images/destination-arenal-photographic.webp",
  guanacaste: "/images/destination-guanacaste-photographic.webp",
  manuelAntonio: "/images/destination-manuel-antonio-photographic.webp",
  uvita: "/images/destination-uvita-photographic.webp",
  drakeBay: "/images/destination-drake-bay-photographic.webp",
  puertoJimenez: "/images/destination-puerto-jimenez-photographic.webp",
  tortuguero: "/images/destination-tortuguero-photographic.webp",
  southCaribbean: "/images/destination-south-caribbean-photographic.webp"
};

const generalPlanning = () => ({
  title: "Let’s plan your itinerary",
  body: "Share your answers by email or WhatsApp. We’ll suggest a route and local experiences that fit your plans.",
  questions: [
    "How many days will you spend in Costa Rica?",
    "Who will be traveling with you?",
    "What budget do you have in mind for the trip?"
  ]
});

const destinations: Destination[] = [
  {
    slug: "arenal",
    title: "Arenal",
    region: "Northern Costa Rica",
    summary: "Follow the trails across old lava fields at the foot of Arenal Volcano. After a day in the rainforest, unwind in the hot springs near La Fortuna.",
    image: images.arenal,
    bestFor: ["Arenal Volcano National Park", "Mistico Arenal Hanging Bridges Park", "La Fortuna Waterfall"],
    sections: [
      {
        title: "Places to visit",
        kind: "attractions",
        items: [
          { name: "Arenal Volcano National Park", description: "Walk the trails through lush rainforests and step onto rugged fields formed by historic lava flows." },
          { name: "Mistico Arenal Hanging Bridges Park", description: "Walk across massive suspension bridges high above the jungle canopy to spot monkeys, sloths, and tropical birds." },
          { name: "La Fortuna Waterfall", description: "Hike down over 500 steps into a steep canyon to swim in the powerful pool of this stunning 70-meter cascade." },
          { name: "Lake Arenal", description: "Enjoy kayaking, stand-up paddleboarding, or a scenic sunset boat cruise on Costa Rica's largest lake." }
        ]
      },
      {
        title: "Tours and experiences",
        kind: "tours",
        items: [
          { name: "Natural Hot Springs", description: "Relax your muscles in volcanic thermal waters at premium locations like Tabacón, Baldi, or EcoTermales." },
          { name: "Canyoneering and Waterfall Rappelling", description: "Drop down rushing canyon walls and waterfalls hidden deep inside the rainforest." },
          { name: "Canopy Ziplining", description: "Fly through the tree line on high-speed ziplines that offer breathtaking, panoramic views of the volcano." },
          { name: "Lake Arenal", description: "Enjoy kayaking, stand-up paddleboarding, or a scenic sunset boat cruise on Costa Rica's largest lake." },
          { name: "Night Rainforest Walks", description: "Explore the jungle after dark with a guide to see red-eyed tree frogs, tarantulas, and sleeping birds." }
        ]
      }
    ],
    planningBlocks: [generalPlanning()]
  },
  {
    slug: "guanacaste",
    title: "Guanacaste",
    region: "North Pacific Coast",
    summary: "On Costa Rica’s North Pacific coast, you can surf in Tamarindo or swim in the clear waters of Playa Conchal. Head inland for the volcanic landscapes of Rincón de la Vieja.",
    image: images.guanacaste,
    bestFor: ["Nosara", "Las Catalinas", "Playa Flamingo"],
    sections: [
      {
        title: "Places to visit in Guanacaste",
        kind: "attractions",
        items: [
          { name: "Nosara", description: "is a serene, eco-conscious coastal community. Often referred to as the yoga and wellness capital of Central America." },
          { name: "Las Catalinas", description: "A car-free, Mediterranean-style coastal village perfect for sea kayaking and mountain biking." },
          { name: "Playa Flamingo", description: "A beautiful upscale beach featuring clear blue waters and a world-class luxury marina, sports fishing paradise !" },
          { name: "Playa Conchal", description: "A breathtaking white-sand beach made entirely of millions of tiny, crushed seashells." },
          { name: "Tamarindo", description: "The ultimate hub for surfing, vibrant nightlife, and beachside dining." },
          { name: "Santa Teresa", description: "Blends world-class surfing, holistic wellness, and a laid-back, tropical-chic lifestyle." }
        ]
      },
      {
        title: "National parks and nature reserves",
        kind: "attractions",
        items: [
          { name: "Rincón de la Vieja National Park", description: "Hike active volcanic landscapes featuring bubbling mud pots, sulfur hot springs, and hidden waterfalls." },
          { name: "Santa Rosa National Park", description: "Explore one of the world's last remaining tropical dry forests and protect historic battle monuments." },
          { name: "Tenorio Volcano National Park", description: "Walk through the rainforest to marvel at Rio Celeste, a river famous for its brilliant turquoise-blue water." },
          { name: "Palo Verde National Park", description: "Take a boat safari along the Tempisque River to spot massive crocodiles, iguanas, and thousands of exotic birds." }
        ]
      },
      {
        title: "Tours and experiences",
        kind: "tours",
        items: [
          { name: "Scuba Diving at Las Catalinas Islands", description: "Swim alongside giant oceanic manta rays, reef sharks, and sea turtles." },
          { name: "Ocean Kayaking & Snorkeling", description: "Paddle out to calm bays to view colorful coral reefs and marine life." },
          { name: "ATV & Off-Road Tours", description: "Speed through rugged jungle trails and hidden backroads to discover remote beaches." },
          { name: "World-Class Zip Lining", description: "Fly across canyon canopies with sweeping views of the Pacific coastline." }
        ]
      }
    ],
    planningBlocks: [generalPlanning()]
  },
  {
    slug: "manuel-antonio",
    title: "Manuel Antonio",
    region: "Central Pacific Coast",
    summary: "In Manuel Antonio, rainforest trails lead straight to the Pacific. Look for monkeys and sloths in the canopy on your way to the beach.",
    image: images.manuelAntonio,
    bestFor: ["Manuel Antonio National Park", "Manuel Antonio Beach", "Espadilla Beach"],
    sections: [
      {
        title: "Places to visit",
        kind: "attractions",
        items: [
          { name: "Manuel Antonio National Park", description: "Walk the scenic trails to see sloths, iguanas, and three different species of monkeys in their natural habitat." },
          { name: "Manuel Antonio Beach", description: "Relax inside the national park on this stunning, white-sand bay famous for its calm turquoise waters." },
          { name: "Espadilla Beach", description: "Spend the afternoon on the main public beach outside the park, perfect for surfing, swimming, and watching spectacular sunsets." },
          { name: "Punta Catedral", description: "Hike the loop trail inside the park along high cliffs to enjoy panoramic views of the ocean and rocky islands." },
          { name: "Biesanz Beach", description: "Visit this hidden, calm cove tucked away in the jungle, ideal for swimming and renting kayaks without the crowds." }
        ]
      },
      {
        title: "Activities and experiences",
        kind: "tours",
        items: [
          { name: "Catamaran Wildlife Cruise", description: "Sail along the coast to look for dolphins, humpback whales (in season), and enjoy snorkeling near coral reefs." },
          { name: "Damas Island Mangrove Tour", description: "Paddle a kayak or take a boat through protected wetlands to spot exotic birds, tree frogs, and anteaters." },
          { name: "Guided Night Walks", description: "Explore the rainforest after dark with a naturalist guide to find nocturnal creatures like red-eyed tree frogs and tarantulas." },
          { name: "Parasailing & Jet Skiing", description: "Fly high above Espadilla Beach for a bird's-eye view of the entire coastline and national park." }
        ]
      }
    ],
    planningBlocks: [generalPlanning()]
  },
  {
    slug: "uvita",
    title: "Uvita",
    region: "South Pacific Coast",
    summary: "At low tide, a sandbar shaped like a whale’s tail emerges off Uvita. Visit Marino Ballena National Park or spend an afternoon exploring the nearby waterfalls.",
    image: images.uvita,
    bestFor: ["Marino Ballena National Park", "Uvita Waterfall", "Playa Hermosa"],
    sections: [
      {
        title: "Places to visit",
        kind: "attractions",
        items: [
          { name: "Marino Ballena National Park", description: "Walk along the famous \"Whale Tail\" (Tombolo), a unique sandbar formation shaped exactly like a whale's tail." },
          { name: "Uvita Waterfall", description: "Slide down a natural, smooth rock waterslide into a refreshing jungle pool or relax at the on-site cafe." },
          { name: "Playa Hermosa", description: "Relax on a massive, uncrowded grey-sand beach perfect for long walks, beach sports, and beautiful sunsets." },
          { name: "El Pavón Waterfall", description: "Swim in a secluded jungle cascade featuring a massive boulder perfectly wedged at the top of the falls." }
        ]
      },
      {
        title: "Activities and experiences",
        kind: "tours",
        items: [
          { name: "Whale Watching Tours", description: "Board a boat during the two annual seasons (January–March and July–October) to see migrating Humpback whales." },
          { name: "Scuba Diving & Snorkeling at Caño Island", description: "Take a day trip to one of Costa Rica's best marine reserves to swim with reef sharks, sea turtles, and rays." },
          { name: "Surfing for All Levels", description: "Take a surf lesson at Playa Uvita (great for beginners) or head slightly north to Playa Hermosa for bigger waves." },
          { name: "Sea Caves Kayaking at Ventanas Beach", description: "Paddle through massive ocean caves carved into the cliffs during low tide." }
        ]
      }
    ],
    planningBlocks: [
      {
        title: "Your stay in Uvita",
        questions: [
          "Will you be renting a 4x4? Some mountain lodges and waterfalls require one for access.",
          "Would you like to visit during humpback whale season?",
          "Are you looking for eco-lodge or boutique hotel recommendations?"
        ]
      },
      generalPlanning()
    ]
  },
  {
    slug: "drake-bay",
    title: "Drake Bay",
    region: "South Pacific Coast",
    summary: "Drake Bay sits on the remote Osa Peninsula. From here, explore the rainforest of Corcovado National Park or snorkel in the waters around Caño Island.",
    image: images.drakeBay,
    bestFor: ["Corcovado National Park (Sirena Station)", "Caño Island Biological Reserve", "Playa San Josecito"],
    sections: [{
      title: "Activities and experiences",
      kind: "tours",
      items: [
        { name: "Corcovado National Park (Sirena Station)", description: "Take a boat to the most biodiverse place on Earth to spot tapirs, peccaries, sloths, coatis, and all four Costa Rican monkey species." },
        { name: "Corcovado National Park (San Pedrillo Station)", description: "Explore pristine, dense primary rainforest trails and hike to hidden waterfalls crashing deep into the jungle." },
        { name: "Caño Island Biological Reserve", description: "Visit a world-class marine sanctuary famous for its crystal-clear turquoise waters and vibrant coral reefs." },
        { name: "Playa San Josecito", description: "Relax on a stunning, remote golden-sand beach bordered by wild jungle, ideal for swimming and sunbathing away from crowds." },
        { name: "World-Class Snorkeling & Scuba Diving", description: "Take a day trip to Caño Island to swim alongside sea turtles, reef sharks, massive schools of fish, and manta rays." },
        { name: "Night Jungle Tours", description: "Explore the rainforest after dark with a naturalist guide to find glowing fungi, sleeping birds, spiders, and tree frogs." },
        { name: "Dolphin and Whale Watching", description: "Charter a boat tour to spot resident super-pods of dolphins and migrating Humpback whales (best from July to October and December to April)." }
      ]
    }],
    planningBlocks: [
      {
        title: "Your visit to Drake Bay",
        questions: [
          "How will you get to Drake Bay? You can take a boat from Sierpe or fly into the local airstrip.",
          "What kind of hike would you enjoy? Trails in Corcovado range from flat paths to demanding, muddy stretches.",
          "Would you like recommendations for all-inclusive eco-lodges?"
        ]
      },
      generalPlanning()
    ]
  },
  {
    slug: "puerto-jimenez",
    title: "Puerto Jiménez",
    region: "South Pacific Coast",
    summary: "Puerto Jiménez overlooks the sheltered waters of Golfo Dulce. It’s a base for dolphin watching and hikes into Corcovado National Park from the southeast.",
    image: images.puertoJimenez,
    bestFor: ["Corcovado National Park (La Leona Station)", "Dolphin and Whale Watching Safaris", "Corcovado Multi-Day Trekking"],
    sections: [
      {
        title: "Where to go",
        kind: "attractions",
        items: [{ name: "Corcovado National Park (La Leona Station)", description: "Start a rugged, world-class coastal hike into the rainforest to spot scarlet macaws, anteaters, tapirs, and monkeys." }]
      },
      {
        title: "Activities and experiences",
        kind: "tours",
        items: [
          { name: "Dolphin and Whale Watching Safaris", description: "Take a boat tour to see large resident pods of Bottlenose and Spinner dolphins, or migrating Humpback whales (July–October)." },
          { name: "Corcovado Multi-Day Trekking", description: "Hire a certified guide to hike from Puerto Jiménez through La Leona station all the way to Sirena station for an immersive wilderness overnight stay." }
        ]
      }
    ],
    planningBlocks: [generalPlanning()]
  },
  {
    slug: "tortuguero",
    title: "Tortuguero",
    region: "Northern Caribbean Coast",
    summary: "Arrive by boat or small plane on Costa Rica’s northern Caribbean coast. In Tortuguero, a morning paddle takes you through narrow canals lined with rainforest.",
    image: images.tortuguero,
    bestFor: ["Tortuguero National Park Canals", "Tortuguero Beach", "Tortuguero Village"],
    sections: [
      {
        title: "Places to visit",
        kind: "attractions",
        items: [
          { name: "Tortuguero National Park Canals", description: "Navigate a vast labyrinth of natural freshwater canals and lagoons teeming with river wildlife." },
          { name: "Tortuguero Beach", description: "Visit the wild, volcanic black-sand beach famous worldwide as the most important nesting site for the green sea turtle." },
          { name: "Tortuguero Village", description: "Walk through the small, colorful, car-free eco-village to experience local Afro-Caribbean culture, souvenir shops, and local sodas." },
          { name: "Sea Turtle Conservatory (STC)", description: "Visit the small visitor center and museum in town to learn about the history, research, and protection of sea turtles in the area." }
        ]
      },
      {
        title: "Activities and experiences",
        kind: "tours",
        items: [
          { name: "Early Morning Canoe or Kayak Tour", description: "Glide silently through the narrow canal channels with a guide to spot sloths, caimans, river otters, iguanas, and three species of monkeys." },
          { name: "Sea Turtle Nesting Night Tour", description: "Watch giant green sea turtles lay their eggs on the beach under the guidance of a certified ranger (strictly seasonal: July to October)." },
          { name: "Rainforest Night Walks", description: "Explore the jungle trails after dark to spot colorful tree frogs, sleeping toucans, bats, and unique insects." },
          { name: "Birdwatching Safaris", description: "Search for some of the 300+ bird species that live here, including the rare Great Green Macaw, toucans, herons, and kingfishers." }
        ]
      }
    ],
    planningBlocks: [generalPlanning()]
  },
  {
    slug: "south-caribbean",
    title: "South Caribbean",
    region: "Southern Caribbean Coast",
    summary: "Between Cahuita and Manzanillo, the coastal road winds past beaches and rainforest. Stop in Puerto Viejo to discover the region’s Afro-Caribbean cooking and music.",
    image: images.southCaribbean,
    bestFor: ["Cahuita National Park", "Puerto Viejo de Talamanca", "Playa Punta Uva"],
    sections: [
      {
        title: "Places to visit",
        kind: "attractions",
        items: [
          { name: "Cahuita National Park", description: "Hike a beautiful, flat coastal trail where the rainforest meets a protected white-sand beach, perfect for spotting sloths, monkeys, and raccoons." },
          { name: "Gandoca-Manzanillo National Wildlife Refuge", description: "Explore a wild, rugged reserve featuring dramatic viewpoints, untouched jungle trails, and quiet, hidden beaches." },
          { name: "Puerto Viejo de Talamanca", description: "Visit the lively, colorful main town filled with unique boutique shops, seaside restaurants, reggae bars, and a great nightlife scene." },
          { name: "The Jaguar Rescue Center", description: "Tour this highly respected rescue home in Playa Chiquita to see rehabilitated sloths, wild cats, monkeys, and birds up close." }
        ]
      },
      {
        title: "Beaches and coastal highlights",
        kind: "beaches",
        items: [
          { name: "Playa Cocles", description: "A beautiful, popular golden-sand beach located just south of Puerto Viejo, famous for surfing, beach volleyball, and its iconic tiny offshore island." },
          { name: "Playa Punta Uva", description: "Relax at one of the most picturesque beaches in Costa Rica, featuring calm, emerald-green waters sheltered by palm trees, ideal for swimming and kayaking." },
          { name: "Playa Chiquita", description: "Walk down hidden jungle paths to find small, secluded white-sand coves protected by natural coral reef pools." },
          { name: "Playa Negra", description: "Swim at a vast, calm, pitch-black volcanic sand beach located just north of Puerto Viejo, perfect for a peaceful afternoon." }
        ]
      },
      {
        title: "Activities and experiences",
        kind: "tours",
        items: [
          { name: "Caribbean Food & Chocolate Tours", description: "Taste traditional Afro-Caribbean dishes like \"rice and beans\" cooked in coconut oil, and tour organic cacao farms to make your own chocolate." },
          { name: "Snorkeling the Coral Reefs", description: "Take a boat tour in Cahuita National Park to snorkel inside one of Costa Rica's largest and healthiest coral reef systems." },
          { name: "Biking the Coastal Road", description: "Rent a beach cruiser bicycle to ride the flat, scenic road connecting Puerto Viejo all the way down to Manzanillo." },
          { name: "Indigenous Bribri Cultural Tour", description: "Visit the nearby Bribri indigenous community in the mountains to learn about their history, medicinal plants, and traditional lifestyle." }
        ]
      }
    ],
    planningBlocks: [generalPlanning()]
  }
];

const conciergeServices: ConciergeService[] = [
  {
    title: "1. Finding and buying a home",
    description: "Navigating Costa Rica’s real estate market requires deep local roots and sharp industry insight. We act exclusively as your buyer’s agent, filtering the market to present only properties that align perfectly with your investment goals and lifestyle preferences.",
    image: "/images/concierge-real-estate.webp",
    items: [
      { name: "Off-Market Access", description: "Exclusive entry to unlisted luxury villas, ocean-view homesites, and prime development land." },
      { name: "Due Diligence Coordination", description: "We connect you with top-tier maritime zone experts, surveyors, and escrow attorneys to safeguard your investment." },
      { name: "Virtual & VIP In-Person Showings", description: "Comprehensive video walkthroughs for remote buyers, or fully hosted private property tours when you arrive." }
    ]
  },
  {
    title: "2. Relocation and residency support",
    description: "The paperwork and logistics of moving across borders can be overwhelming. Our relocation concierge streamlines the entire transition, managing the heavy lifting so you can focus on the excitement of your move.",
    image: "/images/concierge-relocation.webp",
    items: [
      { name: "Residency & Legal Guidance", description: "Direct introduction to trusted immigration attorneys specializing in Investor, Rentista, and Digital Nomad visas." },
      { name: "Banking & Corporate Setup", description: "White-glove assistance with opening local bank accounts, establishing corporations (S.A.s), and setting up escrow." },
      { name: "Asset Importation", description: "Coordination with premium customs brokers for shipping household containers or importing vehicles smoothly." }
    ]
  },
  {
    title: "3. Settling into your community",
    description: "Settling into a new community involves dozens of moving parts. We handle the local details to ensure your household is fully operational from day one.",
    image: "/images/concierge-lifestyle.webp",
    items: [
      { name: "Private Education Advisory", description: "In-depth consulting on the best international schools (IB programs) in regions like Guanacaste, the Central Valley, and the Southern Zone." },
      { name: "Utilities & Smart Home Setup", description: "Managing installations for high-speed fiber-optic internet, solar integrations, and security systems." },
      { name: "Local Vendor Curation", description: "Introduction to vetted private chefs, property managers, landscape architects, and trusted bilingual medical professionals." }
    ]
  }
];

const englishDictionary: Dictionary = {
  locale: "en",
  seo: {
    title: `${BRAND_NAME} | Travel & Concierge Services`,
    description: "Authentic Costa Rica destinations, activities, itinerary planning, real estate sourcing, relocation and lifestyle concierge services."
  },
  nav: {
    home: "Home",
    tours: "Destinations",
    concierge: "Concierge Services",
    contact: "Contact",
    whatsapp: "WhatsApp"
  },
  hero: {
    eyebrow: "Costa Rica",
    title: "Live the Pura Vida Vibe.",
    subtitle: "Wake to the calls of howler monkeys and spend the afternoon beneath a waterfall. As the sun sets over the Pacific, take a moment to enjoy the slower pace of life in Costa Rica.",
    primary: "Explore destinations",
    secondary: "WhatsApp"
  },
  intro: {
    title: "A local perspective on Costa Rica",
    body: "A week on the coast and a move abroad call for different kinds of planning. We help you choose where to go, how to spend your time and what to consider if you decide to stay."
  },
  tours: {
    eyebrow: "Costa Rica destinations",
    title: "Explore by region",
    body: "Compare eight destinations, from the canals of Tortuguero to the beaches of Guanacaste. Each guide highlights places to visit and experiences to plan around.",
    cta: "WhatsApp",
    contact: "Email us",
    details: "Explore destination"
  },
  parallax: {
    eyebrow: "Personalized travel planning",
    title: "What would you love to do in Costa Rica?",
    body: "Tell us about the places on your list and how much time you have. We’ll help you choose a route that leaves room to enjoy each stop.",
    cta: "WhatsApp",
    contact: "Email us"
  },
  planner: {
    eyebrow: "Trip planning",
    ...generalPlanning(),
    cta: "WhatsApp",
    contact: "Email us"
  },
  concierge: {
    title: "Concierge services",
    subtitle: "Moving to Costa Rica",
    intro: "Choosing a home starts with understanding what daily life will look like. We help you compare neighborhoods, explore properties and connect with local professionals for your move.",
    statement: "From your first property visit to your first day at home, you’ll have a local point of contact.",
    signatureTitle: "How we can help you settle in",
    services: conciergeServices,
    advantageTitle: "Local guidance for your move",
    advantageBody: "In Costa Rica, property listings are spread across multiple networks. We help you compare options and coordinate the checks you need before making a decision.",
    cta: "Speak with our concierge"
  },
  destinationPage: {
    back: "Back to Destinations",
    overview: "Overview",
    whatsapp: "WhatsApp",
    contact: "Email us",
    planning: "Trip planning"
  },
  footer: {
    tagline: "Personalized travel planning and relocation support in Costa Rica.",
    rights: "All rights reserved."
  },
  destinations
};

export const dictionaries: Record<Locale, Dictionary> = {
  en: englishDictionary,
  es: createSpanishDictionary(englishDictionary)
};

export function getDictionary(locale: string): Dictionary {
  return dictionaries[locales.includes(locale as Locale) ? (locale as Locale) : "en"];
}

export function getDestination(locale: string, slug: string): Destination | undefined {
  return getDictionary(locale).destinations.find((destination) => destination.slug === slug);
}

export function whatsappLink(locale: Locale, subject?: string, number = WHATSAPP_NUMBER) {
  const text = locale === "es"
    ? subject ? `¡Hola! Quisiera más información sobre ${subject}.` : "¡Hola! Necesito ayuda para planificar mi viaje a Costa Rica."
    : subject
      ? `Hello! I want more information about ${subject}.`
      : "Hello! I need help planning my Costa Rica experience.";
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
