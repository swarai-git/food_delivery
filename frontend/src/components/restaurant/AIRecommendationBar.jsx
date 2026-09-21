import { useState } from "react";
import { Sparkles, MapPin, Search, X } from "lucide-react";
import api from "../../api/axiosInstance.js";

const AIRecommendationBar = ({ onRecommendationsFetched }) => {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [weatherContext, setWeatherContext] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      // Pass hardcoded lat/lng for now (Mumbai for demo)
      const res = await api.post("/recommendations/ai", {
        userText: text,
        lat: 19.0760,
        lng: 72.8777
      });
      setWeatherContext(res.data.weatherContext);
      onRecommendationsFetched(res.data.data);
      setIsOpen(false); // Close on submit
    } catch (error) {
      console.error("AI Fetch error", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-4 rounded-full shadow-2xl hover:shadow-purple-500/50 hover:scale-110 transition-all duration-300 flex items-center justify-center"
      >
        {isOpen ? <X size={24} /> : <Sparkles size={24} />}
      </button>

      {/* Floating Chat Widget */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[90vw] sm:w-[400px] bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-6 shadow-2xl text-white overflow-hidden animate-fade-in-up">
          <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
            <Sparkles size={120} />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
              <Sparkles className="text-yellow-300" size={20} /> AI Food Matchmaker
            </h2>
            <p className="text-purple-100 mb-4 text-xs">
              Tell us how you are feeling, what you are craving, or what the weather is like, and we will find the perfect meal for you.
            </p>

            <form onSubmit={handleSearch} className="flex flex-col gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="e.g., 'I want comfort food'"
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-300 shadow-inner"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={loading || !text.trim()}
                className="bg-white text-indigo-600 w-full py-2 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-70"
              >
                {loading ? "Analyzing..." : "Find My Meal"}
              </button>
            </form>
            
            {weatherContext && weatherContext !== "clear" && (
              <div className="mt-3 flex items-center gap-2 text-xs text-purple-200">
                <MapPin size={12} /> Local weather detected: {weatherContext}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AIRecommendationBar;
