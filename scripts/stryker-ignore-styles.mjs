import { declareValuePlugin, PluginKind } from '@stryker-mutator/api/plugin';

// Stryker ignorer: skip mutants in styling code. Changing a color or padding
// can't be caught by Jest and isn't a gap in the tests, so these mutants only
// lower the score. Skips StyleSheet.create(...) calls and JSX style={...} props.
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
        return 'Styles are not unit tested';
      }
      if (node.type === 'JSXAttribute' && node.name.name === 'style') {
        return 'Styles are not unit tested';
      }
      return undefined;
    },
  }),
];
