#!/usr/bin/env python3
"""
Claude Code Git Hook Helper
- Checks git status
- Automatically adds all changes if any
- Uses Claude-generated commit message if available, otherwise prompts user
- Safe execution avoiding shell quoting issues
"""
import subprocess
import sys
import os

def run_cmd(cmd):
    """Run a shell command via subprocess with shell=True (for status/add)."""
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return result.returncode, result.stdout.strip(), result.stderr.strip()

def run_cmd_list(cmd_list):
    """Run a command list safely without shell quoting issues."""
    result = subprocess.run(cmd_list, capture_output=True, text=True)
    return result.returncode, result.stdout.strip(), result.stderr.strip()

def git_status_short():
    code, out, err = run_cmd("git status --short")
    if code != 0:
        print(f"Error running git status: {err}", file=sys.stderr)
        sys.exit(1)
    return out

def get_commit_message():
    """Read Claude-generated commit message or prompt user."""
    msg_file = "/tmp/claude_commit_msg.txt"
    if os.path.exists(msg_file):
        with open(msg_file, "r", encoding="utf-8") as f:
            msg = f.read().strip()
            if msg:
                print(f"使用 Claude 提供的 commit message: {msg}")
                return msg[:50]  # 截取前50字符
    # 没有文件则提示用户输入
    msg = input("请输入 50 字以内的提交描述: ").strip()
    return msg[:50]

def git_add_and_commit(msg):
    """Stage all changes and commit safely."""
    code, _, err = run_cmd("git add .")
    if code != 0:
        print(f"Error adding files: {err}", file=sys.stderr)
        sys.exit(1)

    # 使用列表方式调用 git commit，避免 shell 引号问题
    code, out, err = run_cmd_list(["git", "commit", "-m", msg])
    if code != 0:
        print(f"Error committing: {err}", file=sys.stderr)
        sys.exit(1)
    print(f"✓ 提交成功，commit message: {msg}")

def main():
    status = git_status_short()
    if not status:
        print("没有未提交的改动，退出。")
        return

    print("当前变更文件：")
    print(status)

    # 交互确认是否提交
    ans = input("是否提交这些改动？(y/n): ").strip().lower()
    if ans != "y":
        print("跳过提交。")
        return

    msg = get_commit_message()
    git_add_and_commit(msg)

if __name__ == "__main__":
    main()