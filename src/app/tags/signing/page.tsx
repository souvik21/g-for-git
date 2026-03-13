'use client';
import dynamic from 'next/dynamic';
const SigningViz = dynamic(() => import('@/components/visualizations/tags/SigningViz'), { ssr: false });
export default function Page() { return <SigningViz />; }
