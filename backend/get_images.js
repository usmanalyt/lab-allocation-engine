const https = require('https');

const queries = [
  "Arduino Mega",
  "Raspberry Pi",
  "Nvidia Jetson",
  "DJI drone",
  "Projector",
  "Meta Quest",
  "Oscilloscope",
  "Multimeter",
  "Soldering iron",
  "Extension cord",
  "Computer lab",
  "Lecture hall"
];

async function getWikiImage(query) {
  return new Promise((resolve, reject) => {
    const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(query)}&prop=pageimages&format=json&pithumbsize=800`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const pages = parsed.query.pages;
          const pageId = Object.keys(pages)[0];
          if (pageId !== '-1' && pages[pageId].thumbnail) {
            resolve({ query, url: pages[pageId].thumbnail.source });
          } else {
            resolve({ query, url: null });
          }
        } catch (e) {
          resolve({ query, url: null });
        }
      });
    }).on('error', (e) => resolve({ query, url: null }));
  });
}

async function run() {
  for (const q of queries) {
    const res = await getWikiImage(q);
    console.log(res.query, "=>", res.url);
  }
}

run();
