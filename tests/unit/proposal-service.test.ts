import { describe, it, expect, vi } from 'vitest';
import { approveProposal } from '@/features/chat/proposal-service';

describe('Grouped Proposals Atomic Engine (AI-04, ACT-01, ACT-02)', () => {
  it('rejects proposal when active trip revision is stale', async () => {
    const mockSupabase = {
      from: (table: string) => {
        if (table === 'ai_actions') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: async () => ({
                    data: {
                      id: 'prop-1',
                      trip_id: 'trip-1',
                      owner_id: 'user-1',
                      base_trip_revision: 1, // Stale base revision
                      status: 'pending',
                      operations: [],
                    },
                    error: null,
                  }),
                }),
              }),
            }),
            update: () => ({ eq: async () => ({}) }),
          };
        }
        if (table === 'trips') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: async () => ({
                    data: { id: 'trip-1', owner_id: 'user-1', revision: 2 }, // Active revision is 2
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        return {};
      },
    };

    await expect(approveProposal(mockSupabase as any, 'prop-1', 'user-1')).rejects.toThrow('STALE_REVISION');
  });

  it('returns prior applied result when proposal is double clicked (idempotent)', async () => {
    const mockSupabase = {
      from: (table: string) => {
        if (table === 'ai_actions') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: async () => ({
                    data: {
                      id: 'prop-2',
                      trip_id: 'trip-1',
                      owner_id: 'user-1',
                      status: 'applied', // Already applied
                    },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        return {};
      },
    };

    const res = await approveProposal(mockSupabase as any, 'prop-2', 'user-1');
    expect(res.alreadyApplied).toBe(true);
    expect(res.status).toBe('applied');
  });
});
