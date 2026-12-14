import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
test('npm metadata describes the public ESM package without build or pack', () => {
  assert.equal(pkg.name, '@mrhammo/funcddd');
  assert.equal(pkg.license, 'MIT');
  assert.equal(pkg.publishConfig.access, 'public');
  assert.deepEqual(pkg.files, ['dist', 'README.md', 'LICENSE']);
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.exports['.'].import, './dist/index.js');
  assert.equal(pkg.exports['.'].types, './dist/index.d.ts');
  assert.equal('require' in pkg.exports['.'], false);
  assert.equal(pkg.repository.directory, undefined);
  assert.ok(existsSync(path.join(root, 'pnpm-lock.yaml')));
  assert.match(
    readFileSync(path.join(root, 'README.md'), 'utf8'),
    /@mrhammo\/funcddd/,
  );
  assert.ok(existsSync(path.join(root, 'LICENSE')));
  const license = readFileSync(path.join(root, 'LICENSE'), 'utf8');
  assert.match(
    license,
    /IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE/,
  );
  assert.match(
    license,
    /OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER\s+DEALINGS IN THE SOFTWARE/,
  );
});
