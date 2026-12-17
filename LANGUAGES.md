# Languages and formats

Every entry has syntax highlighting and an editable example. Open **New project → Choose a language** or **New file → All 50 languages & formats**. Tap a file’s language label to override the detected mode without renaming the file.

![WolfCode desktop displaying the result of a Python loot calculator](docs/python.png)

## What Run does

- **Python** runs a single script with the bundled Skulpt interpreter. **SQL** runs a script in a fresh SQLite database. Both work offline. See the [guide](GUIDE.md#languages-and-examples) for time and output limits.
- **HTML** opens the selected page. For **CSS** and **JavaScript**, WolfCode looks for `index.html` or another HTML page. Link your files with relative paths. If the project has no HTML page, a standalone JavaScript file runs in a browser frame and prints to Console.
- **JSON** checks syntax and displays formatted output. **SVG** renders an image. Neither changes the source file.
- **Edit only** means you can write, highlight, search, ask an agent for changes and export your code. Use the language’s own tools or engine to execute it. A GDScript file, for instance, belongs in a Godot project.

## File types

| Language or format | Example | Extensions or names | Run |
| --- | --- | --- | --- |
| C | `main.c` | `.c`, `.h` | Edit only |
| C# | `Program.cs` | `.cs`, `.csx` | Edit only |
| C++ | `main.cpp` | `.cpp`, `.cc`, `.cxx`, `.hpp`, `.hxx`, `.hh`, `.ino` | Edit only |
| Clojure | `main.clj` | `.clj`, `.cljs`, `.cljc`, `.edn` | Edit only |
| CMake | `CMakeLists.txt` | `.cmake`, `CMakeLists.txt` | Edit only |
| CSS | `style.css` | `.css` | With HTML |
| Dart | `main.dart` | `.dart` | Edit only |
| Diff | `edit.diff` | `.diff`, `.patch` | Edit only |
| Dockerfile | `Dockerfile` | `Dockerfile`, `Containerfile`, `.dockerfile`, `.containerfile` | Edit only |
| F# | `score.fsx` | `.fs`, `.fsx`, `.fsi` | Edit only |
| GDScript | `player.gd` | `.gd` | Edit only |
| GLSL | `colour.frag` | `.glsl`, `.vert`, `.frag`, `.geom`, `.vs` | Edit only |
| Go | `main.go` | `.go` | Edit only |
| Groovy | `game.groovy` | `.groovy`, `.gradle` | Edit only |
| Haskell | `Main.hs` | `.hs` | Edit only |
| HTML | `index.html` | `.html`, `.htm` | Web preview |
| INI / Properties | `settings.ini` | `.ini`, `.properties`, `.cfg`, `.conf`, `.editorconfig` | Edit only |
| Java | `Main.java` | `.java` | Edit only |
| JavaScript | `main.js` | `.js`, `.mjs`, `.cjs` | Browser |
| JSON | `items.json` | `.json`, `.geojson`, `.webmanifest` | Validate |
| JSX | `Banner.jsx` | `.jsx` | Edit only |
| Julia | `main.jl` | `.jl` | Edit only |
| Kotlin | `Main.kt` | `.kt`, `.kts` | Edit only |
| Less | `style.less` | `.less` | Edit only |
| Lua | `main.lua` | `.lua` | Edit only |
| Markdown | `README.md` | `.md`, `.markdown`, `.mdwn` | Edit only |
| Objective-C | `main.m` | `.m`, `.mm` | Edit only |
| OCaml | `main.ml` | `.ml`, `.mli` | Edit only |
| Pascal | `hello.pas` | `.pas`, `.pp` | Edit only |
| Perl | `main.pl` | `.pl`, `.pm`, `.t` | Edit only |
| PHP | `index.php` | `.php`, `.php8`, `.phtml` | Edit only |
| PowerShell | `greet.ps1` | `.ps1`, `.psm1`, `.psd1` | Edit only |
| Protocol Buffers | `player.proto` | `.proto` | Edit only |
| Python | `main.py` | `.py`, `.pyw`, `.pyi` | Python console |
| R | `scores.R` | `.r`, `.rscript` | Edit only |
| Ruby | `main.rb` | `.rb`, `.rbw`, `.rake`, `.gemspec`, `.ru`, `Gemfile`, `Rakefile` | Edit only |
| Rust | `main.rs` | `.rs` | Edit only |
| Sass | `style.sass` | `.sass` | Edit only |
| Scala | `Main.scala` | `.scala`, `.sc` | Edit only |
| SCSS | `style.scss` | `.scss` | Edit only |
| Shell | `run.sh` | `.sh`, `.bash`, `.zsh`, `.ksh`, `.bashrc`, `.zshrc`, `.profile` | Edit only |
| SQL | `loot.sql` | `.sql`, `.sqlite3sql` | SQLite tables |
| SVG | `badge.svg` | `.svg` | Image preview |
| Swift | `main.swift` | `.swift` | Edit only |
| TOML | `game.toml` | `.toml` | Edit only |
| TSX | `Badge.tsx` | `.tsx` | Edit only |
| TypeScript | `main.ts` | `.ts`, `.mts`, `.cts` | Edit only |
| Vue | `Counter.vue` | `.vue` | Edit only |
| XML | `items.xml` | `.xml`, `.xsd`, `.xsl`, `.plist`, `.pom` | Edit only |
| YAML | `game.yaml` | `.yaml`, `.yml` | Edit only |

Unknown types open as plain text. Files are stored as UTF-8. Some dialects and extensions share a highlighter, so colours alone do not establish that a compiler will accept a file.
