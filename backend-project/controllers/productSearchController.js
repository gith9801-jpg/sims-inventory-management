const https = require('https');

const RAPIDAPI_HOST = 'google-search74.p.rapidapi.com';

exports.searchProducts = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const apiKey = process.env.RAPIDAPI_KEY;
    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: 'RapidAPI key not configured. Set RAPIDAPI_KEY in .env'
      });
    }

    const options = {
      hostname: RAPIDAPI_HOST,
      path: `/?query=${encodeURIComponent(query)}&limit=10&related_keywords=true`,
      method: 'GET',
      headers: {
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': apiKey
      }
    };

    const apiData = await new Promise((resolve, reject) => {
      const apiReq = https.request(options, (response) => {
        let body = '';
        response.on('data', chunk => { body += chunk; });
        response.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (response.statusCode >= 400) {
              reject(new Error(parsed.message || `Search API returned status ${response.statusCode}`));
            } else {
              resolve(parsed);
            }
          } catch (e) {
            reject(new Error('Invalid JSON response from search API'));
          }
        });
      });
      apiReq.on('error', reject);
      apiReq.end();
    });

    let items = [];
    if (Array.isArray(apiData)) {
      items = apiData;
    } else if (apiData.results && Array.isArray(apiData.results)) {
      items = apiData.results;
    } else if (apiData.items && Array.isArray(apiData.items)) {
      items = apiData.items;
    }

    const results = items.map(item => {
      const url = item.url || item.link || '';
      const domain = extractDomain(url);
      return {
        title: item.title || '',
        link: url,
        snippet: item.description || item.snippet || '',
        price: extractPrice(item),
        domain,
        favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=40`,
        position: item.position || 0
      };
    });

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

function extractDomain(url) {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}

function extractPrice(item) {
  const priceStr = item.price || (item.offers && item.offers.price) || (item.product && item.product.price) || '';
  if (priceStr) return String(priceStr);

  const text = `${item.title || ''} ${item.description || item.snippet || ''}`;
  const match = text.match(/[\$€£]\s?\d+(?:[,.]\d{1,2})?/);
  if (match) return match[0];

  const digitMatch = text.match(/(?:price|cost|only|just|sale|from)\s*:\s*[\$€£]?\s?\d+(?:[,.]\d{1,2})?/i);
  if (digitMatch) return digitMatch[0].replace(/^(?:price|cost|only|just|sale|from)\s*:\s*/i, '').trim();

  return null;
}
