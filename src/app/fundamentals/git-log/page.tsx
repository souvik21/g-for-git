'use client';
import dynamic from 'next/dynamic';
const GitLogViz = dynamic(() => import('@/components/visualizations/fundamentals/GitLogViz'), { ssr: false });
export default function Page() { return <GitLogViz />; }
