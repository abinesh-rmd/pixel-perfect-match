import {createFileRoute} from '@tanstack/react-router';
import {StoreLayout} from '@/components/store-layout';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/about')({head:()=>pageHead('About Us','Learn about MediCare Medical Shop and our commitment to responsible pharmacy care.'),component:About});
function About(){return <StoreLayout><div className="container-main py-12 max-w-3xl"><h1 className="text-3xl font-bold text-primary mb-4">About MediCare</h1><p className="text-sm leading-7 text-muted-foreground">MediCare Medical Shop brings carefully selected healthcare essentials to you and your family. Prescription medicines are only supplied after verification by an authorized pharmacist, and your health information stays private.</p></div></StoreLayout>;}
