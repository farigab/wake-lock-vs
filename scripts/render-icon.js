const sharp = require('sharp');
const path = require('path');

const root = path.resolve(__dirname, '..');
sharp(path.join(root, 'assets', 'icon.svg'))
  .resize(256, 256, { fit: 'contain' })
  .png()
  .toFile(path.join(root, 'assets', 'icon.png'))
  .then(() => console.log('Generated assets/icon.png from assets/icon.svg'))
  .catch((error) => {
    console.error('Could not generate the extension icon:', error);
    process.exitCode = 1;
  });
