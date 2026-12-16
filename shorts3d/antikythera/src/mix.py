#!/usr/bin/env python3
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "../../_en"))
from mixlib import run
run(D, {'seed': 11, 'bpm': 126, 'chapters': {1: [['F#m', 'D', 'A', 'E'], 'pulse', 1.0]}, 'timp': 'F#2',
        'title_at': "0.05", 'title_brass': [],
        'hits': [["VO('a03')", 'timpani', 'F#1', 1.6, 0.5], ["VO('a05')", 'timpani', 'F#2', 1.6, 0.5], ["VO('a07')", 'timpani', 'F#1', 1.6, 0.5], ["VO('a07')", 'gran_cassa', 'hit', 2.0, 0.55]],
        'mus_gain': 6.5, 'duck': .62})
