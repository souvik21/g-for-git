'use client';
import dynamic from 'next/dynamic';
const TagTypesViz = dynamic(() => import('@/components/visualizations/tags/TagTypesViz'), { ssr: false });
export default function Page() { return <TagTypesViz />; }
