import dynamic from 'next/dynamic';

export const DynamicScene = dynamic(
  () => import('./Scene3D').then((mod) => mod.Scene3D),
  { ssr: false }
);