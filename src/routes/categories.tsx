import {createFileRoute} from '@tanstack/react-router';
import {useSuspenseQuery} from '@tanstack/react-query';
import {StoreLayout} from '@/components/store-layout';
import {CategoryGrid} from '@/components/category-grid';
import {catalogOptions} from '@/lib/catalog';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/categories')({head:()=>pageHead('Shop by Category','Explore 15 healthcare categories at MediCare, from vitamins to health devices and everyday personal care.'),loader:({context})=>context.queryClient.ensureQueryData(catalogOptions),component:Categories});
function Categories(){const {data}=useSuspenseQuery(catalogOptions);return <StoreLayout><div className="container-main"><div className="page-title"><h1>Care for every part of life</h1><p>Explore all healthcare categories.</p></div><CategoryGrid categories={data.categories}/></div></StoreLayout>;}
