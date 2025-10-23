"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calendar, Clock, MapPin, Users, AlertCircle, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { useUserBookings } from "@/lib/hooks/use-rooms";
import ProtectedLayout from "@/app/protected-layout-new";
import { AppHeader } from "@/app/components/app-header";

export default function BookingsListPage() {
  const router = useRouter();

  // Fetch all bookings (userId is optional, omit it to get all bookings)
  const { data: bookings, isLoading, error } = useUserBookings();

  if (isLoading) {
    return (
      <ProtectedLayout requireAuth={true} requireStaff={true}>
        <AppHeader />
        <div className="container mx-auto p-6 max-w-6xl">
          <div className="mb-8">
            <Skeleton className="h-10 w-64 mb-2" />
            <Skeleton className="h-5 w-96" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-32 mt-2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-32 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </ProtectedLayout>
    );
  }

  if (error) {
    return (
      <ProtectedLayout requireAuth={true} requireStaff={true}>
        <AppHeader />
        <div className="container mx-auto p-6 max-w-6xl">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <p className="font-semibold">Failed to load bookings</p>
              <p className="text-sm mt-1">{error.message}</p>
            </AlertDescription>
          </Alert>
        </div>
      </ProtectedLayout>
    );
  }

  const getStatusBadge = (status: string, paymentStatus: string) => {
    if (paymentStatus === "succeeded" && status === "confirmed") {
      return <Badge className="bg-green-500">Confirmed</Badge>;
    }
    if (paymentStatus === "pending") {
      return <Badge variant="secondary">Payment Pending</Badge>;
    }
    if (status === "cancelled") {
      return <Badge variant="destructive">Cancelled</Badge>;
    }
    if (status === "expired") {
      return <Badge variant="outline">Expired</Badge>;
    }
    return <Badge variant="secondary">{status}</Badge>;
  };

  return (
    <ProtectedLayout requireAuth={true} requireStaff={true}>
      <AppHeader />
      <div className="container mx-auto p-6 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Bookings</h1>
          <p className="text-muted-foreground">
            View and manage all your room bookings
          </p>
        </div>

        {!bookings || bookings.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No bookings yet</h3>
              <p className="text-muted-foreground mb-6 text-center">
                You have not made any bookings. Start exploring our available rooms!
              </p>
              <Button onClick={() => router.push("/room/listing")}>
                Browse Rooms
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{booking.room_name}</CardTitle>
                      <CardDescription className="mt-1">
                        Booking ID: #{booking.id}
                      </CardDescription>
                    </div>
                    {getStatusBadge(booking.status, booking.payment_status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Date */}
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-medium">
                          {format(new Date(booking.booking_date), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>

                    {/* Time */}
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Time</p>
                        <p className="font-medium">
                          {booking.start_time} - {booking.end_time}
                        </p>
                      </div>
                    </div>

                    {/* Guests */}
                    <div className="flex items-start gap-3">
                      <Users className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Guests</p>
                        <p className="font-medium">{booking.guest_count} people</p>
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="font-semibold text-lg text-primary">
                          ${booking.total_amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Special Requests */}
                  {booking.special_requests && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-muted-foreground mb-1">Special Requests:</p>
                      <p className="text-sm">{booking.special_requests}</p>
                    </div>
                  )}

                  {/* Actions */}
                  {booking.payment_status === "pending" && (
                    <div className="mt-4 pt-4 border-t flex gap-3">
                      <Button
                        size="sm"
                        onClick={() => router.push(`/checkout?booking_id=${booking.id}`)}
                      >
                        Complete Payment
                      </Button>
                      <Button size="sm" variant="outline">
                        Cancel Booking
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedLayout>
  );
}
