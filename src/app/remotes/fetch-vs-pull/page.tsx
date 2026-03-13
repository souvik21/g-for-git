'use client';
import dynamic from 'next/dynamic';
const FetchVsPullViz = dynamic(() => import('@/components/visualizations/remotes/FetchVsPullViz'), { ssr: false });
export default function Page() { return <FetchVsPullViz />; }
