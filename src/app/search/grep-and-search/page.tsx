'use client';
import dynamic from 'next/dynamic';
const GrepAndSearchViz = dynamic(() => import('@/components/visualizations/search/GrepAndSearchViz'), { ssr: false });
export default function Page() { return <GrepAndSearchViz />; }
