import fs from "node:fs";
import path from "node:path";

const gradleFile = path.resolve("android/app/build.gradle");
const required = [
  "ANDROID_KEYSTORE_FILE",
  "ANDROID_KEYSTORE_PASSWORD",
  "ANDROID_KEY_ALIAS",
  "ANDROID_KEY_PASSWORD",
];

for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

if (!fs.existsSync(gradleFile)) {
  throw new Error("android/app/build.gradle not found. Run Expo prebuild first.");
}

const marker = "// MAHDISPERFUME_CI_RELEASE_SIGNING";
let source = fs.readFileSync(gradleFile, "utf8");

if (source.includes(marker)) {
  throw new Error("Release signing block is already present; refusing to append it twice.");
}

source += `

${marker}
android {
  signingConfigs {
    release {
      storeFile file(System.getenv("ANDROID_KEYSTORE_FILE"))
      storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
      keyAlias System.getenv("ANDROID_KEY_ALIAS")
      keyPassword System.getenv("ANDROID_KEY_PASSWORD")
    }
  }
  buildTypes {
    release {
      signingConfig signingConfigs.release
    }
  }
}
`;

fs.writeFileSync(gradleFile, source);
console.log("Temporary release signing configuration added to generated Android project.");
