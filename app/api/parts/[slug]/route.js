import { spareParts } from '../../../../lib/spareParts';

export async function GET(request, { params }) {
  const { slug } = await params;
  const item = spareParts.find((part) => part.slug === slug);

  if (!item) {
    return Response.json({ success: false, message: 'Part not found' }, { status: 404 });
  }

  return Response.json({ success: true, item });
}
