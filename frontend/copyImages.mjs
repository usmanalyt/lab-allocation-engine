import fs from 'fs';
import path from 'path';

const srcLogin = 'C:\\\\Users\\\\Man\\\\.gemini\\\\antigravity-ide\\\\brain\\\\ed26194b-295a-4143-b9a6-92645dd6b331\\\\enterprise_login_bg_1785664427796.png';
const destLogin = 'C:\\\\Users\\\\Man\\\\Desktop\\\\lab-slot\\\\frontend\\\\public\\\\login-bg.png';

const srcAsset = 'C:\\\\Users\\\\Man\\\\.gemini\\\\antigravity-ide\\\\brain\\\\ed26194b-295a-4143-b9a6-92645dd6b331\\\\default_lab_asset_1785664436078.png';
const destAsset = 'C:\\\\Users\\\\Man\\\\Desktop\\\\lab-slot\\\\frontend\\\\public\\\\default-asset.png';

try {
  fs.copyFileSync(srcLogin, destLogin);
  console.log('Copied login-bg.png');
  fs.copyFileSync(srcAsset, destAsset);
  console.log('Copied default-asset.png');
} catch (e) {
  console.error('Failed to copy files:', e);
}
