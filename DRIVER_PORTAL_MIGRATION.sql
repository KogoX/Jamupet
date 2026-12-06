-- Driver portal access and trip/payment updates.
-- Run in Supabase SQL Editor after the existing booking and payment migrations.

-- Drivers are linked to auth accounts by the email already used by the portal.
-- Let a driver read their own profile and update only availability status.
DROP POLICY IF EXISTS "Drivers can view own profile" ON public.drivers;
CREATE POLICY "Drivers can view own profile" ON public.drivers
  FOR SELECT TO authenticated
  USING (
    lower(email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid() AND role = 'driver' AND is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "Drivers can update own status" ON public.drivers;
CREATE POLICY "Drivers can update own status" ON public.drivers
  FOR UPDATE TO authenticated
  USING (
    lower(email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid() AND role = 'driver' AND is_active = TRUE
    )
  )
  WITH CHECK (
    lower(email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid() AND role = 'driver' AND is_active = TRUE
    )
  );

-- Drivers can read/update only bookings assigned to their matching driver profile.
DROP POLICY IF EXISTS "Drivers can view assigned bookings" ON public.bookings;
CREATE POLICY "Drivers can view assigned bookings" ON public.bookings
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.booking_assignments assignment
      JOIN public.drivers driver ON driver.id = assignment.driver_id
      JOIN public.admin_users account ON account.user_id = auth.uid()
      WHERE assignment.booking_id = bookings.id
        AND lower(driver.email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
        AND account.role = 'driver' AND account.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "Drivers can update assigned bookings" ON public.bookings;
CREATE POLICY "Drivers can update assigned bookings" ON public.bookings
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.booking_assignments assignment
      JOIN public.drivers driver ON driver.id = assignment.driver_id
      JOIN public.admin_users account ON account.user_id = auth.uid()
      WHERE assignment.booking_id = bookings.id
        AND lower(driver.email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
        AND account.role = 'driver' AND account.is_active = TRUE
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.booking_assignments assignment
      JOIN public.drivers driver ON driver.id = assignment.driver_id
      JOIN public.admin_users account ON account.user_id = auth.uid()
      WHERE assignment.booking_id = bookings.id
        AND lower(driver.email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
        AND account.role = 'driver' AND account.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "Drivers can view own assignments by email" ON public.booking_assignments;
CREATE POLICY "Drivers can view own assignments by email" ON public.booking_assignments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.drivers driver
      JOIN public.admin_users account ON account.user_id = auth.uid()
      WHERE driver.id = booking_assignments.driver_id
        AND lower(driver.email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
        AND account.role = 'driver' AND account.is_active = TRUE
    )
  );

-- Cash receipts are inserted by the assigned driver and remain tied to the customer booking.
DROP POLICY IF EXISTS "Assigned drivers can record cash receipts" ON public.payments;
CREATE POLICY "Assigned drivers can record cash receipts" ON public.payments
  FOR INSERT TO authenticated
  WITH CHECK (
    payment_method = 'cash'
    AND status = 'completed'
    AND EXISTS (
      SELECT 1 FROM public.booking_assignments assignment
      JOIN public.drivers driver ON driver.id = assignment.driver_id
      JOIN public.bookings booking ON booking.id = assignment.booking_id
      JOIN public.admin_users account ON account.user_id = auth.uid()
      WHERE assignment.booking_id = payments.booking_id
        AND booking.user_id = payments.user_id
        AND lower(driver.email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
        AND account.role = 'driver' AND account.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "Assigned drivers can confirm cash receipts" ON public.payments;
CREATE POLICY "Assigned drivers can confirm cash receipts" ON public.payments
  FOR UPDATE TO authenticated
  USING (
    payment_method = 'cash'
    AND EXISTS (
      SELECT 1 FROM public.booking_assignments assignment
      JOIN public.drivers driver ON driver.id = assignment.driver_id
      JOIN public.admin_users account ON account.user_id = auth.uid()
      WHERE assignment.booking_id = payments.booking_id
        AND lower(driver.email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
        AND account.role = 'driver' AND account.is_active = TRUE
    )
  )
  WITH CHECK (payment_method = 'cash' AND status = 'completed');

-- Admins can inspect cash records in the existing payment detail flow.
DROP POLICY IF EXISTS "Admins can view all payments" ON public.payments;
CREATE POLICY "Admins can view all payments" ON public.payments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE user_id = auth.uid() AND role IN ('super_admin', 'booking_agent') AND is_active = TRUE
    )
  );
