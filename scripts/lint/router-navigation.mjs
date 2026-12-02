// oxlint JS plugin: a navigate from the root route resolves a relative `to` (or none) against '/',
// not against the current page. It left an open changeset twice before this rule.

function isRootRouteApiCall(node) {
  return (
    node?.type === 'CallExpression' &&
    node.callee.type === 'Identifier' &&
    node.callee.name === 'getRouteApi' &&
    node.arguments[0]?.type === 'Literal' &&
    node.arguments[0].value === '__root__'
  )
}

function propertyNamed(objectExpression, name) {
  return objectExpression.properties.find(
    (property) =>
      property.type === 'Property' &&
      !property.computed &&
      ((property.key.type === 'Identifier' && property.key.name === name) ||
        (property.key.type === 'Literal' && property.key.value === name)),
  )
}

/** An absolute path, or a value the type checker limits to route paths (a variable, a union). */
function isAbsoluteOrTyped(value) {
  if (value.type === 'Literal')
    return typeof value.value === 'string' && value.value.startsWith('/')
  if (value.type === 'TemplateLiteral') return value.quasis[0]?.value.cooked.startsWith('/')
  if (value.type === 'ConditionalExpression')
    return isAbsoluteOrTyped(value.consequent) && isAbsoluteOrTyped(value.alternate)
  if (value.type === 'LogicalExpression')
    return isAbsoluteOrTyped(value.left) && isAbsoluteOrTyped(value.right)
  if (value.type === 'Identifier' && value.name === 'undefined') return false
  return true
}

function isFunction(node) {
  return (
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression' ||
    node.type === 'ArrowFunctionExpression'
  )
}

/** The functions (and the program) that enclose a node, innermost first. */
function enclosingScopes(node) {
  const scopes = []
  for (let current = node.parent; current; current = current.parent) {
    if (isFunction(current) || current.type === 'Program') scopes.push(current)
  }
  return scopes
}

function isRootNavigateInit(init, rootApis) {
  return (
    init.type === 'CallExpression' &&
    init.callee.type === 'MemberExpression' &&
    init.callee.property.type === 'Identifier' &&
    init.callee.property.name === 'useNavigate' &&
    ((init.callee.object.type === 'Identifier' && rootApis.has(init.callee.object.name)) ||
      isRootRouteApiCall(init.callee.object))
  )
}

const rootNavigateTo = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'A navigate from getRouteApi("__root__") needs an absolute `to`, or `unsafeRelative: "path"` to stay on the current page.',
    },
  },
  create(context) {
    const rootApis = new Set()
    // Every navigate variable by the scope it is declared in, and whether it is the root's.
    const navigates = []
    const calls = []
    return {
      VariableDeclarator(node) {
        if (node.id.type !== 'Identifier' || !node.init) return
        if (isRootRouteApiCall(node.init)) rootApis.add(node.id.name)
        const init = node.init
        const isNavigate =
          init.type === 'CallExpression' &&
          ((init.callee.type === 'MemberExpression' &&
            init.callee.property.type === 'Identifier' &&
            init.callee.property.name === 'useNavigate') ||
            (init.callee.type === 'Identifier' && init.callee.name === 'useNavigate'))
        if (!isNavigate) return
        navigates.push({
          name: node.id.name,
          scope: enclosingScopes(node)[0],
          root: isRootNavigateInit(init, rootApis),
        })
      },
      CallExpression(node) {
        if (node.callee.type === 'Identifier') calls.push(node)
      },
      // Decided at the end: a helper may call navigate above the line that declares it.
      'Program:exit'() {
        for (const node of calls) {
          const scopes = enclosingScopes(node)
          const binding = scopes
            .map((scope) =>
              navigates.find((entry) => entry.scope === scope && entry.name === node.callee.name),
            )
            .find(Boolean)
          if (!binding?.root) continue
          const options = node.arguments[0]
          if (options?.type !== 'ObjectExpression') continue
          const unsafeRelative = propertyNamed(options, 'unsafeRelative')
          if (unsafeRelative?.value.type === 'Literal' && unsafeRelative.value.value === 'path')
            continue
          const to = propertyNamed(options, 'to')
          if (to && isAbsoluteOrTyped(to.value)) continue
          context.report({
            node,
            message:
              'This navigate comes from the root route: a missing or relative `to` resolves against "/" and leaves the current page. Use an absolute `to`, `unsafeRelative: "path"`, or the navigate of the current route.',
          })
        }
      },
    }
  },
}

export default {
  meta: { name: 'osmcha-router' },
  rules: { 'root-navigate-to': rootNavigateTo },
}
