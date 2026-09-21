

import prisma from "../../config/database.js";
import { calculateDistance } from "../../utils/eta.js";


const SEARCH_RADIUS_KM = 10;

export const findBestAgent = async (restaurant) => {

  const agents = await prisma.deliveryAgent.findMany({
    where: {
      availabilityStatus: "AVAILABLE",
      isActive: true,
      currentLatitude: {
        not: null,
      },
      currentLongitude: {
        not: null,
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          phone: true,
        },
      },
    },
  });

  if (agents.length === 0) {
    return null;
  }

  const rankedAgents = agents
    .map((agent) => {

      const distance = calculateDistance(
        restaurant.latitude,
        restaurant.longitude,
        agent.currentLatitude,
        agent.currentLongitude
      );

      return {
        ...agent,
        distance,
      };
    })

   
    .filter((agent) => agent.distance <= SEARCH_RADIUS_KM)
    .sort((a, b) => a.distance - b.distance);

  if (rankedAgents.length === 0) {
    return null;
  }

  return rankedAgents[0];
};