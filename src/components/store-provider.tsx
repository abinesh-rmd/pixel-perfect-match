import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { useRouter } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { canAddToCart, type Product } from '@/lib/catalog';
type CartItem={id:string;product_id:string;quantity:number};
type Store={user:User|null;ready:boolean;cart:CartItem[];wishlist:string[];addToCart:(p:Product,qty?:number)=>Promise<void>;setQuantity:(id:string,qty:number,stock:number)=>Promise<void>;removeCart:(id:string)=>Promise<void>;toggleWishlist:(id:string)=>Promise<void>;refresh:()=>Promise<void>};
const StoreContext=createContext<Store|null>(null);
export function StoreProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);const [cart,setCart]=useState<CartItem[]>([]);const [wishlist,setWishlist]=useState<string[]>([]);
 const router=useRouter();const queryClient=useQueryClient();
 const refresh=useCallback(async()=>{ const {data}=await supabase.auth.getUser();if(!data.user){setCart([]);setWishlist([]);return;} const [c,w]=await Promise.all([supabase.from('cart_items').select('id,product_id,quantity').eq('user_id',data.user.id),supabase.from('wishlist_items').select('product_id').eq('user_id',data.user.id)]);if(c.error||w.error){toast.error('Could not load your saved items.');return;} setCart(c.data??[]);setWishlist((w.data??[]).map(x=>x.product_id)); },[]);
 useEffect(()=>{let live=true;supabase.auth.getUser().then(({data})=>{if(live){setUser(data.user);setReady(true);}});const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_IN'||event==='SIGNED_OUT'||event==='USER_UPDATED'){setUser(session?.user??null);setReady(true);if(event==='SIGNED_OUT'){setCart([]);setWishlist([]);queryClient.clear();}else queryClient.invalidateQueries();router.invalidate();}});return()=>{live=false;subscription.unsubscribe();};},[queryClient,router]);
 useEffect(()=>{if(user)void refresh();},[user,refresh]);
 async function addToCart(p:Product,qty=1){if(!user){toast('Sign in to save your cart.');return;}const existing=cart.find(x=>x.product_id===p.id);const quantity=(existing?.quantity??0)+qty;if(!canAddToCart(p,quantity)){toast.error(p.prescription_required?'Pharmacist approval is required.':'This product is not yet available for purchase.');return;}const {error}=await supabase.from('cart_items').upsert({user_id:user.id,product_id:p.id,quantity},{onConflict:'user_id,product_id'});if(error){toast.error('Could not add this product.');return;}await refresh();toast.success('Added to your cart');}
 async function setQuantity(id:string,quantity:number,stock:number){if(!Number.isInteger(quantity)||quantity<1||quantity>Math.min(stock,99)){toast.error('Requested quantity is not available.');return;}const {error}=await supabase.from('cart_items').update({quantity}).eq('id',id);if(error)toast.error('Could not update quantity.');else await refresh();}
 async function removeCart(id:string){const {error}=await supabase.from('cart_items').delete().eq('id',id);if(error)toast.error('Could not remove this item.');else await refresh();}
 async function toggleWishlist(id:string){if(!user){toast('Sign in to save your favourites.');return;}const saved=wishlist.includes(id);const result=saved?await supabase.from('wishlist_items').delete().eq('user_id',user.id).eq('product_id',id):await supabase.from('wishlist_items').insert({user_id:user.id,product_id:id});if(result.error)toast.error('Could not update your wishlist.');else{await refresh();toast.success(saved?'Removed from wishlist':'Saved to your wishlist');}}
 return <StoreContext.Provider value={{user,ready,cart,wishlist,addToCart,setQuantity,removeCart,toggleWishlist,refresh}}>{children}</StoreContext.Provider>;
}
export function useStore(){const store=useContext(StoreContext);if(!store)throw new Error('StoreProvider is required');return store;}
