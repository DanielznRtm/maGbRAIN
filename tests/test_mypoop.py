"""MyPoop (REP-0029): regras do jogo e garantias de que funciona offline e não envia dados."""
import re, shutil, subprocess, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROJETO = ROOT / 'projects/REP-0029-mypoop'
APP = PROJETO / 'app'
if not APP.exists():  # caderno novo (scripts/new_group.py) não traz os projetos
    raise unittest.SkipTest('só no caderno com o projeto REP-0029')


class MyPoop(unittest.TestCase):
    def test_offline_guarda_todos_os_arquivos(self):
        lista = re.search(r'const ARQUIVOS = \[(.*?)\]', (APP / 'sw.js').read_text(encoding='utf-8')).group(1)
        guardados = set(re.findall(r"'([^']+)'", lista)) - {'./'}
        existentes = {p.relative_to(APP).as_posix() for p in APP.rglob('*') if p.is_file()} - {'sw.js'}
        self.assertEqual(guardados, existentes)

    def test_nao_permite_conexao_externa(self):
        html = (APP / 'index.html').read_text(encoding='utf-8')
        csp = re.search(r'Content-Security-Policy" content="([^"]+)"', html).group(1)
        self.assertIn("default-src 'self'", csp)
        self.assertNotIn('http', csp)

    @unittest.skipUnless(shutil.which('node'), 'precisa do Node')
    def test_regras(self):
        arquivos = [str(p) for p in (PROJETO / 'testes').glob('*.test.mjs')]
        r = subprocess.run(['node', '--test', *arquivos], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)


if __name__ == '__main__':
    unittest.main()
