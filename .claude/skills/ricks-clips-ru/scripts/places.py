from stage import *
wood='975338';oak='bd7541';iron='535065';steel='9798ae';umber='532c28';brass='bc7526';gilt='f6bc54';dark='2a2130';coal='302d45';teal='168889'
def cart(b,x,z,rng):
 b.push(T(x,0,z))
 b.shadow(0,.02,0,2.5,3.3,.96)
 for i in [-1,1]:
  for j in [-1,1]:
   b.cyl((.52*i,.27,.51*j),.215,.13,iron,2,Z(pi/2))
   b.cyl((.6*i,.27,.51*j),.11,.06,steel,2,Z(pi/2),True)
 b.box((0,.47,0),(1.25,.15,1.61),dark)
 b.box((0,.83,0),(1.33,.68,1.66),'90422c',2)
 for h in (.57,1.125):b.box((0,h,0),(1.4,.09,1.73),iron,2)
 for i in (-1,1):
  for j in (-1,1):
   b.box((.63*i,.84,.8*j),(.13,.61,.12),iron,2)
   for k in range(3):b.orb((.63*i,.68+k*.14,.866*j),.026,steel,2)
 for i in range(78):
  x=rng.uniform(-.53,.53);z=rng.uniform(-.68,.68)
  b.thing('stone',(x,1.39-.45*(x*x+z*z),z),rng.uniform(.12,.235),rng.choice(['2f2a39','514557','272438','1f2238']),15,Y(i))
 b.pop()
def lantern(b,x,y,z,k=1):
 b.push(T(x,y,z)@scale(k,k,k))
 b.cyl((0,0,0),.113,.315,'ffbd45',4)
 for h in [-.19,.19]:
  b.cyl((0,h,0),.153,.061,brass,2)
  b.cyl((0,h*1.19,0),.117,.035,dark,2)
 for j in range(5):b.cyl((.122*sin(j*1.257),0,.122*cos(j*1.257)),.012,.37,dark,2,None,True)
 b.orb((0,.24,0),(.126,.083,.126),iron,2)
 b.glow((0,0,.156),1.39,'ff9e35',.85)
 b.glow((0,0,.15),.69,'ffbb50',.98)
 b.pop()
def tracks(b,day=False):
 rng=random.Random(323)
 b.box((0,-.134,-14),(17,.26,67),'c28b58' if day else '715667',6)
 for j in range(-73,24):
  z=j*.65
  b.box((0,.036,z),(.085,1.76,.214),rng.choice([wood,'9d6451','78433e']),1,Z(pi/2))
  for s in [-1,1]:
   b.box((s*.55,.087,z),(.214,.04,.165),iron,2)
   for dx in [-.087,.087]:b.cyl((s*.55+dx,.11,z),.017,.037,'787180',2,None,True)
 for x in [.55,-.55]:
  b.box((x,.101,-14),(.106,.063,66),'532e35',2)
  b.box((x,.144,-14),(.079,.046,66),steel,2)
  b.box((x,.17,-14),(.082,.011,66),'bfb5ad',2)
 for j in range(5500):
  z=rng.uniform(-29,9);x=rng.uniform(-2.7,2.7);s=rng.uniform(.015,.094)
  if abs(x)<.88:s*=.52
  b.thing('stone',(x,.008,z),(s*1.3,s*.8,s),rng.choice(['a2715c','b9a08a','b47346','67424a'] if day else ['40364f','473d52','968280','7c6265','574554']),3,Y(j))
