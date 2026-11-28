export interface OfflineManifestDTO {
  tripId: string;
  tripName: string;
  downloadedAt: string;
  sections: {
    itineraryCount: number;
    bookingsCount: number;
    packingCount: number;
  };
}

export function buildOfflineManifest(trip: { id: string; name: string }, itineraryCount: number, bookingsCount: number, packingCount: number): OfflineManifestDTO {
  return {
    tripId: trip.id,
    tripName: trip.name,
    downloadedAt: new Date().toISOString(),
    sections: {
      itineraryCount,
      bookingsCount,
      packingCount,
    },
  };
}
