"""Everything asked of PixelLab for San Francisco, as a pattern for the next city. Run in this folder: python3 ask.py sprites | paintings | layers
Look at the three tries of each, use the best one (pack.py names it, bg-<n>.png is the chosen painting), reword what failed (names ending in r are rewordings)."""
import sys;sys.path.insert(0,'..')
from gen import *
K=", strict flat orthographic front elevation, straight vertical sides, NO side wall visible, no perspective, few LARGE simple windows with warm yellow light, big flat areas of colour, 3 tones per colour, thick dark plum outline, thin peach rim light on the left edge, retro game sprite, dusk"
M=", strict flat orthographic front elevation, symmetrical, NO side wall visible, no perspective, big flat areas of colour, 3 tones per colour, thick dark plum outline, thin peach rim light, retro game sprite, dusk"
V=", exact side view, chunky simple cartoon shapes, big flat areas of colour, 3 tones per colour, thick dark plum outline, peach light from the left, plum shadow, retro game sprite"
A={
'vica':("San Francisco Victorian painted lady row house, three storeys, dusty teal with cream trim, stacked bay windows, decorated flat cornice, stairs and door at the bottom"+K,48,88),
'vicb':("San Francisco Victorian painted lady row house, three storeys, rose pink with cream trim, stacked bay windows, ornate gable, garage door at the bottom"+K,48,88),
'vicc':("San Francisco Edwardian row house, three storeys, mustard yellow with white trim, bay windows, flat cornice, small cafe shopfront at the bottom"+K,48,88),
'wida':("San Francisco corner building, two storeys, pale lavender with cream trim, rounded bay windows, flat bracketed cornice, wide shopfront with teal striped awning"+K,60,76),
'widb':("San Francisco low brick building, two storeys, brick red with cream trim, three big windows, flat roof, diner shopfront with rose awning"+K,60,76),
'edwa':("San Francisco Edwardian apartment block, six storeys, sage green with cream trim, two columns of bay windows, iron fire escape in the middle, heavy flat cornice, shops at the bottom"+K,64,136),
'edwb':("San Francisco brick apartment hotel, six storeys, warm terracotta brick, cream window surrounds, zigzag fire escape, flat cornice, arched entrance"+K,64,136),
'hota':("San Francisco grand 1920s hotel tower, nine storeys, cream and dusty rose stone, rows of windows, ornate top floors with arches, flat roof, big awning entrance"+K,72,176),
'hotb':("San Francisco 1930s art deco tower, slate blue terracotta with gold vertical fins, stepped flat top, tall lobby doors"+K,72,176),
'towa':("Tall bronze and dark red granite office skyscraper with zigzag bay window columns, flat roof"+K,76,208),
'towb':("Tall modern glass office skyscraper, periwinkle blue glass with white concrete frame, flat roof, glass lobby"+K,76,208),
'slaa':("Very tall narrow glass skyscraper, teal glass panels and pale steel columns, flat roof, glass lobby"+K,60,280),
'slab':("Very tall narrow granite skyscraper, dusty rose stone with vertical window strips, flat roof, stone lobby arches"+K,60,280),
'slac':("Very slim tall residential skyscraper, white concrete balconies and violet glass, flat roof"+K,40,280),
'chia':("Chinatown shop building three storeys, red brick, green curved tile roof edge, gold balcony railings, two red lanterns, shopfront"+K,48,88),
'chib':("Chinatown shop building three storeys, cream wall, red columns, green tiled eave, balcony, shopfront with red awning"+K,48,88),
'chic':("Chinatown wide shop building two storeys, dark red wall, big curved green tile roof edge, gold trim, lanterns, market stalls at the bottom"+K,60,80),
'chid':("Chinatown wide shop building two storeys, teal painted wall, red trim, curved gold tile eave, lit round window, tea shop front"+K,60,80),
'chie':("Chinatown six storey brick building, red brick, green tiled pagoda style top, iron balconies on each floor, red lanterns, shops at the bottom"+K,64,136),
'pris':("Old prison block, weathered grey concrete, rows of small barred windows, flat roof, steel door"+K,48,88),
'pier':("Long low San Francisco pier warehouse front, cream stucco arch facade with big teal roll door, flag on top, curved roofline"+M,104,56),
'ferry':("Long two storey ferry terminal hall, pale grey stone, a long row of tall arches, flat roof, lit from inside"+M,176,68),
'clock':("Tall slender ferry building clock tower, pale stone, big round clock face, stepped pointed top with flag, on a square base"+M,64,232),
'column':("Tall monumental tower with gold diagonal lattice over cream stone, pointed off-centre roof peak, wide body filling the frame"+M,112,288),
'dgate':("Giant Chinatown dragon gate, two very thick stone pillars and a wide tall arched opening, green curved tile roof on top with gold dragons, red and gold panels"+M,112,240),
'pagoda':("Tall five storey Chinese pagoda, each tier narrower, red walls with gold windows, green curved tile eaves, gold spire"+M,112,296),
'grace':("Tall gothic cathedral, two massive square stone towers left and right with a lower centre with a round rose window and big bronze doors"+M,112,288),
'corp':("Tall corporate skyscraper, bronze stone, stepped crown and a spire on top, rows of big windows"+M,104,320),
'wclock':("Tall brick factory clock tower, dark red brick, white round clock near the top, stepped crown with a flagpole"+M,104,320),
'cityhall':("Tall classical city hall, long columns on a high rectangular body, big blue and gold dome with lantern on top"+M,112,296),
'navy':("Tall navy headquarters tower, slate blue grey concrete, antennas and radar dish on a stepped top, small lit windows"+M,104,320),
'cupid':("Giant public sculpture of a golden bow half buried in the ground with a red arrow, bow curve arching up, seen from the front"+M,128,112),
'pyramid':("Tall slim white pyramid skyscraper with two wing fins near the top, tapering to a needle point, rows of lit windows"+M,104,320),
'choc':("Tall brick chocolate factory building, dark red brick, cream arched windows, crenellated roof, big awning"+K,76,208),
'vault':("Old bank building, pale granite, tall columns, round steel vault door in the middle, triangular pediment, flat roof"+M,64,136),
'power':("Cable car powerhouse, red brick with three tall arched windows showing big yellow wheels, flat roof"+M,84,64),
'cell':("Massive prison cellhouse, long grey concrete block, rows of tall barred windows, water stained, flat roof with two small vents"+M,196,124),
'light':("Tall white lighthouse with a dark red gallery and a glowing lamp"+M,40,152),
'wtower':("Water tower on steel legs, round tank with cone roof, rust red and white"+M,48,88),
'hangar':("Military quonset hangar, olive green round metal roof, big double doors, star emblem"+M,104,56),
'cable':("San Francisco cable car, dark red and cream wood body, open sides with poles, roof with clerestory windows, small wheels"+V,72,48),
'fcar':("Vintage San Francisco F line streetcar, streamlined, teal and cream, round front, trolley pole on roof"+V,96,48),
'trolley':("San Francisco trolleybus, orange and white modern city bus with two poles on the roof"+V,96,48),
'fboat':("Small fishing boat with cabin and mast, teal hull with white cabin"+V,72,48),
'ship':("Old wooden three-mast sailing ship with furled sails, dark hull with cream stripe"+V,168,96),
'cargo':("Container cargo ship, dark red hull, stacked colourful containers, white bridge tower at the back"+V,184,84),
'cutter':("Coast guard cutter ship, white hull with red diagonal stripe, white superstructure, mast with radar, gun at the front"+V,168,80),
'carrier':("Aircraft carrier ship, long flat grey deck, island tower with radar, parked jets on deck"+V,240,72),
'palm':("Tall palm tree with thick crown"+V,40,72),
'lion':("Fat brown sea lion lying on a wooden dock with head raised"+V,32,32),
'fire':("Red city fire engine truck with white ladder on top"+V,80,44),
}
A.update({
'cupidr':("Giant outdoor sculpture: a golden bow lying like a wide low arch bridge, both ends buried in grass, thick curved bow over an open gap, a big red arrow with red feathers stuck down through the middle"+M,128,64),
'pyramidr':("Tall slim white pyramid skyscraper, straight sloping sides tapering to a needle point, rows of small lit windows, a narrow flat vertical slab on each side near the top, wide base with diagonal struts"+M,104,320),
'carousel':("Seaside carousel merry-go-round, round striped canopy rose and cream with gold trim and bulbs, wooden horses on poles, mirrored centre"+M,88,76),
'gtower':("Prison guard tower, steel lattice legs, small grey cabin with big windows and railing on top, searchlight"+M,40,132),
'boathouse':("Old wooden boathouse with stained grey planks, wide gabled roof, two big boat doors at water level, small windows"+M,104,56),
'shed':("Wide San Francisco pier shed building filling the whole frame, cream stucco front with one big arch and roll door in teal, flat parapet top, small windows left and right"+M,104,56),
'sub':("World war two submarine on the surface, long low dark grey hull, conning tower in the middle, deck gun"+V,184,44),
'gunboat':("Small navy gunboat, slate grey hull, small bridge, deck gun at the front, radar mast"+V,120,56),
'destroyer':("Navy destroyer warship, long slate blue grey hull with number stripe, stepped superstructure, two gun turrets, radar masts, funnel"+V,200,72),
'hotdog':("Hot dog street cart, red and cream cart with two wheels and a striped yellow and red umbrella"+V,36,40),
'bunker':("Old concrete coastal gun battery bunker, long low sloped grey concrete, dark gun slit, steel door, grass on top"+M,84,40),
'cliff':("Low stone retaining wall building, beige stone blocks, three arched garages with wooden doors, iron railing on top"+M,104,56),
'store':("San Francisco department store, four storeys, cream stone, very large arched display windows, bronze awnings at the bottom, flat cornice with flags"+K,72,108),
'storeb':("San Francisco luxury store, four storeys, rose stone and dark bronze window frames, big square windows, teal awnings at the bottom, flat cornice"+K,72,108),
'crab':("Fishermans wharf seafood restaurant shack, two storeys, blue wooden planks, red crab sign on the wall, striped awning, steaming crab pots at the bottom"+K,48,88),
'tship':("Old three mast sailing ship museum, long low dark green hull with cream stripe, bare masts with rigging and furled cream sails"+V,208,104),
'garage':("Concrete multi storey car park, open floors with parked cars and yellow lights, blue sign, ramp entrance"+M,128,72),
'mint':("Old Mint building, massive grey granite, six tall columns, triangular pediment, big iron door, two brick chimneys, flat roof line"+M,64,136),
'turnt':("Round wooden cable car turntable platform low on the ground seen from the side"+V,64,32),
'tbooth':("Small red toll booth with window and striped barrier"+M,32,40),
'ggtower':("Golden Gate Bridge tower front, art deco stepped two leg steel tower, international orange, cross braces with open gaps, straight on, isolated"+M,72,256),
})
F=", a flat 2D rectangle facade texture seen perfectly straight on, the roof is a straight horizontal line across the full width, only the front face, no corner, no side face, not isometric, few LARGE simple windows with warm yellow light, 3 tones per colour, thick dark plum outline, retro game sprite, dusk"
A.update({
'towar':("Front facade of a tall office building, bronze and dark red granite, zigzag columns of bay windows, flat top, tall glass lobby at the bottom"+F,76,208),
'towbr':("Front facade of a tall modern office building, periwinkle blue glass grid in a white concrete frame, flat top, glass lobby at the bottom"+F,76,208),
'slaar':("Front facade of a very tall narrow office building, teal glass panels between pale steel columns, flat top, glass lobby at the bottom"+F,60,280),
'slabr':("Front facade of a very tall narrow stone office building, dusty rose granite with vertical window strips, flat top, arched stone lobby"+F,60,280),
'dgater':("Chinatown dragon gate sprite: two very thick green and red stone pillars holding up a green curved tile roof with gold dragons and a red panel, completely empty transparent opening between the pillars, isolated object, flat front view, 3 tones per colour, thick dark plum outline, retro game sprite",112,240),
'arrow':("Bronze and white San Francisco art deco monument tower, broad flat slab body, slanted pointed roof, gold diagonal lattice over cream stone, winged golden statue on top"+F,112,288),
})
A.update({'crabsign':("Giant red crab restaurant rooftop sign, front view, two big raised claws, round body, googly eyes"+M,56,44),'ptree':("Small round leafy city park tree, thick round green crown, short trunk"+V,36,44),'rocks':("Rocky island shoreline cliff, dark plum and mauve rocks, tufts of grass, wide"+M,128,40)})
A.update({'armory':("Red brick army armory drill hall building, flat front view elevation, two square corner turrets with battlements, big arched iron gate in the middle, flag on top, narrow windows"+M,112,96)})
A.update({'subst':("Electrical substation yard, front view: two big grey green transformers with white ceramic insulator stacks, steel gantry above, chain link fence, yellow lightning warning sign"+M,96,68),'hydrant':("Red fire hydrant, front view, short and stout, side caps, domed top"+V,24,32)})
B="Side-scrolling fighting game background, detailed 16-bit pixel art, chunky flat shapes, few colours, flat side view. San Francisco at blue hour just after sunset. Sky fades from deep violet at the top through lavender and rose to a pale peach glow on the horizon, long soft clouds. "
E=" Deep plum outlines and plum shadows, warm peach lit windows, banks of pale lilac fog between the layers. No people, no creatures, no text."
Q={
'hills':B+"Far away across a teal bay: misty violet Marin hills with the red-orange Golden Gate Bridge standing out of the fog. Middle distance: steep city hills covered in rows of pastel houses, with the Transamerica Pyramid, Coit Tower, Salesforce Tower and Sutro Tower in hazy mauve. Bottom: a row of closer Victorian painted lady houses with bay windows and gables in deep plum shadow."+E,
'bay':B+"Far away: misty violet hills and the red-orange Golden Gate Bridge standing out of the fog. Middle distance: the wide open teal San Francisco Bay with Alcatraz island and its lighthouse, sailing boats, a far shore. Bottom: a waterfront row of wooden pier sheds, pilings, ship masts, cranes and palm trees in deep plum shadow."+E,
'fin':B+"Far away misty violet hills. Middle distance: a dense wall of tall hazy mauve downtown skyscrapers, the Transamerica Pyramid, 555 California, Salesforce Tower with a glowing crown, lit windows. Bottom: closer dark stone office towers, arched bank lobbies and fire escapes in deep plum shadow."+E,
'china':B+"Far away misty violet hills. Middle distance: hillside of San Francisco Chinatown, stepped brick buildings with green curved tiled roofs, pagoda towers, the Transamerica Pyramid behind in haze. Bottom: closer Chinatown shop buildings with balconies, curved eaves, strings of glowing red paper lanterns in deep plum shadow."+E,
}
# the first Chinatown came out in perspective; this wording did not
Q['china']="Side-scrolling fighting game background, detailed 16-bit pixel art, chunky flat shapes, few colours, strictly flat side view elevation, no perspective, no vanishing point. San Francisco at blue hour just after sunset. Sky fades from deep violet through lavender and rose to a pale peach glow on the horizon, long soft clouds. Far away misty violet hills. Middle distance: hazy mauve hillside of small Chinatown buildings with curved roofs, two pagoda towers and the Transamerica Pyramid. Bottom third: a long straight continuous row of low Chinatown shops of equal height seen straight from the front, dark plum brick, green curved tile roof edges, balconies, warm lit windows, strings of small red paper lanterns, from the left edge to the right edge. Banks of pale lilac fog between the layers. No people, no creatures, no text, no signs."
if __name__=='__main__':
    w=sys.argv[1] if len(sys.argv)>1 else ''
    if w=='sprites':sprites(A)
    elif w=='paintings':paintings({'sf-'+k:v for k,v in Q.items()})
    elif w=='layers':
        for n in ('hills','bay','fin','china'):layers(n)
    else:print(__doc__,len(A),'sprites',len(Q),'paintings')
