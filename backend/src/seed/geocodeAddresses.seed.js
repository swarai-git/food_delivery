import "dotenv/config";
import { geocodeExistingAddresses } from "../modules/users/user.service.js";
import prisma from "../config/database.js";

geocodeExistingAddresses()
  .then(() => prisma.$disconnect())
  .catch((e) => { console.error(e); prisma.$disconnect(); });
