'use client';
import dynamic from 'next/dynamic';
const ThreeAreasViz = dynamic(() => import('@/components/visualizations/fundamentals/ThreeAreasViz'), { ssr: false });
export default function Page() { return <ThreeAreasViz />; }
