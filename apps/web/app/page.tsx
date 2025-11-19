import FeedView from '@/components/feed/FeedView';
import { MainShell } from '@/components/chrome/MainShell';

export default function HomePage() {
  return (
    <MainShell>
      <FeedView />
    </MainShell>
  );
}
