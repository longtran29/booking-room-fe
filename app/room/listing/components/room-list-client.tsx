"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookingDialog } from "./booking-dialog";
import { RoomFilters, FilterState } from "./room-filters";
import { useRooms } from "@/lib/hooks/use-rooms";
import { Loader2 } from "lucide-react";

export function RoomListClient() {
  const { data: rooms, isLoading, error } = useRooms();

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: "",
    minPrice: 0,
    maxPrice: 500,
    minCapacity: 1,
    showAvailableOnly: true,
  });

  const filteredRooms = useMemo(() => {
    if (!rooms || !Array.isArray(rooms)) return [];
    return rooms.filter((room) => {
      // Search filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesName = room.name.toLowerCase().includes(query);
        const matchesDescription = room.description.toLowerCase().includes(query);
        if (!matchesName && !matchesDescription) return false;
      }

      // Price filter
      const price = typeof room.price_per_slot === 'number' ? room.price_per_slot : parseFloat(room.price_per_slot);
      if (price < filters.minPrice || price > filters.maxPrice) return false;

      // Capacity filter
      if (room.capacity < filters.minCapacity) return false;

      // Availability filter
      if (filters.showAvailableOnly && !room.is_available) return false;

      return true;
    });
  }, [rooms, filters]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading rooms...</span>
      </div>
    );
  }

  if (error) {
    console.error("Error loading rooms:", error);
    return (
      <div className="text-center py-12">
        <p className="text-lg text-destructive">Failed to load rooms. Please try again later.</p>
        <p className="text-sm text-muted-foreground mt-2">Error: {error.message}</p>
      </div>
    );
  }

  if (!rooms || !Array.isArray(rooms) || rooms.length === 0) {
    console.log("Rooms data:", rooms, "Type:", typeof rooms, "Is Array:", Array.isArray(rooms));
    return (
      <div className="text-center py-12">
        <p className="text-lg text-muted-foreground">No rooms available at the moment.</p>
        {rooms && !Array.isArray(rooms) && (
          <p className="text-sm text-destructive mt-2">API returned unexpected format</p>
        )}
      </div>
    );
  }

  return (
    <>
      {/* <RoomFilters onFilterChange={setFilters} /> */}

      {filteredRooms.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-lg text-muted-foreground">
            No rooms match your filters. Try adjusting your search criteria.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-4 text-sm text-muted-foreground">
            Showing {filteredRooms.length} of {rooms.length} rooms
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <Card key={room.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-xl">{room.name}</CardTitle>
                    {room.is_available ? (
                      <Badge variant="default" className="bg-green-500">
                        Available
                      </Badge>
                    ) : (
                      <Badge variant="destructive">Unavailable</Badge>
                    )}
                  </div>
                  <CardDescription className="line-clamp-2">
                    {room.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Price per slot:</span>
                      <span className="font-semibold text-lg">
                        ${room.price_per_slot}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Capacity:</span>
                      <span className="font-medium">{room.capacity} people</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Hours:</span>
                      <span className="font-medium">
                        {room.opening_time} - {room.closing_time}
                      </span>
                    </div>

                    {room.amenities && Array.isArray(room.amenities) && room.amenities.length > 0 && (
                      <div className="pt-2">
                        <p className="text-sm text-muted-foreground mb-2">Amenities:</p>
                        <div className="flex flex-wrap gap-1">
                          {room.amenities.map((amenity: string, index: number) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {amenity}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-4">
                      <BookingDialog room={room} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </>
  );
}
