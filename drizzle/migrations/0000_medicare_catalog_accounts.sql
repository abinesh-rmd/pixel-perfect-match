CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, full_name text NOT NULL DEFAULT '', mobile text, address text, city text, state text, pincode text, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE ON public.profiles TO authenticated; GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING(id=auth.uid());
CREATE POLICY profiles_update ON public.profiles FOR UPDATE TO authenticated USING(id=auth.uid()) WITH CHECK(id=auth.uid());
CREATE FUNCTION public.handle_medical_signup() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.profiles(id,full_name) VALUES(NEW.id,coalesce(NEW.raw_user_meta_data->>'full_name','')); RETURN NEW; END; $$;
CREATE TRIGGER medical_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_medical_signup();
CREATE TYPE public.app_role AS ENUM('super_admin','admin','branch_manager','pharmacist','billing_employee','inventory_manager','delivery_staff','customer');
CREATE TABLE public.user_roles(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,role public.app_role NOT NULL,UNIQUE(user_id,role));
GRANT SELECT ON public.user_roles TO authenticated; GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_roles ON public.user_roles FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
CREATE TABLE public.categories(id text PRIMARY KEY,name text NOT NULL,description text NOT NULL DEFAULT '',active boolean NOT NULL DEFAULT true,sort_order integer NOT NULL DEFAULT 0);
GRANT SELECT ON public.categories TO anon,authenticated; GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY category_public ON public.categories FOR SELECT TO anon,authenticated USING(active);
CREATE TABLE public.products(id text PRIMARY KEY,name text NOT NULL,brand text NOT NULL DEFAULT 'Healthcare essentials',category_id text NOT NULL REFERENCES public.categories(id),description text NOT NULL DEFAULT '',unit text NOT NULL,price numeric(10,2) NOT NULL CHECK(price>=0),mrp numeric(10,2) NOT NULL CHECK(mrp>=price),image_index integer NOT NULL DEFAULT 0 CHECK(image_index BETWEEN 0 AND 5),stock integer NOT NULL DEFAULT 0 CHECK(stock>=0),prescription_required boolean NOT NULL DEFAULT false,active boolean NOT NULL DEFAULT true,catalog_only boolean NOT NULL DEFAULT true,barcode text UNIQUE,created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.products TO anon,authenticated; GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY products_public ON public.products FOR SELECT TO anon,authenticated USING(active);
CREATE TABLE public.cart_items(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,product_id text NOT NULL REFERENCES public.products(id),quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 99),created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(user_id,product_id));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.cart_items TO authenticated; GRANT ALL ON public.cart_items TO service_role;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY cart_owner ON public.cart_items FOR ALL TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE TABLE public.wishlist_items(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,product_id text NOT NULL REFERENCES public.products(id),created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(user_id,product_id));
GRANT SELECT,INSERT,DELETE ON public.wishlist_items TO authenticated; GRANT ALL ON public.wishlist_items TO service_role;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY wishlist_owner ON public.wishlist_items FOR ALL TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE TABLE public.prescriptions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,file_path text NOT NULL,status text NOT NULL DEFAULT 'Pending' CHECK(status IN('Pending','Under Review','Approved','Rejected')),remarks text NOT NULL DEFAULT '',created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT ON public.prescriptions TO authenticated; GRANT ALL ON public.prescriptions TO service_role;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY prescription_owner_read ON public.prescriptions FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE POLICY prescription_owner_insert ON public.prescriptions FOR INSERT TO authenticated WITH CHECK(user_id=auth.uid() AND status='Pending' AND remarks='' AND file_path LIKE auth.uid()::text||'/%');
CREATE TABLE public.support_tickets(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,subject text NOT NULL CHECK(length(subject) BETWEEN 3 AND 150),message text NOT NULL CHECK(length(message) BETWEEN 10 AND 5000),status text NOT NULL DEFAULT 'Open',created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT ON public.support_tickets TO authenticated; GRANT ALL ON public.support_tickets TO service_role;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY support_read ON public.support_tickets FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE POLICY support_insert ON public.support_tickets FOR INSERT TO authenticated WITH CHECK(user_id=auth.uid() AND status='Open');
CREATE INDEX cart_user_idx ON public.cart_items(user_id); CREATE INDEX wishlist_user_idx ON public.wishlist_items(user_id); CREATE INDEX prescription_user_idx ON public.prescriptions(user_id); CREATE INDEX support_user_idx ON public.support_tickets(user_id); CREATE INDEX product_category_idx ON public.products(category_id);
INSERT INTO public.categories(id,name,sort_order) VALUES ('medicines','Medicines',1),('pain-relief','Pain Relief',2),('vitamins','Vitamins & Supplements',3),('diabetes','Diabetes Care',4),('personal-care','Personal Care',5),('baby-care','Baby Care',6),('devices','Health Devices',7),('first-aid','First Aid',8),('skin-care','Skin Care',9),('hair-care','Hair Care',10),('eye-care','Eye Care',11),('dental-care','Dental Care',12),('nutrition','Nutrition Products',13),('surgical','Surgical Products',14),('essentials','Healthcare Essentials',15);
INSERT INTO public.products(id,name,category_id,description,unit,price,mrp,image_index) VALUES
('vitamin-c','Vitamin C 1000 mg','vitamins','Illustrative catalog listing. Confirm the manufacturer, ingredients, dosage and actual packaging with a pharmacist before purchasing. Not available for sale until verified inventory is configured.','Bottle of 100 tablets',349,450,0),
('blood-pressure-monitor','Digital Blood Pressure Monitor','devices','Upper-arm blood pressure monitoring device. Illustrative packaging; model, certification, warranty and inventory must be verified before sale.','1 monitor with arm cuff',1499,1999,1),
('glucose-monitor','Blood Glucose Monitoring Kit','diabetes','Blood glucose meter starter kit. Illustrative product image. Device specification, strip compatibility and inventory must be verified before sale.','1 kit',899,1199,2),
('omega-3','Omega-3 Fish Oil Softgels','vitamins','Illustrative catalog listing, not medical advice. Verify ingredients, allergens, strength and manufacturer with a pharmacist. No sellable stock is configured.','Bottle of 120 softgels',549,699,3),
('hand-sanitizer','Hand Sanitizer 500 ml','personal-care','Alcohol-based hand sanitizer catalog listing. Illustrative image; manufacturer and actual stock must be verified before sale.','Pump bottle · 500 ml',129,180,4),
('first-aid-kit','Everyday First Aid Kit','first-aid','Portable first aid case catalog listing. Actual contents, expiry dates and stock must be verified before sale.','1 portable kit',449,599,5);