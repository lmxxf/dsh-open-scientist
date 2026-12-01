import os,json,urllib.request,sys,datetime
r=urllib.request.Request('https://api.deepseek.com/user/balance',headers={'Authorization':'Bearer '+os.environ['DEEPSEEK_API_KEY']})
with urllib.request.urlopen(r,timeout=40) as f: data=json.load(f)
data['observed_at']=datetime.datetime.now(datetime.timezone.utc).isoformat()
open(sys.argv[1],'w').write(json.dumps(data,indent=2)+'\n')
print(json.dumps(data))
