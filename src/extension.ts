import * as vscode from 'vscode';
import { ChildProcess, spawn } from 'child_process';

let blocker: ChildProcess | undefined;
let status: vscode.StatusBarItem;
let windowsReady = false;
let windowsFailure = '';
let windowsOutputBuffer = '';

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
  windowsReady = false;
  windowsFailure = '';
  windowsOutputBuffer = '';
  if (platform === 'darwin') {
    blocker = spawn('caffeinate', ['-dimsu'], { stdio: 'ignore' });
  } else if (platform === 'linux') {
    blocker = spawn('systemd-inhibit', ['--what=idle:sleep', '--who=VS Code Wake Lock', '--why=User requested wake lock', '--mode=block', 'sleep', 'infinity'], { stdio: 'ignore' });
  } else if (platform === 'win32') {
    const script = 'Add-Type -Namespace WakeLock -Name Native -MemberDefinition \'[System.Runtime.InteropServices.DllImport("kernel32.dll", SetLastError=true)] public static extern uint SetThreadExecutionState(uint flags);\'; $flags = 0x80000003; $result = [WakeLock.Native]::SetThreadExecutionState($flags); if ($result -eq 0) { Write-Output "ERROR: Windows rejected the wake lock request."; exit 1 }; Write-Output "READY"; while ($true) { Start-Sleep -Seconds 30; $result = [WakeLock.Native]::SetThreadExecutionState($flags); if ($result -eq 0) { Write-Output "ERROR: Windows rejected the wake lock refresh."; exit 1 } }';
    blocker = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    blocker.stdout?.on('data', (chunk: Buffer) => {
      windowsOutputBuffer += chunk.toString();
      const lines = windowsOutputBuffer.split(/\r?\n/);
      windowsOutputBuffer = lines.pop() ?? '';
      for (const line of lines) {
        if (line.trim() === 'READY') {
          windowsReady = true;
          updateStatus();
        } else if (line.startsWith('ERROR:')) {
          windowsFailure = line.slice('ERROR:'.length).trim();
        }
      }
    });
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
    windowsReady = false;
    updateStatus();
    if (code !== 0 && code !== null) {
      const reason = windowsFailure || `O Wake Lock terminou com código ${code}. Verifique se a ferramenta do sistema está disponível.`;
      vscode.window.showErrorMessage(reason);
    }
  });
  updateStatus();
}

function disable(): void {
  if (blocker && blocker.exitCode === null) blocker.kill();
  blocker = undefined;
  windowsReady = false;
  windowsFailure = '';
  windowsOutputBuffer = '';
  updateStatus();
}

function updateStatus(): void {
  const running = isActive();
  const active = running && (process.platform !== 'win32' || windowsReady);
  status.text = active ? '$(lock) Awake' : running ? '$(lock) Starting…' : '$(unlock) Sleep allowed';
  status.tooltip = active
    ? 'Wake Lock is active. Click to allow sleep.'
    : running
      ? 'Waiting for the operating system to confirm the wake lock.'
      : 'Wake Lock is off. Click to keep the computer awake.';
  status.show();
}

export function deactivate(): void {
  disable();
}
