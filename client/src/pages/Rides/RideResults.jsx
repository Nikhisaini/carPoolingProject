import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Car,
  Clock,
  IndianRupee,
  Loader2,
  MapPin,
  Users,
} from "lucide-react";
import { format } from "date-fns";
import { useLocation, useNavigate } from "react-router-dom";
import api from "@/services/Api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Map, { Marker, Source, Layer } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

function RideResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const { departureLocation, destinationLocation, travelDate, seats } =
    location.state || {};
  const from = departureLocation?.city;
  const to = destinationLocation?.city;
  const fromLat = departureLocation?.latitude;
  const fromLng = departureLocation?.longitude;
  const toLat = destinationLocation?.latitude;
  const toLng = destinationLocation?.longitude;
  const date = travelDate;
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalRides: 0,
    totalPages: 0,
    hasNextPage: false,
  });
  const [hoveredRideId, setHoveredRideId] = useState(null);

  useEffect(() => {
    if (!from || !to || !date || !seats) {
      navigate("/search", { replace: true });
    }
  }, [from, to, date, seats, navigate]);

  const getRides = async (page = 1) => {
    try {
      setLoading(true);
      setErrorMessage("");
      const res = await api.get("/ride/search", {
        params: {
          fromLat,
          fromLng,
          toLat,
          toLng,
          date,
          seats,
          page,
          limit: 10,
        },
      });
      const result = res.data?.data;
      setRides(result?.rides || []);
      setPagination(
        result?.pagination || {
          page,
          limit: 10,
          totalRides: 0,
          totalPages: 0,
          hasNextPage: false,
        },
      );
    } catch (error) {
      console.error("Search Rides Error:", error);
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to load rides.",
      );
      setRides([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!from || !to || !date || !seats) {
      return;
    }
    getRides(1);
  }, [from, to, date, seats]);

  useEffect(() => {
    if (!from || !to || !date || !seats) {
      return;
    }
    getRides(1);
  }, [from, to, date, seats]);

  const handlePreviousPage = () => {
    if (pagination.page <= 1) {
      return;
    }
    getRides(pagination.page - 1);
  };
  const handleNextPage = () => {
    if (!pagination.hasNextPage) {
      return;
    }
    getRides(pagination.page + 1);
  };
  const handleViewRide = (rideId) => {
    navigate(`/ride/${rideId}`, {
      state: {
        requestedSeats: Number(seats),
      },
    });
  };
  const handleBackToSearch = () => {
    navigate("/search");
  };

  if (!from || !to || !date || !seats) {
    return null;
  }

  const formattedSearchDate = new Date(`${date}T00:00:00`);

  const getMapBounds = () => {
    if (rides.length === 0) {
      if (fromLat && fromLng) {
        return [
          [fromLng - 0.05, fromLat - 0.05],
          [fromLng + 0.05, fromLat + 0.05]
        ];
      }
      return [
        [72.8, 18.9],
        [77.2, 28.6]
      ]; // Default approx India bounds
    }

    let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
    rides.forEach(ride => {
      const dLng = ride.departureLocationId?.longitude;
      const dLat = ride.departureLocationId?.latitude;
      
      if (dLng !== undefined) { minLng = Math.min(minLng, dLng); maxLng = Math.max(maxLng, dLng); }
      if (dLat !== undefined) { minLat = Math.min(minLat, dLat); maxLat = Math.max(maxLat, dLat); }
    });

    if (minLng === Infinity) return null;
    
    // add padding if points are too close
    if (maxLng - minLng < 0.02) {
      minLng -= 0.02;
      maxLng += 0.02;
    }
    if (maxLat - minLat < 0.02) {
      minLat -= 0.02;
      maxLat += 0.02;
    }
    
    return [
      [minLng, minLat],
      [maxLng, maxLat]
    ];
  };

  const mapBounds = getMapBounds();

  return (
    <div className="flex w-full flex-col lg:flex-row lg:h-[calc(100vh-64px)]">
      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6 lg:px-8 lg:w-1/2 xl:w-5/12">
        <div className="mb-7">
          <p className="text-sm font-medium text-blue-600">Search results</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Available rides
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Choose a ride that works best for you.
          </p>
        </div>

      <Card className="mb-5 border-gray-200 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-gray-900">
                {from}
              </span>
            </div>
            <ArrowRight className="h-4 w-4 text-gray-400" />
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-semibold text-gray-900">{to}</span>
            </div>

            <div className="hidden h-5 w-px bg-gray-200 sm:block" />
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CalendarDays className="h-4 w-4" />
              {format(formattedSearchDate, "EEE, MMM d, yyyy")}
            </div>

            <div className="hidden h-5 w-px bg-gray-200 sm:block" />
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              {seats} {Number(seats) === 1 ? "seat" : "seats"}
            </div>
          </div>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex min-h-64 items-center justify-center rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
            <p className="text-sm text-gray-500">
              Searching for available rides...
            </p>
          </div>
        </div>
      )}

      {!loading && errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h3 className="font-semibold text-red-800">Unable to load rides</h3>
          <p className="mt-1 text-sm text-red-600">{errorMessage}</p>
          <Button
            type="button"
            onClick={() => getRides(pagination.page)}
            className="mt-4"
          >
            Try again
          </Button>
        </div>
      )}

      {!loading && !errorMessage && rides.length === 0 && (
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="flex min-h-64 flex-col items-center justify-center p-8 text-center">
            <Car className="h-12 w-12 text-gray-400" />
            <h2 className="mt-4 text-xl font-semibold text-gray-900">
              No rides found
            </h2>
            <p className="mt-2 max-w-md text-sm text-gray-500">
              We couldn't find any rides matching your search. Try another date,
              route, or number of seats.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={handleBackToSearch}
              className="mt-5 gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Modify search
            </Button>
          </CardContent>
        </Card>
      )}

      {!loading && !errorMessage && rides.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {pagination.totalRides}{" "}
              {pagination.totalRides === 1 ? "ride" : "rides"} found
            </p>

            {pagination.totalPages > 0 && (
              <p className="text-sm text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>
            )}
          </div>

          {rides.map((ride) => {
            const departureDate = new Date(ride.departureAt);
            const owner = ride.ownerId;
            const vehicle = ride.vehicleId;
            const departure = ride.departureLocationId;
            const destination = ride.destinationLocationId;

            return (
              <Card
                key={ride._id}
                onMouseEnter={() => setHoveredRideId(ride._id)}
                onMouseLeave={() => setHoveredRideId(null)}
                className={`border-gray-200 shadow-sm transition hover:border-gray-300 hover:shadow-md cursor-pointer ${hoveredRideId === ride._id ? "ring-2 ring-blue-500 border-transparent" : ""}`}
                onClick={() => handleViewRide(ride._id)}
              >
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-semibold text-gray-900">
                            {departure?.city}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            {departure?.placeName || departure?.address}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <div className="h-px w-8 bg-gray-300" />
                          <ArrowRight className="h-4 w-4 text-gray-400" />
                          <div className="h-px w-8 bg-gray-300" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-semibold text-gray-900">
                            {destination?.city}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            {destination?.placeName || destination?.address}
                          </p>
                        </div>
                      </div>

                      {/* <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                        <div className="flex items-center gap-1.5 text-sm text-gray-600">
                          <CalendarDays className="h-4 w-4 text-gray-400" />
                          {format(departureDate, "EEE, MMM d")}
                        </div>

                        <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
                          <Clock className="h-4 w-4 text-gray-400" />
                          {format(departureDate, "hh:mm a")}
                        </div>

                        <div className="flex items-center gap-1.5 text-sm text-gray-600">
                          <Users className="h-4 w-4 text-gray-400" />
                          {ride.availableSeats} seats available
                        </div>
                      </div> */}
                    </div>

                    <div className="hidden h-16 w-px bg-gray-200 lg:block" />

                    <div className="flex items-center gap-3">
                      {owner?.profileImage ? (
                        <img
                          src={`http://localhost:8081/${owner.profileImage}`}
                          alt={`${owner.firstName} ${owner.lastName}`}
                          className="h-10 w-10 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-600">
                          {owner?.firstName?.charAt(0)}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {owner?.firstName} {owner?.lastName}
                        </p>

                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                          <Car className="h-3.5 w-3.5" />

                          <span className="truncate">
                            {vehicle?.brand} {vehicle?.model}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="hidden h-16 w-px bg-gray-200 lg:block" />
                    <div className="flex items-center justify-between gap-4 lg:min-w-32 lg:flex-col lg:items-end lg:gap-2">
                      <div>
                        <div className="flex items-center gap-0.5">
                          <IndianRupee className="h-4 w-4 text-gray-900" />
                          <span className="text-3xl font-bold text-gray-900">
                            {ride.pricePerSeat}
                          </span>
                        </div>
                        <p className="text-right text-xs text-gray-500">
                          per seat
                        </p>
                      </div>

                      <Button
                        type="button"
                        className="h-9 gap-1.5 rounded-lg px-4"
                      >
                        View ride
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
              <Button
                type="button"
                variant="outline"
                disabled={loading || pagination.page <= 1}
                onClick={handlePreviousPage}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Button>

              <span className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <Button
                type="button"
                variant="outline"
                disabled={loading || !pagination.hasNextPage}
                onClick={handleNextPage}
                className="gap-2"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      {!loading && rides.length > 0 && (
        <div className="mt-5">
          <Button
            type="button"
            variant="ghost"
            onClick={handleBackToSearch}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Modify search
          </Button>
        </div>
      )}
      </div>

      <div className="hidden lg:block lg:w-1/2 xl:w-7/12 bg-slate-50 relative border-l border-slate-200">
        {mapBounds && (
          <Map
            key={`map-${rides.length}-${mapBounds[0][0]}`}
            initialViewState={{
              bounds: mapBounds,
              fitBoundsOptions: { padding: 80 }
            }}
            mapStyle="mapbox://styles/mapbox/streets-v12"
            mapboxAccessToken={MAPBOX_TOKEN}
          >
            {rides.map(ride => {
              const dLng = ride.departureLocationId?.longitude;
              const dLat = ride.departureLocationId?.latitude;
              const isHovered = hoveredRideId === ride._id;
              
              if (!dLng || !dLat) return null;

              return (
                <React.Fragment key={`map-markers-${ride._id}`}>
                  <Marker longitude={dLng} latitude={dLat} anchor="center">
                    <div 
                      className={`relative flex items-center justify-center cursor-pointer bg-white pl-1.5 pr-2.5 py-1.5 rounded-full shadow-md border transition-all ${isHovered ? 'z-20 border-blue-500 scale-105 shadow-lg' : 'z-10 border-gray-200 hover:scale-105'}`}
                      onMouseEnter={() => setHoveredRideId(ride._id)}
                      onMouseLeave={() => setHoveredRideId(null)}
                      onClick={() => handleViewRide(ride._id)}
                    >
                      {ride.ownerId?.profileImage ? (
                        <img 
                          src={`http://localhost:8081/${ride.ownerId.profileImage}`} 
                          alt="driver" 
                          className="w-5 h-5 rounded-full object-cover mr-1.5" 
                        />
                      ) : (
                        <div className="flex w-5 h-5 items-center justify-center rounded-full bg-blue-100 text-[10px] font-semibold text-blue-600 mr-1.5">
                          {ride.ownerId?.firstName?.charAt(0) || "U"}
                        </div>
                      )}
                      <span className="font-semibold text-gray-900 text-xs">
                        ₹{ride.pricePerSeat}
                      </span>
                    </div>
                  </Marker>
                </React.Fragment>
              );
            })}
          </Map>
        )}
      </div>
    </div>
  );
}

export default RideResults;
