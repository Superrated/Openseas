// step 2: keep what shows from the sea, then melt it down (quadric error edge collapse, colours kept per facet)
// g++ -O3 -march=native -o simplify simplify.cpp;  simplify in.bin out.bin target
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <queue>
#include <unordered_map>
#include <algorithm>
#include <array>
#include <cstdint>
using namespace std; typedef double D;
struct V{D x,y,z;}; static V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} static V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static V operator*(V a,D k){return{a.x*k,a.y*k,a.z*k};}
static D dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static V cr(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} static D len(V a){return sqrt(dot(a,a));}
struct Q{D a[10]={0};void plane(V n,D d,D w){D v[4]={n.x,n.y,n.z,d};int k=0;for(int i=0;i<4;i++)for(int j=i;j<4;j++)a[k++]+=w*v[i]*v[j];}void add(const Q&o){for(int i=0;i<10;i++)a[i]+=o.a[i];}
 D at(V p)const{return a[0]*p.x*p.x+2*a[1]*p.x*p.y+2*a[2]*p.x*p.z+2*a[3]*p.x+a[4]*p.y*p.y+2*a[5]*p.y*p.z+2*a[6]*p.y+a[7]*p.z*p.z+2*a[8]*p.z+a[9];}
 bool best(V&p)const{D A=a[0],B=a[1],C=a[2],E=a[4],F=a[5],I=a[7];D d=A*(E*I-F*F)-B*(B*I-F*C)+C*(B*F-E*C);D t=A+E+I;if(fabs(d)<1e-4*t*t*t)return false;D x=-a[3],y=-a[6],z=-a[8];
 p.x=(x*(E*I-F*F)-B*(y*I-F*z)+C*(y*F-E*z))/d;p.y=(A*(y*I-z*F)-x*(B*I-F*C)+C*(B*z-y*C))/d;p.z=(A*(E*z-F*y)-B*(B*z-y*C)+x*(B*F-E*C))/d;return true;}};
