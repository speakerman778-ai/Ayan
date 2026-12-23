import skia as k
from math import *
import numpy as np
from functools import lru_cache
ink='211927'
def col(s):
 return (0xff000000 if len(s)==6 else 0)|int(s,16)
def paint(cl,w=0):
 p=k.Paint(AntiAlias=True)
 if type(cl)==str:p.setColor(col(cl))
 else:p.setShader(k.GradientShader.MakeLinear([cl[0],cl[1]],[col(s) for s in cl[2:]]))
 if w:p.setStyle(k.Paint.kStroke_Style);p.setStrokeWidth(w);p.setStrokeCap(k.Paint.kRound_Cap);p.setStrokeJoin(k.Paint.kRound_Join)
 return p
def shape(obj,c=None,w=0,st=ink):
 if c:C.drawPath(obj,paint(c))
 if w:C.drawPath(obj,paint(st,w))
def path(a,*args):
 p=k.Path()
 for i,pt in enumerate(a):
  if i==0:p.moveTo(*pt)
  elif len(pt)==2:p.lineTo(*pt)
  elif len(pt)==4:p.quadTo(*pt)
  else:p.cubicTo(*pt)
 shape(p,*args)
def ell(x,y,a,b,*args):
 p=k.Path();p.addOval(k.Rect.MakeLTRB(x-a,y-b,x+a,y+b));shape(p,*args)
def box(x,y,a,b,r,*args):
 p=k.Path();p.addRoundRect(k.Rect.MakeXYWH(x,y,a,b),r,r);shape(p,*args)
def line(a,w=3,c=ink):path(a,None,w,c)
def pos(x,y,r=0,s=1):
 C.save();C.translate(x,y);C.rotate(r);C.scale(s,s)
def end():C.restore()
def init(w,h,scale,x,y):
 global C,canvas
 canvas=k.Surface(int(w*scale),int(h*scale))
 C=canvas.getCanvas();C.clear(0);C.scale(scale,scale);C.translate(x,y)
def pixels():
 return canvas.makeImageSnapshot().toarray(colorType=k.ColorType.kRGBA_8888_ColorType,alphaType=k.AlphaType.kUnpremul_AlphaType)
