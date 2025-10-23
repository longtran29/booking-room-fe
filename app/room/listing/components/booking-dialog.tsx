"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, Clock, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { useCreateBooking } from "@/lib/hooks/use-rooms";
import toast from "react-hot-toast";

interface Room {
  id: number;
  name: string;
  price_per_slot: number;
  capacity: number;
  opening_time: string;
  closing_time: string;
  slot_duration_minutes: number;
}

interface BookingDialogProps {
  room: Room;
}

export function BookingDialog({ room }: BookingDialogProps) {
  const router = useRouter();
  const createBooking = useCreateBooking();
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();

  const handleDateSelect = (date: Date | undefined) => {
    console.log("Selected date:", date);
    setSelectedDate(date);
  };
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [guestCount, setGuestCount] = useState(1);
  const [specialRequests, setSpecialRequests] = useState("");
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // Generate time slots based on opening/closing times
  const generateTimeSlots = () => {
    const slots = [];
    const [openHour, openMin] = room.opening_time.split(":").map(Number);
    const [closeHour, closeMin] = room.closing_time.split(":").map(Number);

    let currentHour = openHour;
    let currentMin = openMin;

    while (currentHour < closeHour || (currentHour === closeHour && currentMin < closeMin)) {
      const timeStr = `${String(currentHour).padStart(2, "0")}:${String(currentMin).padStart(2, "0")}`;
      slots.push(timeStr);

      currentMin += room.slot_duration_minutes;
      if (currentMin >= 60) {
        currentHour += Math.floor(currentMin / 60);
        currentMin = currentMin % 60;
      }
    }

    return slots;
  };

  const timeSlots = generateTimeSlots();

  const calculateTotalAmount = () => {
    if (!startTime || !endTime) return 0;

    const [startHour, startMin] = startTime.split(":").map(Number);
    const [endHour, endMin] = endTime.split(":").map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    const durationMinutes = endMinutes - startMinutes;

    if (durationMinutes <= 0) return 0;

    const numberOfSlots = Math.ceil(durationMinutes / room.slot_duration_minutes);
    return numberOfSlots * room.price_per_slot;
  };

  const isValidTimeRange = () => {
    if (!startTime || !endTime) return true; // Don't show error if times not selected

    const [startHour, startMin] = startTime.split(":").map(Number);
    const [endHour, endMin] = endTime.split(":").map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    return endMinutes > startMinutes;
  };

  const handleProceedToPayment = async () => {
    const bookingData = {
      room_id: room.id,
      booking_date: selectedDate ? format(selectedDate, "yyyy-MM-dd") : "",
      start_time: startTime,
      end_time: endTime,
      guest_count: guestCount,
      special_requests: specialRequests,
      customer_info: customerInfo,
      total_amount: calculateTotalAmount(),
    };

    try {
      const result = await createBooking.mutateAsync(bookingData);
      toast.success("Booking created! Redirecting to checkout...");
      setOpen(false);
      // Redirect to checkout page with booking ID as query parameter
      window.location.href = `/checkout?booking_id=${result.id}`;
    } catch (error: any) {
      console.log("error payment process ", error.message)
      toast.error(error.message);
    }
  };

  const isFormValid = () => {
    return (
      selectedDate &&
      startTime &&
      endTime &&
      isValidTimeRange() &&
      guestCount > 0 &&
      guestCount <= room.capacity &&
      customerInfo.name &&
      customerInfo.email &&
      customerInfo.phone
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">Book Now</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Book {room.name}</DialogTitle>
          <DialogDescription>
            Fill in the details below to proceed with your booking
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Date Selection */}
          <div className="space-y-2">
            <Label>Select Date</Label>
            <div className="border rounded-md p-4">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                disabled={(date) => date < new Date()}
                className="rounded-md"
              />
            </div>
            {selectedDate && (
              <p className="text-sm text-muted-foreground">
                <CalendarIcon className="inline w-4 h-4 mr-1" />
                {format(selectedDate, "EEEE, MMMM d, yyyy")}
              </p>
            )}
          </div>

          {/* Time Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Time</Label>
              <Select value={startTime} onValueChange={setStartTime}>
                <SelectTrigger>
                  <SelectValue placeholder="Select start time" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((slot) => (
                    <SelectItem key={slot} value={slot}>
                      <Clock className="inline w-4 h-4 mr-2" />
                      {slot}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>End Time</Label>
              <Select value={endTime} onValueChange={setEndTime}>
                <SelectTrigger>
                  <SelectValue placeholder="Select end time" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((slot) => (
                    <SelectItem key={slot} value={slot} disabled={slot <= startTime}>
                      <Clock className="inline w-4 h-4 mr-2" />
                      {slot}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {startTime && endTime && !isValidTimeRange() && (
                <p className="text-sm text-red-500">End time must be after start time</p>
              )}
            </div>
          </div>

          {/* Guest Count */}
          <div className="space-y-2">
            <Label>Number of Guests</Label>
            <Input
              type="number"
              min={1}
              max={room.capacity}
              value={guestCount}
              onChange={(e) => setGuestCount(parseInt(e.target.value) || 1)}
            />
            <p className="text-sm text-muted-foreground">
              Maximum capacity: {room.capacity} people
            </p>
          </div>

          {/* Customer Information */}
          <div className="space-y-4">
            <h3 className="font-semibold">Contact Information</h3>

            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input
                placeholder="John Doe"
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Email *</Label>
              <Input
                type="email"
                placeholder="john@example.com"
                value={customerInfo.email}
                onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Phone Number *</Label>
              <Input
                type="tel"
                placeholder="+1 234 567 8900"
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
              />
            </div>
          </div>

          {/* Special Requests */}
          <div className="space-y-2">
            <Label>Special Requests (Optional)</Label>
            <Textarea
              placeholder="Any special requirements or requests..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              rows={3}
            />
          </div>

          {/* Total Amount */}
          {startTime && endTime && (
            <div className="border-t pt-4">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total Amount:</span>
                <span className="text-2xl text-primary">
                  ${calculateTotalAmount().toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setOpen(false)}
              disabled={createBooking.isPending}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleProceedToPayment}
              disabled={!isFormValid() || createBooking.isPending}
            >
              {createBooking.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                "Proceed to Payment"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
