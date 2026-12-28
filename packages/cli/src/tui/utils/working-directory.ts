import { homedir } from 'node:os';
import { sep } from 'node:path';

export function workingDirectory() {
  const home = homedir();
  const cwd = process.cwd();
  const path = cwd === home || cwd.startsWith(`${home}${sep}`) ? `~${cwd.slice(home.length)}` : cwd;

  return path.replace(/\p{Cc}/gu, '�');
}
