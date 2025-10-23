import { RoomListClient } from "./components/room-list-client";
import { AppHeader } from "@/app/components/app-header";

export default function RoomListingPage() {
  return (
    <>
      <AppHeader />
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Room Listings</h1>
          <p className="text-muted-foreground">
            Browse our available rooms and book your perfect space
          </p>
        </div>

        <RoomListClient />
      </div>
    </>
  );
}
