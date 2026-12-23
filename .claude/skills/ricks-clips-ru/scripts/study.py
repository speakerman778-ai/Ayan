from props import *
import json
from pathlib import Path
EX=json.loads((Path(__file__).resolve().parents[1]/"assets"/"canary.json").read_text(encoding="utf-8"))
from bisect import bisect_right
ratio=24000/23100
fps=30
D=EX["frames"]
def shot(t):
 return max(0,bisect_right(beats,t+1e-8)-1)
times=[0,1.9,2.56,3.69,5.875,7.89,8.865,10.31,11.81,13.31,14.23,15.33,16.58,17.65,19.75,21.91,23.37,24.78,26.25,28.045,28.87,30.1,31.58,33.945,35.635,37.928,39.47,41.296,42.25,43.97,45.94,47.17,48.19,49.69,51.47,53.211,54.49,55.34]
beats=[s["start"]/fps/ratio for s in EX["shots"]]+[D/fps/ratio]
captions=[(f/fps/ratio,c) for f,c in EX["captions"]]
class Movie:
 def __init__(self,w,h,ss=1.22):
  self.E=Engine(w,h,ss);self.env=[self.E.compile(scene(),True) for scene in [mine,outside]]
  self.cap=[a[0] for a in captions]
  m=mine()
  for key in m.data:
   m.data[key]=[a for a in m.data[key] if not (a[12]>1.57 and -3.5<a[14]<3.6 and a[13]<3.14)]
  self.side=self.E.compile(m,True)
 def actor(self,x,z,face='cool',style=0,look=1,walk=0,hand='hip',tilt=0,lean=0,y=.132,sc=1,turn=0,withcage=False,closed=False,sick=0,sing=0):
  b=self.b;t=self.t
  b.push(T(x,y,z)@Y(turn)@scale(sc,sc,sc))
  self.id+=1
  self.E.tex(self.id,man(t,face,style,look,walk,hand,tilt,lean,detail=1.5 if sc>.86 else 1,costume="miner"))
  h=.00327
  b.thing('screen',(0,290*h,0),(680*h,620*h,1),'ffffff',9,None,1,0,self.id)
  b.shadow(0,.039,0,1.28,.84,.89)
  b.shadow(.17,.047,-.16,1.88,1.18,.54)
  if withcage:
   phase=t*(17.8 if walk>1 else 9.1)+style*2
   bob=(abs(cos(phase))*17-9 if walk>1 else abs(cos(phase))*7 if walk else 2*sin(4*t))
   a=radians(lean)
   # Artwork y axis runs downwards
   dx=(167*cos(a)+62*sin(a))*h;dy=(167-bob-167*sin(a)+62*cos(a))*h
   swing=.087*walk*sin(phase-.2)
   b.push(T(dx,dy,.055)@Z(swing)@scale(.49,.49,.49)@T(0,-.68,0))
   self.unit(0 if closed else 1.83,sick,0,0,sing,0)
   b.pop()
   b.orb((dx,dy,.12),(.048,.049,.039),ink)
  b.pop()
 def unit(self,door,sick,angle,air,sing,xray,wing=0,perch=0):
  b=self.b;t=self.t
  cage(b,t,door,angle,air,xray)
  self.E.tex(7,bird(t,sick,wing,sing,3 if self.close else 1.5))
  b.thing('screen',(-.034,-.19+.218+perch,.022),(.82,.66,1),'fffdf2',9,Y(self.birdturn),1,0,7)
 def table(self,door=2.09,sick=0,angle=0,air=0,sing=0,xray=0,wing=0,perch=0):
  b=self.b
  b.push(T(0,1.318,0)@scale(.867,.867,.867))
  self.unit(door,sick,angle,air,sing,xray,wing,perch)
  b.shadow(0,-.504,0,2.36,1.51,1.)
  b.pop()
  self.desk(0,.876,0)
 def desk(self,x,y,z):
  b=self.b;b.push(T(x,y,z))
  for j in range(7):
   b.box((0,-.06,(j-3)*.22),(.113,3.28,.216),[wood,oak,'a96234','b47746'][j%4],1,Z(pi*.5))
   for s in [-1,1]:b.cyl((1.346*s,.001,(j-3)*.22),.021,.013,iron,2,None,True)
  for i in [-1,1]:
   b.box((0,-.164,.579*i),(.16,3,.121),umber,1,Z(pi*.5))
   for j in [-1,1]:
    b.box((1.387*i,-.531,.574*j),(.14,.92,.145),wood,1)
    b.box((1.387*i,-.326,.574*j),(.159,.077,.169),iron,2)
  b.pop()
 def dust(self,cam,day):
  b=self.b;t=self.t
  for i in range(108):
   z=cam[2]-((cam[2]+201+i*5.0583)%8.33)
   p=(2.05*cos(i*72.3)+.151*sin(t+i),1.62+1.52*sin(i*8+t*.3),z)
   b.glow(p,.004+.015*(.5+.5*sin(i*23)),'fff2b0',(.15+.3*cos(i+t*1.5)**2)*cl((cam[2]-z)*1.6),11)
 def blast(self,age):
  if age<0:return
  b=self.b;r=random.Random(4);R=r.uniform
  for i in range(48):
   a=R(0,6.28);v=R(.3,2.4);u=max(0,age-i*.003);k=R(.25,.95)
   p=(v*sin(a)*u,1.18+v*cos(a)*u+u*u*.44,-5.57+u*R(1.7,4.5))
   fire=u<k*.51
   b.glow(p,(2.25+u*5.)*k,'ffc234' if fire and i%2 else 'fd5711' if fire else ('463144' if i%2 else '67505a'),.91,12)
  for j in range(84):
   v=R(-4.2,4.2);h=R(1.,6);z=R(1.47,5.27)
   p=(v*age,1.4+h*age-6.2*age*age,-5.68+z*age)
   b.thing('stone',p,R(.041,.181),r.choice(['73352c','372d45','b26742']),3,X(age*13)@Y(j+age*7))
   b.glow((p[0]*1.75,p[1]+.35,p[2]),.068,'ffb344',1,11)
 def gas(self,z,q=1):
  for i in range(32):
   t=self.t; p=(1.64*sin(i*3+t*.71),1.18+1.09*cos(t*.81+i*6.45),z+1.62*sin(i*2.36))
   self.b.glow(p,1.05+cos(i)**2*1.35,'95cb92' if i%2 else 'c0d890',q*.195,14)
 def render(self,tt,caption=True):
  sec=tt/ratio
  t=sec;self.t=sec;self.birdturn=0
  n=min(36,shot(t));u=cl((sec-beats[n])/(beats[n+1]-beats[n]));q=ease(u);e=1-(1-u)**3;t=mix(times[n],times[n+1],u)
  self.close=True;self.b=b=Set();self.id=0
  day=0;flash=0;roll=0;fov=51;blur=.003;fx=0;zoom=.0;focus=None
  def orbit(p,r,a,h):
   return (p[0]+r*sin(a),p[1]+h,p[2]+r*cos(a))
  def worker(f='sad',**kw):self.actor(-.57,-.623,f,**kw)
  def drag(start,end):return np.array(start)+(np.array(end)-start)*(.75*u+.25*q)
  if n==0:
   self.table(sick=ease((u-.21)*2.1),wing=.32*sin(t*20))
   aim=drag((.042,1.378,0),(-.012,1.36,0));cam=orbit(aim,.92+.84*u,-.28+.56*u,.028+.122*u)
   roll=-.067+.12*u;blur=.0057
   
  elif n==1:
   self.table(sick=1);self.actor(-.986,-.343,'shock' if u>.22 else 'wow',hand='shrug',tilt=9-22*e)
   aim=(-.973,1.438,-.328);cam=orbit(aim,1.82-.34*e,.04+.165*u,.14)
   roll=-.087+u*.067
  elif n in (2,25):
   s=ease((u-.115)/.56);a=2.12*(1-s)+.08*sin(23*(u-.67))*exp(-max(0.,u-.67)*16) if u>.67 else 2.12*(1-s)
   self.birdturn=1.17;self.table(door=a,sick=1);self.actor(-1.25,-1.55,'mad',hand='point',tilt=9)
   aim=drag((.696,1.333,-.066),(.586,1.32,0))
   cam=orbit(aim,1.74-.51*u,1.11+.56*u if n==2 else 1.58-.36*u,.31-.23*u)
   roll=.067*sin(t*5)+.04*sin(t*101)*exp(-abs(u-.68)*23)
   # hand arcs with hatch handle
   pt=T(0,1.318,0)@scale(.867,.867,.867)@T(.665,0,0)@Y(pi/2)@T(.35,0,.071)@Y(a)@T(-.746,0,.077)
   tip=pt[:3,3]+V(.037,0,0)
   tip+=V(.16,.29,.75)*ease((u-.69)*3.8);b.bar((.99,1.73,1.82),tip,.021,ink,0);b.orb(tip,.051,ink)
   blur=.0044
  elif n==3:
   self.table(0,1)
   aim=drag((.553,1.314,.026),(-.012,1.317,0));cam=orbit(aim,1.42+1.64*u,1.37*(1-e)+.19,.18+.72*u)
   roll=-.038*sin(pi*u)
  elif n==4:
   self.actor(0,.1,'huh' if u<.46 else 'panic',1,-1,0,'shrug',-9+17*q)
   aim=(.027,1.286,0);cam=orbit(aim,2.58-.81*u,-.31+.44*u,.125);roll=.052*sin(t*3)
  elif n==5:
   day=1;cam=drag((-1.54,5.76,7.21),(.38,1.49,3.287));aim=drag((0,6.44,-6),(0,2.41,-6));fov=63;zoom=.12*sin(pi*u)
  elif n==6:
   day=1;age=t-9.214;self.blast(age)
   cam=drag((.58,1.38,3.2),(-.64,.89,1.2));aim=(0,2.29,-5.36)
   roll=sin(age*45.)*.051*exp(-abs(age)*2.4);flash=.99*exp(-abs(age-.071)*12);fx=flash
   fov=55+6*ease(age*4)
  elif n==7:
   z=-10+10.33*u
   cam=(.26*cos(t*3),1.11+.18*sin(7*t),z);aim=(0,1.38,z-5)
   fov=73;roll=.052*sin(t*6);zoom=.082
   self.gas(-10+3*u,.66)
  elif n==8:
   z=-1.09+u*1.08
   self.actor(-.42,z,'cool',walk=1,hand='carry',withcage=True)
   self.actor(.72,z-.912,'huh',1,-1,1,'free',-7)
   self.actor(.14,z-2.29,'cool',2,1,1,'free',5)
   cam=(.61-.93*u,1.06+.58*u,4.18);aim=(.016,1.19,z)
   self.gas(.75,.62);fov=48
  elif n in (9,10):
   self.actor(0,0,'wow' if n==9 else 'huh',1,1 if n==9 else -1,0,'hip' if n==9 else 'shrug',-10+u*15)
   aim=(0,1.39,0);cam=orbit(aim,(2.25-.66*u) if n==9 else 2.56-.48*u,(-.22 if n==9 else .28)+u*.121,.087)
   roll=.057*(1 if n==9 else -1)
  elif n in (11,12):
   self.desk(0,.84,0);b.push(T(0,.853,0)@scale(.71,.71,.71));oilLamp(b,t);b.pop()
   if n==11:self.actor(-.719,-.88,'huh',1,1,hand='point',tilt=11)
   if n==11:
    aim=(0,1.236,0);cam=orbit(aim,2.014-.67*u,-.54+.71*u,.18);blur=.009
   else:
    aim=drag((0,1.23,0),(.01,1.197,0));cam=orbit(aim,1.21-.54*u,.14+.37*u,.047);blur=.011
    self.gas(-.51,.64)
  elif n==13:
   self.actor(-.13,0,'cool' if u<.35 else 'panic',1,1,0,'shrug',-17*e)
   self.gas(-.23,.7*q)
   aim=(-.134,1.416,0);cam=orbit(aim,2.29-.81*e,.51-.91*u,.173-.35*u)
   roll=-.071*u
  elif n==14:
   day=1
   self.actor(-.31,-.6+u*1.21,'grin',0,1,1,'carry',3,withcage=True,sing=1)
   self.actor(.49,-2.14+u*1.23,'cool',1,-1,1,'free')
   cam=drag((1.78,.567,4.32),(-.22,1.43,3.77));aim=(-.083,1.071,-.26+u)
   fov=53;roll=.045-.078*u;flash=.54*exp(-u*14)
  elif n in (15,16,18,21,33):
   a=0 if n==33 else 2.09
   sick=0 if n==15 else .13+.33*u if n==16 else q if n==18 else 1 if n==21 else 1-ease(u*2.42)
   self.table(a,sick,1 if n==33 else 0,2 if n==33 else 0,1 if (n==33 and u>.52) else 0,0,sin(24*t)*(.452 if n in (18,33) else .151),(.058*sin(pi*cl((u-.36)*1.66))) if n==33 else 0)
   if n==15:
    aim=(.007,1.363,0);cam=orbit(aim,1.793-.91*e,-.22+.39*u,.103)
   elif n==16:
    aim=(.024,1.382,.05);cam=orbit(aim,1.04+.19*u,.224-.55*u,-.061+.17*u)
    for i in range(37):
     r=(u*2+i*.136)%1
     b.glow((.61-r*.49,1.39+.106*sin(i*12+r*5)*(1-r),.084+.066*cos(i*18)),.019+sin(pi*r)*.022,'bbed5b',sin(pi*r),11)
   elif n==18:
    aim=(.006,1.357,0);cam=orbit(aim,1.35-.13*u,-.19+.41*u,.08)
    roll=.117*sin(t*12)*u
   elif n==21:
    aim=(.012,1.358,0);cam=orbit(aim,1.94-.97*e,.46-.45*u,.32-.224*u)
    roll=-.091*u
   else:
    aim=(-.016,1.369+.061*sin(pi*u),0);cam=orbit(aim,1.4-.26*u,.33-.61*u,.096)
   blur=.0047
  elif n==17:
   self.table(sick=.52);self.actor(-.98,-.46,'cool',look=1,tilt=11)
   aim=drag((-.275,1.362,0),(-.935,1.455,-.45));cam=orbit(aim,3.422-.95*u,.122+.155*u,.291)
  elif n in (19,20):
   z=-1.21+u*.57 if n==19 else -1.19+3.7*u
   self.actor(-.417,z,'shock' if n==19 else 'panic',0,1,0 if n==19 else 2,'carry',-6,0,withcage=True,sick=1)
   self.actor(.58,z-.42,'panic',1,-1,0 if n==19 else 2,'shrug' if n==19 else 'free',-13)
   self.actor(-.06,z-1.94,'wow',2,1,2,'free')
   aim=(-.21,1.351,z) if n==19 else (.06,.992,z)
   cam=orbit(aim,3.22+.37*u if n==19 else 4.032-.57*u,.046+u*.165,.177 if n==19 else -.541+.062*sin(t*18))
   fov=53;roll=.044*sin(17*t) if n==20 else -.045;self.gas(z-1.53,.67)
  elif n in (22,23,24,26,27,28,29,30,31):
   if n in (27,29):self.actor(-1.063,-.461,'huh' if n==29 else 'angry' if n==27 else 'cool',hand='point' if n in (22,27) else 'hip',tilt=14)
   self.birdturn=1.68 if n in (23,24) else 1.23 if n in (25,26) else (.89*q if n==22 else 0)
   angle=(t-42.13)*4.34 if n>=28 else 0
   self.table(0 if n>=26 else 2.19,1 if n!=23 and n!=24 else .1,angle,1 if n==24 else 2 if n==31 else 0,0,1 if (n==30 and u>.24) or n==31 else 0)
   if n==22:
    aim=drag((-.29,1.42,0),(.54,1.329,0));cam=orbit(aim,3.53-1.86*u,.084+1.14*q,.736-.38*u)
   elif n==23:
    aim=(.617,1.31,-.006);cam=orbit(aim,1.93-.615*u,2.34-.89*u,.29-.299*u)
   elif n==24:
    aim=(.552,1.342,0);cam=orbit(aim,1.33-.58*u,1.144+.427*u,.185-.19*u)
    blur=.0018
   elif n==26:
    aim=drag((.68,1.329,0),(.245,1.378,0));cam=orbit(aim,1.264+1.076*u,1.78-1.13*u,.028+.463*u)
   elif n==27:
    aim=drag((-.926,1.461,-.389),(.071,1.877,0));cam=orbit(aim,2.736-.697*u,.22+.24*u,.415)
   elif n==28:
    aim=(.517,1.914,.107);cam=orbit(aim,.845-.29*u,.534-.629*u,.173-.05*u)
    tip=V( .517+.079*sin(-angle),1.91+.079*cos(angle),.149)
    b.bar((-.41,2.09,.41),tip,.016,ink,0);b.orb(tip,.031,ink)
   elif n==29:
    aim=(.017,1.797,0);cam=orbit(aim,2.557-.56*u,-.78+.97*u,.367)
   elif n==30:
    aim=(0,1.909,0);cam=orbit(aim,1.78-.69*u,.066-.33*u,.107)
    flash=.69*exp(-abs(u-.24)*32)
   elif n==31:
    aim=drag((.272,1.895,.01),(.485,1.569,0));cam=orbit(aim,.98+.32*u,.014+.42*u,.091)
   blur=.0038
  elif n==32:
   z=-5.2+u*5.9
   self.actor(-.26,z,'angry',0,1,2,'carry',5,0,withcage=True,closed=True,sick=.84)
   self.actor(.591,z-2.14,'panic',1,-1,2,'free',-5)
   aim=(0,.974,z);cam=orbit(aim,3.924-.35*u,.145-.32*u,-.48+.111*sin(t*18));roll=-.059+.035*sin(t*8)
   zoom=.042;self.gas(z-2.98,.94)
  elif n in (34,35,36):
   day=1;z=-1.37+u*1.49 if n==34 else .12
   self.actor(-.32,z,'joy' if n==36 or n==34 or (n==35 and u>.68) else 'cool',0,1,1 if n==34 else 0,'carry',8 if n==36 else -6,0,withcage=True,sing=1)
   self.actor(.734,z-1.517,'grin',1,-1,1 if n==34 else 0,'hip',-8)
   if n==34:
    cam=drag((2.386,2.51,5.069),(.264,1.19,4.943));aim=(0,1.47,z);fov=57;flash=.6*exp(-u*12)
   elif n==35:
    aim=(-.069,1.068,z);cam=orbit(aim,3.67-.878*u,-.29+.34*u,.239)
   else:
    v=ease((u-.47)*1.91);aim=(-.055+.267*v,1.025-.538*v,.13);cam=orbit(aim,2.694-1.964*v,.038+.061*v,.12-.083*v);zoom=.056*sin(pi*v)
  self.dust(cam,day)
  focus=focus or np.linalg.norm(np.array(cam)-aim)
  idx=max(0,bisect_right(self.cap,sec)-1)
  stamp,txt=captions[idx];scaleTxt=1+.052*exp(-max(0,sec-stamp)*22)
  return self.E.render(self.side if n in [2,3,22,23,24,25,26] else self.env[day],b,cam,aim,fov,roll,t,day,fx,focus,blur,textimg(txt) if caption else None,scaleTxt,flash,zoom)

if __name__=="__main__":
    import sys
    if len(sys.argv)!=3:raise SystemExit("python study.py SECONDS FRAME.png")
    t=float(sys.argv[1])
    if not 0<=t<D/fps:raise ValueError("Frame outside study")
    pic=Movie(540,960,1.3).render(t)
    with open(sys.argv[2],"xb") as out:Image.frombytes("RGB",(540,960),pic).save(out,format="PNG")
