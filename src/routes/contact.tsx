import {createFileRoute} from '@tanstack/react-router';
import {StoreLayout} from '@/components/store-layout';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/contact')({head:()=>pageHead('Contact Us','Get in touch with MediCare Medical Shop for product availability and support.'),component:Contact});
function Contact(){return <StoreLayout><div className="container-main py-12 max-w-3xl"><h1 className="text-3xl font-bold text-primary mb-4">Contact us</h1><p className="text-sm leading-7 text-muted-foreground">Have a question about a product or its availability? Our team is here to help. Contact details will be shared here soon. For questions about your medicines, always speak with a registered pharmacist.</p></div></StoreLayout>;}
