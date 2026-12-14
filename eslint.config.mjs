import tseslint from 'typescript-eslint';
import stylistic from '@stylistic/eslint-plugin';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', '**/.turbo/**'] },
  ...tseslint.configs.recommended,
  prettier,
  {
    plugins: {
      '@stylistic': stylistic,
      'local-padding': {
        rules: {
          multiline: {
            meta: { fixable: 'whitespace', type: 'layout', schema: [] },
            create(context) {
              const source = context.sourceCode;
              function check(node) {
                const body = node.body;
                if (!Array.isArray(body)) return;
                for (let i = 0; i < body.length; i++) {
                  const statement = body[i];
                  const lines =
                    statement.loc.end.line - statement.loc.start.line;
                  if (lines < 2) continue;
                  for (const sibling of [body[i - 1], body[i + 1]]) {
                    if (!sibling) continue;
                    const before = sibling === body[i - 1];
                    const from = before ? sibling.range[1] : statement.range[1];
                    const to = before ? statement.range[0] : sibling.range[0];
                    const gap = source.text.slice(from, to);
                    if (!/(?:^|\r?\n)[\t ]*(?:\r?\n)/.test(gap)) {
                      context.report({
                        node: statement,
                        message:
                          'Multiline statements require blank-line padding.',
                        fix(fixer) {
                          const target = before ? statement : sibling;
                          const start = source.getLocFromIndex(target.range[0]);
                          const lineStart = source.getIndexFromLoc({
                            line: start.line,
                            column: 0,
                          });
                          return fixer.insertTextBeforeRange(
                            [lineStart, lineStart],
                            '\n',
                          );
                        },
                      });
                    }
                  }
                }
              }
              return {
                Program: check,
                BlockStatement: check,
                SwitchCase(node) {
                  check({ body: node.consequent });
                },
              };
            },
          },
        },
      },
    },
    files: ['**/*.{ts,mts,cts}'],
    rules: {
      curly: ['error', 'all'],
      'local-padding/multiline': 'error',
      '@stylistic/nonblock-statement-body-position': ['error', 'below'],
      '@stylistic/padding-line-between-statements': [
        'error',
        {
          blankLine: 'always',
          prev: [
            'multiline-const',
            'multiline-let',
            'multiline-var',
            'multiline-expression',
            'block-like',
          ],
          next: '*',
        },
        {
          blankLine: 'always',
          prev: '*',
          next: [
            'multiline-const',
            'multiline-let',
            'multiline-var',
            'multiline-expression',
            'block-like',
          ],
        },
      ],
    },
  },
);
