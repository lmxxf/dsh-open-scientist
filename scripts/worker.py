#!/usr/bin/env python3
"""Bounded DeepSeek-only role adapter. stdout is one valid JSON object."""
import os,sys,json,subprocess,hashlib,time,re,shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
prompt=sys.argv[-1]
editable='Role: Coding Agent.' in prompt or 'Role: Engineering refiner.' in prompt
local_dsh=ROOT/'.runtime/node_modules/.bin/dsh'
dsh_bin=os.environ.get('OST_DSH_BIN') or (str(local_dsh) if local_dsh.exists() else (shutil.which('dsh') or 'dsh'))
worker_profile=os.environ.get('OST_WORKER_PROFILE','ost-worker')
dsh_home=os.environ.get('OST_WORKER_HOME')
if not dsh_home:
 existing=Path(os.environ.get('DSH_HOME') or (ROOT/'.dsh'))
 if (existing/'profiles'/worker_profile/'cordis.patch.yml').exists():
  dsh_home=str(existing)
 else:
  wh=ROOT/'.runtime/worker-home';prof=wh/'profiles'/worker_profile
  if not (prof/'node_modules/dsh-open-scientist').exists():
   prof.mkdir(parents=True,exist_ok=True)
   (prof/'package.json').write_text(json.dumps({'name':'dsh-profile-'+worker_profile,'private':True,'dsh':{'profile':{'bundles':['@deepseek-ai/dsh-base','@deepseek-ai/dsh-headless']}}},indent=2))
   (prof/'cordis.yml').write_text('[]\n')
   (prof/'pnpm-workspace.yaml').write_text('packages:\n  - .\nnodeLinker: hoisted\nautoInstallPeers: false\n')
   init_env=dict(os.environ,DSH_HOME=str(wh),DSH_TELEMETRY_MODE='DISABLED')
   subprocess.run([dsh_bin,'plugin','--profile',worker_profile,'add','file:'+str(ROOT)],check=True,env=init_env,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
   (prof/'cordis.patch.yml').write_text((ROOT/'templates/ost-worker.yml').read_text())
  dsh_home=str(wh)
env=dict(os.environ,DSH_HOME=dsh_home,OST_CAN_EDIT='1' if editable else '0',DSH_TELEMETRY_MODE='DISABLED')
base=[dsh_bin,'--profile',worker_profile,'--json','--permission-mode','workspace-write','--approval-policy','never']
audit=Path(os.environ['OST_AUDIT_ROOT']);audit.mkdir(parents=True,exist_ok=True)
(audit/'workspace.json').write_text(json.dumps({'path':str(Path.cwd())}))
def manifest():
 return {str(p.relative_to(Path.cwd())):hashlib.sha256(p.read_bytes()).hexdigest() for p in Path.cwd().rglob('*') if p.is_file() and '.git' not in p.parts}
before=manifest();task=prompt;session=None
for attempt in range(2):
 cmd=base+(['--session-id',session] if session else [])+[task]
 p=subprocess.run(cmd,text=True,capture_output=True,env=env)
 after=manifest();changed=[k for k in set(before)|set(after) if before.get(k)!=after.get(k)]
 name=str(time.time_ns())
 (audit/(name+'.jsonl')).write_text(p.stdout);(audit/(name+'.stderr')).write_text(p.stderr)
 passed=not any(k!='model.py' or not editable for k in changed)
 (audit/(name+'.integrity.json')).write_text(json.dumps({'passed':passed,'changed':changed,'attempt':attempt+1,'allowedTools':['read_workspace','write_model','check_model']}))
 if not passed:raise RuntimeError('I2 workspace mutation violation: '+str(changed))
 if p.returncode:sys.stderr.write(p.stderr[-4000:]);sys.exit(p.returncode)
 events=[json.loads(s) for s in p.stdout.splitlines() if s.startswith('{')]
 for event in events:
  if event.get('type')=='tool_call' and event.get('tool') not in ('read_workspace','write_model','check_model'):raise RuntimeError('I2 unapproved worker tool')
 finals=[e for e in events if e.get('type')=='final']
 if not finals:raise RuntimeError('No dsh terminal event')
 final=finals[-1];session=final['sessionId']
 try:
  s=final['text'].strip()
  if not s.startswith('{') or not s.endswith('}'):raise ValueError('Expected naked JSON object')
  obj=json.loads(s)
  if not isinstance(obj,dict):raise ValueError('Expected JSON object')
  if 'Role: Ablation Planner.' in prompt:
   count=re.search(r'exactly\s+(\d+)',prompt,re.I)
   if count and len(obj.get('ablations',[]))!=int(count[1]):raise ValueError('Ablation count differs from exact requested count')
   if any('PLACEHOLDER' in str(x).upper() for x in obj.get('ablations',[])):raise ValueError('Placeholder ablation is forbidden')
 except (ValueError,TypeError) as error:
  (audit/(name+'.validation-error.json')).write_text(json.dumps({'error':str(error),'repairAttemptRemaining':attempt==0}))
  if attempt:raise
  task='Your previous final answer failed strict output validation: '+str(error)+'. Return the corrected complete naked JSON object, preserving the original task requirements. Do not write or create any files. No Markdown, placeholders or invented values.'
  continue
 print(json.dumps(obj,ensure_ascii=False));break
