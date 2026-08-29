import { getCountries, getCountryCount } from '../../../lib/db';

const API_KEY = process.env.AUTOPARTS_API_KEY;
const API_BASE = process.env.AUTOPARTS_API_BASE || 'https://auto-parts-catalog.apiprofile.com';

export async function GET() {
  try {
    // Serve from SQLite if populated
    const count = getCountryCount();
    if (count > 0) {
      const countries = getCountries();
      return Response.json({ success: true, countries, source: 'sqlite' });
    }

    // Fallback: fetch from external API
    const response = await fetch(API_BASE + '/api/countries/list', {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'x-apiprofile-key': API_KEY
      }
    });

    if (!response.ok) {
      return Response.json(
        { success: false, error: 'Failed to fetch countries from API, status: ' + response.status },
        { status: response.status }
      );
    }

    const data = await response.json();
    return Response.json({
      success: true,
      countries: data.countries || [],
      source: 'api'
    });
  } catch (error) {
    console.error('Error in GET /api/countries:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
