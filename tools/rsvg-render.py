import ctypes, sys
from ctypes import c_void_p, c_char_p, c_int, c_double, POINTER, byref, Structure
R=ctypes.CDLL("librsvg-2.so.2"); C=ctypes.CDLL("libcairo.so.2"); G=ctypes.CDLL("libgobject-2.0.so.0")
G.g_type_init() if hasattr(G,'g_type_init') else None
R.rsvg_handle_new_from_file.restype=c_void_p
R.rsvg_handle_new_from_file.argtypes=[c_char_p,c_void_p]
class Dim(Structure): _fields_=[("width",c_int),("height",c_int),("em",c_double),("ex",c_double)]
R.rsvg_handle_get_dimensions.argtypes=[c_void_p,POINTER(Dim)]
C.cairo_image_surface_create.restype=c_void_p; C.cairo_create.restype=c_void_p
C.cairo_create.argtypes=[c_void_p]; C.cairo_scale.argtypes=[c_void_p,c_double,c_double]
C.cairo_surface_write_to_png.argtypes=[c_void_p,c_char_p]
R.rsvg_handle_render_cairo.argtypes=[c_void_p,c_void_p]
src,out,scale=sys.argv[1],sys.argv[2],float(sys.argv[3]) if len(sys.argv)>3 else 1.0
h=R.rsvg_handle_new_from_file(src.encode(),None)
if not h: sys.exit("rsvg: cannot open "+src)
d=Dim(); R.rsvg_handle_get_dimensions(h,byref(d))
w,ht=int(d.width*scale),int(d.height*scale)
surf=C.cairo_image_surface_create(1,w,ht); cr=C.cairo_create(surf)
C.cairo_set_source_rgb(cr,c_double(1),c_double(1),c_double(1)); C.cairo_paint(cr)
C.cairo_scale(cr,c_double(scale),c_double(scale))
R.rsvg_handle_render_cairo(h,cr)
C.cairo_surface_write_to_png(surf,out.encode())
print("rendered %dx%d -> %s" % (w,ht,out))
