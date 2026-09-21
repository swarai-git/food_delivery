import { generateAIRecommendations } from "./recommendations.service.js";
import AppError from "../../utils/AppError.js";
import axios from "axios";

export const getRecommendations = async (req, res, next) => {
  try {
    const { userText, lat, lng } = req.body;
    const userId = req.user?.userId || null;

    let weatherCondition = "clear";
    
    // Attempt to fetch weather if lat and lng provided
    if (lat && lng && process.env.WEATHER_API_KEY) {
      try {
        const weatherUrl = "https://api.weatherapi.com/v1/current.json?key=" + process.env.WEATHER_API_KEY + "&q=" + lat + "," + lng;
        const weatherResponse = await axios.get(weatherUrl);
        weatherCondition = weatherResponse.data.current.condition.text;
      } catch (err) {
        console.error("Failed to fetch weather", err.message);
      }
    }
     
    const recommendations = await generateAIRecommendations(userId, userText || "", lat, lng, weatherCondition);

    res.status(200).json({
      success: true,
      weatherContext: weatherCondition,
      data: recommendations
    });
  } catch (error) {
    next(new AppError("Failed to generate recommendations: " + error.message, 500));
  }
};
