import { spawn } from 'node:child_process';

const command = 'echo -e "n\nn" | pnpm create vite react-todo-app --template react-ts' || 'ls -la';
const cwd = process.cwd();


// 解析命令和参数
const [cmd, ...args] = command.split(' ');


const child = spawn(cmd, args, {
  cwd,
  stdio: 'inherit', // 将子进程的输出直接输出到当前进程的控制台
  shell: true,
});

let errorMsg = ''

child.on('error', (err) => {
  errorMsg = err.message;
});

child.on('close', (code) => {
  if(code === 0) {
    process.exit(0);
  } else {
    if(errorMsg) {
      console.error(`[错误] 执行命令失败: ${errorMsg}`);
    } else {
      console.error(`[错误] 执行命令失败: 退出码 ${code}`);
    }
    process.exit(code || 1);
  }
});