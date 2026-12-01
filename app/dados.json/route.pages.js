import { exportStudyData } from '@/lib/study-data';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(exportStudyData());
}
