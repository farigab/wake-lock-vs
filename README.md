# Wake Lock

Keep your computer awake from VS Code. Click the status bar item or run **Wake Lock: Toggle** from the Command Palette.

Commands:

- **Wake Lock: Keep Awake** starts the system wake lock.
- **Wake Lock: Allow Sleep** stops it.
- **Wake Lock: Toggle** switches between the two states.

Set `farigab.wakeLock.activateOnStartup` to `true` to start the lock whenever VS Code opens. The lock ends when it is disabled or the extension host exits.

The extension uses `SetThreadExecutionState` through PowerShell on Windows, `caffeinate` on macOS, and `systemd-inhibit` on Linux.

## Development

Run `npm install`, then `npm run compile`. Press F5 in VS Code to launch an Extension Development Host.
