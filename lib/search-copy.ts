import type { Destination, Locale } from "@/lib/content";

// Search snippets are independent of the approved on-page copy.
type Snippet = [title: string, description: string];
const snippets: Record<Locale, Record<string, Snippet>> = {
  en: {
    home: ["Trips & Concierge Services", "Plan a Costa Rica itinerary from Arenal to the Osa Peninsula. Explore eight destinations and get local help with travel, real estate and relocation."],
    arenal: ["Arenal Volcano & La Fortuna", "Plan a stay near Arenal Volcano. Compare rainforest walks, hanging bridges, La Fortuna Waterfall, lake activities and natural hot springs."],
    guanacaste: ["Guanacaste beaches & parks", "Compare Nosara, Playa Conchal, Tamarindo and Las Catalinas, then plan a day in Guanacaste’s national parks or a snorkeling trip to the Catalinas."],
    "manuel-antonio": ["Manuel Antonio National Park", "Combine a wildlife walk in Manuel Antonio National Park with time on Espadilla Beach. Explore rainforest trails, Pacific beaches and nearby tours."],
    uvita: ["Uvita & Marino Ballena", "Explore Uvita on Costa Rica’s southern Pacific coast. Plan a visit to Marino Ballena National Park, a whale watching tour and a waterfall stop."],
    "drake-bay": ["Drake Bay & Corcovado", "Use Drake Bay as a base for Corcovado’s Sirena Station, a snorkeling trip to Caño Island and walks along the Osa Peninsula’s Pacific beaches."],
    "puerto-jimenez": ["Puerto Jiménez & the Osa Peninsula", "Plan your Osa Peninsula trip from Puerto Jiménez. Explore Corcovado via La Leona, compare rainforest treks and look for dolphins in Golfo Dulce."],
    tortuguero: ["Tortuguero canals & wildlife", "Plan a trip to Tortuguero on Costa Rica’s Caribbean coast. Explore national park canals, turtle watching, village walks and rainforest wildlife."],
    "south-caribbean": ["Cahuita, Puerto Viejo & Punta Uva", "Explore Costa Rica’s southern Caribbean coast. Combine a trail at Cahuita National Park with Puerto Viejo, Playa Cocles and the coves of Punta Uva."]
  },
  es: {
    home: ["Viajes y servicios de concierge", "Planifica tu viaje a Costa Rica con guías de ocho destinos, desde Arenal hasta la península de Osa, y apoyo local para mudarte o buscar propiedades."],
    arenal: ["Volcán Arenal y La Fortuna", "Organiza tu visita al volcán Arenal. Combina los senderos de lava y los puentes colgantes con la catarata La Fortuna, el lago y las aguas termales."],
    guanacaste: ["Playas y parques de Guanacaste", "Compara Nosara, Playa Conchal, Tamarindo y Las Catalinas. Encuentra rutas por los parques de Guanacaste y opciones de esnórquel en las islas Catalinas."],
    "manuel-antonio": ["Parque Nacional Manuel Antonio", "Recorre el bosque de Manuel Antonio y descubre dónde observar fauna silvestre. Combina los senderos del parque con un día en playa Espadilla."],
    uvita: ["Uvita y el Parque Marino Ballena", "Organiza una visita a Uvita y al Parque Nacional Marino Ballena. Descubre playas, cataratas y excursiones para observar ballenas en el Pacífico sur."],
    "drake-bay": ["Bahía Drake y Corcovado", "Descubre qué hacer desde Bahía Drake. Compara una visita a la estación Sirena de Corcovado, el esnórquel en la isla del Caño y las playas de Osa."],
    "puerto-jimenez": ["Puerto Jiménez y la península de Osa", "Planifica tu ruta desde Puerto Jiménez. Explora Corcovado por la estación La Leona y descubre las excursiones para observar delfines en el Golfo Dulce."],
    tortuguero: ["Canales y fauna de Tortuguero", "Explora los canales del Parque Nacional Tortuguero, el pueblo y la playa. Conoce las opciones para observar tortugas y fauna del Caribe de Costa Rica."],
    "south-caribbean": ["Cahuita, Puerto Viejo y Punta Uva", "Recorre el Caribe sur de Costa Rica. Combina los senderos del Parque Nacional Cahuita con Puerto Viejo, playa Cocles y las aguas de Punta Uva."]
  }
};

export function snippet(locale: Locale, destination?: Destination): Snippet {
  return snippets[locale][destination?.slug ?? "home"] ?? [destination!.title, destination!.summary];
}
