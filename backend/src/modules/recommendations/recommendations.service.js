import prisma from "../../config/database.js";

// A basic heuristic NLP engine that acts like an AI text parser
const parseUserMood = (text) => {
  const lowerText = text.toLowerCase();
  
  let tags = [];
  
  if (lowerText.match(/healthy|diet|salad|light|vegan|veg|gym/)) tags.push("healthy");
  if (lowerText.match(/comfort|tired|stress|heavy|cheat|burger|pizza/)) tags.push("comfort");
  if (lowerText.match(/spicy|hot|chili|fire/)) tags.push("spicy");
  if (lowerText.match(/sweet|dessert|cake|sugar|craving/)) tags.push("sweet");
  
  return tags;
};

// Weather mapping logic (mocked for now, but ready to accept weather.com data)
const getWeatherModifier = (weatherCondition) => {
  const condition = weatherCondition?.toLowerCase() || "clear";
  if (condition.includes("rain") || condition.includes("cold")) return "comfort";
  if (condition.includes("hot") || condition.includes("sunny")) return "healthy";
  return null;
};

export const generateAIRecommendations = async (userId, userText, lat, lng, weatherCondition) => {
  // 1. Analyze user text
  const userMoodTags = parseUserMood(userText);
  
  // 2. Fetch all restaurants and menu items
  const restaurants = await prisma.restaurant.findMany({
    include: {
      menuItems: true
    }
  });
  
  // 3. Fetch user history to find favorite cuisines
  let favoriteCuisines = [];
  if (userId) {
    const history = await prisma.order.findMany({
      where: { userId },
      include: { orderItems: { include: { menuItem: { include: { restaurant: true } } } } }
    });
    
    // Simplistic frequency map
    const cuisineCounts = {};
    history.forEach(order => {
      order.orderItems.forEach(item => {
        const cuisine = item.menuItem.restaurant.cuisineType;
        cuisineCounts[cuisine] = (cuisineCounts[cuisine] || 0) + 1;
      });
    });
    favoriteCuisines = Object.keys(cuisineCounts).sort((a, b) => cuisineCounts[b] - cuisineCounts[a]);
  }
  
  const weatherTag = getWeatherModifier(weatherCondition);
  if (weatherTag && !userMoodTags.includes(weatherTag)) {
    userMoodTags.push(weatherTag);
  }

  // 4. Scoring Engine
  const scoredRestaurants = restaurants.map((restaurant) => {
    let score = 0;
    let matchReasons = [];

    // Base Rating Score (0 - 20 points)
    score += (restaurant.rating / 5) * 20;
    matchReasons.push(`Highly rated (${restaurant.rating}?)`);

    const rCuisine = restaurant.cuisineType.toLowerCase();

    // History Modifier (0 - 30 points)
    if (favoriteCuisines.includes(restaurant.cuisineType)) {
      score += 30;
      matchReasons.push(`Matches your favorite cuisine (${restaurant.cuisineType})`);
    }

    // Mood & Keyword Modifier (0 - 50 points)
    let moodScore = 0;
    if (userMoodTags.includes("healthy") && (rCuisine.includes("healthy") || rCuisine.includes("salad") || restaurant.isVeg)) {
      moodScore += 40;
      matchReasons.push("Perfect healthy option for you.");
    }
    if (userMoodTags.includes("comfort") && (rCuisine.includes("italian") || rCuisine.includes("burger") || rCuisine.includes("pizza"))) {
      moodScore += 40;
      matchReasons.push("Great comfort food to relax.");
    }
    if (userMoodTags.includes("spicy") && (rCuisine.includes("indian") || rCuisine.includes("mexican"))) {
      moodScore += 40;
      matchReasons.push("Satisfies your spicy cravings!");
    }
    if (userMoodTags.includes("sweet") && (rCuisine.includes("dessert") || rCuisine.includes("bakery"))) {
      moodScore += 40;
      matchReasons.push("Something sweet for your mood.");
    }
    
    score += moodScore;

    // Delivery Speed Modifier (simulated)
    const mockEta = Math.floor(Math.random() * 30) + 15; // 15-45 mins
    if (mockEta < 25) {
      score += 10;
      matchReasons.push(`Super fast delivery (~${mockEta} mins)`);
    }

    return {
      ...restaurant,
      recommendationScore: score,
      aiExplanation: matchReasons.join(" | "),
      eta: mockEta
    };
  });

  // Sort by highest score first
  scoredRestaurants.sort((a, b) => b.recommendationScore - a.recommendationScore);
  
  // Return top 10
  return scoredRestaurants.slice(0, 10);
};
