"""Build a reusable Unreal level using only engine primitives and original geometry."""
import math
import random
import unreal as u

V = u.Vector
R = u.Rotator
ASSETS = u.EditorAssetLibrary
MAT = u.MaterialEditingLibrary
actors = u.get_editor_subsystem(u.EditorActorSubsystem)
level = u.get_editor_subsystem(u.LevelEditorSubsystem)
LEVEL = '/Game/Ossuary'
meshes = {}
materials = {}


def material(name, rgb, glow=False):
    path = '/Game/Metal/' + name
    if ASSETS.does_asset_exist(path):
        return u.load_asset(path)
    base = '/Engine/EngineMaterials/EmissiveMeshMaterial' if glow else '/Engine/BasicShapes/BasicShapeMaterial'
    parent = u.load_asset(base)
    asset = u.AssetToolsHelpers.get_asset_tools().create_asset(
        name, '/Game/Metal', u.MaterialInstanceConstant, u.MaterialInstanceConstantFactoryNew())
    MAT.set_material_instance_parent(asset, parent)
    params = MAT.get_vector_parameter_names(parent)
    MAT.set_material_instance_vector_parameter_value(asset, params[0], u.LinearColor(*rgb, 1))
    MAT.update_material_instance(asset)
    ASSETS.save_loaded_asset(asset)
    return asset


def spawn(cls, xyz, rot=(0,0,0), label=''):
    obj = actors.spawn_actor_from_class(cls, V(*xyz), R(*rot))
    if label:
        obj.set_actor_label(label)
        obj.set_editor_property('tags', [label])
    return obj


def part(shape, xyz, dims, color, rot=(0,0,0), parent=None, label=''):
    obj = spawn(u.StaticMeshActor, xyz, rot, label)
    mesh = obj.static_mesh_component
    mesh.set_mobility(u.ComponentMobility.MOVABLE)
    mesh.set_static_mesh(meshes[shape])
    mesh.set_material(0, materials[color])
    mesh.set_collision_enabled(u.CollisionEnabled.NO_COLLISION)
    mesh.set_cast_shadow(max(dims)>35 and dims[2]>18)
    obj.set_actor_scale3d(V(*(a/100 for a in dims)))
    if parent:
        rule = u.AttachmentRule.KEEP_RELATIVE
        obj.attach_to_actor(parent, 'None', rule, rule, rule, False)
    return obj


def root(pos, name, rot=(0,0,0)):
    # The transparent hierarchy is represented by a movable scene root.
    obj = spawn(u.StaticMeshActor, pos, rot, name)
    obj.root_component.set_mobility(u.ComponentMobility.MOVABLE)
    return obj


def ring(parent, radius, width, color, count=48):
    for i in range(count):
        a = math.tau*i/count
        part('Cube',(radius*math.cos(a), radius*math.sin(a), 0),
             (width,6.32*radius/count,2),color,(0,0,math.degrees(a)),parent)


def wizard(name, x, cloth, rune):
    base = root((x,0,90),name,(0,0,180 if x>0 else 0))
    def add(shape,p,d,c,r=(0,0,0)):
        part(shape,p,d,c,r,base)
    add('Cone',(0,0,15),(98,98,212),'iron')
    add('Cone',(0,0,36),(90,90,181),cloth)
    add('Cylinder',(0,0,-64),(84,84,5),'gold')
    add('Cylinder',(0,0,3),(54,54,12),'gold')
    add('Sphere',(0,0,34),(70,96,40),'iron')
    add('Cone',(-6,0,77),(77,77,88),cloth,(0,14,0))
    add('Sphere',(18,0,62),(34,44,48),'iron')
    add('Cube',(-37,0,32),(9,18,18),rune,(45,0,0))
    for s in (-1,1):
        add('Sphere',(34,8*s,66),(5,9,5),rune)
        add('Sphere',(9,36*s,20),(25,25,56),cloth,(0,25,0))
        add('Sphere',(20,37*s,-4),(19,18,18),'gold')
        add('Cone',(0,37*s,58),(16,16,50),'gold',(-s*24,0,0))
        add('Cube',(-31,16*s,-9),(6,5,94),'gold',(s*12,-12,0))
        add('Cone',(21,43+s*15,105),(12,12,48),'gold',(-s*19,0,0))
    add('Cylinder',(21,43,10),(6,6,186),'gold')
    add('Cube',(21,43,110),(19,25,25),rune,(45,0,0))


