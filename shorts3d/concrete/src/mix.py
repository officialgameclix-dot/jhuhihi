#!/usr/bin/env python3
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "../../_en"))
from mixlib import run
run(D, {'seed': 8, 'bpm': 128, 'chapters': {1: [['Am', 'F', 'C', 'G'], 'pulse', 1.0]}, 'timp': 'A1',
        'title_at': "0.05", 'title_brass': [],
        'hits': [["VO('c03')", 'timpani', 'A0', 1.6, 0.5], ["VO('c05')", 'timpani', 'A1', 1.6, 0.5], ["VO('c07')", 'timpani', 'A0', 1.6, 0.5], ["VO('c07')", 'gran_cassa', 'hit', 2.0, 0.55]],
        'mus_gain': 6.5, 'duck': .62})
