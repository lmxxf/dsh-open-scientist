"""Host-side pre-write contract validation; reads source from stdin, writes no file."""
import ast,sys,json
forbidden_io={'load','loadtxt','genfromtxt','fromfile','tofile','save','savez','savetxt','memmap','open_memmap','load_npz','save_npz','ctypeslib','f2py'}
new=ast.parse(sys.stdin.read());old=ast.parse(open('model.py').read())
def contracts(tree):
 return {n.name:ast.dump(n.args,include_attributes=False) for n in tree.body if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) and not n.name.startswith('_')}
for name,args in contracts(old).items():
 if contracts(new).get(name)!=args:raise ValueError('Public interface changed: '+name)
for n in ast.walk(new):
 if isinstance(n,ast.Import):
  if any(a.name.split('.')[0] not in {'numpy','scipy','math','statistics'} for a in n.names):raise ValueError('I2 unsupported import')
 if isinstance(n,ast.ImportFrom) and (n.level or (n.module or '').split('.')[0] not in {'numpy','scipy','math','statistics'}):raise ValueError('I2 unsupported import')
 if isinstance(n,ast.ImportFrom) and any(a.name in forbidden_io for a in n.names):raise ValueError('I2 array file IO forbidden')
 if isinstance(n,ast.Attribute) and (n.attr.startswith('__') or n.attr in forbidden_io):raise ValueError('I2 reflection forbidden')
 if isinstance(n,ast.Call) and isinstance(n.func,ast.Name) and n.func.id in {'open','exec','eval','compile','__import__','globals','locals','getattr','setattr','vars','input'}:raise ValueError('I2 external access forbidden')
print(json.dumps({'valid':True,'publicContracts':list(contracts(old))}))
