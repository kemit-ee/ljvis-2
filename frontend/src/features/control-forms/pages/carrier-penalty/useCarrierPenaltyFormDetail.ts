import { useCallback, useEffect, useRef, useState } from 'react';
import type { CarrierPenaltyForm } from '../../types';
import { getCarrierPenaltyForm } from '../../api';

export function useCarrierPenaltyFormDetail(id: string | undefined) {
  const [form, setForm] = useState<CarrierPenaltyForm | null>(null);
  const [loading, setLoading] = useState(true);
  const isFetching = useRef(false);

  const fetchData = useCallback(async () => {
    if (!id) return;
    if (isFetching.current) return;
    isFetching.current = true;
    setLoading(true);
    try {
      const result = await getCarrierPenaltyForm(Number(id));
      setForm(result);
    } catch (e) {
      console.error('Failed to load legal person violation form', e);
    } finally {
      setLoading(false);
      isFetching.current = false;
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    form,
    loading,
    refetch: fetchData,
  };
}
