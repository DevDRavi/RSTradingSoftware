import { upsertCountries, getCountryCount } from '../../../../lib/db';

const API_KEY = process.env.AUTOPARTS_API_KEY;
const API_BASE = process.env.AUTOPARTS_API_BASE || 'https://auto-parts-catalog.apiprofile.com';

// POST /api/countries/import
// Body: { source: 'api' } or { source: 'json', countries: [...] }
export async function POST(request) {
  try {
    const body = await request.json();
    let countries = [];

    if (body.source === 'api') {
      // Fetch live from external API then save
      const res = await fetch(API_BASE + '/api/countries/list', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'x-apiprofile-key': API_KEY
        }
      });
      if (!res.ok) {
        return Response.json(
          { success: false, error: 'External API error: ' + res.status },
          { status: 502 }
        );
      }
      const data = await res.json();
      countries = data.countries || [];
    } else if (body.source === 'json' && Array.isArray(body.countries)) {
      countries = body.countries;
    } else {
      return Response.json(
        { success: false, error: 'Invalid body. Provide source: api or source: json with countries array' },
        { status: 400 }
      );
    }

    if (countries.length === 0) {
      return Response.json({ success: false, error: 'No countries to import' }, { status: 400 });
    }

    const { inserted } = upsertCountries(countries);
    const totalInDb = getCountryCount();

    return Response.json({
      success: true,
      inserted,
      totalInDb,
      message: inserted + ' countries saved to SQLite'
    });
  } catch (error) {
    console.error('Error in POST /api/countries/import:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
