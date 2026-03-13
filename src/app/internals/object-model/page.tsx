'use client';
import dynamic from 'next/dynamic';
const ObjectModelViz = dynamic(() => import('@/components/visualizations/internals/ObjectModelViz'), { ssr: false });
export default function Page() { return <ObjectModelViz />; }