def build():
    if ASSETS.does_asset_exist(LEVEL):
        return
    if not level.new_level(LEVEL):
        raise RuntimeError('Cannot create Ossuary')
    for name in ('Cube','Sphere','Cylinder','Cone'):
        meshes[name] = u.load_asset('/Engine/BasicShapes/'+name)
    for name, rgb in {
        'stone':(.085,.105,.145),'tile':(.042,.056,.08),'iron':(.018,.025,.043),
        'gold':(.56,.31,.085),'mantle':(.012,.28,.32),'wine':(.45,.019,.034),
        'jade':(.08,2.3,1.9),'red':(4,.075,.015),'flame':(8,2,.17)
    }.items():
        materials[name] = material('M_'+name,rgb,name in ('jade','red','flame'))

    moon=spawn(u.DirectionalLight, (0,0,800), (0,-53,32))
    light=moon.get_component_by_class(u.DirectionalLightComponent)
    light.set_mobility(u.ComponentMobility.MOVABLE)
    light.set_intensity(1.6)
    light.set_light_color(u.LinearColor(.54,.72,1,1))
    fog=spawn(u.ExponentialHeightFog,(0,0,0)).get_component_by_class(u.ExponentialHeightFogComponent)
    fog.set_fog_density(.042)
    fog.set_fog_inscattering_color(u.LinearColor(.039,.078,.14,1))
    fog.set_start_distance(1150)

    part('Cylinder',(0,0,-95),(1820,1820,186),'stone')
    part('Cube',(0,0,0),(199,1780,6),'iron')
    for s in (-1,1):
        part('Cube',(100*s,0,5),(6,1790,4),'gold')
        part('Cube',(91*s,0,5),(2,1790,2),'jade')
    for i in range(-4,5):
        part('Cube',(0,182*i,6),(48,48,6),'gold',(0,0,45))
        part('Cube',(0,182*i,10),(32,32,6),'iron',(0,0,45))
    for radius in (300,600,875,898):
        ring(root((0,0,0),'Circle'+str(radius)),radius,4,'gold' if radius>850 else 'iron',64)
    for i in range(32):
        a=math.tau*i/32
        part('Cube',(510*math.cos(a),510*math.sin(a),0),(704,4,2),'iron',(0,0,math.degrees(a)))
        part('Cube',(850*math.cos(a),850*math.sin(a),3),(22,22,4),'gold',(0,0,math.degrees(a)+45))
    rng=random.Random(572)
    for i in range(20):
        a=math.tau*i/20
        def pos(x,y,z):
            return ((1410+x)*math.cos(a)-y*math.sin(a),(1410+x)*math.sin(a)+y*math.cos(a),z)
        def stone(p,d,c='stone',tilt=0,shape='Cube'):
            part(shape,pos(*p),d,c,(tilt,0,math.degrees(a)))
        h=rng.uniform(540,860)
        stone((0,0,h/2-200),(174,116,h+400))
        for s in (-1,1):
            stone((-90,s*56,240),(42,42,780),'iron',0,'Cylinder')
            stone((0,s*140,565),(135,64,394),'stone',-s*38)
            stone((0,s*56,h+64),(60,60,224),'iron',0,'Cone')
        for z in (85,401,h-16):
            stone((0,0,z),(210,156,29),'gold')
        stone((-96,0,296),(8,12,152),'gold')
        stone((-96,0,332),(8,64,12),'gold')
        if i%2==0:
            stone((-330,0,25),(82,82,180),'iron',0,'Cylinder')
            stone((-330,0,116),(112,112,26),'gold',0,'Cylinder')
            stone((-330,0,174),(56,56,116),'flame',0,'Cone')
            fire=spawn(u.PointLight,pos(-376,0,210)).get_component_by_class(u.PointLightComponent)
            fire.set_mobility(u.ComponentMobility.MOVABLE)
            fire.set_light_color(u.LinearColor(1,.22,.035,1))
            fire.set_intensity(27)
            fire.set_attenuation_radius(748)
            fire.set_cast_shadows(False)
        for j in range(4):
            stone((rng.uniform(280,1100),rng.uniform(-350,350),-220),
                  (204,154,rng.uniform(1210,2680)),'iron',rng.uniform(-14,14))
    for shape,z,dims,col in [('Cylinder',384,(216,216,278),'gold'),('Sphere',504,(216,216,182),'gold'),
                             ('Cylinder',254,(284,284,32),'gold'),('Sphere',218,(72,72,92),'iron'),
                             ('Cylinder',750,(19,19,430),'iron')]:
        part(shape,(1340,214,z),dims,col)
    wizard('Nerin',-600,'mantle','jade')
    wizard('Doran',600,'wine','red')
    ring(root((600,0,5),'Enemy'),66,5,'red',32)
    ring(root((-600,0,5),'Halo'),60,6,'jade',24)
    marker=root((0,0,-200),'Danger')
    ring(marker,160,9,'red')
    for i in range(-3,4):
        part('Cube',(40*i,0,0),(4,2*math.sqrt(160**2-(40*i)**2),2),'red',parent=marker)
    ring(root((0,0,-220),'Countdown'),160,5,'flame')
    spawn(u.CameraActor,(-980,0,322),(0,-16,0),'View')
    spawn(u.PlayerStart,(-600,0,250))
    actors.set_selected_level_actors([])
    level.save_current_level()
    u.log('MAHO LEVEL SAVED')
