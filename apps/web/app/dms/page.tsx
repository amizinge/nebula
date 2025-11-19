import { MainShell } from '@/components/chrome/MainShell';
import DMInbox from '@/components/dms/DMInbox';

export default function DMsPage() {
  return (
    <MainShell>
      <DMInbox />
    </MainShell>
  );
}
