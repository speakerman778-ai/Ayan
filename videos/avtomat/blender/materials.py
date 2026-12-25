"""Процедурные материалы: цвет, шероховатость, рельеф и грязь в щелях у каждого свои."""
import bpy

_M = {}


class NT:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name)
        s.m.use_nodes = True
        s.t = s.m.node_tree
        s.p = s.t.nodes['Principled BSDF']
        s.out = s.t.nodes['Material Output']

    def n(s, kind, **k):
        q = s.t.nodes.new('ShaderNode' + kind)
        for a, b in k.items():
            if a.startswith('i_'): q.inputs[a[2:].replace('_', ' ')].default_value = b
            else: setattr(q, a, b)
        return q

    def l(s, a, b): s.t.links.new(a, b); return s

    def coord(s, scale=(1, 1, 1), uv=False, per=True):
        c = s.n('TexCoord'); m = s.n('Mapping'); m.inputs['Scale'].default_value = scale
        s.l(c.outputs['UV' if uv else 'Object'], m.inputs['Vector'])
        if per:   # у каждой копии рисунок свой
            o = s.n('ObjectInfo'); q = s.n('Math', operation='MULTIPLY'); q.inputs[1].default_value = 37
            s.l(o.outputs['Random'], q.inputs[0]); s.l(q.outputs[0], m.inputs['Location'])
        return m.outputs[0]

    def noise(s, vec, scale, detail=5, rough=.55, dist=0):
        q = s.n('TexNoise', i_Scale=scale, i_Detail=detail, i_Roughness=rough, i_Distortion=dist)
        s.l(vec, q.inputs['Vector'])
        return q.outputs[0]

    def ramp(s, f, stops, interp='LINEAR'):
        q = s.n('ValToRGB'); e = q.color_ramp; e.interpolation = interp
        while len(e.elements) < len(stops): e.elements.new(.5)
        for el, (p, c) in zip(e.elements, stops):
            el.position = p; el.color = (c, c, c, 1) if not isinstance(c, tuple) else (*c[:3], 1)
        s.l(f, q.inputs[0])
        return q.outputs[0]

    def mix(s, f, a, b, mode='MIX'):
        q = s.n('Mix', data_type='RGBA', blend_type=mode)
        for v, i in ((f, 0), (a, 6), (b, 7)):
            if isinstance(v, bpy.types.NodeSocket): s.l(v, q.inputs[i])
            else: q.inputs[i].default_value = v if i == 0 else (*v[:3], 1)
        return q.outputs[2]

    def math(s, op, a, b=0.):
        q = s.n('Math', operation=op)
        for v, i in ((a, 0), (b, 1)):
            if isinstance(v, bpy.types.NodeSocket): s.l(v, q.inputs[i])
            else: q.inputs[i].default_value = v
        return q.outputs[0]

    def bump(s, h, strength, dist, prev=None):
        q = s.n('Bump', i_Strength=strength, i_Distance=dist)
        s.l(h, q.inputs['Height'])
        if prev: s.l(prev, q.inputs['Normal'])
        return q.outputs[0]

    def dirt(s, color, amount, dist=.12, tone=(.10, .06, .035)):
        """затемнение в щелях по Ambient Occlusion, рваное по шуму"""
        ao = s.n('AmbientOcclusion', samples=4); ao.inputs['Distance'].default_value = dist
        k = s.ramp(ao.outputs['AO'], [(.35, 1.), (.92, 0.)])
        return s.mix(s.math('MULTIPLY', k, amount), color, tone)

    def set(s, **k):
        for a, v in k.items():
            i = s.p.inputs[a.replace('_', ' ')]
            if isinstance(v, bpy.types.NodeSocket): s.l(v, i)
            else: i.default_value = (*v[:3], 1) if isinstance(v, tuple) and len(i.default_value) == 4 else v
        return s


