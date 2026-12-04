import {createFileRoute} from '@tanstack/react-router';
import {ShieldCheck} from 'lucide-react';
import {StoreLayout} from '@/components/store-layout';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/management')({head:()=>pageHead('Staff Portal','MediCare staff portal.'),component:Management});
function Management(){return <StoreLayout><div className="auth-layout"><ShieldCheck size={36} className="text-primary"/><h1>Staff portal</h1><p>Staff tools for inventory, prescriptions and orders are coming soon. Access will be limited to authorized staff.</p></div></StoreLayout>;}
