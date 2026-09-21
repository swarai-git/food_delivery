
import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { uploadImage, deleteImage } from "../../utils/cloudinary.js";
import fs from "fs/promises";


export const addMenuItem = async (restaurantId, ownerId, data, file) => {
  // Verify restaurant ownership
  const restaurant = await prisma.restaurant.findFirst({
    where: { id: restaurantId, ownerId },
  });

  if (!restaurant) {
    if (file) await fs.unlink(file.path).catch(() => {});
    throw new AppError("Restaurant not found or access denied.", 404);
  }

  let imageUrl = data.imageUrl || null;
  let imagePublicId = null;

  if (file) {
    // We upload to a different folder "menu-items" as requested by the user
    const result = await uploadImage(file.path, "menu-items");
    imageUrl = result.url;
    imagePublicId = result.publicId;
    await fs.unlink(file.path).catch(() => {});
  }

  // Ensure price is float
  if (data.price) {
    data.price = parseFloat(data.price);
  }

  return prisma.menuItem.create({
    data: { 
      ...data, 
      restaurantId,
      imageUrl,
      imagePublicId,
    },
  });
};

//Get Menu by Restaurant 
export const getMenuByRestaurant = async (restaurantId) => {
  const items = await prisma.menuItem.findMany({
    where: { restaurantId, isAvailable: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });

  // Group by category for frontend rendering
  const grouped = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return grouped;
};

// Update Menu Item 
export const updateMenuItem = async (menuItemId, restaurantId, ownerId, data, file) => {
  const menuItem = await prisma.menuItem.findFirst({
    where: {
      id: menuItemId,
      restaurantId,
      restaurant: { ownerId },
    },
  });

  if (!menuItem) {
    if (file) await fs.unlink(file.path).catch(() => {});
    throw new AppError("Menu item not found or access denied.", 404);
  }

  let updateData = { ...data };
  
  if (updateData.price) {
    updateData.price = parseFloat(updateData.price);
  }

  if (file) {
    const result = await uploadImage(file.path, "menu-items");
    updateData.imageUrl = result.url;
    updateData.imagePublicId = result.publicId;
    await fs.unlink(file.path).catch(() => {});

    if (menuItem.imagePublicId) {
      await deleteImage(menuItem.imagePublicId);
    }
  }

  return prisma.menuItem.update({
    where: { id: menuItemId },
    data: updateData,
  });
};

export const deleteMenuItem = async (menuItemId, restaurantId, ownerId) => {
  const menuItem = await prisma.menuItem.findFirst({
    where: {
      id: menuItemId,
      restaurantId,
      restaurant: { ownerId },
    },
  });

  if (!menuItem) {
    throw new AppError("Menu item not found or access denied.", 404);
  }

  if (menuItem.imagePublicId) {
    await deleteImage(menuItem.imagePublicId);
  }

  return prisma.menuItem.update({
    where: { id: menuItemId },
    data: { 
      isAvailable: false,
      imageUrl: null,
      imagePublicId: null
    },
  });
};