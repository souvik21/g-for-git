'use client';
import dynamic from 'next/dynamic';
const StashViz = dynamic(() => import('@/components/visualizations/undoing/StashViz'), { ssr: false });
export default function Page() { return <StashViz />; }
