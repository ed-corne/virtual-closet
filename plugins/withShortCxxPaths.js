const { withSettingsGradle } = require('expo/config-plugins');

// Native builds fail on Windows past 260 characters, so C++ intermediates go near the drive root
const GRADLE_BLOCK = `
if (System.getProperty('os.name').toLowerCase().contains('windows')) {
  gradle.beforeProject { project ->
    ['com.android.application', 'com.android.library'].each { pluginId ->
      project.pluginManager.withPlugin(pluginId) {
        project.androidComponents.finalizeDsl { android ->
          android.defaultConfig.externalNativeBuild.cmake.arguments.add('-DCMAKE_OBJECT_PATH_MAX=250')
          android.externalNativeBuild.cmake.buildStagingDirectory =
            new File(project.rootDir.toPath().root.toFile(), "cxx/closet/\${project.name}")
        }
      }
    }
  }
}
`;

module.exports = function withShortCxxPaths(config) {
  return withSettingsGradle(config, (settings) => {
    if (!settings.modResults.contents.includes('cxx/closet')) settings.modResults.contents += GRADLE_BLOCK;
    return settings;
  });
};
