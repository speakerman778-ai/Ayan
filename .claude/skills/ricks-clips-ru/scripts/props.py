from places import *
def ring(b,p,r,c,w='0.076',R=None):
 b.thing('ring'+w,p,r,c,2,R)
def wheel(b,angle):
 b.push(T(.598,.68,.128)@Z(angle))
 ring(b,(0,0,0),.099,'d82726','0.178')
 for j in range(3):b.box((0,0,0),(.017,.19,.02),'c32c24',2,Z(j*pi/3))
 b.cyl((0,0,0),.033,.062,brass,2,X(pi/2),True)
 b.cyl((0,0,.037),.023,.016,'edd09b',2,X(pi/2),True)
 b.orb((0,.096,0),.019,'ffdc73',2)
 b.pop()
def tank(b,angle=0,xray=0):
 b.push(T(-.02,.68,0))
 cyl=[(0,.124,.817,'283442'),(-.43,.105,.07,'343443'),(.435,.089,.08,brass)]
 if not xray:
  for x,r,h,c in cyl:b.cyl((x,0,0),r,h,c,2,Z(pi/2))
  for j in [-1,1]:b.orb((j*.402,0,0),(.092,.124,.124),'313c50',2)
 else:
  b.box((0,0,-.072),(.934,.235,.04),'183a63',2)
  for s in (-1,1):
   b.box((0,s*.116,0),(.94,.016,.15),brass,2)
   b.box((.47*s,0,0),(.018,.243,.144),brass,2)
  for j in range(64):
   t=angle*.42+j*37
   x=(t*.37)%1*.86-.43
   y=.081*sin(j*43+t*3)
   b.orb((x,y,.022),.012,'5ed7ff',4)
   b.orb((x+.016*cos(t),y+.017*sin(t),.022),.011,'42afff',4)
  b.glow((0,0,.077),.51,'2b93ff',.31)
 for i in (-1,1):
  for x,h in [(.325,.06),(.383,.013)]:
   b.cyl((x*i,0,0),.131,h,gilt,2,Z(pi/2))
  b.box((.325*i,-.142,0),(.06,.246,.082),brass,2)
  b.cyl((.325*i,-.211,0),.066,.063,gilt,2)
  b.cyl((.325*i,0,.133),.017,.019,'fff6a8',2,X(pi/2),True)
 b.cyl((.521,0,0),.044,.151,gilt,2,Z(pi/2))
 b.cyl((.62,0,0),.066,.162,brass,2)
 b.cyl((.62,0,.068),.032,.158,'cb9b61',2,X(pi/2))
 for h in [-.114,-.193]:b.cyl((.62,h,0),.053,.041,gilt,2,None,True)
 b.cyl((.62,-.16,0),.034,.109,dark,2)
 b.pop()
 wheel(b,angle)
def hatch(b,door):
 b.push(T(.665,0,0)@Y(pi/2))
 for j in [-1,1]:
  b.box((0,j*.363,0),(.763,.119,.043),teal,2)
  b.box((.333*j,0,0),(.103,.76,.046),teal,2)
  for k in [-1,1]:b.box((j*.264,k*.275,0),(.132,.17,.044),teal,2)
 ring(b,(0,0,.012),.316,gilt,'0.110')
 ring(b,(0,0,.036),.304,dark,'0.039')
 for j in range(-3,4):
  x=j*.083
  b.cyl((x,0,.016),.008,2*sqrt(.31**2-x*x),steel,2,None,True)
 for h in [-.183,.183]:
  b.cyl((.35,h,.071),.042,.153,gilt,2)
  b.cyl((.35,h,.071),.027,.184,'593e41',2)
 b.push(T(.35,0,.071)@Y(door)@T(-.35,0,0))
 b.cyl((0,0,0),.329,.042,'137770',2,X(pi/2))
 for j in (-1,1):
  ring(b,(0,0,.021*j),.312,gilt,'0.077')
  ring(b,(0,0,.022*j),.261,'13645c','0.043')
  b.cyl((0,0,.025*j),.174,.013,'116562',2,X(pi/2))
  for i in range(10):
   a=i*pi/5
   b.orb((.297*cos(a),.297*sin(a),.038*j),.014,'ffe8a2',2)
 b.cyl((0,0,.049),.053,.064,brass,2,X(pi/2),True)
 b.box((-.19,0,.078),(.49,.054,.051),gilt,2)
 b.orb((-.396,0,.077),(.054,.047,.07),'db3926',2)
 for h in [-.177,.177]:b.box((.305,h,0),(.11,.051,.035),brass,2)
 b.pop();b.pop()
