"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/database";

export interface Room {
  id: number;
  name: string;
  description: string;
  price_per_slot: number;
  capacity: number;
  amenities: string[];
  is_available: boolean;
  slot_duration_minutes: number;
  opening_time: string;
  closing_time: string;
  created_at: string;
  updated_at: string;
}

export interface RoomsResponse {
  count: number;
  rooms: Room[];
}

export interface BookingData {
  room_id: number;
  booking_date: string;
  start_time: string;
  end_time: string;
  guest_count: number;
  special_requests?: string;
  customer_info: {
    name: string;
    email: string;
    phone: string;
  };
  total_amount: number;
}

// Fetch all rooms
export function useRooms() {
  return useQuery<Room[]>({
    queryKey: ["rooms"],
    queryFn: async () => {
      const response = await apiFetch("/rooms");
      if (!response.ok) {
        throw new Error("Failed to fetch rooms");
      }
      const data: RoomsResponse = await response.json();
      return data.rooms; // Extract rooms array from response
    },
    staleTime: 60 * 1000, // 60 seconds
    refetchInterval: 60 * 1000, // Refetch every 60 seconds (like ISR)
  });
}

// Fetch single room or all rooms if roomId not provided
export function useRoom(roomId?: number) {
  return useQuery<Room | Room[]>({
    queryKey: roomId ? ["room", roomId] : ["rooms"],
    queryFn: async () => {
      const endpoint = roomId ? `/rooms/${roomId}` : "/rooms";
      const response = await apiFetch(endpoint);
      if (!response.ok) {
        throw new Error("Failed to fetch room(s)");
      }
      const data = await response.json();
      // If fetching all rooms, extract from paginated response
      if (!roomId && data.rooms) {
        return data.rooms;
      }
      return data;
    },
    staleTime: 60 * 1000,
    refetchInterval: roomId ? undefined : 60 * 1000, // Only auto-refetch for all rooms
  });
}

// Booking interfaces
export interface BookingDetails {
  id: number;
  room_id: number;
  room_name: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  guest_count: number;
  total_amount: number;
  number_of_slots: number;
  status: string;
  payment_status: string;
  special_requests?: string;
  hold_expires_at: string;
}

export interface PaymentIntentData {
  booking_id: number;
  amount: number;
  currency: string;
}

export interface PaymentIntentResponse {
  payment_intent_id: string;
  client_secret: string;
  amount: number;
  currency: string;
  status: string;
  booking_id: number;
}

// Get single booking by ID
export function useBooking(bookingId: string | null) {
  return useQuery<BookingDetails>({
    queryKey: ["booking", bookingId],
    queryFn: async () => {
      const response = await apiFetch(`/bookings/${bookingId}`, {
        requiresAuth: true,
      });

      if (!response.ok) {
        throw new Error("Failed to fetch booking");
      }

      return response.json();
    },
    enabled: !!bookingId, // Only run query if bookingId exists
  });
}

// Paginated bookings response
export interface PaginatedBookingsResponse {
  count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  bookings: BookingDetails[];
}

// Get all bookings (if userId provided, get user's bookings; otherwise get all bookings)
export function useUserBookings(userId?: string | null) {
  return useQuery<BookingDetails[]>({
    queryKey: userId ? ["user-bookings", userId] : ["all-bookings"],
    queryFn: async () => {
      // If userId is provided, fetch user-specific bookings; otherwise get all bookings
      const endpoint = userId
        ? `/user/${userId}/bookings`
        : "/bookings/all";

      const response = await apiFetch(endpoint, {
        requiresAuth: true,
      });

      if (!response.ok) {
        throw new Error("Failed to fetch bookings");
      }

      const data = await response.json();
      return data.bookings || [];
    },
  });
}

// Get paginated bookings with infinite scroll support
export function usePaginatedBookings(page: number = 1, limit: number = 10, userId?: string | null) {
  return useQuery<PaginatedBookingsResponse>({
    queryKey: userId ? ["user-bookings-paginated", userId, page, limit] : ["all-bookings-paginated", page, limit],
    queryFn: async () => {
      // If userId is provided, fetch user-specific bookings; otherwise get all bookings
      const endpoint = userId
        ? `/user/${userId}/bookings?page=${page}&limit=${limit}`
        : `/bookings/all?page=${page}&limit=${limit}`;

      const response = await apiFetch(endpoint, {
        requiresAuth: true,
      });

      if (!response.ok) {
        throw new Error("Failed to fetch bookings");
      }

      return response.json();
    },
  });
}

// Create booking
export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingData: BookingData) => {
      const response = await apiFetch("/bookings/", {
        method: "POST",
        requiresAuth: true,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create booking");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch rooms to update availability
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

// Create payment intent
export function useCreatePaymentIntent() {
  return useMutation({
    mutationFn: async (paymentData: PaymentIntentData) => {
      console.log("Creating payment intent with data:", paymentData);

      const response = await apiFetch("/payment-intent/", {
        method: "POST",
        requiresAuth: true,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentData),
      });

      console.log("Payment intent response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();

        try {
          const error = JSON.parse(errorText);
          throw new Error(error.error || error.detail || "Failed to create payment intent");
        } catch (e) {
          throw new Error(`Server error: ${response.status} - ${errorText}`);
        }
      }

      const data = await response.json();
      console.log("Payment intent created:", data);
      return data as PaymentIntentResponse;
    },
  });
}
