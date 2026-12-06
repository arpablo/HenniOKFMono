# Self-hosted fonts

The three fonts of the style variant OKF, served from the application's
own origin. Each directory holds the variable font files (weight axis,
upright) in the subsets latin and latin-ext as WOFF2, and the license as
`OFL.txt`.

| Directory | Font | Copyright | License | Taken from |
| --- | --- | --- | --- | --- |
| `inter/` | Inter | 2016 The Inter Project Authors (https://github.com/rsms/inter) | SIL Open Font License 1.1 | npm `@fontsource-variable/inter` 5.3.0 |
| `space-grotesk/` | Space Grotesk | 2020 The Space Grotesk Project Authors (https://github.com/floriankarsten/space-grotesk) | SIL Open Font License 1.1 | npm `@fontsource-variable/space-grotesk` 5.3.0 |
| `jetbrains-mono/` | JetBrains Mono | 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono) | SIL Open Font License 1.1 | npm `@fontsource-variable/jetbrains-mono` 5.3.0 |

The files are unchanged copies of the Fontsource packages, which take
them from Google Fonts. The rules of `@font-face` are in `src/fonts.css`.
The fonts are bundled unmodified with the application, as the OFL allows;
each copy keeps its license next to it.
