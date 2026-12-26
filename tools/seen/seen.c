// seen file.bin radius views size [jetty x z] -> file.bin.vis : per triangle bit0 front seen, bit1 back seen
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
typedef float F;
int main(int c,char**v){FILE*f=fopen(v[1],"rb");fseek(f,0,2);long n=ftell(f)/36;rewind(f);F*P=malloc(n*36);if(fread(P,36,n,f)!=(size_t)n)return 1;fclose(f);double R0=atof(v[2]);int NV=atoi(v[3]),S=atoi(v[4]);int jet=c>6;double jx=jet?atof(v[5]):0,jz=jet?atof(v[6]):0;unsigned char*O=calloc(n,1);
F far=0;for(long i=0;i<n*3;i++){F r=hypotf(P[i*3],P[i*3+2]);if(r>far&&r<R0*2)far=r;}
/* where the sea comes: squares of a metre, blocked where something stands between 0.3 and 2 m high, filled from the open water inwards */
int GN=(int)(far*2)+40;unsigned char*G=calloc(GN*GN,1);
for(long t=0;t<n;t++){F*p=P+t*9;F y0=fminf(p[1],fminf(p[4],p[7])),y1=fmaxf(p[1],fmaxf(p[4],p[7]));if(y1<.3f||y0>2)continue;F l=0;for(int j=0;j<3;j++){F*A=p+j*3,*B=p+((j+1)%3)*3;F d=hypotf(hypotf(A[0]-B[0],A[1]-B[1]),A[2]-B[2]);if(d>l)l=d;}int m=(int)(l/.45f)+1;if(m>400)m=400;
for(int a=0;a<=m;a++)for(int b=0;a+b<=m;b++){F u=(F)a/m,w=(F)b/m,y=p[1]+u*(p[4]-p[1])+w*(p[7]-p[1]);if(y<.3f||y>2)continue;int gx=(int)(p[0]+u*(p[3]-p[0])+w*(p[6]-p[0])+GN/2.f),gz=(int)(p[2]+u*(p[5]-p[2])+w*(p[8]-p[2])+GN/2.f);if(gx>=0&&gz>=0&&gx<GN&&gz<GN)G[gz*GN+gx]=1;}}
{int*Q=malloc(GN*GN*4),q0=0,q1=1;Q[0]=0;G[0]=2;while(q0<q1){int g=Q[q0++],gx=g%GN,gz=g/GN;int N4[4][2]={{gx+1,gz},{gx-1,gz},{gx,gz+1},{gx,gz-1}};for(int j=0;j<4;j++){int a=N4[j][0],b=N4[j][1];if(a>=0&&b>=0&&a<GN&&b<GN&&!G[b*GN+a])G[b*GN+a]=2,Q[q1++]=b*GN+a;}}free(Q);}
/* small things are left out from a distance (cellFar): they hide nothing */
int*C2=calloc(n*2,sizeof(int));unsigned char*tiny=calloc(n,1);for(long t=0;t<n;t++){F*p=P+t*9;F e=0;for(int j=0;j<3;j++){F*A=p+j*3,*B=p+((j+1)%3)*3;F d=(A[0]-B[0])*(A[0]-B[0])+(A[1]-B[1])*(A[1]-B[1])+(A[2]-B[2])*(A[2]-B[2]);if(d>e)e=d;}tiny[t]=e<.36f*.36f;}
#pragma omp parallel
{F*Z=malloc(S*S*4);int*I=malloc(S*S*4);F*X=malloc(n*3*12);unsigned char*o=calloc(n*2,1);
#pragma omp for schedule(dynamic,8)
for(int k=0;k<NV;k++){unsigned s=k*2654435761u+12345;
#define RN ((s=s*1664525u+1013904223u),(s>>8)/16777216.0)
double a=RN*6.283185,q=RN,d,r,h;/* near the shore mostly; inside the outline too (coves, gates, arches) */
if(q<.3){r=far*(.3+.7*sqrt(RN));}else if(q<.75)r=far+2+30*RN*RN;else r=far+30+230*RN;h=1.3+RN*RN*(q<.75?14:26);if(RN<.12)h=12+40*RN;int moor=jet&&k%4==0;
F ex=cos(a)*r,ez=sin(a)*r,ey=h;/* one in four: moored, the camera round the boat at the jetty */if(moor){double w=3.5+14*RN*RN;ex=jx+cos(a)*w;ez=jz+sin(a)*w;ey=2+7*RN;}/* where a boat or a camera can be: open water below (nothing between the waves and the eye), or well clear above everything */
{F low=-1e9,top=-1e9;for(long t=0;t<n;t++){F*p=P+t*9;F D=(p[3]-p[0])*(p[8]-p[2])-(p[6]-p[0])*(p[5]-p[2]);if(fabsf(D)<1e-6f)continue;F px=ex-p[0],pz=ez-p[2];F u=(px*(p[8]-p[2])-(p[6]-p[0])*pz)/D,w=((p[3]-p[0])*pz-px*(p[5]-p[2]))/D;if(u<0||w<0||u+w>1)continue;F y=p[1]+u*(p[4]-p[1])+w*(p[7]-p[1]);if(y>top)top=y;if(y<ey&&y>low)low=y;}
int gx=(int)(ex+GN/2.f),gz=(int)(ez+GN/2.f);int sea=gx<0||gz<0||gx>=GN||gz>=GN||G[gz*GN+gx]==2;int wall=0;/* (never closer to a wall than a boat can be) */for(int a=moor?-1:-2;a<=(moor?1:2);a++)for(int b=moor?-1:-2;b<=(moor?1:2);b++){int u=gx+a,w=gz+b;if(u>=0&&w>=0&&u<GN&&w<GN&&G[w*GN+u]==1)wall=1;}
if(!(sea&&low<.4&&!wall)&&(top>ey-1.5||top<.3||moor))continue;}
double tx=(RN-.5)*R0*1.6,tz=(RN-.5)*R0*1.6,ty=RN*RN*40;if(q<.3&&RN<.5){tx=ex+cos(RN*6.28)*20;tz=ez+sin(RN*6.28)*20;}
double fx=tx-ex,fy=ty-ey,fz=tz-ez,l=sqrt(fx*fx+fy*fy+fz*fz);fx/=l;fy/=l;fz/=l;double sx=-fz,sz=fx,sl=hypot(sx,sz);if(sl<1e-3)continue;sx/=sl;sz/=sl;double ux=-fy*sz,uy=fx*sz*-1*-1,uz;ux=sx*0;/* up = s x f */
ux=0*fz-sz*fy;uy=sz*fx-sx*fz;uz=sx*fy-0*fx;
double fov=q>.75?.35:.75;double K=S/2/tan(fov);
for(long i=0;i<n*3;i++){F x=P[i*3]-ex,y=P[i*3+1]-ey,z=P[i*3+2]-ez;X[i*3]=x*sx+z*sz;X[i*3+1]=x*ux+y*uy+z*uz;X[i*3+2]=x*fx+y*fy+z*fz;}
for(int i=0;i<S*S;i++){Z[i]=0;I[i]=-1;}
for(int pass=0;pass<2;pass++)for(long t=0;t<n;t++){if(tiny[t]!=pass)continue;F*p=X+t*9;F W[8][3];int m=0;/* clip near .15 */for(int j=0;j<3;j++){F*A=p+j*3,*B=p+((j+1)%3)*3;int ia=A[2]>.15f,ib=B[2]>.15f;if(ia){memcpy(W[m++],A,12);}if(ia!=ib){F u=(.15f-A[2])/(B[2]-A[2]);for(int e=0;e<3;e++)W[m][e]=A[e]+u*(B[e]-A[e]);m++;}}
if(m<3)continue;F q2[8][3];for(int j=0;j<m;j++){F w=1/W[j][2];q2[j][0]=S/2+W[j][0]*w*K;q2[j][1]=S/2-W[j][1]*w*K;q2[j][2]=w;}
for(int j=1;j+1<m;j++){F*A=q2[0],*B=q2[j],*C=q2[j+1];F x0=fminf(A[0],fminf(B[0],C[0])),x1=fmaxf(A[0],fmaxf(B[0],C[0])),y0=fminf(A[1],fminf(B[1],C[1])),y1=fmaxf(A[1],fmaxf(B[1],C[1]));if(x1<0||y1<0||x0>=S||y0>=S)continue;int ix0=x0<0?0:x0,iy0=y0<0?0:y0,ix1=x1>=S-1?S-1:x1,iy1=y1>=S-1?S-1:y1;F D=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(fabsf(D)<1e-9f)continue;F iD=1/D;
for(int y=iy0;y<=iy1;y++)for(int x=ix0;x<=ix1;x++){F px=x+.5f-A[0],py=y+.5f-A[1];F u=(px*(C[1]-A[1])-(C[0]-A[0])*py)*iD,w=((B[0]-A[0])*py-px*(B[1]-A[1]))*iD;if(u<0||w<0||u+w>1)continue;F z=A[2]+u*(B[2]-A[2])+w*(C[2]-A[2]);int g=y*S+x;if(pass){if(z>Z[g]*0.9999f){int e=t*2+(D<0?0:1);if(o[e]<250)o[e]++;}}else if(z>Z[g]){Z[g]=z;I[g]=t*2+(D<0?0:1);}}}}
for(int i=0;i<S*S;i++)if(I[i]>=0&&o[I[i]]<250)o[I[i]]++;}
#pragma omp critical
for(long i=0;i<n*2;i++)C2[i]+=o[i];}
/* one side shows, whatever it is; the other one only if it is more than a stray pixel through a crack */
for(long i=0;i<n;i++){int a=C2[i*2],b=C2[i*2+1];O[i]=(a>0&&(a>5||a>=b)?1:0)|(b>0&&(b>5||b>a)?2:0);}
/* what lies in one plane with a neighbour that shows, shows too: no pinholes */
{long H=1;while(H<n*4)H*=2;long*K=malloc(H*8);memset(K,-1,H*8);long*N=malloc(n*3*8);
#define KEY(q) (((unsigned long)(lrintf((q)[0]*200)*73856093l)^(unsigned long)(lrintf((q)[1]*200)*19349663l)^(unsigned long)(lrintf((q)[2]*200)*83492791l))&(H-1))
for(int it=0;it<1;it++){unsigned char*O2=malloc(n);memcpy(O2,O,n);memset(K,-1,H*8);for(long i=0;i<n*3;i++){unsigned long k=KEY(P+i*3);N[i]=K[k];K[k]=i;}
#pragma omp parallel for schedule(dynamic,512)
for(long t=0;t<n;t++){F*p=P+t*9;F a[3],b[3],q[3];for(int e=0;e<3;e++){a[e]=p[3+e]-p[e];b[e]=p[6+e]-p[e];}q[0]=a[1]*b[2]-a[2]*b[1];q[1]=a[2]*b[0]-a[0]*b[2];q[2]=a[0]*b[1]-a[1]*b[0];F l=sqrtf(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]);if(l<1e-9f)continue;
for(int j=0;j<3;j++)for(long i=K[KEY(p+j*3)];i>=0;i=N[i]){long u=i/3;if(u==t||!O[u])continue;F*r=P+u*9;if(fabsf(r[(i%3)*3]-p[j*3])+fabsf(r[(i%3)*3+1]-p[j*3+1])+fabsf(r[(i%3)*3+2]-p[j*3+2])>.02f)continue;int sh=0;for(int x=0;x<3;x++)for(int y=0;y<3;y++)if(fabsf(p[x*3]-r[y*3])+fabsf(p[x*3+1]-r[y*3+1])+fabsf(p[x*3+2]-r[y*3+2])<.02f){sh++;break;}if(sh<2)continue;
F c2[3],d[3],w[3];for(int e=0;e<3;e++){c2[e]=r[3+e]-r[e];d[e]=r[6+e]-r[e];}w[0]=c2[1]*d[2]-c2[2]*d[1];w[1]=c2[2]*d[0]-c2[0]*d[2];w[2]=c2[0]*d[1]-c2[1]*d[0];F m=sqrtf(w[0]*w[0]+w[1]*w[1]+w[2]*w[2]);if(m<1e-9f)continue;F co=(q[0]*w[0]+q[1]*w[1]+q[2]*w[2])/(l*m);
if(co>.97f)O2[t]|=O[u];else if(co<-.97f)O2[t]|=((O[u]&1)<<1)|(O[u]>>1);}}
memcpy(O,O2,n);free(O2);}}
char nm[300];sprintf(nm,"%s.vis",v[1]);f=fopen(nm,"wb");fwrite(O,1,n,f);fclose(f);long h[4]={0};for(long i=0;i<n;i++)h[O[i]]++;printf("%s %ld tris: never seen %.0f%%, front only %.0f%%, back only %.0f%%, both %.0f%%\n",v[1],n,100.*h[0]/n,100.*h[1]/n,100.*h[2]/n,100.*h[3]/n);}
