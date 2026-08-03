const fs = require('fs');
const path = require('path');

const images = [
  { name: 'smart-lecture-hall.jpg', url: 'https://images.unsplash.com/photo-1544531586-fde5298cdd40?auto=format&fit=crop&q=80&w=800' },
  { name: 'computing-lab.jpg', url: 'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?auto=format&fit=crop&q=80&w=800' },
  { name: 'seminar-room.jpg', url: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&q=80&w=800' },
  { name: 'sony-projector.jpg', url: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&q=80&w=800' },
  { name: 'epson-projector.jpg', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800' },
  { name: 'power-reel.jpg', url: 'https://images.unsplash.com/photo-1558227691-41ea78d1f631?auto=format&fit=crop&q=80&w=800' },
  { name: 'power-strip.jpg', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Power_strip.jpg?width=800' },
  { name: 'dji-drone.jpg', url: 'https://images.unsplash.com/photo-1524143986875-3b098d78b363?auto=format&fit=crop&q=80&w=800' },
  { name: 'jetson-nano.jpg', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Nvidia_Jetson_Nano_2_Development_Kit_15_14_39_352000.jpeg?width=800' },
  { name: 'raspberry-pi.jpg', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Raspberry_Pi_4_Model_B_-_Side.jpg?width=800' },
  { name: 'arduino-mega.jpg', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Arduino_Mega_2560.jpg?width=800' },
  { name: 'meta-quest.jpg', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Meta_Quest_3_display_unit.jpg?width=800' },
  { name: 'oscilloscope.jpg', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Oscilloscope.jpg?width=800' },
  { name: 'multimeter.jpg', url: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&q=80&w=800' },
  { name: 'soldering-iron.jpg', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Soldering_iron.jpg?width=800' }
];

const destDir = path.join(__dirname, '../frontend/public/assets/equipment');

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

async function download(url, dest) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    },
    redirect: 'follow'
  });
  
  if (!res.ok) {
    throw new Error(`Status ${res.status}`);
  }
  
  const arrayBuffer = await res.arrayBuffer();
  fs.writeFileSync(dest, Buffer.from(arrayBuffer));
}

async function run() {
  console.log('Downloading high-quality equipment images using modern fetch...');
  for (const img of images) {
    const dest = path.join(destDir, img.name);
    try {
      await download(img.url, dest);
      console.log(`[OK] Downloaded ${img.name}`);
    } catch (e) {
      console.error(`[ERROR] Failed ${img.name}:`, e.message);
    }
  }
  console.log('Done! All images saved to frontend/public/assets/equipment');
}

run();
