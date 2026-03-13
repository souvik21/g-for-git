'use client';
import dynamic from 'next/dynamic';
const HooksViz = dynamic(() => import('@/components/visualizations/advanced/HooksViz'), { ssr: false });
export default function Page() { return <HooksViz />; }
