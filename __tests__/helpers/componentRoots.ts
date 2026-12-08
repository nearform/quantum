import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

export const MARKER = 'data-quantum'

export type ComponentRoot = {
  file: string
  component: string
  tag: string
  marked: boolean
  insertAt: number
}

export type UnrenderedExport = {
  file: string
  component: string
}

const unwrap = (node: ts.Node): ts.Node => {
  let current = node
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isNonNullExpression(current)
  ) {
    current = current.expression
  }
  return current
}

const jsxRoots = (node: ts.Node): ts.Node[] => {
  const expression = unwrap(node)
  if (ts.isConditionalExpression(expression)) {
    return [...jsxRoots(expression.whenTrue), ...jsxRoots(expression.whenFalse)]
  }
  if (
    ts.isBinaryExpression(expression) &&
    (expression.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
      expression.operatorToken.kind === ts.SyntaxKind.BarBarToken ||
      expression.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken)
  ) {
    return jsxRoots(expression.right)
  }
  if (
    ts.isJsxElement(expression) ||
    ts.isJsxSelfClosingElement(expression) ||
    ts.isJsxFragment(expression)
  ) {
    return [expression]
  }
  return []
}

const returnedExpressions = (fn: ts.SignatureDeclaration): ts.Node[] => {
  if (ts.isArrowFunction(fn) && !ts.isBlock(fn.body)) return [fn.body]
  const body = (fn as ts.FunctionLikeDeclarationBase).body
  if (!body) return []
  const found: ts.Node[] = []
  const locals = new Map<string, ts.Expression>()
  const visit = (node: ts.Node) => {
    if (ts.isFunctionLike(node)) return
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer
    ) {
      locals.set(node.name.text, node.initializer)
    }
    if (ts.isReturnStatement(node) && node.expression) {
      found.push(node.expression)
    }
    ts.forEachChild(node, visit)
  }
  ts.forEachChild(body, visit)
  return found.map(expression => {
    const unwrapped = unwrap(expression)
    return ts.isIdentifier(unwrapped)
      ? (locals.get(unwrapped.text) ?? expression)
      : expression
  })
}

const componentFunction = (
  initializer: ts.Expression | undefined
): ts.SignatureDeclaration | undefined => {
  if (!initializer) return undefined
  const expression = unwrap(initializer)
  if (ts.isArrowFunction(expression) || ts.isFunctionExpression(expression)) {
    return expression
  }
  if (ts.isCallExpression(expression)) {
    for (const argument of expression.arguments) {
      const fn = componentFunction(argument)
      if (fn) return fn
    }
  }
  return undefined
}

const exportedNames = (source: ts.SourceFile): Set<string> => {
  const names = new Set<string>()
  for (const statement of source.statements) {
    const exported = ts
      .getModifiers(statement as ts.HasModifiers)
      ?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword)
    if (exported && ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) names.add(declaration.name.text)
      }
    }
    if (exported && ts.isFunctionDeclaration(statement) && statement.name) {
      names.add(statement.name.text)
    }
    if (
      ts.isExportDeclaration(statement) &&
      !statement.isTypeOnly &&
      statement.exportClause &&
      ts.isNamedExports(statement.exportClause)
    ) {
      for (const element of statement.exportClause.elements) {
        if (!element.isTypeOnly) {
          names.add((element.propertyName ?? element.name).text)
        }
      }
    }
  }
  return names
}

const tagName = (node: ts.Node, source: ts.SourceFile) => {
  if (ts.isJsxElement(node)) return node.openingElement.tagName.getText(source)
  if (ts.isJsxSelfClosingElement(node)) return node.tagName.getText(source)
  return '<>'
}

const hasMarker = (node: ts.Node) => {
  const attributes = ts.isJsxElement(node)
    ? node.openingElement.attributes
    : ts.isJsxSelfClosingElement(node)
      ? node.attributes
      : undefined
  return (
    attributes?.properties.some(
      property =>
        ts.isJsxAttribute(property) && property.name.getText() === MARKER
    ) ?? false
  )
}

const insertionPoint = (node: ts.Node) => {
  if (ts.isJsxElement(node)) {
    const opening = node.openingElement
    return (opening.typeArguments ?? opening.tagName).end
  }
  if (ts.isJsxSelfClosingElement(node)) {
    return (node.typeArguments ?? node.tagName).end
  }
  return -1
}

export const analyseFile = (file: string) => {
  const text = fs.readFileSync(file, 'utf8')
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )
  const names = exportedNames(source)
  const roots: ComponentRoot[] = []
  const unrendered: UnrenderedExport[] = []

  const consider = (name: string, fn: ts.SignatureDeclaration | undefined) => {
    if (!names.has(name) || !/^[A-Z]/.test(name)) return
    if (!fn) {
      unrendered.push({ file, component: name })
      return
    }
    const nodes = returnedExpressions(fn).flatMap(jsxRoots)
    if (nodes.length === 0) unrendered.push({ file, component: name })
    for (const node of nodes) {
      roots.push({
        file,
        component: name,
        tag: tagName(node, source),
        marked: hasMarker(node),
        insertAt: insertionPoint(node)
      })
    }
  }

  for (const statement of source.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) {
          consider(
            declaration.name.text,
            componentFunction(declaration.initializer)
          )
        }
      }
    }
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      consider(statement.name.text, statement)
    }
  }

  return { roots, unrendered }
}

export const componentFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return componentFiles(full)
    return entry.name.endsWith('.tsx') ? [full] : []
  })
