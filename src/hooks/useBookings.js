import React, { useCallback, useState } from 'react'
import { supabase } from '../lib/supabase'
import { getCompletedPaymentStatus, normalizePaymentStage } from '../lib/bookingPaymentFlow'

const STATUS_NORMALIZATION = {
  pending: 'new',
  new: 'new',
  assigned: 'assigned',
  confirmed: 'assigned',
  en_route: 'en_route',
  'en-route': 'en_route',
  enroute: 'en_route',
  in_transit: 'en_route',
  completed: 'completed',
  cancelled: 'cancelled'
}

const STATUS_LABELS = {
  new: 'New',
  assigned: 'Assigned',
  en_route: 'En Route',
  completed: 'Completed',
  cancelled: 'Cancelled'
}

const STATUS_BADGES = {
  new: 'bg-blue-100 text-blue-700',
  assigned: 'bg-amber-100 text-amber-700',
  en_route: 'bg-orange-100 text-orange-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700'
}

const resolveNestedValue = (obj, path) => {
  if (!obj) return undefined
  return path.split('.').reduce((acc, key) => acc?.[key], obj)
}

export const getFirstValue = (obj, paths, fallback = '') => {
  if (!obj) return fallback
  for (const path of paths) {
    const value = resolveNestedValue(obj, path)
    if (value !== undefined && value !== null && value !== '') {
      return value
    }
  }
  return fallback
}

const extractFallbackPhone = (booking) => {
  if (!booking?.notes) return '—'
  if (!booking.notes.includes('Phone:')) return '—'
  const match = booking.notes.match(/Phone:\s*([^\.]+)/)
  return match?.[1]?.trim() || '—'
}

export const fetchUserProfiles = async (userIds = []) => {
  if (!userIds?.length) return []
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id, full_name, email, phone')
    .in('id', userIds)
  if (error) throw error
  return data || []
}

export const mergeBookingsWithProfiles = (bookings = [], profiles = []) => {
  if (!Array.isArray(bookings) || bookings.length === 0) return []
  const profileMap = profiles.reduce((acc, profile) => {
    acc[profile.id] = profile
    return acc
  }, {})

  return bookings.map((booking) => {
    const profile = profileMap[booking.user_id] || {}
    const fallbackPhone = extractFallbackPhone(booking)
    return {
      ...booking,
      customer_name: profile.full_name || booking.customer_name || booking.full_name || 'Unknown',
      customer_email: profile.email || booking.customer_email || booking.email || '—',
      customer_phone: profile.phone || booking.customer_phone || booking.phone || fallbackPhone
    }
  })
}

export const normalizeStatus = (status) => {
  const key = typeof status === 'string' ? status.toLowerCase() : ''
  return STATUS_NORMALIZATION[key] || key || 'new'
}

export const getStatusLabel = (status) => {
  const normalized = normalizeStatus(status)
  return STATUS_LABELS[normalized] || normalized || 'Unknown'
}

export const getStatusBadgeClass = (status) => {
  const normalized = normalizeStatus(status)
  return STATUS_BADGES[normalized] || 'bg-gray-100 text-gray-700'
}

export const formatDateTime = (value) => {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString()
}

export const getBookingDateTimeValue = (booking) => {
  if (!booking) return null
  if (booking.pickup_datetime) return booking.pickup_datetime
  if (booking.booking_date) {
    const timeValue = booking.pickup_time || '00:00:00'
    return `${booking.booking_date}T${timeValue}`
  }
  return booking.created_at
}

let usdToKesRate = 130;
if (typeof window !== 'undefined') {
  if (window.__usdToKesRate) {
    usdToKesRate = window.__usdToKesRate;
  } else {
    try {
      const cached = localStorage.getItem('usd_to_kes_rate');
      if (cached) {
        const parsed = parseFloat(cached);
        if (parsed > 0) {
          usdToKesRate = parsed;
          window.__usdToKesRate = parsed;
        }
      }
    } catch (e) {}
    
    fetch('https://open.er-api.com/v6/latest/USD')
      .then(res => res.json())
      .then(data => {
        const rate = data?.rates?.KES;
        if (rate && rate > 0) {
          window.__usdToKesRate = rate;
          try {
            localStorage.setItem('usd_to_kes_rate', rate.toString());
          } catch (e) {}
        }
      })
      .catch(err => console.warn("Failed to fetch live USD/KES rate:", err));
  }
}

