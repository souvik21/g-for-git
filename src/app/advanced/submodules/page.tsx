'use client';
import dynamic from 'next/dynamic';
const SubmodulesViz = dynamic(() => import('@/components/visualizations/advanced/SubmodulesViz'), { ssr: false });
export default function Page() { return <SubmodulesViz />; }
