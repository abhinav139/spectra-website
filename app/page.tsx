import { Suspense } from 'react';
import Landing from '@/components/chat/Landing';

export default function HomePage() {
  // Landing reads search params (utm/campaign) on the client, so it must sit
  // inside a Suspense boundary per Next.js App Router requirements.
  return (
    <Suspense fallback={null}>
      <Landing />
    </Suspense>
  );
}
