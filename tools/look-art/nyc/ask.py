"""Everything asked of PixelLab for New York. Run in this folder: python3 ask.py paintings | layers [name] | sprites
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
# Street fronts: flat day-lit elevations. Heights are art px; the tall ones are lengthened by repeating floors (cut.py ext).
F=", a flat 2D rectangle facade texture seen perfectly straight on, the roof is a straight horizontal line across the full width, only the front face, no corner, no side face, not isometric, few LARGE simple windows of pale blue glass with a few lit warm yellow, big flat areas of colour, 3 tones per colour, thick dark plum outline, thin cream rim light on the left edge, retro game sprite, cool daylight"
A={
'brown':("Front facade of a New York brownstone row house, three storeys, chocolate brown stone, tall windows, heavy flat cornice, stoop stairs and door at the bottom"+F,48,88),
'tene':("Front facade of a New York tenement, three storeys, brick red, zigzag black fire escape, cream window surrounds, green cornice, small deli shopfront with striped awning at the bottom"+F,48,88),
'bodega':("Front facade of a low New York brick building, two storeys, warm orange brick, three big windows, flat roof, wide corner shop at the bottom with green awning and fruit crates"+F,60,76),
'castlow':("Front facade of a low SoHo cast iron building, two storeys, pale cream iron columns, very large windows, flat bracketed cornice, loading door shopfront"+F,60,76),
'cast':("Front facade of a SoHo cast iron loft building, five storeys, pale grey green iron columns, rows of very large arched windows, black zigzag fire escape in the middle, heavy flat cornice, shopfront at the bottom"+F,64,136),
'walk':("Front facade of a New York walk up apartment house, six storeys, dark red brick with cream trim, zigzag fire escape, flat cornice, shops with awnings at the bottom"+F,64,136),
'loft':("Front facade of a New York garment district loft building, nine storeys, tan brick, wide window bays, green copper spandrels, flat cornice, tall shopfront"+F,72,176),
'apt':("Front facade of a pre war New York apartment house, nine storeys, warm red brick, limestone base and top floors, green awning over the entrance"+F,72,176),
'deco':("Front facade of a 1930s New York art deco office tower, buff brick with dark vertical window strips and gold trim, tall bronze lobby doors"+F,76,208),
'bankt':("Front facade of a tall old New York stone bank tower, pale limestone, arched top floors, carved band, huge arched lobby at the bottom"+F,76,208),
'brickt':("Front facade of a tall New York brick office tower, rust red brick with cream stone bands, arched top floors, stone lobby arches at the bottom"+F,76,208),
'glasst':("Front facade of a tall 1960s New York office tower, dark blue glass grid in steel, flat top, tall white lit lobby at the bottom"+F,76,208),
'supa':("Front facade of a very tall New York limestone skyscraper, long unbroken vertical stone piers with window strips, ornate crown floor, grand arched lobby"+F,72,300),
'supb':("Front facade of a very tall New York slate blue skyscraper, long vertical steel piers with window strips, flat crown with gold trim, tall lobby"+F,72,300),
'supc':("Front facade of a very tall New York terracotta brick skyscraper, long vertical brick piers with window strips, green copper top band, stone lobby"+F,72,300),
'federal':("Front facade of a massive fortress like bank, rough pale stone blocks, small barred windows, round steel vault door in the middle at the bottom, flat top"+F,64,136),
'theatre':("Front facade of an old Broadway theatre, four storeys, cream terracotta, big blank vertical sign, wide marquee canopy with light bulbs at the bottom, no letters"+F,60,76),
'glassh':("Front facade of a modern New York glass office tower, teal glass panels between white columns, flat top, glass lobby"+F,72,176),
}
A.update({# 'tower' and 'glass' together bring corner views
'glassr':("Front facade of a tall office building, dark navy blue window grid in thin pale steel frames, flat top, tall white lit lobby at the bottom"+F,76,208),
'glasshr':("Front facade of a tall office building, teal window panels between wide white concrete columns, flat top, wide lobby doors at the bottom"+F,72,176),
})
# First tries: Times Square came out as a street in perspective with a crowd; midtown and downtown filled up with copies of the Empire State Building (level 9's own landmark).
Q.update({
'canyon2':S+D+"Far away: pale blue hazy flat topped skyscraper silhouettes. Middle distance: a dense packed wall of many tall flat topped stone and brick office towers of different heights and widths, some with green copper pyramid roofs, blue grey in haze, no spires, no antennas. Bottom: a long straight continuous row of closer dark stone bank buildings with columns and arched doors and brick buildings with wooden rooftop water tanks, equal height, seen straight from the front, touching each other, in deep plum shadow."+E,
'midtown2':S+D+"Far away: pale blue hazy skyline of flat topped blocks. Middle distance: a dense packed row of many different midtown Manhattan towers, wide glass slabs, stepped brick towers with flat tops, one slanted roof, blue grey in haze, no spires, no antennas, no domes. Bottom: a long straight continuous row of closer dark brick apartment buildings and shops with rooftop water tanks and awnings, equal height, seen straight from the front, touching each other, in deep plum shadow."+E,
'neon2':S+"City skyline at night, a flat layered frieze seen straight from the side. Deep indigo sky fading to violet and a hot magenta glow low on the horizon. Far away: dark indigo flat topped skyscraper silhouettes with tiny lit windows. Middle distance: a row of flat front facing dark towers, each carrying big plain glowing rectangles and vertical neon strips in hot pink, cyan and amber. Bottom third: a long straight continuous row of low dark theatre fronts of equal height from the left edge to the right edge, seen straight from the front, with flat glowing marquee canopies and rows of light bulbs, near black plum. Deep plum outlines, magenta haze between the layers. No street, no road, no cars, no crowd, no people, no creatures, no text, no letters, no writing.",
})
if __name__=='__main__':
    if sys.argv[1:]==['paintings']:paintings({'ny-'+k:v for k,v in Q.items() if k[-1]!='2'},(1,));paintings({'ny-'+k:v for k,v in Q.items() if k[-1]=='2'},(1,2))
    elif sys.argv[1:]==['sprites']:sprites(A)
    elif sys.argv[1:2]==['layers']:# one name at a time, or all
        for n in sys.argv[2:] or ('harbor','canyon','midtown','park','neon'):layers(n)
    else:print(__doc__,len(Q),'paintings')
