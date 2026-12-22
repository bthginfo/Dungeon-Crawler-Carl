"""python build.py [pack ...] – builds packs in parallel processes into public/assets"""
import sys, os, subprocess, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets')
def packs():
    import importlib; r = {}
    for mod in ('heroes', 'monsters', 'monsters2', 'monsters3', 'props6', 'bosses', 'props', 'props2', 'props_hub', 'props_haz', 'items', 'gear3', 'props_city', 'people4'):
        try: m = importlib.import_module(mod)
        except ModuleNotFoundError: continue
        if mod == 'heroes': r['heroes'] = [m.monteur, m.stunt, m.tontechnik]
        else: r.update(m.PACKS)
    return r
def fns(x): return x() if callable(x) else x
if __name__ == '__main__':
    P = packs(); a = sys.argv[1:]
    if len(a) == 2 and a[0] == '--one':
        from lib import write_pack; write_pack(f'{OUT}/{a[1]}.tq', [f() for f in fns(P[a[1]])]); sys.exit()
    todo = a or list(P); run = []; bad = 0
    while todo or run:
        while todo and len(run) < 4: n = todo.pop(0); run.append((n, subprocess.Popen([sys.executable, __file__, '--one', n])))
        for r in run[:]:
            if r[1].poll() is not None: run.remove(r); bad |= r[1].returncode; 
        time.sleep(.1)
    sys.exit(bad)