gold=((-30,-60),(28,15),'fff7bb','fab439','af5124')
def head(t,face,alt,look,costume):
 hair=['52332c','956049','211c26'][alt]
 ell(0,0,99,98,((-3,-25),(-26,99),'fffdf5','fffaf9','dbd4e5'),9)
 path([(-97,-25),(-79,-73),(83,-69),(97,-13),(85,-6,71,-14),(53,-43,44,-39),(-35,-51),(-65,-21,-65,-8),(-76,3,-96,-5)],hair,3)
 for side in [-1,1]:
  pos(70*side,39,side*14)
  for i in range(3):line([(-6+i*6,-1),(i*6,-6)],3,'529789a8')
  end()
 pos(look*19,5)
 blink=(t+alt*.38)%2.35<.085
 if face=='joy':
  for x in [-26,26]:line([(x-14,0),(x,-23,x+14,-1)],6)
 elif face in ('panic','wow','shock','mad') and not blink:
  for i in [-1,1]:
   x=i*28
   ell(x,-3,22,24,'ffffff',5)
   ell(x+look*7,0 if face=='shock' else 1,6.4,8,ink)
   if face=='panic':line([(x-i*13,-36),(x+i*11,-29)],5)
   if face=='mad':line([(x-i*22,-12),(x+i*19,-34)],6)
 else:
  for i in [-1,1]:
   x=i*25
   if not blink:ell(x+look*4,2,9.4,12,ink)
   line([(x-17,-5),(x+17,-5)],6.5)
   dy=12 if face=='huh' and i<0 else 0
   sl=-7 if face=='sad' else (6 if face=='angry' else 0)
   path([(x-17,-27-dy+sl*i),(x-4,-33-dy,x+17,-27-dy-sl*i),(x+16,-22-dy-sl*i),(x-5,-25-dy,x-17,-21-dy+sl*i),(x-17,-27-dy+sl*i)],ink)
 if face in ('wow','huh'):ell(1,35,8,5,ink)
 elif face=='shock':ell(1,38,14,17,ink);ell(3,47,8,4,'c25d68')
 elif face=='panic':line([(-23,42),(-7,23,0,38),(9,25,20,43)],5)
 elif face in ('joy','grin'):
  path([(-36,25),(0,35,35,25),(13,64,-22,55,-36,25)],'fffef4',5)
  for x in [-17,0,16]:line([(x,32),(x*.8,43 if x else 48)],3)
 elif face in ('sad','mad','angry'):line([(-15,36),(-4,22,16,36)],5)
 else:path([(-15,26),(0,33,20,22),(8,47,-15,26)],ink,3)
 if alt==1:
  for j in [1,-1]:
   C.save();C.scale(j,1);path([(0,20),(24,12,23,37,45,35),(34,49,7,37,0,30)],hair,3);end()
 if face in ('panic','sad','shock'):
  pos(-70,6+11*sin(6*t),-10)
  path([(0,-17),(-32,30,31,24,0,-17)],'8de4ff',3);ell(3,7,2.5,4,'ffffff');end()
 end()
 if costume=="cap":
  pos(0,-57,-5*look)
  cap=[("66ced2","236888","103549"),("ba9294","90433d","471f32"),("f7dc7c","e19a20","823b26")][alt]
  path([(-98,4),(-95,-97,86,-93,100,0),(43,10,-45,12,-98,4)],((-35,-58),(28,2),*cap),6)
  line([(-98,3),(0,14,98,0)],10)
  ell(0,-65,9,6,cap[1],3)
  line([(-3,-63),(-43,-45,-33,3)],3,ink)
  line([(7,-63),(45,-50,44,1)],3,ink)
  pos(look*38,4,3*look)
  ell(0,1,75,10,cap[2],4)
  line([(-57,4),(3,13,55,4)],2,"efbb62")
  end()
  end()
  return
 if costume=="bare":return
 pos(0,-47,3)
 hat=[('ffe781','ffb321','c96a20'),('fff5dc','e5d2b4','977770'),('ffb59b','e65529','932735')][alt]
 path([(-100,-10),(-101,-123,94,-117,100,-11),(95,9,-98,6,-100,-10)],((-75,-70),(72,14),*hat),6)
 path([(-48,-6),(-46,-55,-16,-85,8,-90),(26,-92,40,-86),(10,-70,4,-40,6,-6)],None,3,'747b4426')
 path([(-98,-28),(15,-10,99,-30),(101,-10),(0,11,-101,-11)],'433242',3)
 path([(-103,-17),(-50,-6,56,-6,103,-18),(136,-10,113,0),(64,16,-93,11,-110,-4),(-118,-13,-103,-17)],((-92,-17),(83,0),*hat),5)
 line([(-77,-52),(-60,-78,-29,-80)],5,'baffffe6')
 for x in [-80,-58,58,80]:ell(x,-19,3.3,3.3,'eab762',1)
 pos(look*43,-26)
 box(-19,-32,38,50,6,'594339',3)
 ell(0,0,31,31,((-13,-26),(5,32),'77655c','201b24','a36f3a'),4)
 ell(0,0,23,23,((0,-14),(13,15),'fffef8','ffe98f'),3,'d17f22')
 ell(-4,-6,13,12,'ffffee')
 for r in range(24,91,5):ell(0,0,r,r,'07ffcc55')
 end();end()
def man(t,face='cool',alt=0,look=1,walk=0,hand='carry',tilt=0,lean=0,detail=1.5,costume='cap'):
 init(680,620,detail,340,600)
 phase=t*(17.8 if walk>1 else 9.1)+alt*2
 bob=(abs(cos(phase))*17-9 if walk>1 else abs(cos(phase))*7 if walk else 2*sin(4*t))
 for j in [-1,1]:
  p=phase+(pi if j==1 else 0)
  x=-j*43 if not walk else (78 if walk>1 else 48)*sin(p)
  y=0 if not walk else -max(0,cos(p))*(68 if walk>1 else 33)
  kx=x*.48+(0 if not walk else max(0,cos(p))*54+10)
  line([(-j*23,-165+bob),(kx,-85+y*.4+bob*.5),(x,-6+y)],10)
  line([(x,-6+y),(x+15,-6+y)],10)
 pos(0,-167+bob,lean)
 def arm(j):
  st=(j*51,-127)
  if hand=='carry' and j==1:
   dst=(167,-62);ctrl=(99,-60)
  elif hand=='point' and j==1:dst=(205,-196+sin(t*6)*12);ctrl=(111,-110)
  elif hand=='valve' and j==1:dst=(209,-94+14*cos(9*t));ctrl=(130,-52)
  elif hand=='shrug' or (hand=='shock' and j==-1):dst=(j*133,-186+12*cos(5*t));ctrl=(j*118,-50)
  elif hand=='hip' or (hand=='carry' and j<0 and not walk):dst=(j*62,-41);ctrl=(j*128,-100)
  elif walk:
   sw=sin(phase)*j
   dst=(j*66+sw*79,-9-abs(sw)*55);ctrl=(j*103+sw*31,-66)
  else:dst=(j*77,-3+sin(4*t)*4);ctrl=(j*84,-84)
  line([st,(*ctrl,*dst)],11)
  ell(*dst,10.3,10.3,ink)
  ell(dst[0]-2,dst[1]-2,3,3,'765b52')
 arm(-1)
 coat=[('47dacf','178e93','105978'),('86a6d3','3e5d89','263557'),('f2af73','c44b2a','79313b')][alt]
 path([(-60,-14),(-69,-188,-38,-179,1,-180),(46,-182,63,-166,60,-10),(52,29,-51,29,-60,-14)],((-55,-130),(55,-3),*coat),7)
 path([(-60,-24),(-25,-12,30,-11,61,-24),(61,-5),(19,9,-19,9,-59,-6),(-60,-24)],'583a33',3)
 box(-11,-20,29,23,2,'e1ae56',3);box(-5,-15,17,12,1,'64402a',2)
 line([(6,-109),(6,-25)],2)
 for x in [-38,38]:
  path([(x-7,-146),(x+6,-146),(x+8,-23),(x-6,-22),(x-7,-146)],'453034',2)
  box(x-8,-102,17,13,1,'efbf63',2);box(x-5,-98,11,5,1,'40202a')
  line([(x-3,-86),(x-3,-24)],1.5,'b98555')
 for y in [-94,-70,-46]:ell(15,y,5,5,'ffe5ad',2.4)
 path([(-43,-141),(0,-154),(50,-142),(5,-99),(-43,-141)],'ce3233',3)
 line([(-23,-137),(4,-113),(35,-137)],3,'ffddac')
 for x in [-8,5,18]:ell(x,-129,2.7,2.7,'ffe1cc')
 arm(1)
 pos(1,-219+sin(4*t)*2.3,tilt+sin(t*3)*1.5+walk*sin(phase)*3)
 head(t,face,alt,look,costume);end();end()
 return pixels()
