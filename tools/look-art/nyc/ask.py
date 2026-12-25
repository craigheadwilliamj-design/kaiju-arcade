"""Everything asked of PixelLab for New York. Run in this folder: python3 ask.py paintings | layers [name]
Chosen: harbor-1, canyon2-2 (glitch in its sky mended), midtown2-2, park-1, neon2-2, copied to bg-<name>.png.
Mood: day into neon night. Crisp cold autumn daylight that turns gold, then Times Square in full neon."""
import sys;sys.path.insert(0,'..')
from gen import *
S="Side-scrolling fighting game background, detailed 16-bit pixel art, chunky flat shapes, few colours, strictly flat side view elevation, no perspective, no vanishing point. "
D="New York on a crisp cold autumn day. Clear steel blue sky, paler toward the horizon, with a few big flat cream clouds. "
E=" Deep plum outlines and plum shadows, cool blue haze between the layers. The bottom edge is dark and low. No people, no creatures, no text."
Q={
'harbor':S+D+"Far away across the water: a hazy blue shore with the small green Statue of Liberty on her island. Middle distance: wide open steel blue New York harbour with an orange ferry, tugboats and the Brooklyn Bridge at one side. Bottom: a low waterfront row of stone seawall, wooden pilings, pier sheds and bare autumn trees in deep plum shadow."+E,
'canyon':S+D+"Far away: pale blue hazy skyscraper silhouettes. Middle distance: a dense wall of tall old stepped stone and brick downtown Manhattan skyscrapers with green copper crowns and spires, blue grey in haze. Bottom: a straight continuous row of closer dark brick and stone buildings with wooden rooftop water tanks and fire escapes, seen straight from the front, in deep plum shadow."+E,
'midtown':S+D+"Far away: pale blue hazy skyline. Middle distance: art deco midtown Manhattan skyscrapers with setbacks, spires and a shining steel crown, blue grey in haze. Bottom: a straight continuous row of closer dark brick apartment buildings and shops with rooftop water tanks and awnings, seen straight from the front, in deep plum shadow."+E,
'neon':S+"New York Times Square at night. Deep indigo sky fading to violet and hot magenta glow on the horizon. Far away: dark indigo skyscraper silhouettes with tiny lit windows. Middle distance: tall dark towers covered in huge glowing blank billboards and neon tubes in hot pink, cyan and amber. Bottom: a straight continuous row of closer dark theatre fronts with glowing marquees, seen straight from the front, in near black plum. Deep plum outlines, magenta haze between the layers. The bottom edge is dark and low. No people, no creatures, no text, no letters.",
'park':S+D+"Far away: pale blue hazy Manhattan skyscrapers, thin towers and twin towered apartment houses. Middle distance: a long bank of big round autumn trees in orange, rust red and gold behind a calm blue lake. Bottom: a low row of closer dark bushes, boulders, a stone wall and lamp posts in deep plum shadow."+E,
}
# First tries: Times Square came out as a street in perspective with a crowd; midtown and downtown filled up with copies of the Empire State Building (level 9's own landmark).
Q.update({
'canyon2':S+D+"Far away: pale blue hazy flat topped skyscraper silhouettes. Middle distance: a dense packed wall of many tall flat topped stone and brick office towers of different heights and widths, some with green copper pyramid roofs, blue grey in haze, no spires, no antennas. Bottom: a long straight continuous row of closer dark stone bank buildings with columns and arched doors and brick buildings with wooden rooftop water tanks, equal height, seen straight from the front, touching each other, in deep plum shadow."+E,
'midtown2':S+D+"Far away: pale blue hazy skyline of flat topped blocks. Middle distance: a dense packed row of many different midtown Manhattan towers, wide glass slabs, stepped brick towers with flat tops, one slanted roof, blue grey in haze, no spires, no antennas, no domes. Bottom: a long straight continuous row of closer dark brick apartment buildings and shops with rooftop water tanks and awnings, equal height, seen straight from the front, touching each other, in deep plum shadow."+E,
'neon2':S+"City skyline at night, a flat layered frieze seen straight from the side. Deep indigo sky fading to violet and a hot magenta glow low on the horizon. Far away: dark indigo flat topped skyscraper silhouettes with tiny lit windows. Middle distance: a row of flat front facing dark towers, each carrying big plain glowing rectangles and vertical neon strips in hot pink, cyan and amber. Bottom third: a long straight continuous row of low dark theatre fronts of equal height from the left edge to the right edge, seen straight from the front, with flat glowing marquee canopies and rows of light bulbs, near black plum. Deep plum outlines, magenta haze between the layers. No street, no road, no cars, no crowd, no people, no creatures, no text, no letters, no writing.",
})
if __name__=='__main__':
    if sys.argv[1:]==['paintings']:paintings({'ny-'+k:v for k,v in Q.items() if k[-1]!='2'},(1,));paintings({'ny-'+k:v for k,v in Q.items() if k[-1]=='2'},(1,2))
    elif sys.argv[1:2]==['layers']:# one name at a time, or all
        for n in sys.argv[2:] or ('harbor','canyon','midtown','park','neon'):layers(n)
    else:print(__doc__,len(Q),'paintings')