struct T{int v[3];float c[3];int k;int m;int g;D w;bool dead=false;};
int main(int n,char**a){FILE*f=fopen(a[1],"rb");fseek(f,0,2);long N=ftell(f)/52;rewind(f);vector<float>d(N*13);if(fread(d.data(),52,N,f)!=(size_t)N)return 1;fclose(f);size_t target=atoi(a[3]);D KC=n>4?atof(a[4]):1; // (4th: how dearly a border between two colours is kept; 1 for the ordinary islands)
 // (kind 2: ground that is kept as it is, tools/far-bake/pack.py puts it back: here it only hides what lies in it)
 vector<char>gr(N,0);for(long i=0;i<N;i++)if(d[i*13+12]>1.5){gr[i]=1;d[i*13+12]=0;}
 // --- what shows: 24 bearings at sea level, 12 from higher up (a pass near by, the chart, a story picture)
 D R=0;for(long i=0;i<N;i++)for(int j=0;j<3;j++)if(d[i*13+j*3+1]>0)R=max(R,(D)hypot(d[i*13+j*3],d[i*13+j*3+2]));R=min(R,260.0);
 const int S=KC>1?2600:1100; /* (a large island is looked at from 90 m on: trunks, railings and thin rock must count) */vector<float>zb(S*S);vector<int>id(S*S);vector<D>seen(N,0);vector<V>from(N,V{0,0,0});
 for(int q=0;q<36;q++){D az=q*2*M_PI/24*(q<24?1:2)+0.07,el=q<24?0.03:0.4,ca=cos(az),sa=sin(az),ce=cos(el),se=sin(el);fill(zb.begin(),zb.end(),-1e9f);fill(id.begin(),id.end(),-1);D sc=S/(2.05*R);
  for(long i=0;i<N;i++){D X[3],Y[3],Z[3];for(int j=0;j<3;j++){D x=d[i*13+j*3],y=d[i*13+j*3+1],z=d[i*13+j*3+2];D r=x*ca+z*sa,u=-x*sa+z*ca;X[j]=(u+R)*sc;Y[j]=(y*ce-r*se)*sc+S*.35;Z[j]=r*ce+y*se;}
   int x0=max(0,(int)floor(min({X[0],X[1],X[2]}))),x1=min(S-1,(int)ceil(max({X[0],X[1],X[2]}))),y0=max(0,(int)floor(min({Y[0],Y[1],Y[2]}))),y1=min(S-1,(int)ceil(max({Y[0],Y[1],Y[2]})));D A=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]);if(fabs(A)<1e-9)continue;
   for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){D px=x+.5,py=y+.5,u=((X[1]-px)*(Y[2]-py)-(X[2]-px)*(Y[1]-py))/A,v=((X[2]-px)*(Y[0]-py)-(X[0]-px)*(Y[2]-py))/A,w=1-u-v;if(u<0||v<0||w<0)continue;float z=u*Z[0]+v*Z[1]+w*Z[2];if(z>zb[y*S+x]){zb[y*S+x]=z;id[y*S+x]=i;}}}
  for(int p=0;p<S*S;p++)if(id[p]>=0){seen[id[p]]+=q<24?1:.4;from[id[p]]=from[id[p]]+V{ca,0,sa};}}
 // the windows that are lit at night stay as they are (the ninety that show best, larger, and just off the wall)
 vector<array<float,13>>win;{vector<pair<D,long>>L;for(long i=0;i+1<N;i++)if(d[i*13+12]>.5&&d[i*13+25]>.5){D s=0;for(int j=0;j<3;j++)for(int k=0;k<3;k++)if(fabs(d[i*13+j*3]-d[i*13+13+k*3])+fabs(d[i*13+j*3+1]-d[i*13+14+k*3])+fabs(d[i*13+j*3+2]-d[i*13+15+k*3])<1e-3)s++;if(s>=2){if(seen[i]+seen[i+1]>0)L.push_back({seen[i]+seen[i+1],i});i++;}}
  sort(L.rbegin(),L.rend());if(L.size()>90)L.resize(90);for(auto&l:L){V c{0,0,0};for(int j=0;j<6;j++){float*p=&d[(l.second+j/3)*13+(j%3)*3];c=c+V{p[0],p[1],p[2]}*(1/6.);}V o=from[l.second]+from[l.second+1];o=o*(.3/(len(o)+1e-9));for(int t=0;t<2;t++){array<float,13>r;float*p=&d[(l.second+t)*13];copy(p,p+13,r.begin());for(int j=0;j<3;j++){V v{p[j*3],p[j*3+1],p[j*3+2]};v=c+(v-c)*1.9+o;r[j*3]=v.x;r[j*3+1]=v.y;r[j*3+2]=v.z;}win.push_back(r);}}}
 for(long i=0;i<N;i++)if(d[i*13+12]>.5)seen[i]=0;
 for(long i=0;i<N;i++)if(gr[i])seen[i]=0;
 // (kind 0.35: a landmark, the lighthouse, the mill. Everybody looks at it: what shows of it is kept as it was made)
 for(long i=0;i<N;i++)if(d[i*13+12]>.3&&d[i*13+12]<.4){if(seen[i]>0){array<float,13>r;copy(&d[i*13],&d[i*13]+13,r.begin());r[12]=.25f;win.push_back(r);}seen[i]=0;}
 vector<V>P;vector<T>F;unordered_map<uint64_t,int>w;auto vid=[&](V p){auto h=[](D x){return(uint64_t)(int64_t)llround((x+1000)/.12)&0x1fffff;};uint64_t k=h(p.x)<<42|h(p.y)<<21|h(p.z);auto it=w.find(k);if(it!=w.end())return it->second;int i=P.size();P.push_back(p);w[k]=i;return i;};
 for(long i=0;i<N;i++){if(seen[i]<=0)continue;float*q=&d[i*13];if(q[1]<-2.5&&q[4]<-2.5&&q[7]<-2.5)continue;T t;for(int j=0;j<3;j++){V p{q[j*3],max(q[j*3+1],-2.5f),q[j*3+2]};t.v[j]=vid(p);t.c[j]=q[9+j];}t.k=q[12]>.5;t.g=q[12]>.1&&q[12]<.2;t.m=q[12]>.2&&q[12]<.5; /* (0.25: made in Blender, it keeps its own light: render/land.js) */ t.w=seen[i];if(t.v[0]==t.v[1]||t.v[1]==t.v[2]||t.v[0]==t.v[2])continue;F.push_back(t);}
 size_t start=F.size();vector<Q>q(P.size());vector<vector<int>>vf(P.size());
 auto fn=[&](const T&t){return cr(P[t.v[1]]-P[t.v[0]],P[t.v[2]]-P[t.v[0]]);};
 unordered_map<uint64_t,vector<int>>E;auto ek=[](int a,int b){if(a>b)swap(a,b);return(uint64_t)a<<32|(uint32_t)b;};
 for(size_t i=0;i<F.size();i++){V m=fn(F[i]);D l=len(m);for(int j=0;j<3;j++){vf[F[i].v[j]].push_back(i);E[ek(F[i].v[j],F[i].v[(j+1)%3])].push_back(i);}if(l<1e-9)continue;m=m*(1/l);D W=l*.5*(F[i].k?2.5:1);for(int j=0;j<3;j++)q[F[i].v[j]].plane(m,-dot(m,P[F[i].v[0]]),W/3);}
 for(auto&e:E){int u=e.first>>32,v=(uint32_t)e.first;V ed=P[v]-P[u];D l=len(ed);if(l<1e-6)continue;D W=0;if(e.second.size()==1)W=.8;else{T&A=F[e.second[0]],&B=F[e.second[1]];D c=0;for(int j=0;j<3;j++)c+=fabs(A.c[j]-B.c[j]);if(c>.12)W=min(.5,c*.5)*KC;}
  if(W>0)for(int i:e.second){V m=cr(ed,fn(F[i]));D L=len(m);if(L<1e-9)continue;m=m*(1/L);for(int x:{u,v})q[x].plane(m,-dot(m,P[u]),W*l*l*.5);}
  // a little pull towards where it was, so flat ground keeps an even net
  for(int x:{u,v}){V c=P[x];q[x].plane({1,0,0},-c.x,l*l*1e-4);q[x].plane({0,1,0},-c.y,l*l*1e-4);q[x].plane({0,0,1},-c.z,l*l*1e-4);}}
 struct H{D e;int u,v,su,sv;V p;bool operator<(const H&o)const{return e>o.e;}};priority_queue<H>pq;vector<int>st(P.size(),0);vector<char>gone(P.size(),0);
 auto push=[&](int u,int v){Q s=q[u];s.add(q[v]);V c[4]={P[u],P[v],(P[u]+P[v])*.5,{0,0,0}};int n=3;V b;D L=len(P[u]-P[v]);if(s.best(b)&&len(b-c[2])<L*1.5+.2)c[n++]=b;D be=1e300;V bp=c[0];for(int i=0;i<n;i++){D e=s.at(c[i]);if(e<be){be=e;bp=c[i];}}pq.push({max(be,0.0)+1e-7*L,u,v,st[u],st[v],bp});};
 for(auto&e:E)push(e.first>>32,(uint32_t)e.first);
 size_t live=F.size();D last=0;while(live>target&&!pq.empty()){H h=pq.top();pq.pop();if(gone[h.u]||gone[h.v]||st[h.u]!=h.su||st[h.v]!=h.sv)continue;
  bool bad=false;for(int s=0;s<2&&!bad;s++){int x=s?h.v:h.u,o=s?h.u:h.v;for(int i:vf[x]){T&t=F[i];if(t.dead||t.v[0]==o||t.v[1]==o||t.v[2]==o)continue;V a0=fn(t);V p[3];for(int j=0;j<3;j++)p[j]=t.v[j]==x?h.p:P[t.v[j]];V b=cr(p[1]-p[0],p[2]-p[0]);if(dot(a0,b)<.15*len(a0)*len(b)&&len(a0)>1e-6){bad=true;break;}}}
  if(bad)continue;last=h.e;P[h.u]=h.p;q[h.u].add(q[h.v]);gone[h.v]=1;st[h.u]++;for(int i:vf[h.v]){T&t=F[i];if(t.dead)continue;for(int j=0;j<3;j++)if(t.v[j]==h.v)t.v[j]=h.u;if(t.v[0]==t.v[1]||t.v[1]==t.v[2]||t.v[0]==t.v[2]){t.dead=true;live--;}else vf[h.u].push_back(i);}
  vector<int>nb;vector<int>k2;for(int i:vf[h.u])if(!F[i].dead){k2.push_back(i);for(int j=0;j<3;j++)if(F[i].v[j]!=h.u)nb.push_back(F[i].v[j]);}sort(k2.begin(),k2.end());k2.erase(unique(k2.begin(),k2.end()),k2.end());vf[h.u]=k2;sort(nb.begin(),nb.end());nb.erase(unique(nb.begin(),nb.end()),nb.end());for(int x:nb)push(h.u,x);}
 // (large islands: what is left of a tuft or a crown, two or three triangles hanging in the air, goes)
 if(KC>1){vector<int>p(P.size());for(size_t i=0;i<p.size();i++)p[i]=i;auto root=[&](int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;};for(auto&t:F)if(!t.dead){p[root(t.v[1])]=root(t.v[0]);p[root(t.v[2])]=root(t.v[0]);}vector<int>c(P.size(),0);for(auto&t:F)if(!t.dead)c[root(t.v[0])]++;for(auto&t:F)if(!t.dead&&c[root(t.v[0])]<4)t.dead=true;}
 f=fopen(a[2],"wb");size_t out=0;for(auto&t:F)if(!t.dead){float r[13];for(int j=0;j<3;j++){V p=P[t.v[j]];r[j*3]=p.x;r[j*3+1]=p.y;r[j*3+2]=p.z;r[9+j]=t.c[j];}r[12]=t.m?.25f:t.g?.125f:t.k;fwrite(r,52,1,f);out++;}for(auto&r:win){fwrite(r.data(),52,1,f);out++;}fclose(f);
 printf("%s R%.0f %ld -> seen %zu -> %zu  err %.3f\n",a[1],R,N,start,out,last);}
