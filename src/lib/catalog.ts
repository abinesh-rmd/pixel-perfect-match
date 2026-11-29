import { queryOptions } from '@tanstack/react-query';
import { getCatalog } from './catalog.functions';
import vitamin from '@/assets/vitamin-c.jpg';
import pressure from '@/assets/blood-pressure-monitor.jpg';
import glucose from '@/assets/glucose-monitor.jpg';
import omega from '@/assets/omega-3.jpg';
import sanitizer from '@/assets/hand-sanitizer.jpg';
import aid from '@/assets/first-aid-kit.jpg';
import type { Database } from '@/integrations/supabase/types';
export type Product = Database['public']['Tables']['products']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export const productImages = [vitamin, pressure, glucose, omega, sanitizer, aid];
export function productImage(product: Product) { return productImages[product.image_index] ?? vitamin; }
export function money(value: number) { return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value); }
export const catalogOptions = queryOptions({ queryKey:['catalog'], queryFn:()=>getCatalog(), staleTime:60_000 });
export function canAddToCart(product: Pick<Product,'stock'|'prescription_required'|'catalog_only'>,quantity:number) {
  return !product.catalog_only && !product.prescription_required && Number.isInteger(quantity) && quantity>0 && quantity<=product.stock && quantity<=99;
}
