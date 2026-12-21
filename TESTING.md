# Manual platform checks

Run these checks on each operating system before a release. The VS Code status bar should show **Awake** while the lock is active and **Sleep allowed** after it is disabled.

## Common checks

1. Open the extension in an Extension Development Host (F5).
2. Run **Wake Lock: Keep Awake** from the Command Palette.
3. Confirm the status bar changes to **Awake**.
4. Leave the computer idle beyond its configured sleep timeout and confirm it stays awake.
5. Run **Wake Lock: Allow Sleep** and confirm the status bar changes back.
6. Confirm normal sleep works again after the lock is disabled.
7. Run **Wake Lock: Toggle** twice and confirm it switches states each time.
8. Enable `farigab.wakeLock.activateOnStartup`, restart the Extension Development Host, and confirm the lock activates automatically. Turn the setting off afterward.
9. Close the Extension Development Host while active and confirm the helper process exits.

## Windows

- Confirm the lock prevents system sleep. The display may still turn off according to the power plan.
- Confirm no PowerShell window is shown while the lock is active.
- After disabling the lock, confirm Windows can sleep according to the power plan.

## macOS

- Confirm the lock prevents idle sleep while VS Code remains open.
- Disable the lock and confirm normal idle sleep resumes.

## Linux

- Confirm `systemd-inhibit` is installed and the lock prevents idle or sleep actions.
- Disable the lock and confirm normal idle or sleep behavior resumes.
- If `systemd-inhibit` is missing, confirm the extension reports a useful error.
