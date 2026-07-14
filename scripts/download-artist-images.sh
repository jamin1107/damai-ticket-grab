#!/bin/bash
# 下载已验证可用的艺人海报图（每张都非占位图）
OUT_DIR="/Users/yantu/Desktop/test/damai-ticket-grab/public/images"
API="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image"
PLACEHOLDER_MD5="19a0b822edb11957055e4588c2159058"
mkdir -p "$OUT_DIR"

dl() {
  local name="$1"
  local prompt="$2"
  local file="$OUT_DIR/$name"
  local encoded
  encoded=$(python3 -c "import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1]))" "$prompt")
  for i in 1 2 3 4 5; do
    curl -sS -L --max-time 90 "${API}?prompt=${encoded}&image_size=square_hd" -o "$file" 2>/dev/null
    local h=$(md5 -q "$file")
    if [ "$h" != "$PLACEHOLDER_MD5" ]; then
      echo "  OK (try $i) -> $(file "$file" | grep -oE '[0-9]+x[0-9]+' | head -1) | $name"
      return 0
    fi
    sleep 2
  done
  echo "  FAIL | $name"
  return 1
}

# 按艺人主题色匹配场景图
dl "jay.jpg"      "starry night sky"            # 周杰伦 紫蓝星空
dl "mayday.jpg"   "city skyline at night"       # 五月天 城市夜景蓝
dl "joker.jpg"    "sunset over ocean"           # 薛之谦 暖橙日落
dl "jj.jpg"       "lavender field purple flowers" # 林俊杰 紫色薰衣草
dl "jonyj.jpg"    "microphone"                  # Jony J 麦克风嘻哈
dl "zhangjie.jpg" "mountain peak sunset"        # 张杰 山峰日落
dl "gemi.jpg"     "tulip field colorful"        # 邓紫棋 彩色郁金香
dl "zhoushen.jpg" "waterfall jungle"            # 周深 瀑布空灵
dl "lironghao.jpg" "cherry blossom spring"      # 李荣浩 樱花简约

echo "=== DONE ==="
for f in "$OUT_DIR"/*.jpg; do echo "$(md5 -q "$f") $(basename "$f") $(file "$f" | grep -oE '[0-9]+x[0-9]+' | head -1)"; done
