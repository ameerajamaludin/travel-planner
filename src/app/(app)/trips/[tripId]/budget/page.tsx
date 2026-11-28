'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormActions } from '@/components/ui/FormActions';
import { Input } from '@/components/ui/Input';
import { CurrencyAmountSlider, type SupportedCurrency } from '@/components/ui/CurrencyAmountSlider';
import { TripModuleHeader } from '@/components/layout/TripModuleHeader';
import { TripCardStack, TripModulePage, TripModuleSection, tripModuleSpacing } from '@/components/layout/TripModuleLayout';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Plus, Tag, Check, Trash2, Edit2, ArrowLeft, Utensils, Plane, ShoppingBag, Compass, Hotel, ShieldAlert, AlertCircle, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { convertKrwToBaseMinor, calculateCategoryAllocation, type BudgetCategorySummary, type BudgetTotalsSummary } from '@/lib/money/money-calculator';
import { useLiveQuery } from 'dexie-react-hooks';
import { offlineCacheDB } from '@/lib/offline/dexie-cache-db';
import { useOnlineStatus } from '@/lib/offline/use-online-status';

type SaveStatus = 'saved' | 'saving' | 'failed';

function getCategoryIconConfig(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('dining') || lower.includes('food') || lower.includes('cafe') || lower.includes('restaurant') || lower.includes('meal')) {
    return { icon: Utensils, bg: 'bg-amber-100/70', text: 'text-amber-700', border: 'border-amber-200' };
  }
  if (lower.includes('transport') || lower.includes('flight') || lower.includes('train') || lower.includes('transit') || lower.includes('subway') || lower.includes('taxi')) {
    return { icon: Plane, bg: 'bg-blue-100/70', text: 'text-blue-700', border: 'border-blue-200' };
  }
  if (lower.includes('shopping') || lower.includes('clothes') || lower.includes('souvenir') || lower.includes('gift')) {
    return { icon: ShoppingBag, bg: 'bg-rose-100/70', text: 'text-rose-700', border: 'border-rose-200' };
  }
  if (lower.includes('activit') || lower.includes('attraction') || lower.includes('ski') || lower.includes('tour') || lower.includes('sight')) {
    return { icon: Compass, bg: 'bg-purple-100/70', text: 'text-purple-700', border: 'border-purple-200' };
  }
  if (lower.includes('accommodat') || lower.includes('hotel') || lower.includes('hanok') || lower.includes('airbnb') || lower.includes('stay')) {
    return { icon: Hotel, bg: 'bg-emerald-100/70', text: 'text-emerald-700', border: 'border-emerald-200' };
  }
  if (lower.includes('emergenc') || lower.includes('medic') || lower.includes('insur')) {
    return { icon: ShieldAlert, bg: 'bg-red-100/70', text: 'text-red-700', border: 'border-red-200' };
  }
  return { icon: Tag, bg: 'bg-lilac/30', text: 'text-primary', border: 'border-lilac/60' };
}

