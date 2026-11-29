import { Link } from '@tanstack/react-router';
import { Pill, HeartPulse, Leaf, Droplet, Baby, Stethoscope, Cross, Sparkles, Eye, Scissors, Smile, Milk, ShieldPlus, Activity, Tablets } from 'lucide-react';
import type { Category } from '@/lib/catalog';
export const categoryIcons=[Pill,HeartPulse,Leaf,Droplet,Sparkles,Baby,Stethoscope,Cross,Sparkles,Scissors,Eye,Smile,Milk,ShieldPlus,Activity];
export function CategoryGrid({categories}:{categories:Category[]}){return <div className="category-grid">{categories.map((c,i)=>{const Icon=categoryIcons[c.sort_order-1]??Tablets;return <Link key={c.id} to="/products" search={{q:'',category:c.id,offers:false}} className="category-tile"><div className={`category-picture ${['','rose','green','','rose','orange','green','orange'][i%8]??''}`}><Icon/></div><span>{c.name}</span></Link>;})}</div>;}
