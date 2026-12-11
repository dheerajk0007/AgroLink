import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { resolveListingImage, resolveWorkerAvatar } from "@/lib/listingImages";

const publicDir = path.resolve(process.cwd(), "public");

describe("resolveListingImage & worker avatars", () => {
  it("generates unique SVG avatars per worker name instead of repeating stock photos", () => {
    const names = ["Rajesh Kumar", "Sita Devi", "Manjunath Gowda", "Lakshmi Bai", "Imran Sheikh"];
    const avatars = names.map((name) => resolveListingImage("worker", name, "Worker"));

    for (const src of avatars) {
      expect(src.startsWith("data:image/svg+xml")).toBe(true);
      expect(src).not.toContain("/images/features/");
    }
    expect(new Set(avatars).size).toBe(names.length);

    // Legacy generic /images/features/ strings fall back to a unique avatar
    expect(resolveWorkerAvatar("Rajesh Kumar", "/images/features/farm-workers.jpg")).toBe(avatars[0]);
    // Custom uploaded user avatars are respected
    expect(resolveWorkerAvatar("Rajesh Kumar", "https://example.com/u/rajesh.jpg")).toBe(
      "https://example.com/u/rajesh.jpg"
    );
  });

  it("maps every equipment, seed, and fertilizer name to an accurate existing photo", () => {
    const cases: Array<[string, string, string, string]> = [
      ["equipment", "John Deere 5050D Tractor", "Tractor", "/images/equipment/tractor.jpg"],
      ["equipment", "Mahindra 575 DI Tractor", "Tractor", "/images/equipment/mahindra-tractor.jpg"],
      ["equipment", "Kubota Harvester", "Harvester", "/images/equipment/harvester.jpg"],
      ["equipment", "Irrigation Pump Set", "Irrigation", "/images/equipment/pump.jpg"],
      ["equipment", "Drip Irrigation Kit (1 acre)", "Irrigation", "/images/equipment/drip-irrigation.jpg"],
      ["equipment", "Heavy-Duty Rotavator", "Tillage", "/images/equipment/rotavator.jpg"],
      ["equipment", "Mini Power Tiller", "Tillage", "/images/equipment/power-tiller.jpg"],
      ["equipment", "Precision Seed Drill", "Seeding", "/images/equipment/seed-drill.jpg"],
      ["equipment", "Motorised Sprayer", "Sprayer", "/images/equipment/motorised-sprayer.jpg"],
      ["equipment", "Boom Sprayer 400L", "Sprayer", "/images/equipment/boom-sprayer.jpg"],
      ["seed", "Hybrid Maize Seeds", "Grain Crops", "/images/marketplace/seeds-maize.jpg"],
      ["seed", "Basmati Rice Seeds (Pusa 1121)", "Grain Crops", "/images/marketplace/seeds-rice.jpg"],
      ["seed", "Soybean Seeds (JS-335)", "Pulses & Oilseeds", "/images/marketplace/seeds-soybean.jpg"],
      ["seed", "Pigeon Pea Seeds (BSMR-736)", "Pulses & Oilseeds", "/images/marketplace/seeds-pigeon-pea.jpg"],
      ["seed", "Tomato Hybrid Seeds", "Vegetable", "/images/marketplace/seeds-vegetable.jpg"],
      ["seed", "Chilli Seeds (Byadgi)", "Vegetable", "/images/marketplace/seeds-chilli.jpg"],
      ["fertilizer", "Cow Dung Manure", "Animal Manure", "/images/marketplace/vermicompost.png"],
      ["fertilizer", "Vermicompost", "Compost", "/images/marketplace/vermicompost.png"],
      ["fertilizer", "NPK 19-19-19", "Chemical NPK", "/images/marketplace/fertilizer-npk.jpg"],
      ["fertilizer", "Buffalo Dung Slurry", "Liquid Organic", "/images/marketplace/fertilizer-slurry.jpg"],
    ];

    for (const [type, name, category, expectedPath] of cases) {
      const resolved = resolveListingImage(type, name, category);
      expect(resolved).toBe(expectedPath);
      const diskPath = path.join(publicDir, expectedPath.replace(/^\//, ""));
      expect(fs.existsSync(diskPath), `Missing image asset on disk: ${diskPath}`).toBe(true);
    }
  });
});
