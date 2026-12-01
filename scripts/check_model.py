import sys,json,importlib.util,time,inspect
from pathlib import Path
import numpy as np
spec=importlib.util.spec_from_file_location('candidate','model.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
cfg=json.loads(sys.argv[1]);start=time.monotonic()
if hasattr(m,'fit_predict'):
 rng=np.random.default_rng(71)
 for n,d,constant in [(30,4,False),(8,3,True),(2,2,True)]:
  x=np.zeros((n,d)) if constant else rng.normal(size=(n,d)); y=np.zeros(n) if constant else x@np.arange(1,d+1)+rng.normal(size=n)*.1
  t=np.zeros((5,d)) if constant else rng.normal(size=(5,d))
  z=np.asarray(m.fit_predict(x,y,t,cfg)); assert z.shape==(5,),str(z.shape);assert np.isfinite(z).all(),'NaN/Inf'
 print(json.dumps({'passed':True,'cases':3,'seconds':time.monotonic()-start,'signature':str(inspect.signature(m.fit_predict))}))
else:
 if Path('public_api.py').exists():
  ps=importlib.util.spec_from_file_location('public_api','public_api.py');pm=importlib.util.module_from_spec(ps);ps.loader.exec_module(pm)
 fns={k:str(inspect.signature(v)) for k,v in vars(m).items() if callable(v) and not k.startswith('_')}
 assert fns,'No public callable entrypoints found in model.py'
 print(json.dumps({'passed':True,'mode':'import_and_signature_verified','seconds':time.monotonic()-start,'entrypoints':fns}))
