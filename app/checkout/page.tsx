"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarIcon, Clock, MapPin, Users, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import CheckoutForm from "./checkout-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useBooking, useCreatePaymentIntent } from "@/lib/hooks/use-rooms";
import toast from "react-hot-toast";
import ProtectedLayout from "@/app/protected-layout-new";

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookingId = searchParams.get("booking_id");

  const [clientSecret, setClientSecret] = useState<string>("");
  const [paymentIntentCreated, setPaymentIntentCreated] = useState(false);

  // Use custom hooks for data fetching
  const { data: booking, isLoading, error: bookingError } = useBooking(bookingId);
  const createPaymentIntent = useCreatePaymentIntent();

  useEffect(() => {
    // Create payment intent when booking data is available
    if (booking && !clientSecret && !paymentIntentCreated && !createPaymentIntent.isPending) {
      console.log("Creating payment intent for booking:", booking);
      setPaymentIntentCreated(true);
      createPaymentIntent.mutate(
        {
          booking_id: booking.id,
          amount: booking.total_amount,
          currency: "usd",
        },
        {
          onSuccess: (data) => {
            console.log("Payment intent success:", data);
            setClientSecret(data.client_secret);
          },
          onError: (error) => {
            toast.error(error.message || "Failed to create payment. Please try again.");
            setTimeout(() => {
              router.push("/room/listing");
            }, 1500);
          },
        }
      );
    }
  }, [booking, clientSecret, paymentIntentCreated, createPaymentIntent, router]);

  if (isLoading || createPaymentIntent.isPending) {
    return (
      <div className="container mx-auto p-6 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-40 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-60 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const errorMessage = bookingError?.message || createPaymentIntent.error?.message;

  if (errorMessage || (!isLoading && !booking)) {
    return (
      <div className="container mx-auto p-6 max-w-6xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMessage || "Booking not found"}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!booking) return null;

  return (
    <ProtectedLayout requireAuth={true}>
      <div className="container mx-auto p-6 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Complete Your Booking</h1>
          <p className="text-muted-foreground mt-2">
            Review your booking details and complete the payment
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Side - Booking Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
                <CardDescription>Booking ID: #{booking.id}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Room Details */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-lg">{booking.room_name}</h3>
                    <Badge variant={booking.status === "pending" ? "secondary" : "default"}>
                      {booking.status}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    {/* Date */}
                    <div className="flex items-start gap-3">
                      <CalendarIcon className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-medium">
                          {format(new Date(booking.booking_date), "EEEE, MMMM d, yyyy")}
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
                        <p className="text-sm text-muted-foreground">
                          {booking.number_of_slots} slot{booking.number_of_slots > 1 ? "s" : ""}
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

                    {/* Special Requests */}
                    {booking.special_requests && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-sm text-muted-foreground">Special Requests</p>
                          <p className="font-medium text-sm">{booking.special_requests}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Pricing Breakdown */}
                <div className="space-y-2">
                  <h3 className="font-semibold">Pricing Details</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {booking.number_of_slots} slot{booking.number_of_slots > 1 ? "s" : ""}
                      </span>
                      <span>${booking.total_amount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Total */}
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total Amount</span>
                  <span className="text-2xl font-bold text-primary">
                    ${booking.total_amount.toFixed(2)}
                  </span>
                </div>

                {/* Hold Expiration Warning */}
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    This booking is held until{" "}
                    {format(new Date(booking.hold_expires_at), "h:mm a")}. Please complete payment
                    before this time.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>

          {/* Right Side - Stripe Payment Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Payment Details</CardTitle>
                <CardDescription>Enter your card information to complete the booking</CardDescription>
              </CardHeader>
              <CardContent>
                {clientSecret && (
                  <Elements
                    stripe={stripePromise}
                    options={{
                      clientSecret,
                      appearance: {
                        theme: "stripe",
                      },
                    }}
                  >
                    <CheckoutForm bookingId={bookingId || ""} amount={booking.total_amount} />
                  </Elements>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedLayout>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <ProtectedLayout requireAuth={true}>
        <div className="container mx-auto p-6 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-40 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-3/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-60 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </ProtectedLayout>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
