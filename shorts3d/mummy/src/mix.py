#!/usr/bin/env python3
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "../../_en"))
from mixlib import run
run(D, {'seed': 7, 'bpm': 124, 'chapters': {1: [['Dm', 'Bb', 'Gm', 'A'], 'pulse', 1.0]}, 'timp': 'D2',
        'title_at': "0.05", 'title_brass': [],
        'hits': [["VO('m03')", 'timpani', 'D1', 1.6, 0.5], ["VO('m05')", 'timpani', 'D2', 1.6, 0.5], ["VO('m07')", 'timpani', 'D1', 1.6, 0.5], ["VO('m07')", 'gran_cassa', 'hit', 2.0, 0.55]],
        'mus_gain': 6.5, 'duck': .62})
