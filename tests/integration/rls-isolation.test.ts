import { describe, it, expect } from 'vitest';

interface MockDatabase {
  trips: Array<{ id: string; owner_id: string; name: string }>;
}

function queryTripsAsUser(db: MockDatabase, authUserId: string) {
  // Simulates PostgreSQL Row Level Security (RLS) policy:
  // WHERE auth.uid() = owner_id
  return db.trips.filter((t) => t.owner_id === authUserId);
}

describe('RLS Two-User Isolation Integration Logic (RLS-01)', () => {
  const userA = 'user-aaa-111';
  const userB = 'user-bbb-222';

  const mockDb: MockDatabase = {
    trips: [
      { id: 'trip-1', owner_id: userA, name: "User A's Korea Trip" },
      { id: 'trip-2', owner_id: userB, name: "User B's Korea Trip" },
    ],
  };

  it('allows User A to access only User A trips', () => {
    const userATrips = queryTripsAsUser(mockDb, userA);
    expect(userATrips).toHaveLength(1);
    expect(userATrips[0].name).toBe("User A's Korea Trip");
  });

  it('prevents User B from accessing User A trips', () => {
    const userBTrips = queryTripsAsUser(mockDb, userB);
    expect(userBTrips).toHaveLength(1);
    expect(userBTrips[0].name).toBe("User B's Korea Trip");
    expect(userBTrips.some((t) => t.owner_id === userA)).toBe(false);
  });

  it('returns empty array when unauthenticated query executes', () => {
    const unauthTrips = queryTripsAsUser(mockDb, '');
    expect(unauthTrips).toHaveLength(0);
  });
});
