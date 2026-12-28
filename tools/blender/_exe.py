"""Ведёт себя как программа blender, но работает через модуль bpy.
Нужна, чтобы команды из скиллов blender-* (run_in_blender.py) шли без изменений."""
import os, runpy, sys, traceback
import bpy

a = sys.argv[1:]
cut = a.index("--") if "--" in a else len(a)
code, i = 0, 0
bpy.app.binary_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "blender")
if "--version" in a[:cut]:
    print("Blender", bpy.app.version_string); sys.exit(0)
try:
    if "--factory-startup" in a[:cut]: bpy.ops.wm.read_factory_settings()
    while i < cut:
        k = a[i]
        if k == "--python-exit-code": code = int(a[i + 1]); i += 1
        elif k == "--python-expr": exec(a[i + 1], {"__name__": "__main__"}); i += 1
        elif k in ("-P", "--python"):
            sys.path.insert(0, os.path.dirname(os.path.abspath(a[i + 1])))
            runpy.run_path(a[i + 1], run_name="__main__"); i += 1
        elif not k.startswith("-"): bpy.ops.wm.open_mainfile(filepath=os.path.abspath(k))
        i += 1
except SystemExit: raise
except BaseException:
    traceback.print_exc(); sys.exit(code)
