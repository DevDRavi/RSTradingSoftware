export async function GET() {
  return Response.json(
    { success: false, message: 'Articles API has been removed.' },
    { status: 410 }
  );
}

export async function POST() {
  return Response.json(
    { success: false, message: 'Articles API has been removed.' },
    { status: 410 }
  );
}