def mine():
 b=Set();rng=random.Random(24);R=rng.uniform
 tracks(b)
 for j in range(-12,5):
  z=3.8*j
  for s in [-1,1]:
   b.box((s*2.24,1.61,z),(.28,3.35,.33),wood,1,Z(s*.078))
   b.box((s*1.89,2.854,z),(.23,1.05,.255),oak,1,Z(s*.81))
   b.box((s*2.12,2.98,z),(.39,.32,.39),umber,1)
   for h in [.19,.41,2.71,3.01]:
    x=s*(2.36-.078*h)
    b.box((x,h,z),(.305,.132,.384),iron,2,Z(s*.078))
    b.cyl((x,h,z+.203),.042,.038,steel,2,X(pi/2),True)
   b.shadow(s*2.28,.021,z,1.7,1.32,.86)
   for k in range(12):
    x=s*R(2.81,3.37)
    b.thing('rock',(x,R(-.45,3.8),z+R(-2.,2.)),(R(.62,1.03),R(.59,1.3),R(.86,1.71)),rng.choice(['544061','695167','654553','544466','3c354f']),15,Z(R(-.32,.32)))
   for k in range(34):
    h=R(.08,.47)
    b.thing('stone',(s*R(1.93,2.6),.013,z+R(-1.9,1.9)),(h*1.2,h,h),rng.choice([coal,'57405c','453245','343143']),15,Y(k))
   for y in [1.3,1.6,1.9]:
    b.box((2.32*s,y,z),( .104,3.85,.21),'7d4c36',1,X(pi/2)@Z(.001))
  b.box((0,3.33,z),(.3,4.95,.39),'ae6942',1,Z(pi*.5))
  b.box((0,3.145,z),(4.57,.082,.282),umber,1)
  for x in [-2,-1.74,0,1.74,2]:b.cyl((x,3.33,z+.22),.05,.05,iron,2,X(pi/2),True)
  for k in range(5):b.thing('rock',(R(-2.33,2.33),4.08,z+R(-2,2)),(1.75,.664,1.35),'514058',15,Y(k))
  b.cyl((-1.47,2.875,z),.022,.535,dark,2,None,True)
  lantern(b,-1.47,2.351,z)
  for x,h in [(1.66,2.52),(1.87,2.36),(-1.5,2.69)]:
   for k in range(9):
    def pp(k):return (x,h-.31*sin(k*pi/9),z+3.8*k/9)
    b.bar(pp(k),pp(k+1),.021,dark)
  for x in [-1,0,1]:b.box((1.85+x*.105,3.058,z),(.069,.086,3.83),iron,2)
 b.box((0,4.27,-14),(8,.8,65),coal,15)
 for x in [-1,1]:b.box((3.46*x,1.83,-14),(1.,4,65),coal,15)
 b.box((0,1,-43),(24,23,.3),'474467',4)
 for x,z in [(1.97,-4.66),(-1.38,-8.8),(1.27,-14),(1.47,-22),(-1.21,-27),(1.45,6.45)]:
  cart(b,x,z,rng)
 for z in [-1.87,-12.45,-23.82]:
  b.push(T(-2.162,0,z)@Y(.65))
  for i in range(7):b.box((0,.079+i*.127,0),(.74,.111,.77),oak if i%2 else wood,1)
  for i in [-1,1]:
   b.box((i*.32,.45,.39),(.113,.92,.08),umber,1)
   b.box((0,.44+i*.38,.39),(.115,.78,.08),wood,1,Z(pi/2))
  b.box((0,.44,.434),(.125,1.,.047),oak,1,Z(.74))
  b.bar((.34,0,.47),(-.08,1.3,.46),.04,oak,1)
  b.bar((-.38,1.08,.46),(.24,1.32,.46),.067,steel)
  b.shadow(0,.018,0,1.83,1.84)
  b.pop()
 return b
