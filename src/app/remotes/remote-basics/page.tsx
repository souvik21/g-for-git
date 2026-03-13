'use client';
import dynamic from 'next/dynamic';
const RemoteBasicsViz = dynamic(() => import('@/components/visualizations/remotes/RemoteBasicsViz'), { ssr: false });
export default function Page() { return <RemoteBasicsViz />; }
