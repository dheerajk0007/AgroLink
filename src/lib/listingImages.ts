import type { Listing } from "@/types/api";
import { resolveWorkerAvatar } from "@/lib/workerAvatars";

type ImageRule = [keywords: readonly string[], src: string];

const EQUIPMENT_RULES: readonly ImageRule[] = [
  [["mini tractor"], "/images/equipment/mini-tractor.jpg"],
  [["mahindra"], "/images/equipment/mahindra-tractor.jpg"],
  [["john deere", "5050", "tractor"], "/images/equipment/tractor.jpg"],
  [["mini harvester"], "/images/equipment/mini-harvester.jpg"],
  [["kubota", "harvester", "combine"], "/images/equipment/harvester.jpg"],
  [["rotavator"], "/images/equipment/rotavator.jpg"],
  [["power tiller", "tiller"], "/images/equipment/power-tiller.jpg"],
  [["drip"], "/images/equipment/drip-irrigation.jpg"],
  [["pump", "irrigation"], "/images/equipment/pump.jpg"],
  [["boom"], "/images/equipment/boom-sprayer.jpg"],
  [["motorised", "motorized", "knapsack", "sprayer"], "/images/equipment/motorised-sprayer.jpg"],
  [["seed drill", "seeddrill", "seeding"], "/images/equipment/seed-drill.jpg"],
  [["transplanter"], "/images/equipment/paddy-transplanter.jpg"],
  [["plough", "plow", "harrow", "tillage"], "/images/equipment/disc-plough.jpg"],
];

const SEED_RULES: readonly ImageRule[] = [
  [["maize", "corn"], "/images/marketplace/seeds-maize.jpg"],
  [["basmati", "rice", "paddy"], "/images/marketplace/seeds-rice.jpg"],
  [["soybean", "soya"], "/images/marketplace/seeds-soybean.jpg"],
  [["pigeon", "toor", "arhar", "pulse", "gram"], "/images/marketplace/seeds-pigeon-pea.jpg"],
  [["chilli", "chili", "pepper"], "/images/marketplace/seeds-chilli.jpg"],
  [["tomato", "vegetable"], "/images/marketplace/seeds-vegetable.jpg"],
  [["wheat", "ragi", "millet"], "/images/marketplace/seeds.jpg"],
];

const FERTILIZER_RULES: readonly ImageRule[] = [
  [["slurry", "liquid"], "/images/marketplace/fertilizer-slurry.jpg"],
  [["vermicompost", "cow", "sheep", "goat", "poultry", "dung", "manure", "compost"], "/images/marketplace/vermicompost.png"],
  [["npk", "urea", "dap", "potash", "chemical"], "/images/marketplace/fertilizer-npk.jpg"],
  [["neem", "bio"], "/images/marketplace/fertilizer.jpg"],
];

function matchRule(haystack: string, rules: readonly ImageRule[], fallback: string): string {
  for (const [keywords, src] of rules) {
    if (keywords.some((kw) => haystack.includes(kw))) {
      return src;
    }
  }
  return fallback;
}

/**
 * Resolves an accurate photograph (or unique worker avatar) for any listing or
 * order item based on its type, name, and category.
 */
export function resolveListingImage(
  type: Listing["type"] | string,
  name = "",
  category = "",
  explicitUrl?: string
): string {
  if (type === "worker") {
    return resolveWorkerAvatar(name, explicitUrl);
  }

  if (explicitUrl && explicitUrl.trim()) {
    return explicitUrl;
  }

  // Put item name before category so specific product names beat broad category names
  const haystack = `${name} ${category}`.toLowerCase();

  if (type === "equipment") {
    return matchRule(haystack, EQUIPMENT_RULES, "/images/equipment/tractor.jpg");
  }
  if (type === "seed") {
    return matchRule(haystack, SEED_RULES, "/images/marketplace/seeds.jpg");
  }
  if (type === "fertilizer") {
    return matchRule(haystack, FERTILIZER_RULES, "/images/marketplace/fertilizer.jpg");
  }

  return "/images/equipment/tractor.jpg";
}

export { resolveWorkerAvatar };
