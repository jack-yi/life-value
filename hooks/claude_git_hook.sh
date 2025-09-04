#!/usr/bin/env bash
# Claude Git Hook Helper (Bash Version)

status=$(git status --short || true)
if [[ -z "$status" ]]; then
  echo "没有未提交的改动，退出。"
  exit 0
fi

echo "当前变更文件："
echo "$status"

# 尝试调用Claude Code的git_commit命令
if command -v claude-code >/dev/null 2>&1; then
  echo "调用 Claude Code 进行智能提交..."
  # 通过管道方式调用Claude Code
  echo "/git_commit" | claude-code --non-interactive 2>/dev/null || {
    echo "Claude Code 调用失败，使用传统方式..."
    
    read -p "是否提交这些改动？(y/n): " ans
    if [[ "$ans" != "y" ]]; then
      echo "跳过提交。"
      exit 0
    fi

    COMMIT_MSG_FILE="/tmp/claude_commit_msg.txt"
    if [[ -f "$COMMIT_MSG_FILE" && -s "$COMMIT_MSG_FILE" ]]; then
      commit_msg=$(head -c 50 "$COMMIT_MSG_FILE")
      echo "使用 Claude 提供的 commit message: $commit_msg"
    else
      read -p "请输入 50 字以内的提交描述: " commit_msg
      commit_msg=${commit_msg:0:50}
    fi

    # 添加改动，忽略错误但记录
    git add . || echo "git add 出现非致命错误，继续提交"

    # 提交改动，如果没有变更 git commit 会返回非零，忽略该错误
    git commit -m "$commit_msg" || echo "没有可提交的改动，跳过 commit"
  }
else
  echo "Claude Code 未找到，使用传统方式..."
  
  read -p "是否提交这些改动？(y/n): " ans
  if [[ "$ans" != "y" ]]; then
    echo "跳过提交。"
    exit 0
  fi

  COMMIT_MSG_FILE="/tmp/claude_commit_msg.txt"
  if [[ -f "$COMMIT_MSG_FILE" && -s "$COMMIT_MSG_FILE" ]]; then
    commit_msg=$(head -c 50 "$COMMIT_MSG_FILE")
    echo "使用 Claude 提供的 commit message: $commit_msg"
  else
    read -p "请输入 50 字以内的提交描述: " commit_msg
    commit_msg=${commit_msg:0:50}
  fi

  # 添加改动，忽略错误但记录
  git add . || echo "git add 出现非致命错误，继续提交"

  # 提交改动，如果没有变更 git commit 会返回非零，忽略该错误
  git commit -m "$commit_msg" || echo "没有可提交的改动，跳过 commit"
fi

echo "✓ 完成 hook 执行"
exit 0