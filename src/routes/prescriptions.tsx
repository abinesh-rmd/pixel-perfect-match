import {createFileRoute,Link} from '@tanstack/react-router';
import {FileUp} from 'lucide-react';
import {StoreLayout} from '@/components/store-layout';
import {Button} from '@/components/ui/button';
import {useStore} from '@/components/store-provider';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/prescriptions')({head:()=>pageHead('My Prescriptions','Securely keep your prescriptions with MediCare for pharmacist review.'),component:Prescriptions});
function Prescriptions(){const {user}=useStore();return <StoreLayout><div className="auth-layout"><FileUp size={36} className="text-primary"/><h1>Upload prescription</h1><p>Private prescription uploads with pharmacist review are coming soon.</p>{!user&&<Button asChild><Link to="/auth">Sign in to get started</Link></Button>}</div></StoreLayout>;}
