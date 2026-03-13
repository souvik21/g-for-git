'use client';
import dynamic from 'next/dynamic';
const ReflogViz = dynamic(() => import('@/components/visualizations/undoing/ReflogViz'), { ssr: false });
export default function Page() { return <ReflogViz />; }
