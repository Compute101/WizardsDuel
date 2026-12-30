#!/usr/bin/env python3
"""Pack the parts of the user's portrait generator (from their old game, Moriquende Mardi) into one sheet for
js/portraits.js: sprites/portraits/parts.png and parts.json (name -> [x, y, w, h, dx, dy]: where it is on the
sheet, and where it sits in its own 64 x 64 face or its own small frame).

  python3 tools/pack_portraits.py <path to moriquende-mardi> [--preview out.png]

Only the parts js/portraits.js asks for are taken: that repo is private, this one isn't. Add a part to PARTS to
use it (its file under Elfhome/src/Images/Sprites/portraits, without .png, and its frames if it's a strip)."""
import json
import os
import sys
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'sprites', 'portraits')
# name: file, or (file, frames down the strip)
PARTS = {
    # heads
    'male': 'FaceMale',
    'female': 'FaceFemale',
    'manly': 'FaceManly',
    'big': 'FaceBig',
    'femaleBig': 'FaceFemaleBig',
    'obese': 'FaceObese',
    'dwarf': 'FaceDwarf',
    'dwarfBig': 'FaceDwarfBig',
    'dwarfObese': 'FaceDwarfObese',
    # ears: whole, notched, gone
    'ear1': ('Ears/Ears1', 3),
    'ear2': ('Ears/Ears2', 3),
    'elf1': ('Ears/ElfEars1', 3),
    'elf2': ('Ears/ElfEars2', 3),
    'elf3': ('Ears/ElfEars3', 3),
    'elf4': ('Ears/ElfEars4', 3),
    'elf5': ('Ears/ElfEars5', 3),
    'orc1': ('Ears/OrcEars1', 3),
    'orc2': ('Ears/OrcEars2', 3),
    # horns: whole, broken
    **{f'horn{i}': (f'Horns/Horn{i}', 2) for i in range(1, 6)},
    'ring1': 'Ears/EarRings1',
    'ring2': 'Ears/EarRings2',
    'ring3': 'Ears/EarRings3',
    'ring4': 'Ears/EarRings4',
    'ring5': 'Ears/EarRings5',
    # eyes
    **{f'eye{i}': (f'Eyes/Eye{i}', 3) for i in range(1, 7)},
    'eyeKohl': ('Eyes/EyeKohl', 3),
    'eyeRound': ('Eyes/EyeRound', 3),
    **{f'brow{i}': (f'Eyes/Eyebrow{i}', 4) for i in range(1, 5)},
    'crow1': 'Eyes/CrowsFeet1',
    'crow2': 'Eyes/CrowsFeet2',
    'crow3': 'Eyes/CrowsFeet3',
    'tired': 'Eyes/TiredEyes',
    'foreheadLines': 'Forehead/ForeheadLines',
    # noses, mouths, chins, cheeks
    **{f'nose{i}': f'Noses/Nose{i}' for i in range(1, 11)},
    'noseBroken': 'Noses/NoseBroken',
    'orcNose1': 'Noses/OrcNose1',
    'orcNose2': 'Noses/OrcNose2',
    'apex1': 'Noses/NoseApex1',
    'apex2': 'Noses/NoseApex2',
    'apex3': 'Noses/NoseApex3',
    'apex4': 'Noses/NoseApex4',
    **{f'mouth{i}': (f'Mouths/Mouth{i}', 5) for i in range(1, 5)},
    'orcMouth1': ('Mouths/OrcMouth1', 5),
    'orcMouth2': ('Mouths/OrcMouth2', 5),
    'orcMouthF1': ('Mouths/OrcMouthFemale', 5),
    'orcMouthF2': ('Mouths/OrcMouthFemale2', 5),
    **{f'mouthLines{i}': f'Mouths/MouthLines{i}' for i in range(1, 5)},
    'cheek1': 'Mouths/Cheekbones',
    'cheek2': 'Mouths/Cheekbones2',
    **{f'chin{i}': f'Chins/Chin{i}' for i in range(1, 5)},
    # beards and moustaches
    'beard': 'FacialHair/BeardNormal',
    'beardCheek': 'FacialHair/BeardNormalCheek',
    'beardLong': 'FacialHair/BeardLong',
    'beardCheekLong': 'FacialHair/BeardCheekLong',
    'beardBig': 'FacialHair/BeardBig',
    'beardBigCheek': 'FacialHair/BeardBigCheek',
    'beardBigLong': 'FacialHair/BeardBigLong',
    'beardBigCheekLong': 'FacialHair/BeardBigCheekLong',
    'beardManly': 'FacialHair/BeardManly1',
    'beardChin': 'FacialHair/BeardChin',
    'beardGoatee': 'FacialHair/BeardGoatee',
    'beardWavey': 'FacialHair/BeardWavey',
    'beardWaveyLong': 'FacialHair/BeardWaveyLong',
    'sideburns': 'FacialHair/BeardSideburns',
    'tacheHandlebar': 'FacialHair/HandlebarMustache',
    'tacheHandlebarLong': 'FacialHair/HandlebarMustacheLong',
    'tacheBroom': 'FacialHair/MustacheBroom',
    'tacheLarge': 'FacialHair/MustacheLarge',
    'tachePencil': 'FacialHair/MustachePencil',
    'tache1': 'FacialHair/MustacheStyled1',
    'tache2': 'FacialHair/MustacheStyled2',
    'tache3': 'FacialHair/MustacheStyled3',
    'tache4': 'FacialHair/MustacheStyled4',
    # hair
    'dwarfBun': 'Hair/DwarfHairBun',
    'dwarfCropped': 'Hair/DwarfHairCropped',
    'dwarfLongBack': 'Hair/DwarfHairLongBack',
    'dwarfShortBack': 'Hair/DwarfHairShortBack',
    'dwarfSide': 'Hair/DwarfHairSide',
    'afro1': 'Hair/HairAfro1',
    'afro2': 'Hair/HairAfro2',
    'bowl': 'Hair/HairBowl',
    'bun': 'Hair/HairBun',
    'center': 'Hair/HairCenter',
    'centerCurly': 'Hair/HairCenterCurly',
    'cropped': 'Hair/HairCropped',
    'quiff': 'Hair/HairElvenQuiff',
    'halfBald': 'Hair/HairHalfBaldHalfSide',
    'longBack': 'Hair/HairLongBack',
    'longBraidsFront': 'Hair/HairLongBraidsFront',
    'longCenter': 'Hair/HairLongCentre',
    'longCurlyBack': 'Hair/HairLongCurlyBack',
    'longCurlyFront': 'Hair/HairLongCurlyFront',
    'longFront': 'Hair/HairLongFront',
    'longSide': 'Hair/HairLongSide',
    'mohawk': 'Hair/HairMohawk',
    'ponytail': 'Hair/HairPonyTail',
    'ponytailBack': 'Hair/HairPonyTailBack',
    'shortBack': 'Hair/HairShortBack',
    'shortBraidsFront': 'Hair/HairShortBraidsFront',
    'shortCurlyBack': 'Hair/HairShortCurlyBack',
    'shortCurlyFront': 'Hair/HairShortCurlyFront',
    'shoulderBack': 'Hair/HairShoulderBack',
    'shoulderBraidsFront': 'Hair/HairShoulderBraidsFront',
    'shoulderCurlyBack': 'Hair/HairShoulderCurlyBack',
    'shoulderCurlyFront': 'Hair/HairShoulderCurlyFront',
    'side': 'Hair/HairSide',
    'sideBuns': 'Hair/HairSideBuns',
    'sideBunsFront': 'Hair/HairSideBunsFront',
    'sideCurly': 'Hair/HairSideCurly',
    'tonsure': 'Hair/HairTonsure',
    'topknot': 'Hair/HairTopknot',
    'unkempt': 'Hair/HairUnkempt',
    'upDo': 'Hair/HairUpDo',
    # on their heads
    'headscarf': 'Hats/AfricanLadiesTurban',
    'slouch': 'Hats/OrcHat',
    'coif': 'Hats/BaldrickHat',
    'round': 'Hats/BlackadderHat',
    'fur': 'Hats/VikingHat1',
    'cap': 'Hats/VikingHat2',
    'furTail': 'Hats/VikingHat3',
    'stocking': 'Hats/VikingHat4',
    'wool': 'Hats/PercyHat',
    'wideHat': 'Hats/InquisitionHat',
    'plumeHat': 'Hats/InquisitionHat2',
    'kerchief': 'Hats/InquisitionHeadCovering',
    'felt': 'Hats/GermanHat',
    'straw': 'Hats/StrawHat',
    'turban': 'Hats/Turban',
    'softCap': 'Hats/PhyrgianCap',
    'hood': 'Hats/Cloak',
    'hoodDwarf': 'Hats/CloakDwarf',
    'hoodBack': 'Hats/CloakBack',
    'headband': 'Hats/Headband',
    'circlet': 'Hats/ElvenCirclet2',
    'glasses': 'Hats/Glasses',
    'goggles': 'Hats/MachinistGoggles',
    # what life has done to them
    'cheekScar1': 'Scars/Cheekscar',
    'cheekScar2': 'Scars/Cheekscar2',
    'cheekScar3': 'Scars/Cheekscar3',
    'eyeScar1': 'Scars/Eyescar',
    'eyeScar2': 'Scars/Eyescar2',
    'browScar': 'Scars/ForeheadScar1',
    'bruise': 'Scars/Cheekbruisesmall',
}


