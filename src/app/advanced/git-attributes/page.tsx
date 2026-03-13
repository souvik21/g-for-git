'use client';
import dynamic from 'next/dynamic';
const GitAttributesViz = dynamic(() => import('@/components/visualizations/advanced/GitAttributesViz'), { ssr: false });
export default function Page() { return <GitAttributesViz />; }
