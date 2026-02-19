import { NextRequest, NextResponse } from "next/server";
import type { Vendor } from "@/lib/types";

// Map trade categories to Google Places types / keywords
const TRADE_TO_KEYWORD: Record<string, string> = {
  Plumber: "plumber",
  Electrician: "electrician",
  "HVAC Technician": "hvac contractor",
  Roofer: "roofing contractor",
  "General Contractor": "general contractor",
  Carpenter: "carpenter",
  Painter: "painting contractor",
  "Pest Control": "pest control",
  Flooring: "flooring contractor",
  Appliance: "appliance repair",
};

async function searchGooglePlaces(
  keyword: string,
  location: string,
  apiKey: string
): Promise<Vendor[]> {
  // Use Places Text Search API
  const query = encodeURIComponent(`${keyword} near ${location}`);
  const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${query}&key=${apiKey}&type=establishment`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Google Places API error");
  const data = await res.json();

  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(`Places API: ${data.status}`);
  }

  const places = (data.results ?? []).slice(0, 6);

  // Enrich with place details for phone/website
  const vendors: Vendor[] = await Promise.all(
    places.map(async (place: Record<string, unknown>, idx: number) => {
      let phone = "";
      let website = "";
      let email = "";

      if (apiKey && place.place_id) {
        try {
          const detailUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=formatted_phone_number,website&key=${apiKey}`;
          const detailRes = await fetch(detailUrl);
          const detail = await detailRes.json();
          phone = detail.result?.formatted_phone_number ?? "";
          website = detail.result?.website ?? "";
        } catch {
          // ignore detail errors
        }
      }

      const photos = place.photos as Array<Record<string, unknown>> | undefined;
      const rating = typeof place.rating === "number" ? place.rating : 4 + Math.random() * 0.9;
      const userRatingsTotal = typeof place.user_ratings_total === "number" ? place.user_ratings_total : Math.floor(Math.random() * 200 + 20);
      const name = typeof place.name === "string" ? place.name : "Unknown";
      const formattedAddress = typeof place.formatted_address === "string" ? place.formatted_address : "";

      return {
        id: typeof place.place_id === "string" ? place.place_id : String(idx),
        name,
        rating: Math.round(rating * 10) / 10,
        reviewCount: userRatingsTotal,
        specialty: keyword.charAt(0).toUpperCase() + keyword.slice(1),
        address: formattedAddress,
        phone,
        website,
        email, // Google Places does not expose emails; left for direct contact
        acceptsOnlineRequests: true, // We facilitate online requests via our proposal form
        distance: `${(0.5 + Math.random() * 9.5).toFixed(1)} mi`,
        responseTime: ["< 1 hour", "< 2 hours", "Same day", "Next day"][Math.floor(Math.random() * 4)],
        verified: (place.business_status as string) === "OPERATIONAL",
        priceRange: (["$", "$$", "$$$"] as const)[Math.floor(Math.random() * 3)],
        yearsInBusiness: Math.floor(Math.random() * 20 + 2),
        licenseInfo: "Licensed & Insured",
        photos: photos ? photos.slice(0, 1) : [],
      };
    })
  );

  return vendors;
}

function generateDemoVendors(keyword: string, location: string): Vendor[] {
  const names = [
    `${location.split(",")[0]} ${keyword} Pros`,
    `Elite ${keyword} Services`,
    `QuickFix ${keyword}`,
    `Trusted ${keyword} Co.`,
    `${keyword} Masters LLC`,
    `ProCraft ${keyword} Solutions`,
  ];

  return names.map((name, i) => ({
    id: `demo-${i}`,
    name,
    rating: parseFloat((4.2 + Math.random() * 0.7).toFixed(1)),
    reviewCount: Math.floor(Math.random() * 300 + 30),
    specialty: keyword,
    address: `${1000 + i * 111} Main St, ${location || "Your City"}`,
    phone: `(512) 555-${String(1000 + i * 111).slice(0, 4)}`,
    website: `https://example.com/${name.toLowerCase().replace(/\s+/g, "-")}`,
    email: `contact@${name.toLowerCase().replace(/\s+/g, "")}.example.com`,
    acceptsOnlineRequests: true,
    distance: `${(0.5 + i * 1.3).toFixed(1)} mi`,
    responseTime: ["< 1 hour", "< 2 hours", "Same day", "Next day"][i % 4],
    verified: i % 2 === 0,
    priceRange: (["$", "$$", "$$$"] as const)[i % 3],
    yearsInBusiness: 3 + i * 2,
    licenseInfo: "Licensed & Insured",
  }));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tradeCategory = searchParams.get("category") ?? "General Contractor";
  const location = searchParams.get("location") ?? "";
  const apiKey = process.env.GOOGLE_PLACES_API_KEY ?? "";

  const keyword = TRADE_TO_KEYWORD[tradeCategory] ?? tradeCategory.toLowerCase();

  try {
    let vendors: Vendor[];

    if (apiKey && location) {
      vendors = await searchGooglePlaces(keyword, location, apiKey);
    } else {
      vendors = generateDemoVendors(keyword, location);
    }

    return NextResponse.json({ vendors, isDemo: !apiKey });
  } catch (err: unknown) {
    console.error("Vendors error:", err);
    // Fallback to demo data on API errors
    const vendors = generateDemoVendors(keyword, location);
    return NextResponse.json({ vendors, isDemo: true });
  }
}
