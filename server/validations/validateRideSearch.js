const validateRideSearch = ({
  fromLat,
  fromLng,
  toLat,
  toLng,
  date,
  seats,
  page = 1,
  limit = 10,
}) => {
  const dLat = Number(fromLat);
  const dLng = Number(fromLng);
  const destLat = Number(toLat);
  const destLng = Number(toLng);

  if (!Number.isFinite(dLat) || !Number.isFinite(dLng)) {
    return {
      success: false,
      message: "Departure coordinates are required and must be valid",
    };
  }

  if (!Number.isFinite(destLat) || !Number.isFinite(destLng)) {
    return {
      success: false,
      message: "Destination coordinates are required and must be valid",
    };
  }

  // Calculate rough distance to prevent same location search (Haversine)
  const R = 6371;
  const radLat = ((destLat - dLat) * Math.PI) / 180;
  const radLon = ((destLng - dLng) * Math.PI) / 180;
  const a =
    Math.sin(radLat / 2) * Math.sin(radLat / 2) +
    Math.cos((dLat * Math.PI) / 180) *
      Math.cos((destLat * Math.PI) / 180) *
      Math.sin(radLon / 2) *
      Math.sin(radLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = R * c;

  if (distanceKm < 1.5) {
    return {
      success: false,
      message: "Departure and destination must be at least 1.5 km apart",
    };
  }

  if (!date || typeof date !== "string" || !date.trim()) {
    return {
      success: false,
      message: "Travel date is required",
    };
  }

  const dateValue = date.trim();
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (!datePattern.test(dateValue)) {
    return {
      success: false,
      message: "Travel date must be in YYYY-MM-DD format",
    };
  }

  const [year, month, day] = dateValue.split("-").map(Number);
  const travelDate = new Date(Date.UTC(year, month - 1, day));

  if (
    travelDate.getUTCFullYear() !== year ||
    travelDate.getUTCMonth() !== month - 1 ||
    travelDate.getUTCDate() !== day
  ) {
    return {
      success: false,
      message: "Invalid travel date",
    };
  }

  const today = new Date();

  const todayUTC = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );

  if (travelDate < todayUTC) {
    return {
      success: false,
      message: "Travel date cannot be in the past",
    };
  }

  const seatsNumber = Number(seats);

  if (!Number.isInteger(seatsNumber) || seatsNumber < 1) {
    return {
      success: false,
      message: "Seats must be a positive whole number",
    };
  }

  const pageNumber = Number(page);

  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    return {
      success: false,
      message: "Page must be a positive whole number",
    };
  }

  const limitNumber = Number(limit);

  if (!Number.isInteger(limitNumber) || limitNumber < 1) {
    return {
      success: false,
      message: "Limit must be a positive whole number",
    };
  }

  if (limitNumber > 50) {
    return {
      success: false,
      message: "Limit cannot be greater than 50",
    };
  }

  return {
    success: true,
    data: {
      departureLat: dLat,
      departureLng: dLng,
      destinationLat: destLat,
      destinationLng: destLng,
      travelDate,
      seats: seatsNumber,
      page: pageNumber,
      limit: limitNumber,
    },
  };
};

export default validateRideSearch;
