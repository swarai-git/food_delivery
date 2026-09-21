import { useState } from "react";
import { Search, UtensilsCrossed } from "lucide-react";
import MainLayout                  from "../components/layout/MainLayout";
import RestaurantCard              from "../components/restaurant/RestaurantCard";
import { RestaurantGridSkeleton }  from "../components/common/Skeleton";
import EmptyState                  from "../components/common/EmptyState";
import { useRestaurants }          from "../hooks/useRestaurants";
import useCityStore                from "../store/cityStore";
import AIRecommendationBar         from "../components/restaurant/AIRecommendationBar";

const CUISINES = [
  { label: "All",          emoji: "🍽️",  value: "" },
  { label: "North Indian", emoji: "🥘",  value: "North Indian" },
  { label: "Chinese",      emoji: "🍜",  value: "Chinese" },
  { label: "Pizza",        emoji: "🍕",  value: "Pizza" },
  { label: "Healthy",      emoji: "🥗",  value: "Healthy" },
  { label: "Mughlai",      emoji: "🍛",  value: "Mughlai" },
  { label: "Fast Food",    emoji: "🍔",  value: "Fast Food" },
];

const HomePage = () => {
    const [search,          setSearch]          = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [searchInput,     setSearchInput]     = useState("");
  const [aiRecommendations, setAiRecommendations] = useState(null);

  const { data, isLoading } = useRestaurants({
    
    cuisine: selectedCuisine || undefined,
    limit: 50,
  });

  const restaurants = data?.restaurants || [];

  const filtered = search
    ? restaurants.filter((r) =>
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisineType?.toLowerCase().includes(search.toLowerCase())
      )
    : restaurants;

  const displayRestaurants = aiRecommendations || filtered;

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <AIRecommendationBar onRecommendationsFetched={(data) => setAiRecommendations(data)} />

        {/* Location & Search Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Food delivery near you
            </h1>
            <p className="text-gray-500">
              {aiRecommendations ? "Showing personalized AI recommendations" : "Discover the best food & drinks around you"}
            </p>
          </div>

          {!aiRecommendations && (
            <div className="relative w-full md:w-96">
              <input
                type="text"
                placeholder="Search for restaurant or cuisine..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setSearch(searchInput);
                }}
                className="w-full pl-10 pr-20 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <button
                onClick={() => setSearch(searchInput)}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
              >
                Search
              </button>
            </div>
          )}
        </div>

        {/* Cuisines Filters */}
        {!aiRecommendations && (
          <div className="flex overflow-x-auto pb-4 mb-8 gap-4 hide-scrollbar">
            {CUISINES.map((cuisine) => (
              <button
                key={cuisine.label}
                onClick={() => setSelectedCuisine(cuisine.value)}
                className={`flex flex-col items-center min-w-[80px] p-3 rounded-2xl transition-all ${
                  selectedCuisine === cuisine.value
                    ? "bg-primary text-white shadow-lg shadow-primary/30"
                    : "bg-white text-slate-800 hover:bg-gray-50 border border-gray-100"
                }`}
              >
                <span className="text-2xl mb-2">{cuisine.emoji}</span>
                <span className="text-xs font-medium text-center whitespace-nowrap">
                  {cuisine.label}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Main Content Grid */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {aiRecommendations ? "Your Smart Matches" : (selectedCuisine ? `${selectedCuisine} Restaurants` : "Popular Restaurants")}
            </h2>
            {aiRecommendations && (
              <button 
                onClick={() => setAiRecommendations(null)}
                className="text-sm text-indigo-600 font-bold hover:underline"
              >
                Clear AI Filter
              </button>
            )}
          </div>

          {isLoading ? (
            <RestaurantGridSkeleton />
          ) : displayRestaurants.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {displayRestaurants.map((restaurant) => (
                <div key={restaurant.id} className="relative">
                  {restaurant.aiExplanation && (
                    <div className="absolute top-2 right-2 z-10 bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                      {restaurant.aiExplanation}
                    </div>
                  )}
                  <RestaurantCard restaurant={restaurant} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={UtensilsCrossed}
              title={aiRecommendations ? "No perfect matches found" : "No restaurants found"}
              description={aiRecommendations ? "Try a different mood or keyword." : "Try changing your search or selected city."}
              action={{
                label: "Clear Filters",
                onClick: () => {
                  setSearch("");
                  setSearchInput("");
                  setSelectedCuisine("");
                  setAiRecommendations(null);
                },
              }}
            />
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default HomePage;
