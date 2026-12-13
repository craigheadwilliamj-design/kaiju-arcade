import {test} from 'node:test';import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';

// The Artifact build packs strips into 4096 px wide sheets. A wider strip (Atomotitan's 24-frame walk/run/dash) used to be cropped
// there, so frames 16-23 drew nothing and he vanished for a third of every walk, run and dash. It now ships loose instead.
test('pack_sprites: a strip wider than a sheet is left out of the atlas (shipped loose), not cropped',()=>{
 const dir=mkdtempSync(join(tmpdir(),'pack-'));
 try{const manifest=join(dir,'m.json');
  writeFileSync(manifest,JSON.stringify({atomotitan:['assets/atomotitan-s3-dash.png','assets/atomotitan-s3-idle.png']}));
  const atlas=JSON.parse(execFileSync('python3',['tools/pack_sprites.py','--out',dir,'--format','png',manifest],{encoding:'utf8',stdio:['ignore','pipe','ignore']}));
  assert.equal(atlas['assets/atomotitan-s3-dash.png'],undefined,'the 6144 px dash strip is not in a sheet');
  assert.ok(atlas['assets/atomotitan-s3-idle.png'],'a normal strip is still packed');
  for(const [,,,w] of Object.values(atlas) as any[])assert.ok(w<=4096,'nothing packed is wider than the sheet');
 }finally{rmSync(dir,{recursive:true,force:true});}
});
