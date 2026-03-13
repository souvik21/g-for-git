'use client';
import dynamic from 'next/dynamic';
const StagingFilesViz = dynamic(() => import('@/components/visualizations/fundamentals/StagingFilesViz'), { ssr: false });
export default function Page() { return <StagingFilesViz />; }
