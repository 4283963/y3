#!/usr/bin/env bash
# 在 polish-ui/ 目录下运行: bash ../scripts/run-dev.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
UI="$ROOT/polish-ui"
SOLVER="$ROOT/polish-solver"

echo "==> 验证 Python solver"
python3 "$SOLVER/self_test.py"

echo "==> 安装 UI 依赖 (如果尚未安装)"
if [ ! -d "$UI/node_modules" ]; then
  (cd "$UI" && npm install)
fi

echo "==> 启动 (Next.js dev server + Electron)"
(cd "$UI" && npm run dev)
