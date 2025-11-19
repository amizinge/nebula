import { MainShell } from '@/components/chrome/MainShell';
import LiveDirectory from '@/components/live/LiveDirectory';

export default function LivePage() {
  return (
    <MainShell>
      <LiveDirectory />
    </MainShell>
  );
}
