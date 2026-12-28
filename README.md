# Peacock for Visual Studio Code

[![AI Ready](https://img.shields.io/badge/AI--Ready-yes-brightgreen?style=flat)](https://github.com/johnpapa/ai-ready)

[![Visual Studio Marketplace Version](https://img.shields.io/visual-studio-marketplace/v/johnpapa.vscode-peacock?label=Marketplace)](https://marketplace.visualstudio.com/items?itemName=johnpapa.vscode-peacock&WT.mc_id=academic-0000-jopapa)

![Peacock Icon](https://raw.githubusercontent.com/johnpapa/vscode-peacock/main/resources/peacock-icon-small.png 'Peacock')

Subtly change the color of your Visual Studio Code workspace. Ideal when you have multiple VS Code instances, use VS Live Share, or use VS Code's Remote features, and you want to quickly identify your editor.

Read the extensive [documentation here](https://johnpapa.github.io/vscode-peacock/) which includes a guide on how to use Peacock and a [changelog](https://johnpapa.github.io/vscode-peacock/#/changelog/)

## Install

1. Open **Extensions** sideBar panel in Visual Studio Code and choose the menu options for **View → Extensions**
1. Search for `Peacock`
1. Click **Install**
1. Click **Reload**, if required

## Documentation

Read the extensive [documentation here](https://johnpapa.github.io/vscode-peacock/) which includes a guide on how to use Peacock and a [changelog](https://johnpapa.github.io/vscode-peacock/#/changelog/)

## Quick Usage

Let's see Peacock in action!

1. Create/Open a VSCode Workspace ([Peacock only works in a Workspace](https://johnpapa.github.io/vscode-peacock/#/guide/?id=peacock-commands-are-not-appearing))
1. Press `F1` to open the command palette
1. Type `Peacock`
1. Choose `Peacock: Change to a favorite color`
1. Choose one of the pre-defined colors and see how it changes your editor

Now enjoy exploring the rest of the features explained in the docs!

![Peacock Windows](https://raw.githubusercontent.com/johnpapa/vscode-peacock/main/resources/hero.png 'Peacock windows')

## Works with Modern UI

Peacock works whether you're on VS Code's classic UI or the new Modern UI — same colors, same experience.

| Classic UI | Modern UI |
| --- | --- |
| ![Peacock in classic UI](https://raw.githubusercontent.com/johnpapa/vscode-peacock/main/resources/modern-ui-classic.png 'Peacock in classic UI') | ![Peacock in modern UI](https://raw.githubusercontent.com/johnpapa/vscode-peacock/main/resources/modern-ui-modern.png 'Peacock in modern UI') |

## Resources

- [Peacock docs on GitHub Pages](https://johnpapa.github.io/vscode-peacock/)
- [Peacock on the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=johnpapa.vscode-peacock&WT.mc_id=academic-0000-jopapa)
- [CI workflow (GitHub Actions)](https://github.com/johnpapa/vscode-peacock/actions/workflows/ci.yml)
- [Docs workflow (GitHub Actions)](https://github.com/johnpapa/vscode-peacock/actions/workflows/docs.yml)
- [MIT License](http://opensource.org/licenses/MIT)
- [Get VS Code](https://code.visualstudio.com/?WT.mc_id=academic-0000-jopapa)
- [Create your first VS Code extension](https://code.visualstudio.com/api/get-started/your-first-extension?WT.mc_id=academic-0000-jopapa)
- [VS Code Extension API](https://code.visualstudio.com/api/references/vscode-api?WT.mc_id=academic-0000-jopapa)
- [Learn how to add WebPack bundles to your favorite extensions](https://code.visualstudio.com/updates/v1_32?WT.mc_id=academic-0000-jopapa#_bundling-extensions-with-webpack?wt.mc_id=peacock-github-jopapa)

## Credits

Inspiration comes in many forms. These folks and teams have contributed either through ideas, issues, pull requests, or guidance. Thank you!

- The VS Code team and their incredibly [helpful guide for creating extensions](https://code.visualstudio.com/api/get-started/your-first-extension?WT.mc_id=academic-0000-jopapa)

- Here are some great [examples for extensions](https://github.com/Microsoft/vscode-extension-samples) from the VS Code team

## Code of Conduct

[Code of Conduct](./CODE_OF_CONDUCT.md).

## Contributing

The fastest way to contribute is with [Copilot CLI](https://github.com/features/copilot/cli/) — it knows this repo's conventions automatically:

```
copilot "Add a new command called 'Change to a Seasonal Color' that picks a color based on the current season"
```

Or contribute manually — see [CONTRIBUTING.md](./CONTRIBUTING.md) for the full guide:

1. Fork this repo and create a branch
2. `npm install` → make your changes → `npm test`
3. Open a PR

See [AGENTS.md](AGENTS.md) for the full project guide including architecture, patterns, and how to add commands/settings.

## Problems or Suggestions

[Open an issue here](https://github.com/johnpapa/vscode-peacock/issues)

`workbench.experimental.modernUI` compatibility was fixed upstream in VS Code and Peacock colors now apply normally with it enabled. See [#652](https://github.com/johnpapa/vscode-peacock/issues/652) for history.

## Contributors

[Contribution guidelines are located here](./CONTRIBUTING.md)

Thanks goes to these wonderful people ([emoji key](https://allcontributors.org/docs/en/emoji-key)):

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/musicfuel"><img src="https://avatars1.githubusercontent.com/u/1085791?v=4?s=100" width="100px;" alt="James Newell"/><br /><sub><b>James Newell</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=musicfuel" title="Tests">⚠️</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://juliangaramendy.dev"><img src="https://avatars1.githubusercontent.com/u/237818?v=4?s=100" width="100px;" alt="Julian"/><br /><sub><b>Julian</b></sub></a><br /><a href="#ideas-JulianG" title="Ideas, Planning, & Feedback">🤔</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://twitter.com/legomushroom"><img src="https://avatars2.githubusercontent.com/u/1478800?v=4?s=100" width="100px;" alt="Oleg Solomka"/><br /><sub><b>Oleg Solomka</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=legomushroom" title="Code">💻</a> <a href="https://github.com/johnpapa/vscode-peacock/commits?author=legomushroom" title="Tests">⚠️</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://josephrex.me"><img src="https://avatars3.githubusercontent.com/u/5395567?v=4?s=100" width="100px;" alt="Joseph Rex"/><br /><sub><b>Joseph Rex</b></sub></a><br /><a href="#design-josephrexme" title="Design">🎨</a></td>
      <td align="center" valign="top" width="14.28%"><a href="http://www.samjulien.com"><img src="https://avatars1.githubusercontent.com/u/7738189?v=4?s=100" width="100px;" alt="Sam Julien"/><br /><sub><b>Sam Julien</b></sub></a><br /><a href="#ideas-samjulien" title="Ideas, Planning, & Feedback">🤔</a></td>
      <td align="center" valign="top" width="14.28%"><a href="http://www.tattoocoder.com"><img src="https://avatars1.githubusercontent.com/u/7681382?v=4?s=100" width="100px;" alt="Shayne Boyer"/><br /><sub><b>Shayne Boyer</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=spboyer" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="http://a.shinynew.me"><img src="https://avatars1.githubusercontent.com/u/686963?v=4?s=100" width="100px;" alt="Burke Holland"/><br /><sub><b>Burke Holland</b></sub></a><br /><a href="#ideas-burkeholland" title="Ideas, Planning, & Feedback">🤔</a></td>
    </tr>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="http://www.lostintangent.com"><img src="https://avatars3.githubusercontent.com/u/116461?v=4?s=100" width="100px;" alt="Jonathan Carter"/><br /><sub><b>Jonathan Carter</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=lostintangent" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/souzara"><img src="https://avatars2.githubusercontent.com/u/11986361?v=4?s=100" width="100px;" alt="Ricardo Souza"/><br /><sub><b>Ricardo Souza</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=souzara" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://doublslash.com"><img src="https://avatars1.githubusercontent.com/u/1748044?v=4?s=100" width="100px;" alt="Kushal Pandya"/><br /><sub><b>Kushal Pandya</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=kushalpandya" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/egamma"><img src="https://avatars1.githubusercontent.com/u/172399?v=4?s=100" width="100px;" alt="Erich Gamma"/><br /><sub><b>Erich Gamma</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=egamma" title="Tests">⚠️</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/christiannwamba"><img src="https://avatars2.githubusercontent.com/u/8108337?v=4?s=100" width="100px;" alt="Christian Nwamba"/><br /><sub><b>Christian Nwamba</b></sub></a><br /><a href="#ideas-christiannwamba" title="Ideas, Planning, & Feedback">🤔</a></td>
      <td align="center" valign="top" width="14.28%"><a href="http://mattbierner.com"><img src="https://avatars2.githubusercontent.com/u/12821956?v=4?s=100" width="100px;" alt="Matt Bierner"/><br /><sub><b>Matt Bierner</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=mjbvz" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://www.raymondcamden.com"><img src="https://avatars3.githubusercontent.com/u/393660?v=4?s=100" width="100px;" alt="Raymond Camden"/><br /><sub><b>Raymond Camden</b></sub></a><br /><a href="#ideas-cfjedimaster" title="Ideas, Planning, & Feedback">🤔</a></td>
    </tr>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="http://www.aaron-powell.com"><img src="https://avatars0.githubusercontent.com/u/434140?v=4?s=100" width="100px;" alt="Aaron Powell"/><br /><sub><b>Aaron Powell</b></sub></a><br /><a href="#ideas-aaronpowell" title="Ideas, Planning, & Feedback">🤔</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/tanhakabir"><img src="https://avatars.githubusercontent.com/u/12758612?v=4?s=100" width="100px;" alt="tanhakabir"/><br /><sub><b>tanhakabir</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=tanhakabir" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/ndrake"><img src="https://avatars.githubusercontent.com/u/73789?v=4?s=100" width="100px;" alt="Nate Drake"/><br /><sub><b>Nate Drake</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=ndrake" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/Prateek-Wayne"><img src="https://avatars.githubusercontent.com/u/114328592?v=4?s=100" width="100px;" alt="Prateek Verma"/><br /><sub><b>Prateek Verma</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=Prateek-Wayne" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/rickstaa"><img src="https://avatars.githubusercontent.com/u/17570430?v=4?s=100" width="100px;" alt="Rick Staa"/><br /><sub><b>Rick Staa</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=rickstaa" title="Code">💻</a> <a href="https://github.com/johnpapa/vscode-peacock/commits?author=rickstaa" title="Tests">⚠️</a> <a href="https://github.com/johnpapa/vscode-peacock/issues?q=author%3Arickstaa" title="Bug reports">🐛</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/claylevering"><img src="https://avatars.githubusercontent.com/u/745536?v=4?s=100" width="100px;" alt="Clay Levering"/><br /><sub><b>Clay Levering</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=claylevering" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/dncrews"><img src="https://avatars.githubusercontent.com/u/353090?v=4?s=100" width="100px;" alt="Dan Crews"/><br /><sub><b>Dan Crews</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=dncrews" title="Code">💻</a> <a href="https://github.com/johnpapa/vscode-peacock/commits?author=dncrews" title="Tests">⚠️</a></td>
    </tr>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/dembeck"><img src="https://avatars.githubusercontent.com/u/9568447?v=4?s=100" width="100px;" alt="Dembeck"/><br /><sub><b>Dembeck</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=dembeck" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/sammcj"><img src="https://avatars.githubusercontent.com/u/862951?v=4?s=100" width="100px;" alt="sammcj"/><br /><sub><b>sammcj</b></sub></a><br /><a href="#ideas-sammcj" title="Ideas, Planning, & Feedback">🤔</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/Etheryte"><img src="https://avatars.githubusercontent.com/u/3171718?v=4?s=100" width="100px;" alt="Etheryte"/><br /><sub><b>Etheryte</b></sub></a><br /><a href="#maintenance-Etheryte" title="Maintenance">🚧</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/willpower232"><img src="https://avatars.githubusercontent.com/u/1619102?v=4?s=100" width="100px;" alt="William Hall"/><br /><sub><b>William Hall</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=willpower232" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/JostMigenda"><img src="https://avatars.githubusercontent.com/u/16189747?v=4?s=100" width="100px;" alt="Jost Migenda"/><br /><sub><b>Jost Migenda</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=JostMigenda" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/damiandmn"><img src="https://avatars.githubusercontent.com/u/5303645?v=4?s=100" width="100px;" alt="Damian Galletini"/><br /><sub><b>Damian Galletini</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=damiandmn" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/michens"><img src="https://avatars.githubusercontent.com/u/5751627?v=4?s=100" width="100px;" alt="Michael Hensler"/><br /><sub><b>Michael Hensler</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=michens" title="Code">💻</a> <a href="https://github.com/johnpapa/vscode-peacock/commits?author=michens" title="Tests">⚠️</a></td>
    </tr>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/devpato"><img src="https://avatars.githubusercontent.com/u/11162114?v=4?s=100" width="100px;" alt="Pato"/><br /><sub><b>Pato</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=devpato" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/emehrkay"><img src="https://avatars.githubusercontent.com/u/24242?v=4?s=100" width="100px;" alt="emehrkay"/><br /><sub><b>emehrkay</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=emehrkay" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/Calinou"><img src="https://avatars.githubusercontent.com/u/180032?v=4?s=100" width="100px;" alt="Hugo Locurcio"/><br /><sub><b>Hugo Locurcio</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=Calinou" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/znikola"><img src="https://avatars.githubusercontent.com/u/11561723?v=4?s=100" width="100px;" alt="Nikola Zaric"/><br /><sub><b>Nikola Zaric</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=znikola" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/ksivamuthu"><img src="https://avatars.githubusercontent.com/u/60989380?v=4?s=100" width="100px;" alt="Sivamuthu Kumar"/><br /><sub><b>Sivamuthu Kumar</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=ksivamuthu" title="Code">💻</a> <a href="https://github.com/johnpapa/vscode-peacock/commits?author=ksivamuthu" title="Tests">⚠️</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/Amerzel"><img src="https://avatars.githubusercontent.com/u/86021?v=4?s=100" width="100px;" alt="James Whiteneck"/><br /><sub><b>James Whiteneck</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=Amerzel" title="Code">💻</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/stratosgear"><img src="https://avatars.githubusercontent.com/u/193463?v=4?s=100" width="100px;" alt="Stratos Gerakakis"/><br /><sub><b>Stratos Gerakakis</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=stratosgear" title="Documentation">📖</a></td>
    </tr>
    <tr>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/attomos"><img src="https://avatars.githubusercontent.com/u/684347?v=4?s=100" width="100px;" alt="Nattaphoom Chaipreecha"/><br /><sub><b>Nattaphoom Chaipreecha</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=attomos" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/qmonmert"><img src="https://avatars.githubusercontent.com/u/9989211?v=4?s=100" width="100px;" alt="Quentin Monmert"/><br /><sub><b>Quentin Monmert</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=qmonmert" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/accidentaldeveloper"><img src="https://avatars.githubusercontent.com/u/5819232?v=4?s=100" width="100px;" alt="Michael Richardson"/><br /><sub><b>Michael Richardson</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=accidentaldeveloper" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/huddlestonka"><img src="https://avatars.githubusercontent.com/u/9449050?v=4?s=100" width="100px;" alt="Kaleb Huddleston"/><br /><sub><b>Kaleb Huddleston</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=huddlestonka" title="Documentation">📖</a></td>
      <td align="center" valign="top" width="14.28%"><a href="https://github.com/Chandra-Prakash-TS"><img src="https://avatars.githubusercontent.com/u/215661310?v=4?s=100" width="100px;" alt="Chandra"/><br /><sub><b>Chandra</b></sub></a><br /><a href="https://github.com/johnpapa/vscode-peacock/commits?author=Chandra-Prakash-TS" title="Code">💻</a></td>
    </tr>
  </tbody>
</table>

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

This project follows the [all-contributors](https://github.com/all-contributors/all-contributors) specification. Contributions of any kind welcome!
