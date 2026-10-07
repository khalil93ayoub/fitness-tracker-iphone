import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
if (!existsSync('ios')) execFileSync(npx, ['cap', 'add', 'ios'], { stdio: 'inherit' });
execFileSync(npx, ['cap', 'sync', 'ios'], { stdio: 'inherit' });
// Include filesystem timestamp usage required by the Capacitor filesystem plugin.
const path = 'ios/App/App/PrivacyInfo.xcprivacy';
const privacy = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>NSPrivacyTracking</key><false/>
<key>NSPrivacyCollectedDataTypes</key><array/>
<key>NSPrivacyAccessedAPITypes</key><array><dict>
<key>NSPrivacyAccessedAPIType</key><string>NSPrivacyAccessedAPICategoryFileTimestamp</string>
<key>NSPrivacyAccessedAPITypeReasons</key><array><string>C617.1</string></array>
</dict></array></dict></plist>`;
await writeFile(path, privacy);
// Ensure the new manifest is copied by the generated Xcode project's resources phase.
const projectPath = 'ios/App/App.xcodeproj/project.pbxproj';
let project = await readFile(projectPath, 'utf8');
if (!project.includes('PrivacyInfo.xcprivacy')) {
  project = project.replace('/* Begin PBXBuildFile section */', '/* Begin PBXBuildFile section */\n\t\tF17000000000000000000001 /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = F17000000000000000000002; };')
    .replace('/* Begin PBXFileReference section */', '/* Begin PBXFileReference section */\n\t\tF17000000000000000000002 /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; name = PrivacyInfo.xcprivacy; path = App/PrivacyInfo.xcprivacy; sourceTree = SOURCE_ROOT; };')
    .replace(/(isa = PBXResourcesBuildPhase;[\s\S]*?files = \()/, '$1\n\t\t\t\tF17000000000000000000001 /* PrivacyInfo.xcprivacy in Resources */,');
  await writeFile(projectPath, project);
}
console.log('iOS project prepared. Open ios/App/App.xcodeproj or run the cloud workflow.');
