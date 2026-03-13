'use client';
import dynamic from 'next/dynamic';
const LogAdvancedViz = dynamic(() => import('@/components/visualizations/search/LogAdvancedViz'), { ssr: false });
export default function Page() { return <LogAdvancedViz />; }
