"""Asking PixelLab for pictures: see README.md here. Everything is saved in the current folder; a file that exists is not asked for again."""
import sys,os,base64,io,time,json,subprocess
from concurrent.futures import ThreadPoolExecutor as P
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from pixellab_animate import call
from PIL import Image
def wait(r):
    while True:
        j=call('GET','/background-jobs/'+r['background_job_id'])
        if j['status']!='processing':return j
        time.sleep(4)
def pixen(out,desc,w,h,seed,nobg=False,**k):# one picture, 1 generation
    r=call('POST','/create-image-pixen',{'description':desc,'image_size':{'width':w,'height':h},'seed':seed,'no_background':nobg,**k})
    if 'background_job_id' in r:r=wait(r)['last_response']
    im=r.get('image') or r['images'][0]
    Image.open(io.BytesIO(base64.b64decode((im['base64'] if isinstance(im,dict) else im).split(',')[-1]))).convert('RGBA').save(out);print(out,flush=True)
def sprites(A,seeds=(1,2,3)):# A: name -> (description, width, height); each comes out as name-seed.png on a clear background
    def go(j):
        n,s=j;f=f'{n}-{s}.png';d,w,h=A[n];err=''
        if os.path.exists(f):return
        for _ in range(3):
            try:return pixen(f,d,max(32,-(-w//4)*4),max(32,-(-h//4)*4),s,True,detail='low detail',outline='single color outline')
            except Exception as e:err=str(e)[:160];time.sleep(4)
        print('FAILED',n,s,err,flush=True)
    with P(10) as p:list(p.map(go,[(n,s) for s in seeds for n in A]))
def paintings(Q,seeds=(1,2,3)):# whole 512x288 backdrop paintings, 1 generation each
    def go(j):
        k,s=j;f=f'{k}-{s}.png'
        if not os.path.exists(f):pixen(f,Q[k],512,288,s)
    with P(5) as p:list(p.map(go,[(k,s) for s in seeds for k in Q]))
def layers(n):# splits bg-<n>.png into lay-<n>-sky/far/middle/near.png: 75 GENERATIONS. par-<n>.json remembers the job, so asking again is free
    f=f'par-{n}.json'
    if not os.path.exists(f):
        r=call('POST','/create-parallax-background',{'image':{'type':'base64','format':'png','base64':base64.b64encode(open(f'bg-{n}.png','rb').read()).decode()}});json.dump(r,open(f,'w'))
        if 'background_job_id' in r:wait(r)
    r=json.load(open(f));j=call('GET','/parallax-backgrounds/'+r['background_id'])
    if j['status']!='completed':print(n,j['status'],j.get('step'),'- run it again in a minute');return
    for l in j['layers']:
        o=f"lay-{n}-{l['slot']}.png"
        if not os.path.exists(o):subprocess.run(['curl','-sSf','-m','40','-o',o,l['url']],check=True);Image.open(o).convert('RGBA').save(o)
        print(o,l['name'])
