'use client';
import dynamic from 'next/dynamic';
const RestoreUnstageViz = dynamic(() => import('@/components/visualizations/undoing/RestoreUnstageViz'), { ssr: false });
export default function Page() { return <RestoreUnstageViz />; }
