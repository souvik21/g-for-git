'use client';
import dynamic from 'next/dynamic';
const IndexInternalsViz = dynamic(() => import('@/components/visualizations/internals/IndexInternalsViz'), { ssr: false });
export default function Page() { return <IndexInternalsViz />; }
