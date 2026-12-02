// Run after `npx cap add android`: sets the app version and release signing in android/app/build.gradle.
// Env: VERSION_NAME, VERSION_CODE, KEYSTORE_PATH, KEYSTORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'android/app/build.gradle';
let g = readFileSync(file, 'utf8');
const env = process.env;

g = g.replace(/versionCode \d+/, 'versionCode ' + (parseInt(env.VERSION_CODE, 10) || 1));
g = g.replace(/versionName "[^"]*"/, 'versionName "' + (env.VERSION_NAME || '1.0') + '"');

const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const signing = `
    signingConfigs {
        release {
            storeFile file("${esc(env.KEYSTORE_PATH)}")
            storePassword "${esc(env.KEYSTORE_PASSWORD)}"
            keyAlias "${esc(env.KEY_ALIAS)}"
            keyPassword "${esc(env.KEY_PASSWORD)}"
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release`;
g = g.replace(/\n    buildTypes \{\n        release \{/, signing);
if (!g.includes('signingConfig signingConfigs.release')) throw new Error('Could not add the signing config to ' + file);

writeFileSync(file, g);
console.log('android/app/build.gradle: version', env.VERSION_NAME, '(' + env.VERSION_CODE + '), release signing set');
