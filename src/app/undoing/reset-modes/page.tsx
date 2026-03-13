'use client';
import dynamic from 'next/dynamic';
const ResetModesViz = dynamic(() => import('@/components/visualizations/undoing/ResetModesViz'), { ssr: false });
export default function Page() { return <ResetModesViz />; }
