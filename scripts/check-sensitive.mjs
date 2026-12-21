import fs from 'node:fs'
import path from 'node:path'

// 扫描仓库文本文件中的常见个人敏感信息，作为 PR 门禁的一环。
// 只读取纳入版本控制的文件，忽略 node_modules / dist / .git。
const ROOT = process.cwd()
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.cnb'])
const TEXT_EXT = new Set(['.json', '.js', '.mjs', '.ts', '.vue', '.html', '.css', '.md', '.yml', '.yaml', '.txt'])

const rules = [
  { name: '手机号', re: /(?<!\d)1[3-9]\d{9}(?!\d)/g },
  { name: '身份证号', re: /(?<!\d)\d{17}[\dXx](?!\d)/g },
  { name: '邮箱地址', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
]

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.cnb.yml') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(full)
    } else if (entry.isFile() && TEXT_EXT.has(path.extname(entry.name).toLowerCase())) {
      yield full
    }
  }
}

const findings = []
for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file)
  const lines = fs.readFileSync(file, 'utf8').split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^\s*[\*#\/]*\s*(const|let|var|import|export|require|@|样例|示例)/.test(line)) continue
    for (const { name, re } of rules) {
      re.lastIndex = 0
      const m = line.match(re)
      if (m) findings.push(`${rel}:${i + 1} 疑似${name} (${m[0]})`)
    }
  }
}

if (findings.length) {
  console.error('✗ 敏感信息扫描未通过：')
  for (const f of findings) console.error('  ' + f)
  process.exit(1)
}
console.log('✓ 敏感信息扫描通过：未发现手机号 / 身份证号 / 邮箱地址')