export const formatCurrency = (valueInCents) => {
  if (valueInCents === undefined || valueInCents === null || valueInCents === '') return '—'
  const amountCents = Number(valueInCents)
  if (Number.isNaN(amountCents)) return valueInCents
  
  const currentRate = typeof window !== 'undefined' && window.__usdToKesRate ? window.__usdToKesRate : usdToKesRate;
  const amountKes = amountCents / 100
  const amountUsd = amountKes / currentRate
  
  const formattedUsd = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amountUsd)

  const formattedKes = new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amountKes)

  return React.createElement(
    'span',
    { className: 'inline-flex flex-col leading-tight' },
    React.createElement('span', { className: 'font-bold text-gray-900 group-hover:text-white transition-colors' }, formattedUsd),
    React.createElement('span', { className: 'text-xs text-gray-400 font-normal group-hover:text-white/70 transition-colors' }, formattedKes)
  );
}

/**
 * Custom hook for admin bookings operations
 */
export function useBookings() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchBookings = useCallback(async (filters = {}) => {
    try {
      setError(null)
      setLoading(true)
      let query = supabase.from('bookings').select('*').order('created_at', { ascending: false })

      if (filters.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }

      if (filters.serviceType && filters.serviceField) {
        query = query.eq(filters.serviceField, filters.serviceType)
      }

      if (filters.dateFrom) {
        query = query.gte('created_at', filters.dateFrom)
      }

      if (filters.dateTo) {
        query = query.lte('created_at', filters.dateTo)
      }

      const { data, error: queryError } = await query
      if (queryError) throw queryError

      if (!data || data.length === 0) return []

      // 1. Fetch user profiles for the bookings
      const userIds = [...new Set(data.map((b) => b.user_id).filter(Boolean))]
       const profiles = await fetchUserProfiles(userIds)

      // 2. Fetch driver and agent assignments
      const bookingIds = data.map((b) => b.id)
      let assignments = []
      if (bookingIds.length > 0) {
        const { data: aData } = await supabase
          .from('booking_assignments')
          .select('booking_id, drivers(name), admin_users(name)')
          .in('booking_id', bookingIds)
        if (aData) assignments = aData
      }

       const assignMap = assignments.reduce((acc, a) => ({ ...acc, [a.booking_id]: a }), {})

       const enrichedData = mergeBookingsWithProfiles(data, profiles).map((booking) => {
         const assignment = assignMap[booking.id] || {}
         return {
           ...booking,
           driver_name: assignment.drivers?.name || 'Unassigned',
           agent_name: assignment.admin_users?.name || 'Unassigned'
         }
       })

      return enrichedData
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

	  const updateBookingStatus = useCallback(async (bookingId, newStatus) => {
    try {
      setError(null)
      setLoading(true)
      // Fetch current booking state to prevent double-counting and get fare
      const { data: currentBooking, error: fetchErr } = await supabase
        .from('bookings')
        .select('*')
        .eq('id', bookingId)
        .single()
      
      if (fetchErr) throw fetchErr

      const { data, error: updateError } = await supabase
        .from('bookings')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', bookingId)
        .select()
        .maybeSingle()

      if (updateError) throw updateError

      // If marking as completed and it wasn't already completed
      if (newStatus === 'completed' && currentBooking.status !== 'completed') {
        const { data: assignment } = await supabase
          .from('booking_assignments')
          .select('*')
          .eq('booking_id', bookingId)
          .is('completed_at', null)
          .maybeSingle()
        
        if (assignment && assignment.driver_id) {
          // 1. Mark assignment as completed
          await supabase.from('booking_assignments')
            .update({ completed_at: new Date().toISOString() })
            .eq('id', assignment.id)
          
          // 2. Set driver back to available
          await supabase.from('drivers')
            .update({ status: 'available' })
            .eq('id', assignment.driver_id)

          // 3. Update driver performance metrics (with upsert to guarantee creation if missing)
          const { data: perf } = await supabase
            .from('driver_performance')
            .select('*')
            .eq('driver_id', assignment.driver_id)
            .maybeSingle()
            
          const currentTrips = perf?.trips_completed || 0
          const currentEarnings = Number(perf?.earnings_total || 0)
          const fare = Number(currentBooking.total_fare ?? currentBooking.total_price ?? 0)
          const addedFare = Number.isNaN(fare) ? 0 : fare

          await supabase.from('driver_performance')
            .upsert({
              driver_id: assignment.driver_id,
              trips_completed: currentTrips + 1,
              earnings_total: currentEarnings + addedFare,
              updated_at: new Date().toISOString()
            }, { onConflict: 'driver_id' })
        }
      }

      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
	  }, [])

	  const updateBookingQuote = useCallback(async (bookingId, totalPriceCents) => {
	    try {
	      setError(null)
	      setLoading(true)

	      const quoteAmount = Number(totalPriceCents)
	      if (!Number.isFinite(quoteAmount) || quoteAmount <= 0) {
	        throw new Error('Enter a valid quote amount.')
	      }

	      const reservationFeeCents = Math.round(quoteAmount * 0.3)
	      const { data, error: updateError } = await supabase
	        .from('bookings')
	        .update({
	          total_price: quoteAmount,
	          price_amount: reservationFeeCents,
	          payment_status: 'quote_ready',
	          updated_at: new Date().toISOString()
	        })
	        .eq('id', bookingId)
	        .select()
	        .maybeSingle()

	      if (updateError) throw updateError
	      return data
	    } catch (err) {
	      setError(err.message)
	      throw err
	    } finally {
	      setLoading(false)
	    }
	  }, [])

  const confirmCashPayment = useCallback(async (bookingId) => {
	    try {
	      setError(null)
	      setLoading(true)

	      const { data: booking, error: bookingError } = await supabase
	        .from('bookings')
        .select('id, user_id, total_price, total_fare, price_amount, payment_stage, payment_status, payment_method, payment_reference')
	        .eq('id', bookingId)
	        .single()

	      if (bookingError) throw bookingError

	      const { data: payment } = await supabase
	        .from('payments')
	        .select('id, reference, payment_stage')
	        .eq('booking_id', bookingId)
	        .eq('payment_method', 'cash')
	        .order('created_at', { ascending: false })
	        .limit(1)
	        .maybeSingle()

      const isCashSelected = booking.payment_method === 'cash' || payment?.id
      if (!isCashSelected) throw new Error('This booking is not marked for cash payment.')
      const stage = payment?.payment_stage
        ? normalizePaymentStage(payment.payment_stage)
          : ['reservation_paid', 'final_pending'].includes(booking.payment_status)
            ? 'final'
            : normalizePaymentStage(booking?.payment_stage || 'reservation')
	      const nextPaymentStatus = getCompletedPaymentStatus(stage)

	      if (payment?.id) {
        const { error: paymentUpdateError } = await supabase
	          .from('payments')
          .update({ status: 'completed', paid_at: new Date().toISOString(), updated_at: new Date().toISOString() })
	          .eq('id', payment.id)
        if (paymentUpdateError) throw paymentUpdateError
      } else {
        const amount = stage === 'final'
          ? Math.max(0, Number(booking.total_fare ?? booking.total_price ?? 0) - (booking.payment_status === 'reservation_paid' ? Number(booking.price_amount ?? 0) : 0))
          : Number(booking.price_amount ?? booking.total_price ?? booking.total_fare ?? 0)
        const reference = booking.payment_reference || `cash_${booking.id}_${stage}`
        const { error: paymentInsertError } = await supabase.from('payments').insert({
          booking_id: booking.id,
          user_id: booking.user_id,
          amount: Math.round(amount),
          payment_method: 'cash',
          payment_stage: stage,
          reference,
          status: 'completed',
          ...(stage === 'final' ? { paid_at: new Date().toISOString() } : {})
        })
        if (paymentInsertError && paymentInsertError.code !== '23505') throw paymentInsertError
	      }

      const { data: updatedBooking, error: updateError } = await supabase
	        .from('bookings')
	        .update({
	          payment_status: nextPaymentStatus,
	          payment_method: 'cash',
	          payment_stage: stage,
          payment_reference: payment?.reference || booking.payment_reference || `cash_${booking.id}_${stage}`,
          payment_confirmed_at: new Date().toISOString(),
	          updated_at: new Date().toISOString()
	        })
	        .eq('id', bookingId)
	        .select()
	        .maybeSingle()

	      if (updateError) throw updateError
	      return updatedBooking
	    } catch (err) {
	      setError(err.message)
	      throw err
	    } finally {
	      setLoading(false)
	    }
	  }, [])

  const subscribeToBookings = useCallback((callback) => {
    const channel = supabase
      .channel('bookings-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings' },
        (payload) => {
          callback(payload)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const updateAdminBookingStatus = useCallback(async (bookingId, newStatus, reason) => {
    const { data, error } = await supabase.functions.invoke('admin-booking-action', {
      body: { action: 'update_status', bookingId, status: newStatus, reason }
    })
    if (error) throw new Error(error.message || 'Unable to update booking status.')
    if (!data?.success) throw new Error(data?.error || 'Unable to update booking status.')
    return data.booking
  }, [])

  const reverseBookingPayment = useCallback(async (bookingId, reason) => {
    const { data, error } = await supabase.functions.invoke('admin-booking-action', {
      body: { action: 'reverse_payment', bookingId, reason }
    })
    if (error) throw new Error(error.message || 'Unable to reverse payment.')
    if (!data?.success) throw new Error(data?.error || 'Unable to reverse payment.')
    return data.booking
  }, [])

  return {
    loading,
	    error,
	    fetchBookings,
	    updateBookingStatus,
	    updateAdminBookingStatus,
	    reverseBookingPayment,
	    updateBookingQuote,
	    confirmCashPayment,
	    subscribeToBookings
	  }
}
