import {createFileRoute,Link} from '@tanstack/react-router';
import {useSuspenseQuery} from '@tanstack/react-query';
import {Heart} from 'lucide-react';
import {StoreLayout} from '@/components/store-layout';
import {ProductCard} from '@/components/product-card';
import {useStore} from '@/components/store-provider';
import {Button} from '@/components/ui/button';
import {catalogOptions} from '@/lib/catalog';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/wishlist')({head:()=>pageHead('Your Wishlist','Keep your favourite healthcare essentials together in your private MediCare wishlist.'),loader:({context})=>context.queryClient.ensureQueryData(catalogOptions),component:Wishlist});
function Wishlist(){const store=useStore();const {data}=useSuspenseQuery(catalogOptions);const items=data.products.filter(p=>store.wishlist.includes(p.id));return <StoreLayout><div className="container-main"><div className="page-title"><h1>Your little list of care</h1><p>{items.length} saved products</p></div>{items.length?<div className="product-grid">{items.map(product=><ProductCard key={product.id} product={product}/>)}</div>:<div className="empty-state"><Heart/><h2>{store.user?'Your wishlist is empty':'Keep your favourites close'}</h2><p>{store.user?'Save products you love and come back to them anytime.':'Sign in to keep your healthcare favourites in one place.'}</p><Button asChild><Link to={store.user?'/products':'/auth'}>{store.user?'Explore products':'Sign in'} →</Link></Button></div>}</div></StoreLayout>;}
