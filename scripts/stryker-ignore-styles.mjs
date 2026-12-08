import { declareValuePlugin, PluginKind } from '@stryker-mutator/api/plugin';

const REASON = 'Styles are not unit tested';

// className, contentContainerClassName, ... (Uniwind props)
const CLASS_NAME_PROP = /className$/i;
const isClassNameProp = name => typeof name === 'string' && CLASS_NAME_PROP.test(name);

// A JSX attribute that sets styles: style={...} or a Uniwind className prop
function isStyleAttribute(node) {
  return node.type === 'JSXAttribute' && (node.name.name === 'style' || isClassNameProp(node.name.name));
}

// `const BUTTON = '...'` whose every use is a className prop: Uniwind classes kept in a constant
function isClassStringConstant(path) {
  const { node } = path;
  if (node.type !== 'VariableDeclarator' || node.id.type !== 'Identifier') {
    return false;
  }
  if (node.init?.type !== 'StringLiteral' && node.init?.type !== 'TemplateLiteral') {
    return false;
  }
  const binding = path.scope.getBinding(node.id.name);
  if (!binding?.referencePaths.length) {
    return false;
  }
  return binding.referencePaths.every((ref) => {
    const attribute = ref.parentPath?.parentPath;
    return ref.parentPath?.node.type === 'JSXExpressionContainer' && attribute && isStyleAttribute(attribute.node);
  });
}

// Stryker ignorer: skip mutants in styling code. Changing a color or padding
// can't be caught by Jest and isn't a gap in the tests, so these mutants only
// lower the score. Skips StyleSheet.create(...) calls, JSX style={...} and
// className={...} props, and string constants used only as className values.
export const strykerPlugins = [
  declareValuePlugin(PluginKind.Ignore, 'styles', {
    shouldIgnore(path) {
      const { node } = path;
      if (
        node.type === 'CallExpression'
        && node.callee.type === 'MemberExpression'
        && node.callee.object.name === 'StyleSheet'
        && node.callee.property.name === 'create'
      ) {
        return REASON;
      }
      if (isStyleAttribute(node) || isClassStringConstant(path)) {
        return REASON;
      }
      return undefined;
    },
  }),
];
