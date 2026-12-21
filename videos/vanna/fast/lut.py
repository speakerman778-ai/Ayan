import bpy,numpy as np,sys
N=48; S=bpy.context.scene
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.42
g=np.arange(N)/(N-1); lo,hi=-10.,5.  # log2
v=np.where(g==0,0,2**(lo+(hi-lo)*g)); b,gg,r=np.meshgrid(v,v,v,indexing='ij')
a=np.stack([r,gg,b,np.ones_like(r)],-1).reshape(N,N*N,4).astype('f')
im=bpy.data.images.new('l',N*N,N,float_buffer=True); im.colorspace_settings.name='Linear Rec.709'; im.pixels.foreach_set(a.ravel()); im.update()
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_depth='8'; im.save_render('lut.png',scene=S)
