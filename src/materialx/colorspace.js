// MaterialX color spaces: conversion of color values to the viewer's rendering space (linear Rec.709 primaries,
// MaterialX "lin_rec709"), and the classification of texture color spaces.

const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];

// linear primaries conversion matrices to lin_rec709 (row-major), with Bradford adaptation where the white differs
const AP1_TO_709 = [ 1.7050509927, -0.6217921207, -0.0832588720,
                    -0.1302564175,  1.1408047366, -0.0105483191,
                    -0.0240033568, -0.1289689760,  1.1529723329];
const AP0_TO_709 = [ 2.5216494298, -1.1368885542, -0.3849175932,
                    -0.2752135512,  1.3697051510, -0.0943924508,
                    -0.0159250101, -0.1478063681,  1.1638058159];
const P3_TO_709  = [ 1.2249401763, -0.2249401763,  0.0,
                    -0.0420569547,  1.0420569547,  0.0,
                    -0.0196375546, -0.0786360456,  1.0982736001];
const ADOBE_TO_709 = [1.3983557440, -0.3983557440, 0.0,
                      0.0,           1.0,          0.0,
                      0.0,          -0.0429289893, 1.0429289893];
const REC2020_TO_709 = [ 1.6604910021, -0.5876411388, -0.0728498633,
                        -0.1245504745,  1.1328998971, -0.0083494226,
                        -0.0181507634, -0.1005788980,  1.1187296614];

function srgbEOTF(c) { return c <= 0.04045 ? c/12.92 : Math.pow((c + 0.055)/1.055, 2.4); }
const gamma = g => c => Math.sign(c)*Math.pow(Math.abs(c), g);
const linear = c => c;

// name -> [transfer function to linear, matrix to lin_rec709]
const SPACES = {
    'lin_rec709':     [linear, ID],
    'g18_rec709':     [gamma(1.8), ID],
    'g22_rec709':     [gamma(2.2), ID],
    'rec709_display': [gamma(2.4), ID],
    'srgb_texture':   [srgbEOTF, ID],
    'srgb_tx':        [srgbEOTF, ID],
    'acescg':         [linear, AP1_TO_709],
    'lin_ap1':        [linear, AP1_TO_709],
    'g18_ap1':        [gamma(1.8), AP1_TO_709],
    'g22_ap1':        [gamma(2.2), AP1_TO_709],
    'aces2065-1':     [linear, AP0_TO_709],
    'lin_ap0':        [linear, AP0_TO_709],
    'lin_displayp3':  [linear, P3_TO_709],
    'srgb_displayp3': [srgbEOTF, P3_TO_709],
    'lin_adobergb':   [linear, ADOBE_TO_709],
    'adobergb':       [gamma(563/256), ADOBE_TO_709],
    'lin_rec2020':    [linear, REC2020_TO_709],
    'g22_rec2020':    [gamma(2.2), REC2020_TO_709],
    'raw':            [linear, ID],
    '':               [linear, ID],
};

export function isKnownColorSpace(name) { return (name || '').toLowerCase() in SPACES; }

// Convert an RGB triple from the given MaterialX color space to lin_rec709
export function toLinRec709(rgb, space)
{
    const s = SPACES[(space || '').toLowerCase()] || SPACES['lin_rec709'];
    const [f, M] = s;
    const c = rgb.map(f);
    return [M[0]*c[0] + M[1]*c[1] + M[2]*c[2],
            M[3]*c[0] + M[4]*c[1] + M[5]*c[2],
            M[6]*c[0] + M[7]*c[1] + M[8]*c[2]];
}

// How a texture in the given color space is decoded by the viewer: 'srgb' (sRGB transfer function, Rec.709
// primaries) or 'linear'. The second value tells whether the conversion is exact.
export function textureEncoding(space)
{
    const s = (space || '').toLowerCase();
    if (s === 'srgb_texture' || s === 'srgb_tx') return ['srgb', true];
    if (s === '' || s === 'lin_rec709' || s === 'raw') return ['linear', true];
    if (s === 'srgb_displayp3' || s === 'g22_rec709' || s === 'g22_ap1' || s === 'adobergb' || s === 'rec709_display') return ['srgb', false];
    return ['linear', false];
}
