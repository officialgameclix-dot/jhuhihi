#!/usr/bin/env python3
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "../../_en"))
from mixlib import run
run(D, {'seed': 9, 'bpm': 132, 'chapters': {1: [['C', 'G', 'Am', 'F'], 'pulse', 1.0]}, 'timp': 'C2',
        'title_at': "0.05", 'title_brass': [],
        'hits': [["VO('u03')", 'timpani', 'C1', 1.6, 0.5], ["VO('u05')", 'timpani', 'C2', 1.6, 0.5], ["VO('u07')", 'timpani', 'C1', 1.6, 0.5], ["VO('u08')", 'gran_cassa', 'hit', 2.0, 0.55]],
        'mus_gain': 6.5, 'duck': .62})
