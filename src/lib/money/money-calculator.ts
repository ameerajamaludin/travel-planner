export interface BudgetCategorySummary {
  id: string;
  name: string;
  targetMinor: number | null;
  fundingBucket: 'baseline_prepaid' | 'additional';
  allocatedMinor: number;
  unassignedRemainderMinor: number;
  overageMinor: number;
  incomplete: boolean;
  currency?: 'MYR' | 'KRW';
}

export interface BudgetTotalsSummary {
  baselinePrepaidTotalMinor: number;
  additionalFundsMinor: number;
  additionalAllocationTotalMinor: number;
  additionalAvailableRemainderMinor: number;
  totalPlannedMinor: number;
  incomplete: boolean;
}

export function convertKrwToBaseMinor(krwAmount: number, krwPerBaseRate: number): number {
  if (krwPerBaseRate <= 0) {
    throw new Error('Exchange rate must be greater than 0');
  }
  // KRW is major unit. To convert KRW to MYR minor units (cents):
  // (krwAmount / krwPerBaseRate) * 100
  return Math.round((krwAmount / krwPerBaseRate) * 100);
}

export function calculateCategoryAllocation(
  targetMinor: number | null,
  items: Array<{ unitAmountMinor: number | null; quantity: number }>
): {
  allocatedMinor: number;
  unassignedRemainderMinor: number;
  overageMinor: number;
  incomplete: boolean;
} {
  let knownSum = 0;
  let incomplete = false;

  for (const item of items) {
    if (item.unitAmountMinor === null || item.unitAmountMinor === undefined) {
      incomplete = true;
    } else {
      knownSum += Math.round(item.unitAmountMinor * item.quantity);
    }
  }

  if (targetMinor === null || targetMinor === undefined) {
    return {
      allocatedMinor: knownSum,
      unassignedRemainderMinor: 0,
      overageMinor: 0,
      incomplete,
    };
  }

  const allocatedMinor = Math.max(targetMinor, knownSum);
  const unassignedRemainderMinor = Math.max(0, targetMinor - knownSum);
  const overageMinor = Math.max(0, knownSum - targetMinor);

  return {
    allocatedMinor,
    unassignedRemainderMinor,
    overageMinor,
    incomplete,
  };
}