def main():
    src = os.path.join(sys.argv[1], 'Elfhome', 'src', 'Images', 'Sprites', 'portraits')
    items = []
    for name, f in PARTS.items():
        f, n = f if isinstance(f, tuple) else (f, 1)
        im = Image.open(os.path.join(src, f + '.png')).convert('RGBA')
        h = im.height // n
        for i in range(n):
            fr = im.crop((0, i * h, im.width, (i + 1) * h))
            b = fr.getchannel('A').getbbox()
            if b:
                items.append((name if n == 1 else f'{name}.{i}', fr.crop(b), b[0], b[1]))
    items.sort(key=lambda t: -t[1].height)
    w, x, y, row, at = 512, 0, 0, 0, {}
    for name, im, dx, dy in items:
        if x + im.width > w:
            x, y, row = 0, y + row, 0
        at[name] = [x, y, im.width, im.height, dx, dy]
        x, row = x + im.width, max(row, im.height)
    sheet = Image.new('RGBA', (w, y + row))
    for name, im, _, _ in items:
        sheet.paste(im, tuple(at[name][:2]))
    os.makedirs(OUT, exist_ok=True)
    sheet.save(os.path.join(OUT, 'parts.png'), optimize=True)
    with open(os.path.join(OUT, 'parts.json'), 'w') as fh:
        rows = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(at[k])}' for k in sorted(at))
        fh.write('{\n' + rows + '\n}\n')
    print(len(at), 'parts', sheet.size, os.path.getsize(os.path.join(OUT, 'parts.png')), 'bytes')
    if '--preview' in sys.argv:
        big = Image.new('RGB', sheet.size, (90, 120, 110))
        big.paste(sheet, (0, 0), sheet)
        big.resize((sheet.width * 3, sheet.height * 3), 0).save(sys.argv[sys.argv.index('--preview') + 1])


main()
