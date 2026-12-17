# Bundled language support

WolfCode loads these files locally. The licences ship in [notices.txt](app/src/main/assets/notices.txt). No runtime downloads are required.

## CodeMirror

The base editor comes from the existing WolfCode editor bundle. The following [CodeMirror 5.65.18](https://github.com/codemirror/codemirror5/tree/5.65.18) files were joined into modes.js and verified against their Git blob IDs. GDScript highlighting and the starter examples are defined in languages.js.

| Upstream file | Git blob |
|---|---|
| addon/mode/overlay.js | 1aab1595ee117e93673babb2ac8c451f9d34d0ff |
| addon/mode/multiplex.js | d7f378af638f716bbb5188c7ea86fdee665e3e51 |
| addon/edit/matchbrackets.js | 0d1bcb662eb8ba38ccf07ba9e32a40f63df77f7d |
| addon/edit/closebrackets.js | badbbd85ac48424c0dc2a156e125280c177e5ed6 |
| addon/comment/comment.js | 7f6f3ed092982a178c91f8ba5811e4f8544aadc2 |
| mode/jsx/jsx.js | 35ac608e16e7ce0a81e39a97de36058ceda7032e |
| mode/go/go.js | bd54f1ab039522cb4d17c476a4427d2bcb41b42d |
| mode/rust/rust.js | f702a50100e5f2c98a3e6fda965f4512225e5376 |
| mode/lua/lua.js | 7d053524cb44768bff67bec24ddcef41c7308fa7 |
| mode/dart/dart.js | cbbf391cc5ce9b735fea4bc34bfd04ea7e806ae5 |
| mode/ruby/ruby.js | b216c196cbfad5c2ab1825bdbd92745967e7f15a |
| mode/swift/swift.js | 4edc4507ae915d226ce811e5fba23f18baffbd32 |
| mode/sql/sql.js | d3983889f7a945695f13d523b19a90cd32457ffe |
| mode/php/php.js | 281c290aea377acc755fe25d23dd51fbfe3e1019 |
| mode/shell/shell.js | 9ae9118e0e710ec1605e57134aeb7ce9e2871e4d |
| mode/powershell/powershell.js | c793594f7e4862c700a3d2c3211f26574d12aa02 |
| mode/dockerfile/dockerfile.js | 41d90853aff549e8f03427d7ee1aa3d9806af0e0 |
| mode/yaml/yaml.js | 895d1330a276bf11a80e6f5bd5508de711c19941 |
| mode/toml/toml.js | ee0c23928ee5b6da383166a71163c627b61afbda |
| mode/properties/properties.js | 22dff6e121004e44f8a82e04aaa9cd681c606b5c |
| mode/r/r.js | f69f70632c451484bf82dfac461925e00231700e |
| mode/groovy/groovy.js | 24d886ebb11e709d0d65cec2a3ea07c9ac8f974d |
| mode/perl/perl.js | 93fa73ccea955093d59f6b35350249968cfbd68a |
| mode/clojure/clojure.js | 78bf286606cacd10db7f32a6c64aea3dd3eace0d |
| mode/diff/diff.js | 21631bf3ee60ef52de0951b1e785e90dd92fe92c |
| mode/cmake/cmake.js | f08c7d78b2135899276f6dfa770ad7db043e2ac4 |
| mode/haskell/haskell.js | 26bf6124ea45518dd29d7d5bdfcd78167456bb7b |
| mode/mllike/mllike.js | a21a55578976b615f1577091eac13c73d7ac6a0a |
| mode/julia/julia.js | 0b422849b9c0749d9d24b5d6edb1974cbf2e5101 |
| mode/sass/sass.js | 3cfac0a41610f203bccbf839328eab45e97714b7 |
| mode/pascal/pascal.js | 062ea1189e60897d193bacc38fbd6903d4048725 |
| mode/protobuf/protobuf.js | 782bff46a258b68c054e568677f07ddbd3e26e4f |
| mode/pug/pug.js | 64f5430278ee259d5f320b8b6f817690925d19c0 |
| mode/coffeescript/coffeescript.js | 56098726edaf85244a94f0de1e74febe77232e88 |
| mode/handlebars/handlebars.js | d38c0ebcbaca2790367ab0bc48e39c5fda868af1 |
| mode/stylus/stylus.js | dae99e5d2fed1c02f92635389ea9a6bb7231c84d |
| mode/vue/vue.js | a0220bdc7be6ef8573cba7abbde3722bb4fd1761 |

## Runtimes

The files in engines.js are base64 encoded for offline use. Skulpt and its standard library are joined with a semicolon. The sql.js WebAssembly file is supplied directly to the loader. Git blob IDs below identify the exact original files on the respective projects’ gh-pages branches.

| Origin | Git blob |
|---|---|
| https://github.com/skulpt/skulpt/blob/gh-pages/js/skulpt-stdlib.js | 4f89b399db4c15cb53bae4d1d56cc24011674bd1 |
| https://github.com/skulpt/skulpt/blob/gh-pages/js/skulpt.min.js | 08fae7e6495c8ad5f1f85c3a6fcc2d3920d00db6 |
| https://github.com/sql-js/sql.js/blob/gh-pages/dist/sql-wasm.js | 55a9fb8b422b5fb666d571c095295b797706a1ef |
| https://github.com/sql-js/sql.js/blob/gh-pages/dist/sql-wasm.wasm | 8563cbb6a0cdff3d4f448a562141921c0bdb3a55 |

