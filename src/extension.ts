import * as vscode from 'vscode';
import { ChildProcess, spawn } from 'child_process';

let blocker: ChildProcess | undefined;
let status: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext): void {
  status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  status.command = 'wakeLock.toggle';
  context.subscriptions.push(status);

  context.subscriptions.push(
    vscode.commands.registerCommand('wakeLock.toggle', () => isActive() ? disable() : enable()),
    vscode.commands.registerCommand('wakeLock.enable', enable),
    vscode.commands.registerCommand('wakeLock.disable', disable)
  );

  if (vscode.workspace.getConfiguration('farigab.wakeLock').get<boolean>('activateOnStartup')) {
    enable();
  } else {
    updateStatus();
  }
}

function isActive(): boolean {
  return blocker !== undefined && blocker.exitCode === null;
}

function enable(): void {
  if (isActive()) return;

  const platform = process.platform;
  if (platform === 'darwin') {
    blocker = spawn('caffeinate', ['-dimsu'], { stdio: 'ignore' });
  } else if (platform === 'linux') {
    blocker = spawn('systemd-inhibit', ['--what=idle:sleep', '--who=VS Code Wake Lock', '--why=User requested wake lock', '--mode=block', 'sleep', 'infinity'], { stdio: 'ignore' });
  } else if (platform === 'win32') {
    const script = 'Add-Type -Namespace WakeLock -Name Native -MemberDefinition \'[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint flags);\'; while ($true) { [WakeLock.Native]::SetThreadExecutionState(0x80000003) | Out-Null; Start-Sleep -Seconds 30 }';
    blocker = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { stdio: 'ignore', windowsHide: true });
  } else {
    vscode.window.showErrorMessage(`Wake Lock não é compatível com ${platform}.`);
    return;
  }

  blocker.once('error', (error) => {
    blocker = undefined;
    updateStatus();
    vscode.window.showErrorMessage(`Não foi possível ativar o Wake Lock: ${error.message}`);
  });
  blocker.once('exit', (code) => {
    blocker = undefined;
    updateStatus();
    if (code !== 0 && code !== null) {
      vscode.window.showErrorMessage(`O Wake Lock terminou com código ${code}. Verifique se a ferramenta do sistema está disponível.`);
    }
  });
  updateStatus();
}

function disable(): void {
  if (blocker && blocker.exitCode === null) blocker.kill();
  blocker = undefined;
  updateStatus();
}

function updateStatus(): void {
  const active = isActive();
  status.text = active ? '$(lock) Awake' : '$(unlock) Sleep allowed';
  status.tooltip = active ? 'Wake Lock is active. Click to allow sleep.' : 'Wake Lock is off. Click to keep the computer awake.';
  status.show();
}

export function deactivate(): void {
  disable();
}
