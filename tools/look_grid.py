"""Puts pictures side by side, two across, to look at in one go: python3 tools/look_grid.py out.png a.png b.png ..."""
import sys
from PIL import Image
names=sys.argv[2:];out=Image.new('RGB',(1980,(len(names)+1)//2*560))
for i,n in enumerate(names):
    a=Image.open(n).convert('RGB');out.paste(a.resize((986,round(a.height*986/a.width))),(i%2*990,i//2*560))
out.save(sys.argv[1])
