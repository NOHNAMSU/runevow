import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'Content' / 'Python'))
from trial import Trial


class TrialTests(unittest.TestCase):
    def test_turn_and_roll(self):
        m = Trial()
        m.start_roll(0,1)
        m.step(.2,0,0)
        m.swap()
        m.step(.2,0,0)
        self.assertEqual((m.x,m.y),(-600.,240.))
        self.assertFalse(m.top)
        m.step(5,1,0)
        self.assertEqual(m.x,-132.)
        m.step(5,0,1)
        self.assertAlmostEqual(m.x*m.x+m.y*m.y,868**2)

    def test_impacts(self):
        for fps in (24, 30, 60, 144):
            m = Trial()
            m.toggle()
            for _ in range(fps*3):
                m.step(1/fps,0,0)
            self.assertEqual((m.hit,m.evade),(2,0))

    def test_invulnerability_at_wall(self):
        for age, evades in ((.079,0),(.08,1),(.239,1),(.24,0)):
            m = Trial()
            m.x = -868.
            m.toggle()
            m.step(1.95-age,0,0)
            m.start_roll(-1,0)
            m.step(.5,0,0)
            m.start_roll(0,1)
            self.assertEqual(m.direction,(-1,0))
            m.step(.4,0,0)
            self.assertEqual((m.evade,m.hit),(evades,2-evades))

    def test_roll_away(self):
        m = Trial()
        m.toggle()
        m.step(1.3,0,0)
        m.start_roll(0,1)
        m.step(1.4,0,0)
        self.assertEqual((m.evade,m.hit),(2,0))
        self.assertIsNone(m.target)


if __name__ == '__main__':
    unittest.main()
