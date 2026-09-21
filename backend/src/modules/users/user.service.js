
import prisma   from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import bcrypt   from "bcryptjs";

const geocodeAddress = async ({ line1, line2, city, state, pincode }) => {
  try {
    const query = [line1, line2, city, state, pincode, "India"]
      .filter(Boolean)
      .join(", ");

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&countrycodes=in`;

    const response = await fetch(url, {
      headers: {
    
        "User-Agent": "QuickBite-FoodDelivery/1.0",
      },
    });

    if (!response.ok) {
      console.warn("[Geocoding] Nominatim request failed:", response.status);
      return { latitude: null, longitude: null };
    }

    const data = await response.json();

    if (data.length > 0) {
      console.log(`[Geocoding] ✅ Found: ${data[0].display_name}`);
      return {
        latitude:  parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon),
      };
    }

    const fallbackQuery = `${city}, ${pincode}, India`;
    const fallbackUrl   = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fallbackQuery)}&limit=1&countrycodes=in`;

    const fallbackResponse = await fetch(fallbackUrl, {
      headers: { "User-Agent": "QuickBite-FoodDelivery/1.0" },
    });
    const fallbackData = await fallbackResponse.json();

    if (fallbackData.length > 0) {
      console.log(`[Geocoding]  Fallback found: ${fallbackData[0].display_name}`);
      return {
        latitude:  parseFloat(fallbackData[0].lat),
        longitude: parseFloat(fallbackData[0].lon),
      };
    }

    console.warn(`[Geocoding]  No results for: ${query}`);
    return { latitude: null, longitude: null };

  } catch (error) {
    // Never crash if geocoding fails — just store without coordinates
    console.error("[Geocoding] Error:", error.message);
    return { latitude: null, longitude: null };
  }
};

export const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where:  { id: userId },
    select: {
      id:        true,
      name:      true,
      email:     true,
      phone:     true,
      role:      true,
      createdAt: true,
    },
  });

  if (!user) throw new AppError("User not found.", 404);
  return user;
};

export const updateProfile = async (userId, { name, phone }) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data:  { name, phone },
    select: {
      id:    true,
      name:  true,
      email: true,
      phone: true,
      role:  true,
    },
  });
  return user;
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError("User not found.", 404);

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) throw new AppError("Current password is incorrect.", 400);

  const hash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: userId },
    data:  { passwordHash: hash },
  });
};

export const getAddresses = async (userId) => {
  return prisma.address.findMany({
    where:   { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
};

export const addAddress = async (userId, { label, line1, line2, city, state, pincode, isDefault }) => {

  // If this is the first address, make it default automatically
  const existingCount = await prisma.address.count({ where: { userId } });
  const shouldBeDefault = isDefault || existingCount === 0;

  // Auto-geocode the address to get coordinates
  const { latitude, longitude } = await geocodeAddress({ line1, line2, city, state, pincode });

  // If setting as default, unset all other defaults first
  if (shouldBeDefault) {
    await prisma.address.updateMany({
      where: { userId },
      data:  { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      userId,
      label,
      line1,
      line2:     line2     || null,
      city,
      state,
      pincode,
      isDefault: shouldBeDefault,
      latitude,   
      longitude,   
    },
  });

  return address;
};


export const updateAddress = async (userId, addressId, updateData) => {
  const existing = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!existing) throw new AppError("Address not found.", 404);

  // Re-geocode only if address fields changed
  let coords = { latitude: existing.latitude, longitude: existing.longitude };
  const addressChanged =
    updateData.line1   !== existing.line1   ||
    updateData.city    !== existing.city    ||
    updateData.state   !== existing.state   ||
    updateData.pincode !== existing.pincode;

  if (addressChanged) {
    coords = await geocodeAddress({
      line1:   updateData.line1   ?? existing.line1,
      line2:   updateData.line2   ?? existing.line2,
      city:    updateData.city    ?? existing.city,
      state:   updateData.state   ?? existing.state,
      pincode: updateData.pincode ?? existing.pincode,
    });
  }

  // Handle default address change
  if (updateData.isDefault) {
    await prisma.address.updateMany({
      where: { userId, NOT: { id: addressId } },
      data:  { isDefault: false },
    });
  }

  return prisma.address.update({
    where: { id: addressId },
    data: {
      ...updateData,
      latitude:  coords.latitude,
      longitude: coords.longitude,
    },
  });
};


export const deleteAddress = async (userId, addressId) => {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) throw new AppError("Address not found.", 404);

  await prisma.address.delete({ where: { id: addressId } });

  if (address.isDefault) {
    const next = await prisma.address.findFirst({
      where:   { userId },
      orderBy: { createdAt: "desc" },
    });
    if (next) {
      await prisma.address.update({
        where: { id: next.id },
        data:  { isDefault: true },
      });
    }
  }
};


export const setDefaultAddress = async (userId, addressId) => {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) throw new AppError("Address not found.", 404);


  await prisma.address.updateMany({
    where: { userId },
    data:  { isDefault: false },
  });

  return prisma.address.update({
    where: { id: addressId },
    data:  { isDefault: true },
  });
};

export const geocodeExistingAddresses = async () => {
  const addresses = await prisma.address.findMany({
    where: {
      OR: [
        { latitude:  null },
        { longitude: null },
      ],
    },
  });

  console.log(`[Geocoding] Found ${addresses.length} addresses without coordinates`);

  for (const address of addresses) {
    const { latitude, longitude } = await geocodeAddress(address);

    if (latitude && longitude) {
      await prisma.address.update({
        where: { id: address.id },
        data:  { latitude, longitude },
      });
      console.log(`[Geocoding] Updated: ${address.label} → ${latitude}, ${longitude}`);
    }

    // Rate limit — Nominatim allows 1 request per second
    await new Promise((r) => setTimeout(r, 1100));
  }

  console.log("[Geocoding]  Done geocoding existing addresses");
};
