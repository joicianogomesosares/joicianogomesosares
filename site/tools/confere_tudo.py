"""Confere um capítulo inteiro, do texto à tela, e resume o resultado. Leva cerca de um minuto.
Uso: python3 site/tools/confere_tudo.py 2      (Apocalipse 1: confere_tudo.py ap1)

O que não depende um do outro anda ao mesmo tempo: primeiro as contas, depois o site, depois os testes, dois a dois, depois as fotos.
O site é testado nas duas versões: a comum (site/dist) e a protegida, que vai para a internet (site/tools/hospeda.js).
Tudo o que cada programa disse fica em trabalho/conferencia/. No fim, leia as folhas de fotos: nenhum teste sabe se um texto está bom."""
import os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comum import LV, PRE, ROOT, TRAB, bancada, capitulo
from quiz import leituras

if len(sys.argv) != 2 or not sys.argv[1].isdigit(): sys.exit(__doc__)
n = sys.argv[1]; T = os.path.join(ROOT, 'site', 'tools'); LOG = os.path.join(TRAB, 'conferencia'); os.makedirs(LOG, exist_ok=True); py, js = [sys.executable], ['node']; ruins, t0 = [], time.time(); cn = PRE + n   # os programas em Python já sabem de que livro se trata; os outros recebem "ap1"


def fase(*L):
    """roda os programas da fase ao mesmo tempo; cada um é (nome, comando, variáveis, quantas linhas do fim mostrar)"""
    ps = []
    for nome, cmd, var, k in L:
        p = os.path.join(LOG, nome.replace(' ', '_').replace(':', '') + '.txt'); f = open(p, 'w', encoding='utf-8'); ps.append((nome, subprocess.Popen(cmd, cwd=ROOT, stdout=f, stderr=subprocess.STDOUT, env={**os.environ, **var}), f, p, k, time.time()))
    for nome, x, f, p, k, t in ps:
        r = x.wait(); f.close(); L = [l for l in open(p, encoding='utf-8').read().split('\n') if l.strip()]; bom = not r; ruins.extend([] if bom else [nome])
        print('%s %-44s' % ('ok    ' if bom else 'FALHOU', nome)); print('\n'.join('         ' + l[:230] for l in (L[-k:] if bom else [l for l in L if l.startswith(('ERRO', 'FALHOU', 'FALTA', '  FALTA', 'ERROS')) or 'rror' in l][:14] or L[-8:])))


g = lambda f: os.path.join(T, f); C = capitulo(n); trilha = all(p['q'] for p in C['passos'])
if C['meta'].get('preparo'): sys.exit('O capítulo %s ainda está em preparo, e por isso fora do site: não há o que fotografar. Veja o que falta com python3 site/tools/roteiro.py %s' % (n, cn))
bancada(); conta = [('originais das passagens', py + [g('originais.py')], {}, 1), ('citações contra a Bíblia inteira', py + [g('confere.py')], {}, 1), ('régua de %s %s' % (LV['nome'], n), py + [g('regua.py'), n], {}, 1), ('quizzes', py + [g('quiz.py'), n, 'mede'], {}, 1)]
fase(*conta)
fase(('montagem do site', py + [g('build.py')], {}, 1))
if 'montagem do site' in ruins: sys.exit('\nO site não foi montado. Corrija as linhas ERRO acima e rode de novo.')
if not os.path.exists(os.path.join(ROOT, 'node_modules', '@netlify', 'blobs')): subprocess.run(['npm', 'ci', '--no-audit', '--no-fund', '--silent'], cwd=ROOT)   # o armazenamento dos convites, para testar a entrada aqui mesmo
fase(('montagem da versão da internet', js + [g('hospeda.js')], {}, 1))
if 'montagem da versão da internet' in ruins: sys.exit('\nA versão protegida não foi montada. A mensagem acima diz qual texto ficou sem proteção.')
fase(('teste: aberto do disco', js + [g('teste.js')], {}, 1), ('teste: servido, com menos movimento', js + [g('teste.js')], {'HTTP': '1', 'CALMO': '1'}, 1),
     ('pontuação solta em 390 px', js + [g('olha.js'), 'soltas', cn, '390'], {}, 1), ('pontuação solta em 360 px', js + [g('olha.js'), 'soltas', cn, '360'], {}, 1))
fase(('teste: versão da internet', js + [g('teste.js')], {'REDE': '1'}, 1), ('teste: entrada só com convite, e cópia', js + [g('teste_porta.js')], {}, 1),
     ('fotos do capítulo no celular', js + [g('olha.js'), 'capitulo', cn], {}, 14), *([('fotos da trilha', js + [g('olha.js'), 'trilha', cn], {}, 6)] if trilha else []))
fase(*[('fotos do quiz: ' + nome, js + [g('olha.js'), 'quiz', alvo], {}, 4) for nome, alvo in [('estudo', cn)] + [('leitura %d' % a, (PRE + '/' if PRE else '') + 't%d' % a) for a, _, _ in leituras(int(n))]])
selo = os.path.join(LOG, '%s%02d.ok' % (PRE, int(n))); open(selo, 'w').write('' if ruins else 'ok')   # o condutor (roteiro.py) vê por aqui que a conferência passou
if ruins: os.replace(selo, selo[:-2] + 'falhou')
print('\n%s   (%d segundos; relatórios em %s)' % ('TUDO CERTO. Falta ler as fotos, do começo ao fim, como quem vai ler.' if not ruins else 'FALHOU: ' + '; '.join(ruins), time.time() - t0, LOG)); sys.exit(1 if ruins else 0)
