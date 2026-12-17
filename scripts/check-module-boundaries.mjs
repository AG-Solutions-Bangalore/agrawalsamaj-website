#!/usr/bin/env node
/**
 * Enforces the two architecture rules of this project:
 *
 * 1. Every module under src/modules/<area>/<name> owns its own
 *    api/, components/, pages/, types/ and index.ts. Modules may only import
 *    their own files or the shared layers (constants, lib, ui, common, layouts).
 *    No module may import another module.
 * 2. Shared organisation data must come from src/constants. Hardcoded
 *    organisation details outside src/constants are rejected.
 *
 * Route configuration is centralised in src/routes; module-local route files
 * are not allowed.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const modulesRoot = join(root, 'src', 'modules')
const routesRoot = join(root, 'src', 'routes')

const REQUIRED_DIRS = ['api', 'components', 'pages', 'types']
const REQUIRED_FILES = ['index.ts']
const SOURCE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'])

/** Internal layers a module is allowed to import from. */
const ALLOWED_SHARED_PREFIXES = [
  'src/constants',
  'src/lib',
  'src/components/ui',
  'src/components/common',
  'src/components/layouts',
]

/** Organisation literals that must only live in src/constants. */
const FORBIDDEN_LITERALS = [
  { label: 'organisation name', pattern: /Agrawal Samaj \(Karnataka\) Regd\./ },
  { label: 'office mobile number', pattern: /7892635602/ },
  { label: 'office landline number', pattern: /40949528/ },
  { label: 'organisation domain', pattern: /agrawalsamaj\.co/i },
  { label: 'office address (K.S. Garden)', pattern: /K\.S\. Garden/i },
  { label: 'office address (Lalbagh)', pattern: /Lalbagh/i },
  { label: 'office PIN code', pattern: /560027/ },
  { label: 'office building number', pattern: /152\/1/ },
  { label: 'membership form path', pattern: /samajmembership_form/ },
  { label: 'copyright line', pattern: /Copyright 2023/ },
]

const errors = []
const warnings = []

function toPosix(filePath) {
  return filePath.split(sep).join('/')
}

function relRoot(filePath) {
  return toPosix(relative(root, filePath))
}

function isDirectory(filePath) {
  return existsSync(filePath) && statSync(filePath).isDirectory()
}

function isFile(filePath) {
  return existsSync(filePath) && statSync(filePath).isFile()
}

function readSourceFiles(dir) {
  if (!isDirectory(dir)) return []
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...readSourceFiles(fullPath))
    } else if (entry.isFile() && SOURCE_EXTENSIONS.has(extname(entry.name))) {
      files.push(fullPath)
    }
  }
  return files
}

