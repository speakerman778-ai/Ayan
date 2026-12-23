"""Drawing helpers only. Design the world, action and camera separately for each story."""
from math import cos,sin,pi
from stage import *

def actor(e,b,t,x,z,pose,hand,tilt,style=0,look=1,walk=0,slot=1,hat="cap"):
    h=.00327
    e.tex(slot,man(t,pose,style,look,walk,hand,tilt,0,detail=1.5,costume=hat))
    b.thing("screen",(x,.03+290*h,z),(680*h,620*h,1),"ffffff",9,None,1,0,slot)
    b.shadow(x,.032,z,1.31,.84,.91)


def arc(target,radius,azimuth,lift):
    x,y,z=target
    return (x+radius*sin(azimuth),y+lift,z+radius*cos(azimuth))

def path3(points,u):
    pts=[np.asarray(p,dtype=float) for p in points]
    while len(pts)>1:
        pts=[mix(a,b,cl(u)) for a,b in zip(pts,pts[1:])]
    return tuple(pts[0])

def hinge(origin,axis,angle,local):
    return (T(*origin) @ {"x":X,"y":Y,"z":Z}[axis](angle) @ T(*local))[:3,3]

def hold(t,alt,walk,lean):
    # World-space offset in the actor's local coordinate system for the right-hand carry pose
    phase=t*(17.8 if walk>1 else 9.1)+alt*2
    bob=(abs(cos(phase))*17-9 if walk>1 else abs(cos(phase))*7 if walk else 2*sin(4*t))
    a=radians(lean)
    return ((167*cos(a)+62*sin(a))*.00327,.03+(167-bob-167*sin(a)+62*cos(a))*.00327,.052)

def camera(engine,world,b,sec,cam,aim,caption,pop,day=0,fov=51,roll=0,blur=.003,zoom=0,flash=0,fx=0):
    focus=np.linalg.norm(np.asarray(cam)-aim)
    return engine.render(world,b,cam,aim,fov,roll,sec,day,fx,focus,blur,
                         textimg(caption) if caption else None,pop,flash,zoom)
