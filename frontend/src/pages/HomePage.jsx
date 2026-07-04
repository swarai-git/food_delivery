// src/pages/HomePage.jsx
import { useState } from "react";
import { Search, ChevronRight, UtensilsCrossed } from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import RestaurantCard from "../components/restaurant/RestaurantCard";
import { RestaurantGridSkeleton } from "../components/common/Skeleton";
import EmptyState from "../components/common/EmptyState";
import { useRestaurants } from "../hooks/useRestaurants";

const CUISINES = [
  { label: "All",          emoji: "🍽",  value: "" },
  { label: "North Indian", emoji: "🍛",  value: "North Indian" },
  { label: "Chinese",      emoji: "🥢",  value: "Chinese" },
  { label: "Pizza",        emoji: "🍕",  value: "Pizza" },
  { label: "Healthy",      emoji: "🥗",  value: "Healthy" },
  { label: "Mughlai",      emoji: "🫕",  value: "Mughlai" },
  { label: "Fast Food",    emoji: "🍔",  value: "Fast Food" },
];

const CITIES = ["Mumbai", "Pune", "Delhi", "Bangalore", "Hyderabad", "Chennai"];

const HomePage = () => {
  const [search, setSearch] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [selectedCity, setSelectedCity] = useState("Mumbai");
  const [searchInput, setSearchInput] = useState("");

  const { data, isLoading } = useRestaurants({
    city: selectedCity,
    cuisine: selectedCuisine || undefined,
    limit: 20,
  });

  const restaurants = data?.restaurants || [];

  // Client-side name filter
  const filtered = search
    ? restaurants.filter((r) =>
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisineType?.toLowerCase().includes(search.toLowerCase())
      )
    : restaurants;

  return (
    <MainLayout>
      {/* ── Hero Section ────────────────────────────────── */}
      <section className="bg-gradient-to-br from-primary-500 via-primary-600 to-rose-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-black mb-2 leading-tight">
              Order food from the{" "}
              <span className="text-yellow-300">best restaurants</span>
              <br />near you
            </h1>
            <p className="text-primary-100 mb-6 text-base">
              Fast delivery · Fresh food · Best prices
            </p>

            {/* Search bar */}
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search restaurants or cuisines..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && setSearch(searchInput)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl text-gray-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg"
                />
              </div>
              <button
                onClick={() => setSearch(searchInput)}
                className="bg-white text-primary-500 font-bold px-5 rounded-xl shadow-lg hover:bg-primary-50 transition-colors"
              >
                Search
              </button>
            </div>

            {/* City pills */}
            <div className="flex gap-2 mt-4 flex-wrap">
              {CITIES.map((city) => (
                <button
                  key={city}
                  onClick={() => setSelectedCity(city)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all ${
                    selectedCity === city
                      ? "bg-white text-primary-600 shadow-md"
                      : "bg-white/20 text-white hover:bg-white/30"
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Content ─────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Cuisine filter pills */}
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 mb-8">
          {CUISINES.map((c) => (
            <button
              key={c.value}
              onClick={() => { setSelectedCuisine(c.value); setSearch(""); setSearchInput(""); }}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                selectedCuisine === c.value
                  ? "bg-primary-500 text-white border-primary-500 shadow-md"
                  : "bg-white text-gray-600 border-gray-200 hover:border-primary-300 hover:text-primary-500"
              }`}
            >
              <span>{c.emoji}</span>
              {c.label}
            </button>
          ))}
        </div>

        {/* Section header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {search
                ? `Results for "${search}"`
                : selectedCuisine
                ? `${selectedCuisine} Restaurants`
                : `Restaurants in ${selectedCity}`}
            </h2>
            {!isLoading && (
              <p className="text-sm text-gray-500 mt-0.5">
                {filtered.length} {filtered.length === 1 ? "restaurant" : "restaurants"} found
              </p>
            )}
          </div>
          {search && (
            <button
              onClick={() => { setSearch(""); setSearchInput(""); }}
              className="text-sm text-primary-500 font-medium hover:underline"
            >
              Clear search
            </button>
          )}
        </div>

        {/* Grid */}
        {isLoading ? (
          <RestaurantGridSkeleton count={8} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="No restaurants found"
            description={
              search
                ? `No results for "${search}". Try a different search.`
                : `No restaurants available in ${selectedCity} for this cuisine yet.`
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default HomePage;