<p align="center"><img src="icon.png" width="96" height="96" alt="sidera: a white four-pointed star with an S cut out of it, in a starry sky"></p>

# sidera for VS Code

Courses of [sidera](https://github.com/dihedron/sidera) in VS Code: the documentation of every function and operation as you point at it, completion with the arguments that a call takes, go to definition and references, also in modules from Git, and the findings of `sidera course preflight` as you type.

The extension colours the files and starts `sidera lsp`, which knows the rest. It therefore always fits the sidera that you run.

## Installing it

It needs a sidera with the command `lsp`, which is any release after 0.18.0. There is no release of the extension yet, and it is not on the marketplace. From a checkout:

```bash
npm ci
npm run package
code --install-extension sidera-0.1.0.vsix
```

`sidera.path` in your settings names the program when it is not in the `PATH`. A workspace cannot set it. The command *sidera: Restart the language server* is for after an update of sidera.

## What it runs

In a folder that you do not trust, files are only coloured. In one that you trust, the server reads the project and never runs its courses. It starts the plugins that `sidera.lock` pins, if you installed them and they match their hashes, to ask which operations they have. The manual of sidera has more in its chapter "The editor".

## Developing it

`extension.js` is the whole extension. `SIDERA=/path/to/sidera npm test` runs `test/suite.js` in a VS Code of its own, which it downloads; without a screen, run it with `xvfb-run -a`.

## License

AGPL-3.0-only, as sidera.
