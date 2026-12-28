import sys;from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);im=[Image.open(x).convert('RGB') for x in f];w=max(i.width for i in im);h=max(i.height for i in im);s=Image.new('RGB',(w*c,h*((len(im)+c-1)//c)))
for k,i in enumerate(im):s.paste(i,(k%c*w,k//c*h))
s.save(o,quality=88)
