// Perspective sphere sweeps. Coordinates in world units, +Z toward viewer.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
using namespace std;
constexpr double tau=2*M_PI;
constexpr int W=1400,H=860;
struct V {double x,y,z;};
struct Pixel {float depth, r,g,b;};
static Pixel buf[H*2][W*2];
static unsigned char rgb[H][W][3];
double timeSec,yaw,pitch,lens;
int S;
double ease(double a,double b,double x){double t=clamp((x-a)/(b-a),0.,1.);return t*t*(3-2*t);}
V project(V p){
 double x=p.x*cos(yaw)-p.z*sin(yaw), z=p.z*cos(yaw)+p.x*sin(yaw);
 double y=p.y*cos(pitch)-z*sin(pitch), d=18-z*cos(pitch)-p.y*sin(pitch);
 return {S*(698+lens*x/d),S*(425-lens*y/d),d};
}
void sphere(V p,double radius,V metal,double emission=0){
 auto [x,y,d]=project(p); double scale=S*lens/d,r=radius*scale;
 for(int j=ceil(y-r);j<=y+r;j++) for(int i=ceil(x-r);i<=x+r;i++){
  double u=(i-x)/r,v=(j-y)/r,w=1-u*u-v*v;
  if(w<=0)continue;
  if(i<0||i>=W*S||j<0||j>=H*S){fprintf(stderr,"clip\n");exit(2);}
  w=sqrt(w);double depth=25-d+radius*w;
  Pixel &q=buf[j][i];if(depth<=q.depth)continue;
  double f=1-w, rim=f*f;
  // Softbox and narrow edge card reflected in the curved surface.
  double rx=2*w*u, ry=2*w*v, rz=2*w*w-1;
  double box=exp(-3*pow(rx+.42,2)-13*pow(ry+.69,2))*ease(-.55,.35,rz);
  double strip=exp(-35*pow(rx-.88,2)-2*ry*ry)*ease(-.8,.2,rz);
  double key=max(0.,-.45*u-.78*v+.43*w);
  double light=(.14+.54*key+.58*rim+.42*box+emission*.68)*pow(18/d,.85);
  double reflection=95*box+75*strip+57*rim;
  q={float(depth),float(light*metal.x+reflection),float(light*metal.y+reflection),float(light*metal.z+reflection)};
 }
}
const V gold{255,182,89},silver{167,200,234},steel{79,94,119};
V ring(double x,double r,double a){return {x,r*cos(a),r*sin(a)};}
V cable(double a,double t){
 double r=2.88*(1-ease(.16,1,t));
 return ring(-5.1+10*t,r,a+2.35*ease(.03,1,t));
}
int main(int argc,char**argv){
 timeSec=atoi(argv[1])/24.; S=atoi(argv[2]);
 yaw=-.48+.86*ease(1,19,timeSec);
 pitch=.12*cos(timeSec*.19);
 lens=1600+65*ease(2,17,timeSec);
 double roll=.13*timeSec,finish=ease(13.6,15,timeSec);
 for(int k=0;k<1800;k++){
  double a=tau*k/1800;
  sphere(ring(-5.32,2.88,a),.116,steel);
  sphere(ring(-5.20,2.88,a),.036,gold,.17);
  sphere(ring(-5.32,3.10,a),.019,silver,.24);
  if(k%15==0)for(int j=0;j<(k%150?5:12);j++)sphere(ring(-5.32,3.13+j*.009,a+roll),.012,silver,.35);
  if(k%3==0){
   sphere(ring(4.4,.91,a),.047,gold,.16+finish*.4);
   sphere(ring(4.59,.99,a),.018,silver,.25);
  }
 }
 for(int n=0;n<16;n++){
  double a=tau*n/16+roll;
  double t0=n==0?0:4.7+n*.29;
  double on=ease(t0-.2,t0+.3,timeSec), travel=(timeSec-t0-.3)/3.4;
  double wave=(timeSec-11-.08*n)/2.8;
  sphere(ring(-5.1,2.88,a),.225,on>.5?gold:silver,.18);
  sphere(ring(-4.92,2.88,a),.117,gold,on*1.6);
  for(int j=0;j<=1250;j++){
   double t=j/1250.,tail=max(travel,wave)-t;
   double hit=max(0.,1-abs(wave-t)*9);
   double active=ease(-.02,.02,tail), pulse=max(0.,1-abs(travel-t)*7);
   sphere(cable(a,t),.044+.011*active,active>.5?gold:silver,.04+active*.23+1.7*(hit+pulse));
  }
  for(double u:{travel,wave})if(u>0&&u<1)sphere(cable(a,u),.13,gold,2.3);
 }
 sphere({4.92,0,0},.78,gold,.08+.24*ease(3.35,3.9,timeSec)+finish*.23);
 auto center=project({4.92,0,0});fprintf(stderr,"%.2f %.2f\n",center.x/S,center.y/S);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  double c[]={1,1,2};
  for(int b=0;b<S;b++)for(int a=0;a<S;a++){
   Pixel q=buf[S*j+b][S*i+a];
   if(!q.depth)continue;
   // Screen-space contact: nearby raised surfaces block the upper-left key.
   double visibility=1;
   for(int offset:{3,7,13,21}){
    int px=S*i+a-S*offset/2, py=S*j+b-S*offset;
    if(px<0||py<0)continue;
    double dz=buf[py][px].depth-q.depth;
    visibility-=.16*ease(.007*offset,.018*offset,dz)*(1-ease(.32,1.15,dz));
   }
   double gain=visibility/(S*S);
   c[0]+=q.r*gain;c[1]+=q.g*gain;c[2]+=q.b*gain;
  }
  for(int k=0;k<3;k++)rgb[j][i][k]=min(255.,c[k]);
 }
 fwrite(rgb,1,sizeof rgb,stdout);
}
