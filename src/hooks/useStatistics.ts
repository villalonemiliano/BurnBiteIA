import { useState, useEffect, useCallback } from 'react';
import { getDailySummary, getDailySummaries } from '@/services/api/statistics';
import { DailySummaryView } from '@/types/statistics';
import { useAuth } from '@/context/AuthContext';

export const useDailySummary = (date: Date = new Date()) => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<DailySummaryView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSummary = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);
    try {
      const data = await getDailySummary(user.id, date);
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error fetching summary'));
    } finally {
      setLoading(false);
    }
  }, [user, date]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return {
    summary,
    loading,
    error,
    refetch: fetchSummary,
  };
};

export const useDailySummaries = (startDate: Date, endDate: Date) => {
  const { user } = useAuth();
  const [summaries, setSummaries] = useState<DailySummaryView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSummaries = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);
    try {
      const data = await getDailySummaries(user.id, startDate, endDate);
      setSummaries(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Error fetching summaries'));
    } finally {
      setLoading(false);
    }
  }, [user, startDate, endDate]);

  useEffect(() => {
    fetchSummaries();
  }, [fetchSummaries]);

  return {
    summaries,
    loading,
    error,
    refetch: fetchSummaries,
  };
};
