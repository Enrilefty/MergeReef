"""Grassland travellers and a lilac-breasted roller."""
from math import sin,cos
from studio import CREAM, INK, render


def giraffe(f):
    a,b,c,d='b15837','e18331','ffba43','ffe592'
    y=33+f.bob
    h=13+f.breathe
    nx=41+f.nod
    f.legs(True,(16,32),y,5,3,(a,b,c))
    t=round(7+sin(f.t-.5)*3)
    f.line(b,2,(15,y-2),(10,y),(t,y+6))
    f.oval(t,y+8,2,3,'633043')
    f.oval(24,y,14,7,b)
    f.oval(23,y-1,13,6,c)
    f.line(d,2,(16,y+4),(24,y+6),(33,y+4))
    f.poly(c,(24,y+3),(28,y-6),(nx-3,h-3),(nx+3,h),(38,y+2),(35,y+6))
    f.line('863844',3,(28,y-5),(nx-4,h-2))
    f.line(d,2,(36,y+3),(nx+3,h+1))
    for x,v in [(15,y-2),(23,y-4),(19,y+2),(28,y+1),(33,y-4),
                (35,y-10),(nx-1,h+5)]:
        f.poly('a64b36',(x-2,v-1),(x,v-2),(x+2,v-1),(x+1,v+2),(x-1,v+2))
    f.legs(False,(16,33),y+3,5,3,(b,c,d),'42243b')
    for x in [nx-2,nx+4]:
        f.line('ea9041',2,(x,h-3),(x,h-8))
        f.oval(x,h-8,1,1,'753139')
    f.oval(nx+1,h,7,6,c)
    f.poly(c,(nx,h-3),(nx-8,h-7+f.ear),(nx-7,h-3+f.ear),(nx-3,h+1))
    f.line('f78365',2,(nx-6,h-5+f.ear),(nx-3,h-3))
    f.oval(nx+7,h+3,6,4,'ffe5ad')
    f.eye(nx+3,h-1,True)
    f.box(nx+11,h+1,2,1,a)
    f.line(a,1,(nx+12,h+4),(nx+9,h+5),(nx+7,h+4))
    f.oval(nx-1,h+2,2,1,'ff925e')


def elephant(f):
    a,b,c,d='55537e','777bac','969fcc','c8c8ed'
    y=32+f.bob
    h=y-4+f.nod
    f.legs(True,(16,34),y+5,4,7,(a,b,c),a)
    t=round(7+sin(f.t)*3)
    f.line(a,2,(12,y-4),(8,y),(t,y+7))
    f.oval(t,y+8,2,2,'473e65')
    f.oval(25,y,17,13,b)
    f.oval(26,y-3,16,11,c)
    f.line(d,2,(12,y-10),(20,y-14),(31,y-14))
    f.legs(False,(16,35),y+5,4,7,(a,c,d),'e1dcf6',True)
    lift=round(5+sin(f.t-.65)*(7 if f.idle else 4))
    f.oval(41,h,11,11,c)
    f.oval(41,h+3,10,8,b)
    f.oval(43,h,9,8,c)
    f.line(b,6,(49,h+2),(49,h+10),(53,h+14-lift*.3),(57,h+13-lift))
    f.line(c,4,(50,h+1),(50,h+10),(54,h+13-lift*.3),(58,h+12-lift))
    f.line(d,2,(51,h+3),(51,h+9),(55,h+12-lift*.3),(58,h+11-lift))
    f.box(57,h+10-lift,4,2,a)
    f.poly(CREAM,(44,h+7),(48,h+8),(53,h+7),(50,h+10),(46,h+11),(44,h+10))
    e=28+f.ear
    f.oval(e,h,10,12,a)
    f.oval(e,h-1,10,11,c)
    f.oval(e,h,7,9,'dc8ca9')
    f.oval(e+1,h+1,5,7,'f1aab4')
    f.line(d,2,(e-8,h-8),(e-3,h-12),(e+3,h-12))
    f.eye(43,h)
    f.box(39,h+4,5,2,'e899b2')
    f.line(d,2,(40,h-9),(45,h-9),(48,h-7))