def hx(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x < .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


def pbr(name, a, b, scale=4, rough=(.3, .5), bump=.15, fine=120, metal=0, coat=0, dirt=.6, dist=.12, stretch=(1, 1, 1), **kw):
    """общая основа: два оттенка по шуму, пятна шероховатости, мелкий рельеф, грязь в щелях"""
    t = NT(name); v = t.coord(stretch)
    n1, n2, n3 = t.noise(v, scale), t.noise(v, scale * 5.3, 6, .65), t.noise(v, fine, 3)
    c = t.mix(t.ramp(n1, [(.35, 0.), (.68, 1.)]), hx(a), hx(b))
    c = t.dirt(c, dirt, dist)
    r = t.n('MapRange'); r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = .32, .7
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = rough
    t.l(n2, r.inputs[0])
    t.set(Base_Color=c, Roughness=r.outputs[0], Metallic=metal, Coat_Weight=coat, Coat_Roughness=.06, Normal=t.bump(n3, bump, .002, t.bump(n2, bump * .5, .006)), **kw)
    return t


def _floor():
    """полированный мрамор: у каждой плитки свой узор и поворот, прожилки, разводы от швабры"""
    t = NT('Marble_Tiles'); g = t.n('NewGeometry'); c = t.n('TexCoord'); m = t.n('Mapping')
    t.l(c.outputs['Object'], m.inputs['Vector']); r = t.n('Combine' + 'XYZ')
    for i, k in enumerate((61, 23, 9)): t.l(t.math('MULTIPLY', g.outputs['Random Per Island'], k), r.inputs[i])
    t.l(r.outputs[0], m.inputs['Location']); v = m.outputs[0]
    n = t.noise(v, 1.5, 9, .62, 1.4); w = t.noise(v, 3.1, 8, .6, 2.2)
    vein = t.ramp(w, [(.46, 0.), (.495, 1.), (.53, 0.)])
    k = t.ramp(g.outputs['Random Per Island'], [(0, hx('#e2c8a0')), (.5, hx('#d3b185')), (1, hx('#ecd9b8'))])
    col = t.mix(t.ramp(n, [(.3, 0.), (.75, 1.)]), k, hx('#d9bb8d'))
    col = t.mix(t.math('MULTIPLY', vein, .38), col, hx('#7a4f2e'))
    col = t.dirt(col, .75, .05)
    o = t.coord((1, 1, 1), per=False); smear = t.noise(o, .8, 6, .6, .8); mop = t.noise(o, 9, 4, .7, 1.2)
    rg = t.math('ADD', t.ramp(smear, [(.38, .025), (.72, .13)]), t.ramp(mop, [(.45, 0.), (.8, .05)]))
    t.set(Base_Color=col, Roughness=rg, Coat_Weight=.35, Coat_Roughness=.03, Normal=t.bump(t.noise(o, 2.2, 3), .035, .02)); return t


def _wood(name, a, b, c):
    t = NT(name); v = t.coord((1, 9, 9)); g = t.noise(v, 2.2, 8, .6, 1.3); f = t.noise(t.coord((3, 70, 70)), 3, 4)
    col = t.ramp(g, [(.3, hx(a)), (.5, hx(b)), (.7, hx(c))]); col = t.mix(t.ramp(f, [(.5, 0.), (.7, .55)]), col, hx(a)); col = t.dirt(col, .7, .08)
    t.set(Base_Color=col, Roughness=t.ramp(f, [(.3, .30), (.7, .52)]), Coat_Weight=.25, Coat_Roughness=.18, Normal=t.bump(f, .22, .0015, t.bump(g, .12, .003))); return t


def _brushed(name, a, b, rough=(.16, .34), st=(1, 1, 60)):
    t = NT(name); v = t.coord(st); s = t.noise(v, 6, 4, .7); p = t.noise(t.coord(), 3.5, 7, .65); col = t.mix(t.ramp(p, [(.35, 0.), (.7, 1.)]), hx(a), hx(b)); col = t.dirt(col, .65, .06, (.05, .03, .02))
    r = t.math('ADD', t.ramp(p, [(.3, rough[0]), (.75, rough[1])]), t.math('MULTIPLY', s, .06)); t.set(Base_Color=col, Metallic=1., Roughness=r, Normal=t.bump(s, .05, .0008)); return t


def _glass(name, tint, smudge=.12, refl=1.):
    """витринное стекло: прозрачное, с отражением по Френелю и следами пальцев"""
    t = NT(name); tr = t.n('BsdfTransparent'); tr.inputs[0].default_value = (*hx(tint), 1); gl = t.n('BsdfGlossy'); f = t.n('Fresnel'); f.inputs[0].default_value = 1.5; o = t.coord()
    p = t.ramp(t.noise(o, 5, 7, .7, .6), [(.52, 0.), (.75, 1.)]); t.l(t.math('ADD', .015, t.math('MULTIPLY', p, .22)), gl.inputs['Roughness'])
    k = t.math('ADD', t.math('MULTIPLY', f.outputs[0], refl), t.math('MULTIPLY', p, smudge * .22)); mx = t.n('MixShader'); t.l(k, mx.inputs[0]); t.l(tr.outputs[0], mx.inputs[1]); t.l(gl.outputs[0], mx.inputs[2]); t.l(mx.outputs[0], t.out.inputs[0]); return t


def _glow(name, col, power, base=None):
    """светящийся пластик или лампа: ярче в середине, с лёгкой пылью"""
    t = NT(name); d = t.ramp(t.noise(t.coord(), 14, 6, .7), [(.3, .72), (.65, 1.)]); t.set(Base_Color=hx(base or col), Roughness=.35, Emission_Color=t.mix(1., d, hx(col), 'MULTIPLY'), Emission_Strength=power); return t


def _back():
    """задняя стенка автомата: лучи и звёзды"""
    t = NT('Machine_Backdrop'); c = t.coord((1, 1, 1), uv=True, per=False); s = t.n('SeparateXYZ'); t.l(c, s.inputs[0]); x = t.math('SUBTRACT', s.outputs[0], .5); y = t.math('SUBTRACT', s.outputs[1], .45)
    a = t.math('ARCTAN2', y, x); ray = t.math('GREATER_THAN', t.math('SINE', t.math('MULTIPLY', a, 18.)), 0.); d = t.math('SQRT', t.math('ADD', t.math('MULTIPLY', x, x), t.math('MULTIPLY', y, y)))
    g = t.ramp(d, [(0, hx('#ffd98a')), (.3, hx('#f4788c')), (.62, hx('#7a2470'))]); col = t.mix(t.math('MULTIPLY', ray, .22), g, hx('#fff1cc')); vo = t.n('TexVoronoi', i_Scale=11.); t.l(c, vo.inputs['Vector']); st = t.math('LESS_THAN', vo.outputs['Distance'], .16)
    col = t.mix(t.math('MULTIPLY', st, .75), col, hx('#fff6da')); col = t.dirt(col, .55, .10, (.12, .02, .06)); t.set(Base_Color=col, Roughness=t.ramp(t.noise(c, 9), [(.3, .3), (.7, .55)]), Emission_Color=col, Emission_Strength=.35, Normal=t.bump(t.noise(c, 160, 2), .06, .001)); return t


def _leaf(name, a, b):
    t = NT(name); c = t.coord((1, 1, 1), uv=True, per=False); s = t.n('SeparateXYZ'); t.l(c, s.inputs[0]); rn = t.n('NewGeometry').outputs['Random Per Island']; mid = t.math('ABSOLUTE', t.math('SUBTRACT', s.outputs[0], .5)); w = t.math('SINE', t.math('MULTIPLY', t.math('SUBTRACT', s.outputs[1], t.math('MULTIPLY', mid, .55)), 75.))
    col = t.mix(rn, hx(a), hx(b)); col = t.mix(t.ramp(w, [(.86, 0.), (1., .30)]), col, hx('#a9c46a')); col = t.mix(t.ramp(mid, [(.0, .75), (.035, 0.)]), col, hx('#b9cf7e')); col = t.mix(t.ramp(t.noise(c, 6), [(.62, 0.), (.8, .5)]), col, hx('#6a5a22')); col = t.dirt(col, .4, .06)
    t.set(Base_Color=col, Roughness=t.ramp(t.noise(c, 12), [(.3, .28), (.7, .5)]), Subsurface_Weight=.12, Subsurface_Scale=.02, Normal=t.bump(w, .25, .002)); return t


def _fur(name):
    """ворс: основа чуть темнее кончиков, у каждого волоска свой оттенок"""
    m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; T.nodes.clear(); N = T.nodes.new; o = N('ShaderNodeOutputMaterial'); h = N('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'; at = N('ShaderNodeAttribute'); at.attribute_name = 'tone'; T.links.new(at.outputs['Color'], h.inputs['Color'])
    h.inputs['Roughness'].default_value = .55; h.inputs['Radial Roughness'].default_value = .75; T.links.new(h.outputs[0], o.inputs[0]); return m


def _paper(name, col, ink):
    t = NT(name); c = t.coord((1, 1, 1), uv=True, per=False); br = t.n('TexBrick', i_Scale=6., offset=.37); t.l(c, br.inputs['Vector']); br.inputs['Color1'].default_value = br.inputs['Color2'].default_value = (*hx(ink), 1); br.inputs['Mortar'].default_value = (*hx(col), 1); br.inputs['Mortar Size'].default_value = .035
    n = t.noise(c, 5); col2 = t.mix(.35, hx(col), br.outputs[0]); t.set(Base_Color=t.dirt(t.mix(t.ramp(n, [(.5, 0.), (.8, .3)]), col2, hx('#b99a6a')), .5, .05), Roughness=t.ramp(n, [(.3, .55), (.7, .8)]), Normal=t.bump(n, .2, .004)); return t


R = {
    'floor': _floor,
    'grout': lambda: pbr('Grout', '#6d5540', '#8d7358', 12, (.7, .92), .5, 90, dirt=.5),
    'plaster': lambda: pbr('Plaster_Cream', '#efd9b4', '#e3c597', 1.6, (.55, .8), .25, 60, dirt=.75, dist=.25),
    'plaster2': lambda: pbr('Plaster_Terracotta', '#c98a63', '#b97752', 1.6, (.55, .8), .25, 60, dirt=.75, dist=.25),
    'stone': lambda: pbr('Travertine', '#d9bd92', '#b8946a', 3.5, (.28, .55), .35, 45, dirt=.8, dist=.15, stretch=(1, 1, 4)),
    'walnut_stone': lambda: pbr('Marble_Emperador', '#4a2818', '#6e4229', 5, (.05, .18), .05, 60, coat=.3, dirt=.5, dist=.03),
    'oak': lambda: _wood('Oak', '#6b3d1e', '#a5683a', '#c98f55'),
    'walnut': lambda: _wood('Walnut', '#2c160c', '#51301c', '#70462a'),
    'brass': lambda: _brushed('Brass_Aged', '#d9a14a', '#a8702c'),
    'steel': lambda: _brushed('Steel_Brushed', '#c9ced6', '#9299a4'),
    'chrome': lambda: _brushed('Chrome', '#eef2f6', '#c6ccd6', (.03, .13), (1, 1, 1)),
    'iron': lambda: pbr('Black_Iron', '#23211f', '#3a332c', 6, (.35, .6), .3, 80, metal=.85, dirt=.5),
    'rubber': lambda: pbr('Rubber', '#121113', '#1f1d20', 9, (.55, .8), .35, 150, dirt=.3),
    'plastic': lambda: pbr('Black_Plastic', '#17151b', '#26232c', 7, (.28, .48), .15, 220, dirt=.4),
    'cream': lambda: pbr('Cream_Plastic', '#f6ead0', '#e8d5ae', 5, (.25, .42), .1, 200, dirt=.65, dist=.05),
    'red': lambda: pbr('Red_Lacquer', '#c21a2e', '#a01224', 2.5, (.22, .40), .06, 160, coat=.9, dirt=.75, dist=.07),
    'red_dark': lambda: pbr('Red_Lacquer_Dark', '#7d0f20', '#5e0a18', 2.5, (.25, .45), .08, 160, coat=.7, dirt=.7, dist=.07),
    'velvet': lambda: pbr('Velvet_Red', '#8c1526', '#6a0e1b', 14, (.75, .95), .6, 260, dirt=.4, Sheen_Weight=.8, Sheen_Roughness=.35),
    'carpet': lambda: pbr('Carpet_Coral', '#c4574f', '#a83f42', 7, (.85, 1.), .9, 320, dirt=.6, Sheen_Weight=.4),
    'soil': lambda: pbr('Soil', '#2b1a10', '#4a3020', 22, (.8, 1.), 1., 60, dirt=.5),
    'bark': lambda: pbr('Bark', '#5b4a30', '#86704a', 14, (.65, .9), .8, 60, dirt=.6, stretch=(1, 1, .3)),
    'leaf': lambda: _leaf('Leaf_Ficus', '#1d4a1c', '#3f7a2c'), 'leaf2': lambda: _leaf('Leaf_Ivy', '#2f6a2a', '#6a9a3c'),
    'glass': lambda: _glass('Shop_Glass', '#f2f8f4'), 'glass_m': lambda: _glass('Machine_Glass', '#fbfdff', .05, .6), 'amber': lambda: _glass('Amber_Acrylic', '#ffbe62', .5),
    'backdrop': _back, 'fur': lambda: _fur('Plush_Fur'),
    'paper': lambda: _paper('Poster_Paper', '#f5e8c8', '#a8322a'), 'note': lambda: _paper('Banknote_Paper', '#a9c3d8', '#41627f'), 'card': lambda: pbr('Cardboard', '#b98a55', '#a37643', 8, (.7, .9), .4, 90, dirt=.6, dist=.05),
    'popcorn': lambda: pbr('Popcorn', '#fff0c4', '#f0cc78', 30, (.6, .85), .8, 90, dirt=.6, dist=.02),
    'eye': lambda: pbr('Glass_Eye', '#0a0706', '#1a0f0a', 9, (.03, .08), .02, 60, coat=1., dirt=.2),
    'felt': lambda: pbr('Nose_Felt', '#3a1c14', '#552a1e', 20, (.8, .95), .6, 300, dirt=.4),
    'g_warm': lambda: _glow('Lamp_Warm', '#ffb765', 9.), 'g_globe': lambda: _glow('Globe_Opal', '#ffb866', 3.0), 'g_strip': lambda: _glow('LED_Strip', '#ffb060', 3.2), 'g_spot': lambda: _glow('Downlight', '#ffd9a8', 22.), 'g_bulb': lambda: _glow('Garland_Bulb', '#ffb24d', 26.),
    'g_sign': lambda: _glow('Sign_Ivory', '#ffe2ae', .85), 'g_yellow': lambda: _glow('Sign_Yellow', '#ff9410', .75), 'g_green': lambda: _glow('Button_Green', '#12c44a', .9), 'g_red': lambda: _glow('Lamp_Red', '#ff2614', 1.6), 'g_pink': lambda: _glow('Neon_Pink', '#ff4a86', 7.), 'g_cool': lambda: _glow('Machine_White', '#fff1dc', 5.),
}
for _i, (_a, _b) in enumerate([('#c8402f', '#a52f24'), ('#e0a52c', '#c98a1c'), ('#2f6f9a', '#23567c'), ('#efe0bd', '#dcc592'), ('#3f7a48', '#2f6238'), ('#d3713a', '#b85a28'), ('#6e4a8c', '#573972'), ('#d98a98', '#c4707f')]):
    R[f'p{_i}'] = (lambda a=_a, b=_b, i=_i: pbr(f'Product_{i}', a, b, 6, (.28, .6), .15, 140, dirt=.6, dist=.05))
    R[f's{_i}'] = (lambda a=_a, b=_b, i=_i: pbr(f'Signboard_{i}', a, b, 2.2, (.3, .5), .12, 120, coat=.3, dirt=.7, dist=.10))
    R[f'c{_i}'] = (lambda a=_a, b=_b, i=_i: pbr(f'Canvas_{i}', a, b, 10, (.75, .95), .55, 260, dirt=.6, dist=.15))


def MAT(k):
    if k not in _M:
        v = R[k](); _M[k] = v.m if isinstance(v, NT) else v
    return _M[k]