def cage(b,t,door=1.95,angle=0,air=0,xray=0):
 for j in (-1,1):
  b.box((0,j*.418,0),(1.36,.051,.806),'11605d',2)
  b.box((0,j*.448,0),(1.365,.018,.82),brass,2)
  b.box((0,j*.371,0),(1.31,.026,.741),dark,0)
  for z in [-.388,.388]:
   b.box((j*.611,0,z),(.097,.808,.054),'198780',2)
   b.box((0,.369*j,z),(1.324,.089,.05),'197f77',2)
   b.box((j*.65,0,z),(.027,.841,.067),brass,2)
   b.box((j*.557,0,z),(.017,.691,.051),gilt,2)
   b.box((0,.329*j,z),(1.124,.018,.059),brass,2)
   for i in range(11):
    x=-.607+i*.1214
    b.orb((x,.373*j,z*1.074),(.013,.013,.009),gilt,2)
   for i in range(5):b.orb((j*.608,.124*(i-2),z*1.074),(.013,.013,.009),gilt,2)
   b.thing('screen',(0,0,z), (1.175,.717,1),'9fd5ed',8,None,.084 if z>0 else .079)
  b.box((j*.538,-.477,0),(.096,.067,.63),'352c3a',2)
 b.box((-.639,0,0),(.038,.719,.753),'2e4555',2)
 b.cyl((-.035,-.214,0),.027,1.237,oak,1,Z(pi/2))
 b.shadow(0,-.35,0,1.,.54,.78)
 for i in [-1,1]:
  b.cyl((i*.55,-.214,0),.055,.062,brass,2,Z(pi/2))
  b.box((i*.55,-.296,0),(.04,.173,.04),steel,2)
 b.box((0,-.39,.433),(.296,.095,.021),brass,2)
 for i in range(3):b.box((0,-.382+i*.017,.445),(.2-.027*i,.006,.005),dark,2)
 tank(b,angle,xray);hatch(b,door)
 if air:
  for i in range(57):
   u=(t*1.26+i*.153)%1
   if air==1:
    xyz=(1.16-1.33*u,.19*sin(i*3.8+u*4),.16*cos(i*2.1))
    co='b7f7f6'
   else:
    xyz=(.57-u*.79,.34-.42*sin(u*2.4)+.1*cos(i*.47+u*9),.13*cos(i*13+u*7))
    co='44d7ff'
   b.glow(xyz,.012+.024*sin(pi*u),co,sin(pi*u),11)
   if i%9==0:b.glow(xyz,.32,co,.19*sin(pi*u))
def oilLamp(b,t):
 b.cyl((0,.11,0),.287,.211,'926240',2)
 for y in [.032,.162,.217,.846,.92,1.19]:
  b.cyl((0,y,0),.3 if y<1 else .2,.035,'be8840',2)
 b.cyl((0,1.031,0),.194,.313,iron,2)
 for i in range(24):
  a=i*pi/12
  b.cyl((.2*sin(a),1.043,.2*cos(a)),.009,.29,gilt,2,None,True)
 b.cyl((0,.256,0),.116,.071,brass,2)
 b.cyl((0,.312,0),.033,.068,dark,2)
 for i in range(5):
  a=.57+i*tau/5
  b.cyl((.248*sin(a),.524,.248*cos(a)),.018,.752,brass,2)
 b.thing('screen',(0,.514,0),(.247,.58+.057*sin(t*22),1),'ffdc32',13)
 b.glow((0,.5,.064),1.32,'ff922b',.66)
 b.glow((0,.46,.069),.41,'ffe551',.85)
 b.thing('ball',(0,.534,0),(.215,.352,.215),'ffe6ae',8,None,.13)
 ring(b,(0,1.32,0),.136,brass,'0.110')
 b.shadow(0,.008,0,1.12,1.)