export default function BudgetPage() {
  const params = useParams();
  const tripId = typeof params?.tripId === 'string' ? params.tripId : '';
  const isOnline = useOnlineStatus();

  const [savedRate, setSavedRate] = React.useState(330);

  const cachedData = useLiveQuery(async () => {
    if (!tripId || typeof window === 'undefined') return { categories: [], items: [] };
    try {
      const allCategories = await offlineCacheDB.cachedBudgetCategories.toArray();
      const categories = allCategories.filter((c) => (c.trip_id || c.tripId) === tripId);
      const allItems = await offlineCacheDB.cachedBudgetItems.toArray();
      const items = allItems.filter((i) => (i.trip_id || i.tripId) === tripId);
      return { categories, items };
    } catch {
      return { categories: [], items: [] };
    }
  }, [tripId]);

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [categories, setCategories] = React.useState<BudgetCategorySummary[]>([]);
  const [totals, setTotals] = React.useState<BudgetTotalsSummary | null>(null);

  React.useEffect(() => {
    if (cachedData && cachedData.categories.length > 0 && categories.length === 0) {
      // Hydrate categories instantly from Dexie cache
      const currentRateNum = Number(savedRate) || 330;
      const mapped: BudgetCategorySummary[] = cachedData.categories.map((c) => {
        const catItems = cachedData.items.filter((i) => (i.category_id || i.categoryId) === c.id);
        const mappedItems = catItems.map((i) => {
          let unitMinor = i.unit_amount_minor ?? i.unitAmountMinor ?? null;
          if (i.currency === 'KRW' && unitMinor !== null && currentRateNum > 0) {
            unitMinor = convertKrwToBaseMinor(unitMinor, currentRateNum);
          }
          return {
            unitAmountMinor: unitMinor,
            quantity: Number(i.quantity || 1),
          };
        });

        const targetMinor = c.target_minor ?? c.targetMinor ?? null;
        const alloc = calculateCategoryAllocation(targetMinor, mappedItems);

        return {
          id: c.id,
          name: c.name,
          targetMinor,
          fundingBucket: (c.funding_bucket || c.fundingBucket || 'additional') as 'baseline_prepaid' | 'additional',
          allocatedMinor: alloc.allocatedMinor,
          unassignedRemainderMinor: alloc.unassignedRemainderMinor,
          overageMinor: alloc.overageMinor,
          incomplete: alloc.incomplete,
        };
      });
      setCategories(mapped);
      setLoading(false);
    }
  }, [cachedData, categories.length, savedRate]);
  const [krwRate, setKrwRate] = React.useState<string>('330');
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [savingRate, setSavingRate] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [showFxConverterMobile, setShowFxConverterMobile] = React.useState(false);

  // Cost allocation is always editable; the value remains in MYR for RM10 slider increments.
  const [editingPoolVal, setEditingPoolVal] = React.useState<string>('4000');
  const [poolCurrency, setPoolCurrency] = React.useState<SupportedCurrency>('MYR');
  const poolSaveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const poolSaveQueueRef = React.useRef<Promise<void>>(Promise.resolve());
  const lastPersistedPoolMinorRef = React.useRef<number | null>(null);
  const poolSaveVersionRef = React.useRef(0);
  const poolRetryValueRef = React.useRef<string | null>(null);
  const poolRetryCurrencyRef = React.useRef<SupportedCurrency>('MYR');
  const [poolSaveStatus, setPoolSaveStatus] = React.useState<SaveStatus>('saved');

  // Inline Category Form State (Creation and Editing)
  const [isCreatingInline, setIsCreatingInline] = React.useState(false);
  const [editingCategoryId, setEditingCategoryId] = React.useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  // Form Fields
  const [catName, setCatName] = React.useState('');
  const [catTarget, setCatTarget] = React.useState('');
  const [catCurrency, setCatCurrency] = React.useState<'MYR' | 'KRW'>('MYR');
  const [catBucket, setCatBucket] = React.useState<'additional' | 'baseline_prepaid'>('additional');
  const [creatingCat, setCreatingCat] = React.useState(false);
  const catNameInputRef = React.useRef<HTMLInputElement>(null);
  const categorySaveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const categorySaveQueueRef = React.useRef<Promise<void>>(Promise.resolve());
  const categorySaveVersionRef = React.useRef(0);
  const categoryRetryValueRef = React.useRef<string | null>(null);
  const lastPersistedCategoryTargetRef = React.useRef<number | null>(null);
  const categoryKnownItemTotalRef = React.useRef(0);
  const categoryOptimisticAllocatedRef = React.useRef(0);
  const categoryFundingBucketRef = React.useRef<BudgetCategorySummary['fundingBucket']>('additional');
  const [categorySaveStatus, setCategorySaveStatus] = React.useState<SaveStatus>('saved');

  const requireOk = async (res: Response, fallback: string) => {
    if (res.ok) return;
    const body = await res.json().catch(() => null);
    throw new Error(body?.error?.message || `${fallback} (${res.status})`);
  };

  const fetchBudget = React.useCallback(async (background = false, preservePoolInput = false) => {
    if (!tripId) {
      setLoading(false);
      setError('Trip ID is missing or invalid');
      return;
    }
    try {
      if (!background && categories.length === 0) setLoading(true);
      setError(null);
      const res = await fetch(`/api/v1/trips/${tripId}/budget/categories`);
      if (res.ok) {
        const json = await res.json();
        setCategories(json.data?.categories || []);
        const nextTotals = json.data?.totals || null;
        setTotals(nextTotals);
        if (!preservePoolInput && nextTotals && lastPersistedPoolMinorRef.current !== nextTotals.additionalFundsMinor) {
          setEditingPoolVal((nextTotals.additionalFundsMinor / 100).toFixed(2));
          lastPersistedPoolMinorRef.current = nextTotals.additionalFundsMinor;
        }
        // Restore the persisted rate if the categories API exposes it.
        const rate = Number(json.data?.krw_per_base);
        if (Number.isFinite(rate) && rate > 0) {
          setSavedRate(rate);
          setKrwRate(String(rate));
        }
      } else {
        const errJson = await res.json().catch(() => null);
        const errMsg = errJson?.error?.message || `Failed to load budget (${res.status})`;
        setError(errMsg);
      }
    } catch (err) {
      console.error('Failed to load budget data:', err);
      setError('Network error while loading budget data');
    } finally {
      if (!background) setLoading(false);
    }
  }, [tripId]);

  React.useEffect(() => {
    fetchBudget();
  }, [fetchBudget]);

  const handleUpdateFxRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tripId || savingRate) return;
    const rate = Number(krwRate);
    setActionError(null);
    if (!Number.isFinite(rate) || rate < 1) {
      setActionError('Enter a valid exchange rate.');
      return;
    }
    setSavingRate(true);
    try {
      const res = await fetch(`/api/v1/trips/${tripId}/budget/exchange-rate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ krw_per_base: Number(krwRate) }),
      });
      await requireOk(res, 'Failed to update exchange rate');
      setSavedRate(rate);
      await fetchBudget(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update exchange rate');
    } finally {
      setSavingRate(false);
    }
  };

  const handleSavePool = React.useCallback(async (
    amountValue = editingPoolVal,
    currency: SupportedCurrency = poolCurrency,
  ) => {
    if (!tripId || !isOnline) return;
    setActionError(null);
    const displayAmount = Number(amountValue);
    if (!amountValue.trim() || !Number.isFinite(displayAmount) || displayAmount < 0) {
      poolRetryValueRef.current = amountValue;
      poolRetryCurrencyRef.current = currency;
      setPoolSaveStatus('failed');
      setActionError('Enter a valid non-negative budget amount.');
      return;
    }
    const amountMyr = currency === 'KRW' ? displayAmount / savedRate : displayAmount;
    const newMinor = Math.round(amountMyr * 100);
    if (!Number.isSafeInteger(newMinor)) {
      poolRetryValueRef.current = amountValue;
      poolRetryCurrencyRef.current = currency;
      setPoolSaveStatus('failed');
      setActionError('Budget amount is too large.');
      return;
    }
    const saveVersion = ++poolSaveVersionRef.current;
    poolRetryValueRef.current = amountValue;
    poolRetryCurrencyRef.current = currency;
    setPoolSaveStatus('saving');

    const save = async () => {
      if (newMinor === lastPersistedPoolMinorRef.current) {
        if (saveVersion === poolSaveVersionRef.current) {
          poolRetryValueRef.current = null;
          setPoolSaveStatus('saved');
        }
        return;
      }
      try {
        const res = await fetch(`/api/v1/trips/${tripId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ additional_funds_minor: newMinor }),
        });
        await requireOk(res, 'Failed to update trip budget pool');
        lastPersistedPoolMinorRef.current = newMinor;
        if (saveVersion === poolSaveVersionRef.current) {
          poolRetryValueRef.current = null;
          setPoolSaveStatus('saved');
        }
      } catch (err) {
        if (saveVersion === poolSaveVersionRef.current) {
          setPoolSaveStatus('failed');
          setActionError(err instanceof Error ? err.message : 'Failed to update trip budget pool');
        }
      }
    };

    poolSaveQueueRef.current = poolSaveQueueRef.current.then(save, save);
    await poolSaveQueueRef.current;
  }, [editingPoolVal, isOnline, poolCurrency, savedRate, tripId]);

  React.useEffect(() => () => {
    if (poolSaveTimerRef.current) clearTimeout(poolSaveTimerRef.current);
    if (categorySaveTimerRef.current) clearTimeout(categorySaveTimerRef.current);
  }, []);

  const handlePoolAmountChange = (value: string, currency: SupportedCurrency = poolCurrency) => {
    if (Number(value) < 0) return;
    setEditingPoolVal(value);
    setPoolSaveStatus('saving');
    if (poolSaveTimerRef.current) clearTimeout(poolSaveTimerRef.current);
    if (value.trim() && Number.isFinite(Number(value))) {
      poolSaveTimerRef.current = setTimeout(() => {
        void handleSavePool(value, currency);
      }, 500);
    }
  };

  const getCategoryTargetMinor = React.useCallback((value: string, currency: 'MYR' | 'KRW') => {
    if (!value.trim()) return null;
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount < 0 || (currency === 'KRW' && !Number.isInteger(amount))) {
      throw new Error('Enter a valid non-negative category amount.');
    }
    const targetMinor = currency === 'MYR'
      ? Math.round(amount * 100)
      : convertKrwToBaseMinor(amount, savedRate);
    if (!Number.isSafeInteger(targetMinor)) throw new Error('Category amount is too large.');
    return targetMinor;
  }, [savedRate]);

  const applyLocalCategoryTarget = React.useCallback((catId: string, targetMinor: number | null, currency?: 'MYR' | 'KRW') => {
    setCategories((current) => {
      const catIndex = current.findIndex((c) => c.id === catId);
      if (catIndex === -1) return current;
      const targetCat = current[catIndex];

      const knownItemTotalMinor = targetCat.allocatedMinor - targetCat.unassignedRemainderMinor;
      const allocatedMinor = targetMinor === null
        ? knownItemTotalMinor
        : Math.max(targetMinor, knownItemTotalMinor);
      const allocationDelta = allocatedMinor - targetCat.allocatedMinor;

      if (allocationDelta !== 0) {
        setTotals((currentTotals) => {
          if (!currentTotals) return currentTotals;
          if (targetCat.fundingBucket === 'baseline_prepaid') {
            return {
              ...currentTotals,
              baselinePrepaidTotalMinor: currentTotals.baselinePrepaidTotalMinor + allocationDelta,
              totalPlannedMinor: currentTotals.totalPlannedMinor + allocationDelta,
            };
          }
          return {
            ...currentTotals,
            additionalAllocationTotalMinor: currentTotals.additionalAllocationTotalMinor + allocationDelta,
            additionalAvailableRemainderMinor: currentTotals.additionalAvailableRemainderMinor - allocationDelta,
            totalPlannedMinor: currentTotals.totalPlannedMinor + allocationDelta,
          };
        });
      }

      const nextCategories = [...current];
      nextCategories[catIndex] = {
        ...targetCat,
        targetMinor,
        allocatedMinor,
        unassignedRemainderMinor: targetMinor === null ? 0 : Math.max(0, targetMinor - knownItemTotalMinor),
        overageMinor: targetMinor === null ? 0 : Math.max(0, knownItemTotalMinor - targetMinor),
        currency: currency || targetCat.currency || 'MYR',
      };
      return nextCategories;
    });
  }, []);

  const handleSaveCategoryTarget = React.useCallback(async (
    catId: string,
    value: string,
    currency: 'MYR' | 'KRW' = 'MYR',
  ) => {
    if (!tripId || !isOnline) return;
    setActionError(null);
    let targetMinor: number | null;
    try {
      targetMinor = getCategoryTargetMinor(value, currency);
    } catch (err) {
      categoryRetryValueRef.current = value;
      setCategorySaveStatus('failed');
      setActionError(err instanceof Error ? err.message : 'Invalid category amount');
      return;
    }

    const saveVersion = ++categorySaveVersionRef.current;
    categoryRetryValueRef.current = value;
    setCategorySaveStatus('saving');

    const save = async () => {
      try {
        const res = await fetch(`/api/v1/trips/${tripId}/budget/categories/${catId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target_minor: targetMinor }),
        });
        await requireOk(res, 'Failed to update category amount');
        if (saveVersion === categorySaveVersionRef.current) {
          categoryRetryValueRef.current = null;
          setCategorySaveStatus('saved');
        }
      } catch (err) {
        if (saveVersion === categorySaveVersionRef.current) {
          setCategorySaveStatus('failed');
          setActionError(err instanceof Error ? err.message : 'Failed to update category amount');
        }
      }
    };

    categorySaveQueueRef.current = categorySaveQueueRef.current.then(save, save);
    await categorySaveQueueRef.current;
  }, [getCategoryTargetMinor, isOnline, tripId]);

  const handleCategoryTargetChange = (
    catId: string,
    value: string,
    currency: 'MYR' | 'KRW' = 'MYR',
  ) => {
    if (Number(value) < 0) return;
    setCatTarget(value);
    setCategorySaveStatus('saving');
    if (categorySaveTimerRef.current) clearTimeout(categorySaveTimerRef.current);
    try {
      const targetMinor = getCategoryTargetMinor(value, currency);
      applyLocalCategoryTarget(catId, targetMinor, currency);
      categorySaveTimerRef.current = setTimeout(() => {
        void handleSaveCategoryTarget(catId, value, currency);
      }, 500);
    } catch {
      // Keep incomplete input local until blur reports validation feedback.
    }
  };

  const currentRateNum = savedRate;

  const handleStartCreate = () => {
    if (creatingCat) return;
    setEditingCategoryId(null);
    setCatName('');
    setCatTarget('0');
    setCatBucket('additional');
    setCatCurrency('MYR');
    setConfirmDeleteId(null);
    setActionError(null);
    setIsCreatingInline(true);
  };
  const allocationAmount = Number(editingPoolVal);
  const displayedAllocation = Number.isFinite(allocationAmount) && allocationAmount >= 0
    ? poolCurrency === 'KRW' ? allocationAmount / currentRateNum : allocationAmount
    : (totals?.additionalFundsMinor ?? 400000) / 100;
  const allocatedBudget = (totals?.additionalAllocationTotalMinor ?? 0) / 100;
  const leftToAllocate = displayedAllocation - allocatedBudget;

  const handleCancelInline = () => {
    setCatName('');
    setCatTarget('0');
    setCatBucket('additional');
    setCatCurrency('MYR');
    setIsCreatingInline(false);
  };

  const handleCreateCategory = async (e?: React.FormEvent, addAnother = false) => {
    if (e) e.preventDefault();
    if (!tripId || creatingCat) return;
    setActionError(null);
    if (!catName.trim()) { setActionError('Enter a category name.'); return; }
    try {
      setCreatingCat(true);
      const num = catTarget.trim() === '' ? null : Number(catTarget);
      if (num !== null && (!Number.isFinite(num) || num < 0 || (catCurrency === 'KRW' && !Number.isInteger(num)))) {
        throw new Error('Enter a valid non-negative category amount.');
      }
      const targetMinor = num === null ? null : catCurrency === 'MYR'
        ? Math.round(num * 100) : convertKrwToBaseMinor(num, currentRateNum);
      if (targetMinor !== null && !Number.isSafeInteger(targetMinor)) throw new Error('Category amount is too large.');

      const res = await fetch(`/api/v1/trips/${tripId}/budget/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: catName.trim(),
          target_minor: targetMinor,
          funding_bucket: catBucket,
          sort_order: categories.length,
        }),
      });

      await requireOk(res, 'Failed to create category');
      {
        setCatName('');
        setCatTarget('0');
        setCatBucket('additional');
        setCatCurrency('MYR');
        await fetchBudget(true);

        if (addAnother) {
          setIsCreatingInline(true);
          setTimeout(() => {
            catNameInputRef.current?.focus();
          }, 50);
        } else {
          setIsCreatingInline(false);
        }
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create category');
    } finally {
      setCreatingCat(false);
    }
  };

  const handleStartEdit = (cat: BudgetCategorySummary) => {
    if (creatingCat) return;
    setActionError(null);
    setIsCreatingInline(false);
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatTarget(cat.targetMinor == null ? '' : (cat.targetMinor / 100).toString());
    setCatBucket(cat.fundingBucket);
    setCatCurrency('MYR');
    lastPersistedCategoryTargetRef.current = cat.targetMinor;
    categoryKnownItemTotalRef.current = cat.allocatedMinor - cat.unassignedRemainderMinor;
    categoryOptimisticAllocatedRef.current = cat.allocatedMinor;
    categoryFundingBucketRef.current = cat.fundingBucket;
    categoryRetryValueRef.current = null;
    setCategorySaveStatus('saved');
    setOpenMenuId(null);
    setConfirmDeleteId(null);
  };

  const handleCancelEdit = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatTarget('');
    setCatBucket('additional');
    setCatCurrency('MYR');
  };

  const handleSaveEdit = async (e: React.FormEvent, catId: string) => {
    e.preventDefault();
    if (!tripId || creatingCat) return;
    if (categorySaveTimerRef.current) clearTimeout(categorySaveTimerRef.current);
    await categorySaveQueueRef.current;
    setActionError(null);
    if (!catName.trim()) { setActionError('Enter a category name.'); return; }
    try {
      setCreatingCat(true);
      const num = catTarget.trim() === '' ? null : Number(catTarget);
      if (num !== null && (!Number.isFinite(num) || num < 0 || (catCurrency === 'KRW' && !Number.isInteger(num)))) {
        throw new Error('Enter a valid non-negative category amount.');
      }
      const targetMinor = num === null ? null : catCurrency === 'MYR'
        ? Math.round(num * 100) : convertKrwToBaseMinor(num, currentRateNum);
      if (targetMinor !== null && !Number.isSafeInteger(targetMinor)) throw new Error('Category amount is too large.');

      const res = await fetch(`/api/v1/trips/${tripId}/budget/categories/${catId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: catName.trim(),
          target_minor: targetMinor,
          funding_bucket: catBucket,
        }),
      });

      await requireOk(res, 'Failed to update category');
      {
        setEditingCategoryId(null);
        setCatName('');
        setCatTarget('');
        setCatBucket('additional');
        setCatCurrency('MYR');
        await fetchBudget(true);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update category');
    } finally {
      setCreatingCat(false);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    if (!tripId || deletingId) return;
    setActionError(null);
    setDeletingId(catId);
    try {
      const res = await fetch(`/api/v1/trips/${tripId}/budget/categories/${catId}`, {
        method: 'DELETE',
      });
      await requireOk(res, 'Failed to delete category');
      {
        setConfirmDeleteId(null);
        setOpenMenuId(null);
        if (editingCategoryId === catId) {
          handleCancelEdit();
        }
        await fetchBudget(true);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete category');
    } finally {
      setDeletingId(null);
    }
  };

  const renderPrepaidSection = (prepaidList: BudgetCategorySummary[], prepaidTotalVal: number) => {
    return (
      <TripModuleSection>
        <div className="flex flex-col justify-between gap-2 px-1 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-ink">Already paid</h2>
            <span className="text-xs font-normal text-ink/60 bg-lilac/30 px-2 py-0.5 rounded-full">
              Prepaid Baseline
            </span>
          </div>
          <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-end">
            <div className="min-w-0 text-left sm:text-right">
              <span className="text-xs font-normal text-ink/70">Total: </span>
              <span className="text-xs font-semibold text-ink">MYR {prepaidTotalVal.toFixed(2)}</span>
              <span className="block text-xs font-medium text-ink/60 sm:ml-1 sm:inline">
                (≈ ₩{Math.round(prepaidTotalVal * currentRateNum).toLocaleString()})
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={handleStartCreate}
              disabled={!isOnline || creatingCat || loading || !!error}
              leadingIcon={<Plus size={16} />}
            >
              Add category
            </Button>
          </div>
        </div>

        {prepaidList.length > 0 && (
          <TripCardStack>
            {prepaidList.map((cat) => {
            if (editingCategoryId === cat.id) {
              return <div key={cat.id}>{renderCategoryForm({ mode: 'edit', catId: cat.id })}</div>;
            }

            if (confirmDeleteId === cat.id) {
              return (
                <Card key={cat.id} variant="surface" className="p-4 border border-rose-200 bg-rose-50/80 shadow-sm rounded-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start space-x-2.5 min-w-0">
                      <AlertCircle size={18} className="text-rose-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-semibold text-rose-900">Delete this category?</h4>
                        <p className="text-xs font-normal text-rose-700/80 mt-0.5">This action cannot be undone.</p>
                        {actionError && (
                          <p role="alert" className="text-xs font-medium text-rose-800 mt-1">{actionError}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-end sm:self-auto flex-shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => { setConfirmDeleteId(null); setActionError(null); }}
                        disabled={deletingId === cat.id}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDeleteCategory(cat.id)}
                        isLoading={deletingId === cat.id}
                        loadingLabel="Deleting category..."
                        disabled={!isOnline || deletingId === cat.id}
                      >
                        Delete category
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            }

            const allocatedVal = cat.allocatedMinor / 100;
            const krwEquivalentCat = Math.round(allocatedVal * currentRateNum);
            const iconCfg = getCategoryIconConfig(cat.name);
            const IconComponent = iconCfg.icon;

            return (
              <Card
                key={cat.id}
                variant="surface"
                className="flex flex-col gap-3 p-4 transition-colors hover:border-lilac/70 lg:grid lg:grid-cols-[minmax(170px,0.7fr)_minmax(300px,1.5fr)_auto] lg:items-center lg:gap-4"
              >
                <div className="flex min-w-0 items-center space-x-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${iconCfg.bg} ${iconCfg.text} ${iconCfg.border}`}>
                    <IconComponent size={18} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-base text-ink truncate leading-tight">{cat.name}</h3>
                    <span className="text-xs font-normal text-ink/60 block mt-0.5">Prepaid Baseline</span>
                  </div>
                </div>

                <div className="w-full min-w-0">
                  <CurrencyAmountSlider
                    value={String(allocatedVal)}
                    currency={cat.currency || 'MYR'}
                    krwPerMyr={currentRateNum}
                    onValueChange={(val) => {
                      handleCategoryTargetChange(cat.id, val, cat.currency || 'MYR');
                    }}
                    onCurrencyChange={(curr, convertedVal) => {
                      handleCategoryTargetChange(cat.id, convertedVal, curr);
                    }}
                    onCommit={(val, curr) => {
                      if (categorySaveTimerRef.current) clearTimeout(categorySaveTimerRef.current);
                      void handleSaveCategoryTarget(cat.id, val, curr);
                    }}
                    disabled={!isOnline}
                    ariaLabel={`${cat.name} budget amount`}
                    maxMyr={displayedAllocation}
                    size="sm"
                    inputLayout="combined"
                  />
                </div>

                <div className="flex flex-shrink-0 items-center justify-end space-x-1 self-end lg:self-center lg:justify-self-end">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(cat)}
                    disabled={!isOnline}
                    aria-label="Edit category"
                    className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink/50 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                    title="Edit Category Details"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setConfirmDeleteId(cat.id); setActionError(null); }}
                    disabled={!isOnline}
                    aria-label="Delete category"
                    className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink/50 hover:text-rose-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                    title="Delete Category"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            );
            })}
          </TripCardStack>
        )}
      </TripModuleSection>
    );
  };

  const renderCategoryForm = ({ mode, catId }: { mode: 'create' | 'edit'; catId?: string }) => {
    const isEdit = mode === 'edit';
    const handleSubmit = isEdit
      ? (e: React.FormEvent) => handleSaveEdit(e, catId!)
      : (e: React.FormEvent) => handleCreateCategory(e, false);

    return (
      <Card
        variant="surface"
        className="space-y-4 rounded-2xl border border-lilac/60 bg-frosted/90 p-4 font-sans text-ink shadow-sm"
      >
        <div className="flex items-center justify-between pb-2 border-b border-lilac/30">
          <div className="flex items-center space-x-2">
            <Tag size={16} className="text-primary flex-shrink-0" />
            <h3 className="text-sm sm:text-base font-semibold text-ink">
              {isEdit ? 'Edit category' : 'New category'}
            </h3>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Input
              ref={catNameInputRef}
              label="Category name *"
              labelClassName="block text-sm font-medium text-ink mb-2"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Shopping"
              required
              autoFocus
              disabled={!isOnline}
              className="h-[44px] text-sm font-normal"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="w-full text-xs font-normal text-ink/60">Quick select</span>
              {['Flights', 'Accommodation', 'Dining', 'Transport', 'Shopping', 'Activities', 'Emergency'].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setCatName(suggestion);
                    if (suggestion === 'Accommodation' || suggestion === 'Flights') {
                      setCatBucket('baseline_prepaid');
                    } else {
                      setCatBucket('additional');
                    }
                    catNameInputRef.current?.focus();
                  }}
                  disabled={!isOnline}
                  className={`min-h-[44px] rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    catName.toLowerCase() === suggestion.toLowerCase()
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-lilac/30 hover:bg-lilac/50 text-ink/70'
                  }`}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <CurrencyAmountSlider
              label="Budget amount"
              value={catTarget}
              currency={catCurrency}
              krwPerMyr={currentRateNum}
              onValueChange={(value) => {
                if (Number(value) < 0) return;
                if (isEdit) handleCategoryTargetChange(catId!, value, catCurrency);
                else setCatTarget(value);
              }}
              onCurrencyChange={(currency, convertedValue) => {
                setCatCurrency(currency);
                setCatTarget(convertedValue);
                if (isEdit) handleCategoryTargetChange(catId!, convertedValue, currency);
              }}
              onCommit={(value, currency) => {
                if (!isEdit) return;
                if (categorySaveTimerRef.current) clearTimeout(categorySaveTimerRef.current);
                void handleSaveCategoryTarget(catId!, value, currency);
              }}
              disabled={!isOnline}
              ariaLabel="Category budget amount"
              maxMyr={displayedAllocation}
              inputLayout="combined"
            />
            {isEdit && (
              <div className="flex items-center justify-end gap-2 text-[11px] font-medium" aria-live="polite">
                <span className={!isOnline || categorySaveStatus === 'failed' ? 'text-rose-700' : categorySaveStatus === 'saving' ? 'text-amber-700' : 'text-emerald-700'}>
                  {!isOnline ? 'Offline' : categorySaveStatus === 'saving' ? 'Saving…' : categorySaveStatus === 'failed' ? 'Failed' : 'Saved'}
                </span>
                {isOnline && categorySaveStatus === 'failed' && categoryRetryValueRef.current !== null && (
                  <button
                    type="button"
                    onClick={() => void handleSaveCategoryTarget(catId!, categoryRetryValueRef.current!, catCurrency)}
                    className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <fieldset className="space-y-2 pt-1 border-t border-lilac/30">
          <legend className="text-xs sm:text-sm font-medium text-ink">Payment source</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-lilac/40 bg-surface/80 hover:bg-surface cursor-pointer transition-colors">
              <input
                type="radio"
                name={`payment-source-${mode}-${catId ?? 'new'}`}
                value="additional"
                checked={catBucket === 'additional'}
                onChange={() => setCatBucket('additional')}
                disabled={!isOnline}
                className="mt-0.5 h-4 w-4 accent-primary disabled:cursor-not-allowed"
              />
              <span>
                <span className="block text-xs sm:text-sm font-medium text-ink">From trip budget</span>
                <span className="block text-[11px] sm:text-xs font-normal text-ink/60 mt-0.5">Deduct from available Cost Allocation.</span>
              </span>
            </label>
            <label className="flex items-start gap-2.5 p-2.5 rounded-xl border border-lilac/40 bg-surface/80 hover:bg-surface cursor-pointer transition-colors">
              <input
                type="radio"
                name={`payment-source-${mode}-${catId ?? 'new'}`}
                value="baseline_prepaid"
                checked={catBucket === 'baseline_prepaid'}
                onChange={() => setCatBucket('baseline_prepaid')}
                disabled={!isOnline}
                className="mt-0.5 h-4 w-4 accent-primary disabled:cursor-not-allowed"
              />
              <span>
                <span className="block text-xs sm:text-sm font-medium text-ink">Already paid separately</span>
                <span className="block text-[11px] sm:text-xs font-normal text-ink/60 mt-0.5">Does not reduce available trip funds.</span>
              </span>
            </label>
          </div>
        </fieldset>

        <FormActions>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={isEdit ? handleCancelEdit : handleCancelInline}
            disabled={creatingCat}
            label="Cancel"
          />
          {!isEdit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={creatingCat}
              loadingLabel="Saving category..."
              onClick={(e) => handleCreateCategory(e, true)}
              disabled={!isOnline}
              label="Save & add another"
              leadingIcon={<Plus size={16} />}
            />
          )}
          <Button
            type="submit"
            size="sm"
            isLoading={creatingCat}
            loadingLabel="Saving category..."
            disabled={!isOnline}
            label={isEdit ? 'Save changes' : 'Save category'}
            leadingIcon={<Check size={16} />}
          />
        </FormActions>
      </form>
    </Card>
  );
  };

  return (
    <TripModulePage className="min-w-0 overflow-x-clip pb-12">
        {/* Header */}
        <TripModuleHeader
          title="Trip Budget"
          subtitle="Plan and manage your travel money"
          icon="/illustrations/features/feature-budget.svg"
          backHref={`/trips/${tripId}/overview`}
          backLabel="Back to trip overview"
        />

        {actionError && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-normal text-rose-800">
            <span>{actionError}</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActionError(null)}
              className="flex-shrink-0 text-rose-800"
            >
              Dismiss
            </Button>
          </div>
        )}

        {/* Financial Summary Metric Grid */}
        {totals && (
          <>
          {/* Mobile Combined Financial Card & Collapsible Converter */}
          <Card variant="surface" className="flex min-w-0 flex-col gap-2 rounded-2xl p-4 sm:hidden">
            <div className="flex min-w-0 items-start justify-between gap-2 border-b border-lilac/30 pb-2">
              <div className="min-w-0 flex-1">
                <span className="text-xs font-medium text-ink/70 block">Left to allocate</span>
                <p className={`text-base font-bold ${leftToAllocate < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {leftToAllocate < 0 ? 'Over allocated by ' : 'RM '}
                  {leftToAllocate < 0 ? `RM ${Math.abs(leftToAllocate).toFixed(2)}` : leftToAllocate.toFixed(2)}
                </p>
              </div>
              <div className="min-w-0 flex-shrink-0 text-right">
                <span className="text-[11px] font-medium text-ink/60 block">
                  ≈ ₩{Math.round(Math.abs(leftToAllocate) * currentRateNum).toLocaleString()}
                </span>
                <span className="text-[11px] font-normal text-ink/60 block">
                  RM {allocatedBudget.toFixed(2)} allocated
                </span>
              </div>
            </div>

            <CurrencyAmountSlider
              label="Cost allocation"
              value={editingPoolVal}
              currency={poolCurrency}
              krwPerMyr={currentRateNum}
              onValueChange={(val) => handlePoolAmountChange(val, poolCurrency)}
              onCurrencyChange={(curr, convertedVal) => {
                setPoolCurrency(curr);
                setEditingPoolVal(convertedVal);
                handlePoolAmountChange(convertedVal, curr);
              }}
              onCommit={(val, curr) => {
                if (poolSaveTimerRef.current) clearTimeout(poolSaveTimerRef.current);
                void handleSavePool(val, curr);
              }}
              disabled={!isOnline}
              ariaLabel="Cost allocation amount"
              maxMyr={20000}
              variant="card"
            />

            {(!isOnline || poolSaveStatus === 'failed') && (
              <div className="flex items-center justify-end gap-2 text-[11px] font-medium text-rose-700" aria-live="polite">
                <span>{!isOnline ? 'Offline' : 'Failed'}</span>
                {isOnline && poolRetryValueRef.current !== null && (
                  <button
                    type="button"
                    onClick={() => void handleSavePool(poolRetryValueRef.current!, poolRetryCurrencyRef.current)}
                    className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            {leftToAllocate < 0 && (
              <div className="flex min-w-0 items-start gap-2 pt-1 text-xs font-medium text-rose-600" role="alert">
                <AlertCircle size={16} className="text-rose-600 flex-shrink-0" />
                <span className="min-w-0 break-words">
                  Your planned categories exceed your budget by {poolCurrency === 'KRW' ? `₩${Math.round(Math.abs(leftToAllocate) * currentRateNum).toLocaleString()}` : `RM ${Math.abs(leftToAllocate).toFixed(2)}`}.
                </span>
              </div>
            )}
          </Card>

          <div className="block sm:hidden">
            <button
              type="button"
              onClick={() => setShowFxConverterMobile(!showFxConverterMobile)}
              className="flex min-h-[44px] w-full min-w-0 items-center justify-between gap-2 rounded-xl px-1 py-2 text-xs font-medium text-ink/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="flex min-w-0 items-center gap-1.5 text-left">
                <RefreshCw size={13} className="flex-shrink-0 text-primary" />
                <span className="min-w-0 break-words">Currency converter (RM 1 = ₩{Math.round(currentRateNum).toLocaleString()})</span>
              </span>
              {showFxConverterMobile ? <ChevronUp size={14} className="flex-shrink-0" /> : <ChevronDown size={14} className="flex-shrink-0" />}
            </button>
            {showFxConverterMobile && (
              <Card variant="surface" className="mt-1.5 flex min-w-0 flex-col gap-1.5 rounded-2xl p-4">
                <form onSubmit={handleUpdateFxRate} className="flex min-w-0 items-center gap-1.5">
                  <Input
                    type="number"
                    min="1"
                    step="0.1"
                    value={krwRate}
                    onChange={(e) => setKrwRate(e.target.value)}
                    className="h-[44px] min-w-0 px-2 py-0 text-xs"
                    title="Exchange Rate: KRW per 1 MYR"
                  />
                  <span className="text-xs font-normal text-ink/70">MYR</span>
                  <button
                    type="submit"
                    className="min-h-[44px] min-w-[44px] flex-shrink-0 rounded-lg text-primary transition-colors hover:bg-lilac/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    title="Save exchange rate"
                    disabled={savingRate || loading || !!error}
                    aria-label="Save exchange rate"
                  >
                    <RefreshCw size={13} />
                  </button>
                </form>
              </Card>
            )}
          </div>

          {/* Financial Summary Metric Grid (Tablet/Desktop) */}
          <div className={`hidden sm:grid sm:grid-cols-3 sm:items-stretch ${tripModuleSpacing.gridGap}`}>
            <Card variant="surface" className={`flex h-full min-w-0 flex-col justify-start gap-3 rounded-2xl ${tripModuleSpacing.cardPadding}`}>
              <CurrencyAmountSlider
                label="Cost allocation"
                value={editingPoolVal}
                currency={poolCurrency}
                krwPerMyr={currentRateNum}
                onValueChange={(val) => handlePoolAmountChange(val, poolCurrency)}
                onCurrencyChange={(curr, convertedVal) => {
                  setPoolCurrency(curr);
                  setEditingPoolVal(convertedVal);
                  handlePoolAmountChange(convertedVal, curr);
                }}
                onCommit={(val, curr) => {
                  if (poolSaveTimerRef.current) clearTimeout(poolSaveTimerRef.current);
                  void handleSavePool(val, curr);
                }}
                disabled={!isOnline}
                ariaLabel="Cost allocation amount"
                maxMyr={20000}
                variant="card"
              />
              {(!isOnline || poolSaveStatus === 'failed') && (
                <div className="flex items-center justify-end gap-2 text-[11px] font-medium text-rose-700" aria-live="polite">
                  <span>{!isOnline ? 'Offline' : 'Failed'}</span>
                  {isOnline && poolRetryValueRef.current !== null && (
                    <button
                      type="button"
                      onClick={() => void handleSavePool(poolRetryValueRef.current!, poolRetryCurrencyRef.current)}
                      className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}
              {leftToAllocate < 0 && (
                <div className="flex min-w-0 items-start gap-2 pt-1 text-xs font-medium text-rose-600" role="alert">
                  <AlertCircle size={16} className="text-rose-600 flex-shrink-0" />
                  <span className="min-w-0 break-words">
                    Your planned categories exceed your budget by {poolCurrency === 'KRW' ? `₩${Math.round(Math.abs(leftToAllocate) * currentRateNum).toLocaleString()}` : `RM ${Math.abs(leftToAllocate).toFixed(2)}`}.
                  </span>
                </div>
              )}
            </Card>

            <Card variant="surface" className={`flex h-full min-w-0 flex-col justify-start gap-3 rounded-2xl ${tripModuleSpacing.cardPadding}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink/70">Currency converter</span>
                <RefreshCw size={13} className="text-primary" aria-hidden="true" />
              </div>
              <form onSubmit={handleUpdateFxRate} className="flex min-w-0 items-center gap-1.5">
                <Input
                  type="number"
                  min="1"
                  step="0.1"
                  value={krwRate}
                  onChange={(e) => setKrwRate(e.target.value)}
                  className="h-[44px] min-w-0 px-2 py-0 text-xs"
                  title="Exchange Rate: KRW per 1 MYR"
                />
                <span className="text-xs font-normal text-ink/70">MYR</span>
                <button
                  type="submit"
                  className="min-h-[44px] min-w-[44px] flex-shrink-0 rounded-lg text-primary transition-colors hover:bg-lilac/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  title="Save exchange rate"
                  disabled={savingRate || loading || !!error}
                  aria-label="Save exchange rate"
                >
                  <RefreshCw size={13} />
                </button>
              </form>
              <span className="text-xs font-medium text-ink/60">RM 1 = ₩{Math.round(currentRateNum).toLocaleString()}</span>
            </Card>

            <Card variant="surface" className={`flex h-full min-w-0 flex-col justify-start gap-3 rounded-2xl ${tripModuleSpacing.cardPadding} ${leftToAllocate < 0 ? 'border-rose-200 bg-rose-50/50' : ''}`}>
              <span className="text-xs font-medium text-ink/70">Left to allocate</span>
              <p className={`text-lg font-bold ${leftToAllocate < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {leftToAllocate < 0 ? 'Over allocated by ' : 'RM '}
                {leftToAllocate < 0 ? `RM ${Math.abs(leftToAllocate).toFixed(2)}` : leftToAllocate.toFixed(2)}
              </p>
              <div className="space-y-0.5">
                <span className="block text-xs font-medium text-ink/60">
                  ≈ ₩{Math.round(Math.abs(leftToAllocate) * currentRateNum).toLocaleString()}{leftToAllocate < 0 ? ' over' : ''}
                </span>
                <span className="block text-xs font-normal text-ink/60">RM {allocatedBudget.toFixed(2)} allocated</span>
              </div>
            </Card>
          </div>
          </>
        )}

      {/* Main Content Area */}
      {(() => {
        const tripFundedCategories = categories.filter((c) => c.fundingBucket !== 'baseline_prepaid');
        const prepaidCategories = categories.filter((c) => c.fundingBucket === 'baseline_prepaid');
        const prepaidTotalVal = (totals?.baselinePrepaidTotalMinor ?? 0) / 100;

        return loading ? (
          <LoadingSpinner label="Loading budget calculations..." />
        ) : error ? (
          <Card variant="surface" className="text-center space-y-3 max-w-xl mx-auto border-rose-200 bg-rose-50/50">
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-rose-800">Unable to load budget data</h2>
            <p className="text-xs font-normal text-rose-600/90 max-w-xs mx-auto">{error}</p>
          </div>
          <Button size="sm" onClick={() => fetchBudget()} className="mx-auto">
            Try again
          </Button>
        </Card>
      ) : categories.length === 0 ? (
        <TripModulePage>
          {renderPrepaidSection([], prepaidTotalVal)}
          {!isCreatingInline && (
            <EmptyState
              illustration="/illustrations/states/empty-budget.png"
              illustrationAlt="Budget empty state"
              title="Let's plan your travel money."
              description="Organise your budget into travel categories."
              action={
                <Button
                  size="sm"
                  onClick={handleStartCreate}
                  disabled={!isOnline}
                  leadingIcon={<Plus size={16} />}
                >
                  Add category
                </Button>
              }
            />
          )}
          {isCreatingInline && renderCategoryForm({ mode: 'create' })}
        </TripModulePage>
      ) : (
        <TripModulePage>
          <div className="flex items-center justify-between text-xs font-medium text-ink/70 px-1">
            <span>Already paid separately</span>
            <span className="font-semibold text-ink">
              {poolCurrency === 'KRW' ? `₩${Math.round(prepaidTotalVal * currentRateNum).toLocaleString()}` : `RM ${prepaidTotalVal.toFixed(2)}`}
            </span>
          </div>

          {/* Group 1: Trip-funded Budget Categories */}
          {tripFundedCategories.length > 0 && (
            <TripModuleSection>
              <h2 className="px-1 text-base font-semibold text-ink">Budget categories</h2>
              <TripCardStack>
                {tripFundedCategories.map((cat) => {
                  if (editingCategoryId === cat.id) {
                    return (
                      <div key={cat.id}>
                        {renderCategoryForm({ mode: 'edit', catId: cat.id })}
                      </div>
                    );
                  }

                  if (confirmDeleteId === cat.id) {
                    return (
                    <Card key={cat.id} variant="surface" className="p-4 border border-rose-200 bg-rose-50/80 shadow-sm rounded-2xl">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start space-x-2.5 min-w-0">
                            <AlertCircle size={18} className="text-rose-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <h4 className="text-sm font-semibold text-rose-900">Delete this category?</h4>
                              <p className="text-xs font-normal text-rose-700/80 mt-0.5">This action cannot be undone.</p>
                              {actionError && (
                                <p role="alert" className="text-xs font-medium text-rose-800 mt-1">{actionError}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 self-end sm:self-auto flex-shrink-0">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => { setConfirmDeleteId(null); setActionError(null); }}
                              disabled={deletingId === cat.id}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteCategory(cat.id)}
                              isLoading={deletingId === cat.id}
                              loadingLabel="Deleting category..."
                              disabled={!isOnline || deletingId === cat.id}
                            >
                              Delete category
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  }

                  const allocatedVal = cat.allocatedMinor / 100;
                  const percentage = displayedAllocation > 0 ? Math.round((allocatedVal / displayedAllocation) * 100) : 0;
                  const iconCfg = getCategoryIconConfig(cat.name);
                  const IconComponent = iconCfg.icon;

                  return (
                    <Card
                      key={cat.id}
                      variant="surface"
                      className="flex flex-col gap-3 p-4 transition-colors hover:border-lilac/70 lg:grid lg:grid-cols-[minmax(170px,0.7fr)_minmax(300px,1.5fr)_auto] lg:items-center lg:gap-4"
                    >
                      <div className="flex min-w-0 items-center space-x-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${iconCfg.bg} ${iconCfg.text} ${iconCfg.border}`}>
                          <IconComponent size={18} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-base text-ink truncate leading-tight">{cat.name}</h3>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                              {percentage}% of Cost Allocation
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="w-full min-w-0">
                        <CurrencyAmountSlider
                          value={String(allocatedVal)}
                          currency={cat.currency || 'MYR'}
                          krwPerMyr={currentRateNum}
                          onValueChange={(val) => {
                            handleCategoryTargetChange(cat.id, val, cat.currency || 'MYR');
                          }}
                          onCurrencyChange={(curr, convertedVal) => {
                            handleCategoryTargetChange(cat.id, convertedVal, curr);
                          }}
                          onCommit={(val, curr) => {
                            if (categorySaveTimerRef.current) clearTimeout(categorySaveTimerRef.current);
                            void handleSaveCategoryTarget(cat.id, val, curr);
                          }}
                          disabled={!isOnline}
                          ariaLabel={`${cat.name} budget amount`}
                          maxMyr={displayedAllocation}
                          size="sm"
                          inputLayout="combined"
                        />
                      </div>

                      <div className="flex flex-shrink-0 items-center justify-end space-x-1 self-end lg:self-center lg:justify-self-end">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(cat)}
                          disabled={!isOnline}
                          aria-label="Edit category"
                          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink/50 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                          title="Edit Category Details"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => { setConfirmDeleteId(cat.id); setActionError(null); }}
                          disabled={!isOnline}
                          aria-label="Delete category"
                          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink/50 hover:text-rose-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                          title="Delete Category"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </Card>
                  );
                })}
              </TripCardStack>
            </TripModuleSection>
          )}

    {/* Group 2: Prepaid / Already Paid Categories */}
    {renderPrepaidSection(prepaidCategories, prepaidTotalVal)}

    {/* Inline category creation remains available after all existing categories. */}
    {isCreatingInline && renderCategoryForm({ mode: 'create' })}
  </TripModulePage>
);
})()}
    </TripModulePage>
);
}
