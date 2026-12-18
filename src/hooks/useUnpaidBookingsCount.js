import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthContext } from '../context/AuthContext';

/**
 * Returns the count of active bookings where the reservation fee has been paid
 * but the final balance is still outstanding (to be settled with driver after trip).
 */
export function useUnpaidBookingsCount() {
  const { user, loading: authLoading } = useAuthContext();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (authLoading) return () => { cancelled = true; };
    if (!user) { setCount(0); return () => { cancelled = true; }; }

    const load = async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select('id')
        .eq('user_id', user.id)
        .eq('payment_status', 'reservation_paid')
        .neq('status', 'cancelled')
        .neq('status', 'completed');

      if (cancelled) return;
      if (error) {
        console.error('Unable to load unpaid booking count:', error);
        setCount(0);
        return;
      }
      setCount(data?.length ?? 0);
    };

    load();

    // Realtime subscription so badge updates instantly
    const channel = supabase
      .channel('unpaid-bookings-count')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, load)
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [user, authLoading]);

  return count;
}
