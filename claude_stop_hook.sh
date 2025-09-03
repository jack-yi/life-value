#!/bin/bash
echo 'Claude 本轮已结束。是否提交更改？(y/n): '
read ans
if [ "$ans" = "y" ]; then
    git add .
    git commit -m "Claude commit at $(date +'%Y-%m-%d %H:%M:%S')"
fi