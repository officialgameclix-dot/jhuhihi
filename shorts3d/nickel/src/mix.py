#!/usr/bin/env python3
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "../../_en"))
from mixlib import run
run(D, {'seed': 10, 'bpm': 120, 'chapters': {1: [['Em', 'C', 'Am', 'B'], 'pulse', 1.0]}, 'timp': 'E2',
        'title_at': "0.05", 'title_brass': [],
        'hits': [["VO('n03')", 'timpani', 'E1', 1.6, 0.5], ["VO('n05')", 'timpani', 'E2', 1.6, 0.5], ["VO('n07')", 'timpani', 'E1', 1.6, 0.5], ["VO('n08')", 'gran_cassa', 'hit', 2.0, 0.55]],
        'mus_gain': 6.5, 'duck': .62})
