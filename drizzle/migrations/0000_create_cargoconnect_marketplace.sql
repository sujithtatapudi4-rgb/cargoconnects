CREATE TABLE public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  languages text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.drivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  city text NOT NULL,
  service_areas text[] NOT NULL DEFAULT '{}',
  languages text[] NOT NULL DEFAULT '{}',
  vehicle_type text NOT NULL,
  vehicle_number text NOT NULL,
  capacity_tonnes numeric NOT NULL CHECK (capacity_tonnes > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  pickup_location text NOT NULL,
  delivery_location text NOT NULL,
  cargo_description text NOT NULL,
  weight_tonnes numeric NOT NULL CHECK (weight_tonnes > 0),
  vehicle_type text,
  preferred_date date NOT NULL,
  preferred_language text NOT NULL,
  status text NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested','accepted','in_transit','delivered','cancelled')),
  accepted_driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_company_created_idx ON public.orders (company_id, created_at DESC);
CREATE INDEX orders_accepted_driver_idx ON public.orders (accepted_driver_id);
CREATE INDEX orders_status_idx ON public.orders (status);

CREATE TABLE public.order_interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  driver_id uuid NOT NULL REFERENCES public.drivers(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, driver_id)
);
CREATE INDEX order_interests_driver_idx ON public.order_interests (driver_id);

CREATE FUNCTION public.current_company_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.companies WHERE user_id = auth.uid()
$$;
CREATE FUNCTION public.current_driver_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.drivers WHERE user_id = auth.uid()
$$;
REVOKE EXECUTE ON FUNCTION public.current_company_id() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.current_driver_id() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.current_company_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.current_driver_id() TO authenticated, service_role;

GRANT SELECT, INSERT, UPDATE ON public.companies TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.drivers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.order_interests TO authenticated;
GRANT ALL ON public.companies, public.drivers, public.orders, public.order_interests TO service_role;

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_interests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Companies visible to owner and drivers" ON public.companies
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.current_driver_id()) IS NOT NULL);
CREATE POLICY "Create own company profile" ON public.companies
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND (select public.current_driver_id()) IS NULL);
CREATE POLICY "Update own company profile" ON public.companies
  FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Drivers visible to owner and companies" ON public.drivers
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.current_company_id()) IS NOT NULL);
CREATE POLICY "Create own driver profile" ON public.drivers
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND (select public.current_company_id()) IS NULL);
CREATE POLICY "Update own driver profile" ON public.drivers
  FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Orders visible to owner company and drivers" ON public.orders
  FOR SELECT TO authenticated
  USING (
    company_id = (select public.current_company_id())
    OR ((select public.current_driver_id()) IS NOT NULL
        AND (status = 'requested' OR accepted_driver_id = (select public.current_driver_id())))
  );
CREATE POLICY "Companies create own orders" ON public.orders
  FOR INSERT TO authenticated
  WITH CHECK (company_id = (select public.current_company_id()));
CREATE POLICY "Companies update own orders" ON public.orders
  FOR UPDATE TO authenticated
  USING (company_id = (select public.current_company_id()))
  WITH CHECK (company_id = (select public.current_company_id()));
CREATE POLICY "Companies delete own orders" ON public.orders
  FOR DELETE TO authenticated
  USING (company_id = (select public.current_company_id()));

CREATE POLICY "Interests visible to driver and order company" ON public.order_interests
  FOR SELECT TO authenticated
  USING (
    driver_id = (select public.current_driver_id())
    OR order_id IN (SELECT id FROM public.orders WHERE company_id = (select public.current_company_id()))
  );
CREATE POLICY "Drivers add own interest" ON public.order_interests
  FOR INSERT TO authenticated
  WITH CHECK (driver_id = (select public.current_driver_id()));
CREATE POLICY "Drivers remove own interest" ON public.order_interests
  FOR DELETE TO authenticated
  USING (driver_id = (select public.current_driver_id()));