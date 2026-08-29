import fs from 'fs';
import path from 'path';

const BASE_URL = 'https://trucks.tatamotors.com';
const TARGET_DIR = path.join('public', 'images', 'trucks', 'tata');

// Helper to decode basic HTML entities
function decodeHtml(htmlStr) {
  return htmlStr
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// Helper to clean model name (strip TATA prefix)
function cleanModelName(title) {
  let model = title.trim();
  if (model.toUpperCase().startsWith("TATA ")) {
    model = model.substring(5).trim();
  } else if (model.toUpperCase().startsWith("TATA")) {
    model = model.substring(4).trim();
  }
  return model;
}

// Helper to create a URL-friendly slug
function getSlug(model) {
  return model
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')   // Replace non-alphanumeric chars with hyphen
    .replace(/^-+|-+$/g, '');     // Trim leading/trailing hyphens
}

async function run() {
  try {
    // 1. Create target directories if they don't exist
    if (!fs.existsSync(TARGET_DIR)) {
      console.log(`Creating directory: ${TARGET_DIR}`);
      fs.mkdirSync(TARGET_DIR, { recursive: true });
    }

    const allTrucks = [];
    let page = 0;
    const maxPages = 20; // Safeguard

    console.log("Starting scraping of Tata Trucks...");

    // 2. Fetch all paginated pages
    while (page < maxPages) {
      const url = `${BASE_URL}/all-trucks?page=${page}`;
      console.log(`Fetching page ${page}: ${url}...`);

      const response = await fetch(url);
      if (!response.ok) {
        console.log(`Failed to fetch page ${page}. Status: ${response.status}. Stopping search.`);
        break;
      }

      const html = await response.text();
      const mainStart = html.indexOf('id="main-content"');
      if (mainStart === -1) {
        console.log(`Main content not found on page ${page}. Stopping search.`);
        break;
      }

      const mainContent = html.substring(mainStart);
      const cards = mainContent.split('<div class="trucks-list-wrapper row">');
      cards.shift(); // Remove the header/nav part

      if (cards.length === 0) {
        console.log(`No truck cards found on page ${page}. Finished scraping pages.`);
        break;
      }

      console.log(`Found ${cards.length} truck cards on page ${page}.`);

      for (const card of cards) {
        const imgMatch = card.match(/<div class="truck-image[^"]*">[\s\S]*?<img[^>]*src="([^"]+)"/i);
        const titleMatch = card.match(/<div class="truck-title[^"]*">([\s\S]*?)<\/div>/i);

        if (imgMatch && titleMatch) {
          const rawTitle = titleMatch[1].replace(/<[^>]+>/g, '');
          const decodedTitle = decodeHtml(rawTitle);
          const modelName = cleanModelName(decodedTitle);
          
          let imgSrc = imgMatch[1].trim();
          if (imgSrc.startsWith('/')) {
            imgSrc = `${BASE_URL}${imgSrc}`;
          }

          allTrucks.push({
            originalTitle: decodedTitle,
            model: modelName,
            imgSrc: imgSrc
          });
        }
      }

      // Check if there is a next page link in the pagination
      // If the current pager does not list page+1, we might have hit the end.
      const nextPageLink = `href="?page=${page + 1}"`;
      if (!html.includes(nextPageLink)) {
        console.log(`No link to next page (${page + 1}) found. Stopping after page ${page}.`);
        break;
      }

      page++;
    }

    console.log(`Total raw trucks crawled: ${allTrucks.length}`);

    // 3. Deduplicate by model name
    const uniqueTrucksMap = new Map();
    for (const t of allTrucks) {
      if (!uniqueTrucksMap.has(t.model.toLowerCase())) {
        uniqueTrucksMap.set(t.model.toLowerCase(), t);
      }
    }
    const uniqueTrucks = Array.from(uniqueTrucksMap.values());
    console.log(`Total unique trucks: ${uniqueTrucks.length}`);

    // 4. Download images and assign targets
    const database = [];
    let idCounter = 1;

    for (const truck of uniqueTrucks) {
      const slug = getSlug(truck.model);
      
      // Determine file extension
      let ext = 'jpg';
      try {
        const parsedUrl = new URL(truck.imgSrc);
        const pathname = parsedUrl.pathname;
        const lastPart = pathname.split('.').pop() || '';
        const cleanedExt = lastPart.replace(/[^a-z0-9]/gi, '').toLowerCase();
        if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(cleanedExt)) {
          ext = cleanedExt;
        }
      } catch (e) {
        // Fallback to jpg
      }

      const filename = `${slug}.${ext}`;
      const localFilePath = path.join(TARGET_DIR, filename);
      const webPath = `/images/trucks/tata/${filename}`;

      console.log(`[${idCounter}/${uniqueTrucks.length}] Downloading image for ${truck.model}...`);
      try {
        const imgRes = await fetch(truck.imgSrc);
        if (!imgRes.ok) {
          throw new Error(`HTTP status ${imgRes.status}`);
        }
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        fs.writeFileSync(localFilePath, buffer);
        console.log(`  Saved to ${localFilePath}`);

        database.push({
          id: idCounter++,
          manufacturer: "Tata",
          model: truck.model,
          image: webPath
        });
      } catch (err) {
        console.error(`  Error downloading image for ${truck.model} from ${truck.imgSrc}:`, err.message);
        // We still add it but with a placeholder or keep going without it
      }
      
      // Sleep a bit to avoid overwhelming the server (e.g., 200ms)
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // 5. Write metadata database to JSON
    const jsonPath = path.join(TARGET_DIR, 'tata_trucks.json');
    fs.writeFileSync(jsonPath, JSON.stringify(database, null, 2), 'utf-8');
    console.log(`Saved JSON metadata to ${jsonPath}`);

    // 6. Write metadata database to CSV
    const csvPath = path.join(TARGET_DIR, 'tata_trucks.csv');
    let csvContent = 'id,manufacturer,model,image\n';
    database.forEach(t => {
      // Escape double quotes inside fields
      const escapedModel = t.model.replace(/"/g, '""');
      csvContent += `${t.id},"${t.manufacturer}","${escapedModel}","${t.image}"\n`;
    });
    fs.writeFileSync(csvPath, csvContent, 'utf-8');
    console.log(`Saved CSV metadata to ${csvPath}`);

    // 7. Print markdown table to stdout
    console.log("\n### Tata Trucks Download Summary\n");
    console.log("| id | manufacturer | model | image |");
    console.log("|---|---|---|---|");
    database.forEach(t => {
      console.log(`| ${t.id} | ${t.manufacturer} | ${t.model} | ${t.image} |`);
    });

  } catch (error) {
    console.error("An error occurred during execution:", error);
  }
}

run();
