"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Calendar, Clock, MapPin, ArrowRight, Home } from "lucide-react";
import { format } from "date-fns";
import { useBooking } from "@/lib/hooks/use-rooms";
import ProtectedLayout from "@/app/protected-layout-new";

function BookingSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookingId = searchParams.get("booking_id");

  // Use custom hook for fetching booking
  const { data: booking, isLoading } = useBooking(bookingId);

  if (isLoading) {
    return (
      <ProtectedLayout requireAuth={true}>
        <div className="container mx-auto p-6 max-w-2xl min-h-screen flex items-center justify-center">
        <Card className="w-full">
          <CardHeader>
            <Skeleton className="h-12 w-12 rounded-full mx-auto" />
            <Skeleton className="h-8 w-3/4 mx-auto mt-4" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
      </ProtectedLayout>
    );
  }

  return (
    <ProtectedLayout requireAuth={true}>
      <div className="container mx-auto p-6 max-w-2xl min-h-screen flex items-center justify-center">
      <Card className="w-full">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <CardTitle className="text-3xl">Payment Successful!</CardTitle>
          <CardDescription className="text-base mt-2">
            Your booking has been confirmed. You will receive a confirmation email shortly.
          </CardDescription>
        </CardHeader>

        {booking && (
          <CardContent className="space-y-6">
            {/* Booking Details */}
            <div className="bg-muted/50 rounded-lg p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{booking.room_name}</h3>
                  <p className="text-sm text-muted-foreground">Booking ID: #{booking.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">
                    ${booking.total_amount.toFixed(2)}
                  </p>
                  <p className="text-sm text-muted-foreground capitalize">
                    {booking.payment_status}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">
                      {format(new Date(booking.booking_date), "EEEE, MMMM d, yyyy")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Time</p>
                    <p className="font-medium">
                      {booking.start_time} - {booking.end_time}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Guests</p>
                    <p className="font-medium">{booking.guest_count} people</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => router.push("/room/listing")}
              >
                <Home className="w-4 h-4 mr-2" />
                Go to room listing
              </Button>
              <Button
                className="flex-1"
                onClick={() => router.push("/room/listing")}
              >
                Book Another Room
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              <p>
                Need help? Contact us at{" "}
                <a href="mailto:support@example.com" className="text-primary hover:underline">
                  support@example.com
                </a>
              </p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
    </ProtectedLayout>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={
      <ProtectedLayout requireAuth={true}>
        <div className="container mx-auto p-6 max-w-2xl min-h-screen flex items-center justify-center">
          <Card className="w-full">
            <CardHeader>
              <Skeleton className="h-12 w-12 rounded-full mx-auto" />
              <Skeleton className="h-8 w-3/4 mx-auto mt-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-40 w-full" />
            </CardContent>
          </Card>
        </div>
      </ProtectedLayout>
    }>
      <BookingSuccessContent />
    </Suspense>
  );
}