def outside():
 b=Set();rng=random.Random(88);R=rng.uniform
 tracks(b,True)
 b.box((0,8,0),(113,110,111),'ffffff',16)
 b.box((0,-.37,-9),(85,.6,75),'ba8759',6)
 for s in (-1,1):
  for j in range(47):
   x=s*R(8,44);z=R(-41,8);h=R(3,15)
   b.thing('rock',(x,-2,z),(R(3,7),h,R(4,8)),rng.choice(['b87762','984d43','ce7852','e59261']),3,Y(j))
  for j in range(19):
   x=s*R(5.6,11);z=R(-18,-5)
   b.thing('rock',(x,1,z),(3,R(2.4,7.),3),rng.choice(['b87762','984d43','ce7852','e59261']),3,Y(j))
  for j in range(40):
   b.thing('rock',(s*R(3.82,6),R(0,4),-6.8+R(-1,1)),(1.7,1.7,1.39),rng.choice(['a76b58','a55d45','bb7855']),3,Y(j))
  for j in range(230):
   x=s*R(1.34,5);z=R(-5,6);h=R(.085,.41)
   for a in [-.7,-.3,0,.2,.9]:
    b.bar((x,0,z),(x+.23*a,h*(1-.5*abs(a)),z+.15*sin(j*a)),.039,rng.choice(['858645','fab440','b7be43']),0,True)
  for i in range(9):
   b.box((s*(1.92-.023*i),1.62,-6.1-i*.45),(.36,3.28,.4),wood,1,Z(s*.08))
   b.box((0,3.3,-6.1-i*.45),(.31,4.25,.42),oak,1,Z(pi/2))
  b.box((s*2.135,1.73,-5.82),(.45,3.5,.42),wood,1)
  b.box((s*2.07,2.86,-5.54),(.33,1.47,.27),oak,1,Z(s*.78))
  for i in range(5):
   b.box((s*2.23,.46+.55*i,-5.786),(.59,.087,.64),iron,2)
  lantern(b,s*1.766,2.24,-5.57,1.12)
  for j in range(5):
   x=s*3;z=2.3*j-5.
   b.box((x,.53,z),(.182,1.08,.18),wood,1)
   b.box((x,1.12,z),(.198,.086,.2),iron,2)
   for y in [.37,.86]:b.box((x,y,z+1.16),(.11,2.35,.164),oak,1,X(pi/2))
 b.box((0,1.55,-10),(5.9,4,.2),'170e20')
 b.box((0,3.61,-5.96),(.43,5.37,.62),wood,1,Z(pi/2))
 b.box((0,3.96,-5.96),(5.58,.21,.77),iron,2)
 for x in [-2.4,-2.19,-1.24,1.24,2.19,2.4]:b.cyl((x,3.6,-5.628),.061,.072,steel,2,X(pi/2),True)
 b.box((0,3.595,-5.58),(.63,2.17,.09),'4f2420',1,Z(pi/2))
 for sg in (-1,1):
  b.bar((-.44*sg,3.36,-5.49),(.3*sg,3.85,-5.49),.031,gilt)
  b.bar((.12*sg,3.92,-5.49),(.46*sg,3.655,-5.49),.051,gilt)
 for i in range(16):b.thing('rock',(R(-6,6),4.84,-9.5),(2.8,2.66,2.7),'ae6b56',3,Y(i))
 b.push(T(1.2,3.43,-9.6))
 for i in [-1,1]:
  for j in [-1,1]:
   b.bar((i*2.31,0,j*1.29),(i*.88,7,j*.82),.263,wood,1,True)
   for k in range(3):
    b.bar((i*(2.22-.42*k),2*k,j*1.12),(-i*(1.95-.42*k),2*k+2,j*1.03),.138,oak,1,True)
    b.box((0,2*k+2,j*1.),(4.1-.71*k,.18,.199),iron,2)
 b.box((0,7,0),(3.42,.32,2.8),iron,2)
 for j in [-1,1]:
  b.thing('ring0.076',(0,8,j*.45),1.31,iron,2)
  for i in range(6):b.box((0,8,j*.45),(.081,2.6,.09),brass,2,Z(i*pi/6))
 b.cyl((0,8,0),.224,1.75,gilt,2,X(pi/2))
 for j in [-1,1]:b.bar((0,9.35,j*.45),(-21,4,j*.45),.05,dark)
 b.pop()
 cart(b,1.65,-3.21,rng);cart(b,-1.85,2.65,rng)
 return b
