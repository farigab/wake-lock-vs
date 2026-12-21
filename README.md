<div align="center">
  <img src="assets/icon.png" alt="Wake Lock icon" width="128" height="128" />
  <h1>Wake Lock</h1>
  <p>Keep your computer awake while AI agents work in VS Code.</p>
</div>

Wake Lock prevents your computer from going to sleep while you work through a long-running task, build, or AI agent session. Turn it on when you need it and turn it off when you're done.

## Get started

1. Install **Wake Lock**.
2. Click **Sleep allowed** in the VS Code status bar, or run **Wake Lock: Keep Awake** from the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`).
3. The status bar changes to **Awake** while the lock is active.
4. Click the status item again or run **Wake Lock: Allow Sleep** when you want normal sleep behavior back.

Wake Lock does not detect when an AI agent starts or finishes. Activate it before a task, then disable it when the task is complete.

## Commands

| Command | What it does |
| --- | --- |
| **Wake Lock: Keep Awake** | Prevents the computer from going to sleep. |
| **Wake Lock: Allow Sleep** | Stops the wake lock and restores normal sleep behavior. |
| **Wake Lock: Toggle** | Switches between the two states. |

## Start automatically

To enable the wake lock whenever VS Code starts, add this to your user or workspace `settings.json`:

```json
{
  "farigab.wakeLock.activateOnStartup": true
}
```

The lock is released when you turn it off or when the VS Code extension host exits.

## Platform support

- **Windows:** Uses `SetThreadExecutionState` through PowerShell to keep the system and display awake. The extension confirms the Windows API accepted the request.
- **macOS:** Uses the built-in `caffeinate` command to prevent system and display idle sleep.
- **Linux:** Uses `systemd-inhibit` to block idle and sleep actions. Display behavior can also depend on your desktop environment.

## Development

```sh
npm ci
npm run vscode:prepublish
```

Press `F5` in VS Code to launch an Extension Development Host. See [TESTING.md](TESTING.md) for the manual platform checks.
