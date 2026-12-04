import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {StoreLayout} from '@/components/store-layout';
import {Button} from '@/components/ui/button';
import {useStore} from '@/components/store-provider';
import {supabase} from '@/integrations/supabase/client';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/account')({head:()=>pageHead('My Account','Manage your MediCare account.'),component:Account});
function Account(){const {user,ready}=useStore();const navigate=useNavigate();if(!ready)return <StoreLayout><div className="auth-layout"><p>Loading…</p></div></StoreLayout>;return <StoreLayout><div className="auth-layout">{user?<><h1>My account</h1><p>{user.email}</p><Button asChild variant="outline" className="w-full"><Link to="/wishlist">My wishlist</Link></Button><Button className="w-full mt-3" onClick={async()=>{await supabase.auth.signOut();navigate({to:'/'});}}>Sign out</Button></>:<><h1>My account</h1><p>Sign in to view your account.</p><Button asChild><Link to="/auth">Sign in</Link></Button></>}</div></StoreLayout>;}
