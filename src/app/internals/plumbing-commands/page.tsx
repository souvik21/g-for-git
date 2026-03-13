'use client';
import dynamic from 'next/dynamic';
const PlumbingCommandsViz = dynamic(() => import('@/components/visualizations/internals/PlumbingCommandsViz'), { ssr: false });
export default function Page() { return <PlumbingCommandsViz />; }