def bird(t,sick=0,wing=0,sing=0,zoom=2.3):
 init(410,330,zoom,205,274)
 for x in [-29,22]:
  line([(x-7,-64),(x,-12),(x-13,0)],9,'723415');line([(x,-20),(x+16,-4)],8,'723415')
  line([(x-6,-62),(x,-14),(x-12,-1)],4,'ffae28');line([(x,-16),(x+16,-4)],4,'ffc039')
 pos(0,-10,4*sin(5*t)+sick*(21+13*sin(12*t)))
 C.scale(1+.023*cos(19*t),1+.043*sin(21*t)-.14*sick)
 pos(-56,-85,sin(t*9)*6)
 path([(0,-3),(-124,18,-139,57),(-136,68,-115,66),(-123,79,-113,78),(-92,84,-8,44,16,18)],((-132,30),(-33,22),'ffe635','dc690e'),5)
 line([(-106,57),(-45,29)],4,'ae4911');end()
 path([(-87,-76),(-68,-161,-15,-183,49,-156),(125,-124,94,-23,22,-22),(-35,-15,-51,-45,-87,-76)],((17,-140),(60,-21),'fff831','ffbf06','e97406'),5)
 path([(64,-131),(95,-92,81,-55,56,-45),(22,-36,-6,-57,-7,-91)],'90fff6a0')
 pos(0,-126,-wing*60+6*cos(9*t))
 path([(0,0),(-51,-26,-78,17,-116,39),(-104,48,-93,45),(-106,59,-71,53),(-74,66,-42,59),(14,59,37,15,0,0)],((-55,3),(-31,62),'fff246','ffb400','e5770d'),4)
 for j in range(3):line([(-24-19*j,23),(-33-16*j,34,-50-16*j,35)],3,'e58b08')
 end()
 pos(31,-152,4*sin(8*t)+15*sick-10*sing)
 path([(-51,-14),(-82,-53,-70,-76,-64,-81),(-42,-77,-33,-65,-29,-64),(-49,-108,-33,-99),(-5,-92,2,-68,15,-62),(68,-57,86,-5,55,36),(26,72,-50,50,-55,19),(-59,4,-51,-14)],((-13,-61),(1,63),'fff963','ffde00','ffb710'),4)
 ell(0,23,18,9,'98ff8911')
 g=abs(sin(21*t))*(sing*20+sick*12)
 path([(50,13),(87,14),(65,28+g,49,25+g),(50,13)],'f48619',3)
 path([(50,12),(58,-7,68,-5,94,11),(84,18,56,20,50,12)],'ffac2a',3)
 if sick>.69 or t%1.95<.08:
  line([(4,-6),(17,6,33,-6)],5)
 elif sing>0:
  line([(4,-4),(16,-25,31,-5)],5)
 else:
  ell(18,-9,15,18,ink);ell(22,-15,5,6,'ffffff');ell(12,-4,2.6,3,'fffddb')
 if sick>.24:line([(3,-28),(22,-32,31,-41)],4)
 line([(-36,-36),(-30,-43,-18,-44)],5,'f4fff39b')
 end();end()
 return pixels()
