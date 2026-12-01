"""Supplemental subtraction controls around the EXACT final frozen toy config.
The upstream pipeline may finish pruning after its last ablation group. These
controls change only active switches, and independently replay every result.
They do not change the paper, primary claims, selection or upstream audits.
"""
import sys,json,tempfile,subprocess,hashlib,math,os
from pathlib import Path
source,run=map(Path,sys.argv[1:3]);research=run/'research'
receipt=json.loads((research/'smoke_receipt.json').read_text());best=receipt['best'];snapshot=research/'snapshots'/best['snapshot'];code=(snapshot/'model.py').read_bytes();cfg=best['config']
controls=[('remove trimming',{'use_trimming':False}),('remove concentration steps',{'use_csteps':False}),('remove trimming and concentration',{'use_trimming':False,'use_csteps':False})]
rows=[]
for name,delta in controls:
 assert all(cfg.get(k) is True for k in delta),'Control must remove an active mechanism'
 config={**cfg,**delta};scores=[]
 for repeat in range(2):
  with tempfile.TemporaryDirectory(prefix='ost-final-control-') as tmp:
   p=Path(tmp)
   for f in ['eval.py','data.py']:(p/f).write_bytes((source/f).read_bytes())
   (p/'model.py').write_bytes(code);(p/'config.json').write_text(json.dumps(config))
   result=subprocess.run([sys.executable,'-B','eval.py','--mode','full','--split','validation'],cwd=p,env={**os.environ,'OPENBLAS_NUM_THREADS':'1','OMP_NUM_THREADS':'1','PYTHONDONTWRITEBYTECODE':'1'},text=True,capture_output=True,check=True,timeout=120)
   metric=json.loads(result.stdout);scores.append(metric)
 assert math.isclose(scores[0]['mse'],scores[1]['mse'],rel_tol=1e-12,abs_tol=1e-12),'Replay mismatch'
 rows.append({'name':name,'config':config,'delta':delta,'value':scores[0]['mse'],'per_seed':scores[0]['per_seed'],'replay_value':scores[1]['mse'],'replay_passed':True})
report={'kind':'supplemental-final-subtraction','selected_snapshot':best['snapshot'],'model_sha256':hashlib.sha256(code).hexdigest(),'baseline_config':cfg,'controls':rows,'note':'These exact-final-config controls are independently replayed and do not extend the upstream I1 paper claim manifest.'}
(run/'final-controls.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
