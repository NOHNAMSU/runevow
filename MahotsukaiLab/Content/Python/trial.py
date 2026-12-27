"""Distance in centimetres, time in seconds. No engine dependencies."""
import math


class Trial:
    def __init__(self):
        self.x, self.y = -600., 0.
        self.top = True
        self.yaw, self.pitch = 0., -19.
        self.drill = False
        self.roll = 1.
        self.direction = (0., 0.)
        self.spent = False
        self.time = self.walk = self.flash = 0.
        self.hit = self.evade = 0
        self.message = ''
        self.target = None

    def swap(self):
        self.top = not self.top
        self.yaw, self.pitch = 0., -19.

    def toggle(self):
        self.drill = not self.drill
        self.time, self.target, self.spent = 0., None, False
        self.flash = 0.

    def start_roll(self, dx, dy):
        if self.roll < .4 or self.spent:
            return
        if dx == dy == 0:
            dx, dy = self.x-600, self.y
        length = math.hypot(dx, dy)
        self.direction = (dx/length, dy/length)
        self.roll = 0.
        self.spent = self.drill

    def step(self, dt, dx, dy):
        # Split frames at impact times so dodges resolve at the same instant at any FPS.
        while dt > 1e-10:
            boundary = next(t for t in (1.2, 1.95, 2.51, 3.2) if t > self.time)
            delta = min(dt, boundary-self.time)
            dt -= delta
            rolling = min(delta, max(0., .4-self.roll))
            self.roll += delta
            self.flash -= delta
            self.walk += delta * math.hypot(dx,dy) * 14
            x = self.x + self.direction[0]*600*rolling + dx*400*(delta-rolling)
            y = self.y + self.direction[1]*600*rolling + dy*400*(delta-rolling)
            x = min(x, -132.)
            if math.hypot(x,y) > 868:
                angle = math.atan2(y,x)
                x = min(-132., 868*math.cos(angle))
                y = math.copysign(math.sqrt(max(0.,868**2-x*x)), y)
            self.x, self.y = x, y
            if not self.drill:
                continue
            self.time += delta
            if abs(self.time-boundary)>1e-9:
                continue
            self.time = boundary
            if boundary == 1.2:
                self.target = (self.x,self.y)
                self.spent = False
            elif boundary == 3.2:
                self.time = 0.
            else:
                outside = math.dist(self.target,(self.x,self.y))>160
                immune = .08 <= round(self.roll,8) < .24
                if outside or immune:
                    self.evade += 1
                    self.message = '회피 성공' if outside else '무적 회피'
                else:
                    self.hit += 1
                    self.message = '피격'
                self.flash = .44
                if boundary == 2.51:
                    self.target = None
                    self.spent = False