function extractImportSpecifiers(source) {
  const specifiers = []
  const patterns = [
    // import x from '...' / import type { X } from '...' / import '...'
    /^[ \t]*import\s+(?:type\s+)?(?:[^'"]*?\sfrom\s*)?['"]([^'"]+)['"]/gm,
    // export { x } from '...' / export * from '...' / export type { X } from '...'
    /^[ \t]*export\s+(?:type\s+)?(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s+from\s*['"]([^'"]+)['"]/gm,
    // import('...')
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ]
  for (const pattern of patterns) {
    let match
    while ((match = pattern.exec(source)) !== null) {
      specifiers.push({ specifier: match[1], index: match.index })
    }
  }
  return specifiers
}

function resolveImport(specifier, fromFile) {
  if (specifier.startsWith('@/')) {
    return join(root, 'src', specifier.slice(2))
  }
  if (specifier.startsWith('.')) {
    return resolve(dirname(fromFile), specifier)
  }
  return null
}

function moduleOwnerFromPath(filePath) {
  const rel = relRoot(filePath)
  if (!rel.startsWith('src/modules/')) return null
  const parts = rel.split('/')
  if (parts.length < 4) return null
  return `${parts[2]}/${parts[3]}`
}

function isAllowedSharedPath(relPath) {
  return ALLOWED_SHARED_PREFIXES.some(
    (prefix) => relPath === prefix || relPath.startsWith(`${prefix}/`),
  )
}

function checkImportBoundary(currentModule, filePath, specifier, lineNumber) {
  const resolved = resolveImport(specifier, filePath)
  if (!resolved) return // External package import.

  const rel = relRoot(resolved)
  const targetModule = moduleOwnerFromPath(resolved)
  const where = `${relRoot(filePath)}:${lineNumber}`

  if (targetModule && targetModule !== currentModule) {
    errors.push(
      `${where} imports "${specifier}" from module "${targetModule}". Modules must never import another module.`,
    )
    return
  }

  if (targetModule === currentModule) return // Own module files are allowed.

  if (rel.startsWith('src/modules')) {
    errors.push(
      `${where} imports "${specifier}" from the modules directory. Use files from the current module only.`,
    )
    return
  }

  if (rel === 'src/routes' || rel.startsWith('src/routes/')) {
    errors.push(
      `${where} imports route configuration "${specifier}". Modules must not depend on src/routes.`,
    )
    return
  }

  if (!isAllowedSharedPath(rel)) {
    errors.push(
      `${where} imports "${specifier}" outside the allowed shared layers (${ALLOWED_SHARED_PREFIXES.join(', ')}).`,
    )
  }
}

function lineNumberAt(source, index) {
  return source.slice(0, index).split('\n').length
}

function checkModule(area, moduleName) {
  const moduleDir = join(modulesRoot, area, moduleName)
  const moduleId = `${area}/${moduleName}`

  for (const dirName of REQUIRED_DIRS) {
    const dirPath = join(moduleDir, dirName)
    if (!isDirectory(dirPath)) {
      errors.push(`Module "${moduleId}" is missing required directory "${dirName}/".`)
      continue
    }
    if (readSourceFiles(dirPath).length === 0) {
      errors.push(`Module "${moduleId}" has an empty "${dirName}/" directory.`)
    }
  }

  for (const fileName of REQUIRED_FILES) {
    if (!isFile(join(moduleDir, fileName))) {
      errors.push(`Module "${moduleId}" is missing required file "${fileName}".`)
    }
  }

  for (const routeFile of ['routes.tsx', 'routes.ts']) {
    if (isFile(join(moduleDir, routeFile))) {
      errors.push(
        `Module "${moduleId}" contains "${routeFile}". Route configuration must be centralised in src/routes/.`,
      )
    }
  }

  const files = readSourceFiles(moduleDir)
  for (const filePath of files) {
    const source = readFileSync(filePath, 'utf8')
    for (const { specifier, index } of extractImportSpecifiers(source)) {
      checkImportBoundary(moduleId, filePath, specifier, lineNumberAt(source, index))
    }
  }

  return files.length
}

function checkModules() {
  if (!isDirectory(modulesRoot)) {
    errors.push('Missing src/modules directory.')
    return 0
  }

  let moduleCount = 0
  let fileCount = 0
  const areas = readdirSync(modulesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name))

  for (const area of areas) {
    const areaDir = join(modulesRoot, area.name)
    const modules = readdirSync(areaDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name))

    if (modules.length === 0) {
      warnings.push(`Area "src/modules/${area.name}" contains no modules.`)
    }

    for (const moduleEntry of modules) {
      moduleCount += 1
      fileCount += checkModule(area.name, moduleEntry.name)
    }
  }

  return { moduleCount, fileCount }
}

function checkCentralRoutes() {
  for (const file of ['index.tsx', 'web.routes.tsx']) {
    if (!isFile(join(routesRoot, file))) {
      errors.push(`Missing central route file "src/routes/${file}".`)
    }
  }
}

function checkHardcodedLiterals() {
  const scanRoots = [
    join(root, 'src', 'modules'),
    join(root, 'src', 'components'),
    join(root, 'src', 'routes'),
  ]
  const extraFiles = [join(root, 'src', 'App.tsx'), join(root, 'src', 'main.tsx')]

  const files = [
    ...scanRoots.flatMap((dir) => readSourceFiles(dir)),
    ...extraFiles.filter((file) => isFile(file)),
  ]

  for (const filePath of files) {
    const source = readFileSync(filePath, 'utf8')
    const lines = source.split('\n')
    lines.forEach((line, index) => {
      for (const { label, pattern } of FORBIDDEN_LITERALS) {
        if (pattern.test(line)) {
          errors.push(
            `${relRoot(filePath)}:${index + 1} hardcodes ${label}. Import it from "@/constants" instead.`,
          )
        }
      }
    })
  }
}

const { moduleCount, fileCount } = checkModules()
checkCentralRoutes()
checkHardcodedLiterals()

if (warnings.length > 0) {
  for (const warning of warnings) console.warn(`warning: ${warning}`)
}

if (errors.length > 0) {
  console.error(`\nModule boundary check failed with ${errors.length} error(s):\n`)
  for (const error of errors) console.error(`  - ${error}`)
  console.error('')
  process.exit(1)
}

console.log(
  `Module boundary check passed (${moduleCount} modules, ${fileCount} module files checked).`,
)
