const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * Shortens CMake staging & object file paths on Windows so ninja stays under the 260-char MAX_PATH limit.
 */
module.exports = function withWindowsCmakePath(config) {
  return withAppBuildGradle(config, (mod) => {
    const marker = 'CMAKE_OBJECT_PATH_MAX';
    if (mod.modResults.contents.includes(marker)) {
      return mod;
    }

    mod.modResults.contents = mod.modResults.contents.replace(
      /defaultConfig\s*\{/,
      `defaultConfig {\n        externalNativeBuild {\n            cmake {\n                arguments "-DCMAKE_OBJECT_PATH_MAX=250"\n            }\n        }`
    );

    mod.modResults.contents = mod.modResults.contents.replace(
      /android\s*\{/,
      `android {\n    if (System.properties['os.name'].toLowerCase().contains('windows')) {\n        externalNativeBuild {\n            cmake {\n                buildStagingDirectory file("\${rootDir.toPath().root}cxx")\n            }\n        }\n    }`
    );

    return mod;
  });
};
