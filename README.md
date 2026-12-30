# Dots and Boxes

The paper classic: draw a line, close a box, go again. For 2 to 4 players, in any browser.

![Dots and Boxes](assets/cover.jpg)

This is a demo for [Agent Game Server](https://agentgameserver.com), which runs the rooms, connections and saves. It shows taking turns, including what happens when someone leaves or joins in the middle of a game. The rules are about 100 lines, so this is a good one to read first.

## Make it your own

Tell your coding agent:

> Clone https://github.com/AgentGameServer/dots-and-boxes into a new folder and ask me what I want to change. Then read https://agentgameserver.com/publish.md and publish it as a new project of mine.

## What is here

| File | Job |
| --- | --- |
| `server.js` | The rules, which run on the server |
| `index.html`, `assets/game.js`, `assets/style.css` | The screen |
| `assets/room.js`, `assets/room.css` | Inviting people, the player list and messages, the same in all our demos |
| `assets/cover.jpg` | The picture on the page people see before they play |
| `moves.json` | Sample moves for the check before publishing |

There is nothing to install or build. The [guide](https://agentgameserver.com/guide.md) explains how the files work together.

## License

[MIT](LICENSE)
