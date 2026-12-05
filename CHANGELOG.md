# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.1] - 2026-12-05

### Fixed

- Importing a theme file from Caido Themes 1.x converted it and added it anyway. 1.x files are now rejected with a message saying they no longer work and need to be made again in the theme editor.

## [2.0.0] - 2026-11-27

Caido Themes 2 is rebuilt for Caido's new design system. In 1.x, a theme overrode a handful of colors and patched Caido's CSS. In 2.x, a theme sets Caido's own design tokens, so it reaches every part of the interface.

### Added

- Themes set separate colors for the light and dark appearance.
- A theme editor grouped into backgrounds, text, borders, accent, buttons and editor syntax colors, with a color picker and suggestions.
- Colors left out of a theme keep Caido's own value or follow a related color, such as hover following the background.
- Nightfall and Monokai Remastered built-in themes [#5](https://github.com/caido-community/CaidoThemes/pull/5)

### Changed

- Requires Caido 0.60 or later. Earlier versions show a notice instead of the Themes page.
- New theme file format (`"version": 2`) built on design tokens. See the README for the format.
- The built-in themes are redone for both appearances.
- The Themes page uses Caido's own components, so it looks like the rest of Caido.
- Themes saved in 1.x are converted to the new format the first time 2.0 starts. The old data is kept as a backup.

### Fixed

- Alternating table rows lost their shading in the light theme.

## [1.0.2] - 2026-01-30

### Added

- Midnight in Seoul built-in theme [#3](https://github.com/caido-community/CaidoThemes/pull/3)

### Fixed

- Some backgrounds kept Caido's default colors instead of the theme's.
- The author link in the plugin manifest.

## [1.0.1] - 2024-10-07

### Fixed

- Table rows had no hover color.

## [1.0.0] - 2024-10-06

### Added

- Initial release

[2.0.1]: https://github.com/caido-community/CaidoThemes/compare/2.0.0...2.0.1
[2.0.0]: https://github.com/caido-community/CaidoThemes/compare/1.0.2...2.0.0
[1.0.2]: https://github.com/caido-community/CaidoThemes/compare/1.0.1...1.0.2
[1.0.1]: https://github.com/caido-community/CaidoThemes/compare/1.0.0...1.0.1
[1.0.0]: https://github.com/caido-community/CaidoThemes/releases/tag/1.0.0