def lion(f):
    a,b,c,d='ae5225','e48a2f','ffbf48','ffe580'
    y=35+f.bob
    h=y-6+f.nod
    f.legs(True,(20,38),y+4,5,4,(a,b,c))
    end=round(y-8+6*cos(f.t))
    f.line('ad5226',3,(22,y+3),(13,y+6),(9,y+4),(7,end))
    f.line('ffb63b',1,(20,y+3),(13,y+5),(10,y+3),(8,end))
    f.oval(7,end-1,3,4,'853239')
    f.oval(6,end-2,2,3,'d55424')
    f.oval(28,y+2,14,8,b)
    f.oval(28,y,13,7,c)
    f.oval(28,y+6,9,3,d)
    f.line(d,2,(19,y-5),(25,y-7),(35,y-6))
    f.legs(False,(21,36),y+5,5,5,(a,c,d),'ffe593',True)
    # A ruff made of overlapping locks, with an asymmetric golden rim.
    for j in range(10):
        q=j*.628+sin(f.t)*.035
        yy=h+sin(q)*10
        xx=42+cos(q)*10
        f.oval(xx,yy,5,5,'893339')
        f.oval(xx,yy-2,4,4,'b94226' if j<5 else 'de5a26')
    f.oval(42,h,13,13,'bb4422')
    for j in range(4):
        q=1.7+j*.48
        xx,yy=42+cos(q)*11,h+sin(q)*11
        f.poly('e56a28',(xx-3,yy-2),(xx+3,yy+1),(xx+1,yy+3),(xx-3,yy+1))
    f.line('ff9725',2,(31,h-8),(34,h-12),(39,h-14))
    f.oval(38,h-7,4,4,'ffc656')
    f.oval(38,h-7,2,2,'d06542')
    f.oval(46,h,10,9,c)
    f.oval(51,h+4,7,5,CREAM)
    f.eye(47,h-1)
    f.box(45,h-6,4,1,'7f3331')
    f.poly('4b2231',(51,h+1),(57,h+1),(54,h+4))
    f.line('9d4430',1,(54,h+4),(53,h+5),(50,h+5))
    f.dot(49,h+3,b)
    f.dot(51,h+4,b)
    f.poly('ee832f',(38,h-6),(42,h-10),(50,h-10),(46,h-7),(42,h-8),(40,h-5))


def zebra(f):
    a,b,c,d='39334d','acaacb','f9f5ed','ffffff'
    y=30+f.bob
    h=20+f.nod
    f.legs(True,(17,36),y+3,6,3,(a,b,c))
    t=round(7+sin(f.t)*3)
    f.line(a,2,(15,y-4),(9,y-1),(t,y+8))
    f.oval(t,y+9,2,4,'31283e')
    f.oval(26,y,16,9,b)
    f.oval(26,y-2,15,8,c)
    for x in [15,20,26,32]:
        f.poly(a,(x,y-9+abs(x-23)*.32),(x+3,y-9+abs(x-23)*.32),
               (x+1,y+2),(x-2,y+5),(x-1,y-4))
    f.poly(c,(29,y+4),(33,y-9),(39,h-7),(47,h-6),(46,h+3),(37,y+5))
    f.poly(a,(30,y-7),(31,h-6),(34,h-6),(35,h-10),(42,h-10),(45,h-6),
           (40,h-4),(34,y-4))
    for i in range(3):
        f.poly(a,(36-i,h-2+i*4),(46-i*2,h+i*4),(43-i*2,h+2+i*4),(35-i,h+i*4))
    f.legs(False,(17,36),y+3,6,3,(b,c,d),a)
    f.oval(46,h,8,7,c)
    f.oval(52,h+4,6,5,'605875')
    f.oval(54,h+4,3,3,'908599')
    f.poly(c,(42,h-5),(39-f.ear,h-13),(44-f.ear,h-10),(45,h-5))
    f.line('ffb3b3',1,(41-f.ear,h-10),(43,h-7))
    f.line(a,2,(40,h-4),(43,h-2))
    f.line(a,2,(39,h),(42,h+2))
    f.eye(47,h-2,False)
    f.box(44,h+2,3,1,'ee9c90')
    f.dot(55,h+2,a)
    f.line(a,1,(56,h+6),(52,h+7),(50,h+6))


def roller(f):
    a,b,c,d='293365','2369ac','1abdd0','9ef6df'
    y=27+f.breathe
    wing=round(sin(f.t)*(5 if f.idle else 19))-(5 if f.idle else 0)
    q=round(cos(f.t)*4)
    f.poly(a,(28,y),(29+q,y+wing),(41+q,y+wing*.96),(41,y))
    f.poly(b,(30,y),(32+q,y+wing),(41+q,y+wing*.96),(39,y))
    f.line(a,2,(29,y+4),(4,y+8+f.nod))
    f.line(a,2,(28,y+4),(5,y+14+f.nod))
    f.poly(c,(31,y+3),(12,y+4),(10,y+9),(23,y+9))
    f.oval(32,y+2,13,7,b)
    f.oval(35,y+3,11,6,'d68edd')
    f.oval(42,y-2,8,8,'924489')
    f.oval(42,y-4,9,6,c)
    f.line(d,2,(35,y-7),(40,y-10),(47,y-9))
    f.poly(CREAM,(38,y-2),(43,y-6),(51,y-6),(49,y-3),(40,y))
    f.eye(46,y-4,True)
    f.poly('352741',(50,y-5),(60,y-3),(51,y))
    for j in range(5):
        u=10+j*3+q
        v=y+wing*(1-j*.118)
        f.poly(a,(34,y),(u-4,v),(u+3,v+2),(31,y+4))
        f.line(b,2,(u+1,v),(30,y))
    f.poly(c,(39,y),(24+q,y+wing*.78),(15+q,y+wing*.82),(28,y+4))
    f.line(d,2,(26+q,y+wing*.63),(36,y-1))


if __name__ == '__main__':
    render(giraffe,elephant,lion,zebra,roller)
