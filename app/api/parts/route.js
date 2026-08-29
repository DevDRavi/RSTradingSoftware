import { spareParts } from '../../../lib/spareParts';

export async function GET() {
  return Response.json({
    success: true,
    items: spareParts,
    count: spareParts.length,
  });
}
