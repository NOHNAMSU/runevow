"""Unreal Editor PIE integration for the Mahotsukai training map."""
import math
import traceback
import unreal as u
from trial import Trial

V, R = u.Vector, u.Rotator
editor = u.get_editor_subsystem(u.UnrealEditorSubsystem)
level = u.get_editor_subsystem(u.LevelEditorSubsystem)
game = None


def unreal_key(name):
    key = u.Key()
    key.import_text(name)
    return key


KEYS = {name: unreal_key(name) for name in 'W A S D R T V SpaceBar'.split()}


def locate(world, name):
    return u.GameplayStatics.get_all_actors_with_tag(world, name)[0]


def position(obj, x, y, z, pitch=0, yaw=0):
    obj.set_actor_location_and_rotation(V(x,y,z),R(0,pitch,yaw),False,True)


class Session:
    def __init__(self, world, pc):
        self.world, self.pc = world, pc
        self.model = Trial()
        self.player, self.camera, self.halo, self.warning, self.timer = [
            locate(world,k) for k in ('Nerin','View','Halo','Danger','Countdown')]
        pawn = u.GameplayStatics.get_player_pawn(world,0)
        if pawn:
            pawn.set_actor_hidden_in_game(True)
        pc.set_view_target_with_blend(self.camera)
        self.keys = set()
        self.facing = 0.
        self.hud_time = 0.
        # Only the ten freestanding braziers can intersect a shoulder camera.
        self.braziers = []
        for obj in u.GameplayStatics.get_all_actors_of_class(world,u.StaticMeshActor):
            loc = obj.get_actor_location()
            if abs(math.hypot(loc.x,loc.y)-1080)<1:
                self.braziers.append((obj,loc.x,loc.y))
        u.log('MAHO session started')

    def tick(self, dt):
        if u.GameplayStatics.is_game_paused(self.world):
            return
        held = {k for k,key in KEYS.items() if self.pc.is_input_key_down(key)}
        pressed = (held-self.keys) | {k for k,key in KEYS.items() if self.pc.was_input_key_just_pressed(key)}
        self.keys = held
        held = held | pressed
        if 'R' in pressed:
            self.model = Trial()
        m = self.model
        if 'V' in pressed:
            m.swap()
        if 'T' in pressed:
            m.toggle()
        if not m.top and m.roll>=.4:
            mx,my = self.pc.get_input_mouse_delta()
            m.yaw = (m.yaw + mx*.32) % 360
            m.pitch = max(-55,min(0,m.pitch-my*.24))
        fwd = int('W' in held)-int('S' in held)
        right = int('D' in held)-int('A' in held)
        angle = math.radians(m.yaw)
        length = max(1, math.hypot(fwd,right))
        dx = (math.cos(angle)*fwd-math.sin(angle)*right)/length
        dy = (math.sin(angle)*fwd+math.cos(angle)*right)/length
        if 'SpaceBar' in pressed:
            m.start_roll(dx,dy)
        m.step(min(.1,dt),dx,dy)
        if m.roll < .4:
            dx,dy = m.direction
        if dx or dy:
            self.facing = math.degrees(math.atan2(dy,dx))
        else:
            self.facing = math.degrees(math.atan2(-m.y,600-m.x))
        self.render()
        self.hud_time -= dt
        if self.hud_time < 0:
            self.hud_time = .06
            self.hud()

    def render(self):
        m = self.model
        t = m.roll/.4 if m.roll<.4 else 0.
        position(self.player,m.x,m.y,90+math.sin(t*math.pi)*31+math.sin(m.walk)*2,-360*t,self.facing)
        position(self.halo,m.x,m.y,6 if not m.spent or .08<=m.roll<.24 else -245)
        if m.target:
            x,y = m.target
            position(self.warning,x,y,12)
            position(self.timer,x,y,16)
            scale = (1.95-m.time)/.75 if m.time<1.95 else (2.51-m.time)/.56
            self.timer.set_actor_scale3d(V(scale,scale,1))
        else:
            position(self.warning,0,0,-260)
            position(self.timer,0,0,-270)
        cam = self.camera.camera_component
        if m.top:
            cam.set_field_of_view(49.)
            position(self.camera,-1800,0,3080,-61,0)
        else:
            cam.set_field_of_view(86.)
            pitch, yaw = math.radians(m.pitch), math.radians(m.yaw)
            distance = 392*math.cos(pitch)
            position(self.camera,m.x-distance*math.cos(yaw)-64*math.sin(yaw),
                     m.y-distance*math.sin(yaw)+64*math.cos(yaw),124-392*math.sin(pitch),m.pitch,m.yaw)

        eye = self.camera.get_actor_location()
        for obj,x,y in self.braziers:
            obj.set_actor_hidden_in_game(not m.top and math.hypot(eye.x-x,eye.y-y)<330)

    def hud(self):
        m = self.model
        view = '탑뷰' if m.top else '3인칭'
        action = '쌍종 연습 중' if m.drill else '자유 이동'
        state = '소진' if m.spent else '준비'
        status = f'마호츠카이     /     무명종의 납골원     ·     {view}     ·     {action}     |     회피 {m.evade}    피격 {m.hit}    구르기 {state}'
        keys = 'WASD  이동     Space  구르기     V  시점 전환     T  쌍종 켜기·끄기     R  초기화'
        if m.target:
            keys = ('첫 번째 종' if m.time<1.95 else '두 번째 종')+'     /     붉은 원에서 벗어나세요'
        if m.flash>0:
            keys = m.message+'      '+keys
        u.SystemLibrary.print_string(self.world,status+'\n'+keys,True,False,u.LinearColor(1,.82,.46,1),.25,'Mahotsukai')


def frame(dt):
    global game
    world = editor.get_game_world()
    if not world or 'Ossuary' not in world.get_name():
        game = None
        return
    try:
        pc = u.GameplayStatics.get_player_controller(world,0)
        if not pc:
            return
        if not game or game.world != world:
            game = Session(world,pc)
        game.tick(dt)
    except Exception:
        u.unregister_slate_post_tick_callback(handle)
        u.log_error(traceback.format_exc())


handle = u.register_slate_post_tick_callback(frame)
