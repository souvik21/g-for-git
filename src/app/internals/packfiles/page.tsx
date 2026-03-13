'use client';
import dynamic from 'next/dynamic';
const PackfilesViz = dynamic(() => import('@/components/visualizations/internals/PackfilesViz'), { ssr: false });
export default function Page() { return <PackfilesViz />; }
