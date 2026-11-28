import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <Card variant="glass" className="text-center p-8 max-w-md w-full space-y-4 shadow-xl">
        <Image
          src="/illustrations/states/empty-trips.png"
          alt="Page not found"
          width={180}
          height={180}
          className="mx-auto w-44 h-44 object-contain"
        />
        <h1 className="text-xl font-extrabold text-ink">Page Not Found</h1>
        <p className="text-xs text-ink/70">
          The page or trip you are looking for does not exist or you do not have permission to view it.
        </p>
        <div className="pt-2">
          <Link href="/trips">
            <Button size="sm">Back to My Trips</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
