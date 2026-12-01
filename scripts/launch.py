"""Read-only upstream integration: add a sixth Conclusion chapter at runtime.
No evaluator, metric, selection, audit or guard behavior is replaced.
"""
import sys,os,signal
from pathlib import Path
def cancel(signum,frame):
 # Only descendants of this specific scientific launcher; never global names.
 children={}
 for entry in Path('/proc').iterdir():
  if not entry.name.isdigit():continue
  try:
   fields=(entry/'stat').read_text().rsplit(')',1)[1].split();children.setdefault(int(fields[1]),[]).append(int(entry.name))
  except (OSError,ValueError):continue
 def stop(pid):
  for child in children.get(pid,[]):
   stop(child)
   try:os.kill(child,signal.SIGTERM)
   except ProcessLookupError:pass
 stop(os.getpid())
 raise InterruptedError('Experiment cancelled by host')
signal.signal(signal.SIGTERM,cancel)
sys.path.insert(0,os.environ['OST_SOURCE_ROOT'])
from open_scientisttwo import manuscript,pipeline
manuscript.SECTIONS.append(('conclusion','Conclusion'))
original=pipeline.Pipeline.agent
def agent(self,role,prompt):
 if role=='Writer':
  prompt+=' Return an additional nonempty conclusion string as the sixth paper section. This is mandatory in addition to the seven named keys. Keep the paper concise: about 1800-2400 words total, mathematical details exact, no invented theorems.'
 return original(self,role,prompt)
pipeline.Pipeline.agent=agent
pipeline.main()
