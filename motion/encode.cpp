#include <iostream>
#include <vector>
#include <algorithm>
#include <cmath>
#include <cstring>
#include <initializer_list>
using namespace std;using V=vector<unsigned char>;
const int W=800,H=420,N=W*H;
V encode(const V& a,int limit){
 int d[4096][8]={},next=10,bits=4,buf=0,n=0;
 V out;auto emit=[&](int x){buf|=x<<n;n+=bits;while(n>=8){out.push_back(buf&255);n-=8;buf>>=8;}if(next==(1<<bits)&&bits<12)bits++;};
 emit(8);int p=a[0];
 for(int i=1;i<a.size();i++){
 int v=a[i];if(d[p][v]){p=d[p][v];continue;}
 emit(p);if(next<limit)d[p][v]=next++;else{emit(8);memset(d,0,sizeof d);bits=4;next=10;}p=v;}
 emit(p);emit(9);if(n)out.push_back(buf);return out;
}
int main(int argc,char**argv){
 int mode=atoi(argv[1]);int colors[]={13,37,66,104,167,215,249};
 V file;auto put=[&](initializer_list<int> data){for(int v:data)file.push_back(v);};
 put({'G','I','F','8','9','a',W,W>>8,H,H>>8,242,6,0,13,13,14,37,37,37,66,66,66,104,104,103,167,167,166,215,215,214,249,249,247,0,0,0});
 put({33,255,11,'N','E','T','S','C','A','P','E','2','.','0',3,1,0,0,0});
 V old(N,7),a(N),red(N);int last=0;
 for(int f=0;f<250;f++){
 if(!cin.read((char*)red.data(),N))return 1;

 // Quantize to the same seven visible colors as the production GIF.
 for(int i=0;i<N;i++){
  int v=0;while(v<6&&red[i]*2>colors[v]+colors[v+1])v++;
  a[i]=v;
 }
 // Keep dot updates on a 4-frame cadence outside the strokes. Do not freeze
 // the inversion boundary. The adaptive sample uses its own rendered cadence.
 if(!mode&&f%4){
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   if(abs(x%32-16)>3||abs(y%32-10)>3)continue;
   int i=y*W+x;
   if((old[i]>=4&&a[i]>=4)||(old[i]<=3&&a[i]<=3))a[i]=old[i];
  }
 }
 double phase=f*1.2;while(phase>=300)phase-=300;
 double t=phase>=276?(phase-276)/24:(fmod(phase,63)-39)/24;
 if(phase>=189&&phase<276)t=-1;
 if(t>.055&&t<.945){
 for(int y=209;y<H-2;y++)for(int x=2;x<W-2;x++){
  if(abs(x%32-16)<=3&&abs(y%32-10)<=3&&red[y*W+x]>=167)continue;
  int i=y*W+x;if(red[i]>=215&&red[i-1]>=215&&red[i+1]>=215&&red[i-W]>=215&&red[i+W]>=215)continue;
  int q=red[i];
  if(true)q=(q*4+2*(red[i-1]+red[i+1]+red[i-W]+red[i+W])+red[i-W-1]+red[i-W+1]+red[i+W-1]+red[i+W+1])/16;
  if(true)q=(q*4+red[i-2]+red[i+2]+red[i-W*2]+red[i+W*2])/8;
  if((t<.13||t>.87)){a[i]=red[i]<90?1:red[i]<185?4:6;continue;}
  a[i]=q<148?0:6;
 }
 }
 int l=W,r=-1,u=H,b=-1;
 for(int i=0;i<N;i++)if(a[i]!=old[i]){int x=i%W,y=i/W;l=min(l,x);r=max(r,x);u=min(u,y);b=max(b,y);}
 if(r<0){file[last]+=2;continue;}
 V best;
 for(int m=0;m<(f?6:1);m++){
 V data;data.reserve((r-l+1)*(b-u+1));
 for(int y=u;y<=b;y++)for(int x=l;x<=r;x++){int i=y*W+x;bool solid=m==1||(m==2&&a[i]!=6)||(m==3&&a[i]==6)||(m==4&&y>=209)||(m==5&&a[i]==0);
 data.push_back(a[i]!=old[i]||solid?a[i]:7);}
 for(int lim:{4096,1536,768}){auto v=encode(data,lim);if(best.empty()||v.size()<best.size())best=move(v);}
 }
 int w=r-l+1,h=b-u+1;
 last=file.size()+4;put({33,249,4,5,2,0,7,0,44,l,l>>8,u,u>>8,w,w>>8,h,h>>8,0,3});
 for(int i=0;i<best.size();i+=255){int len=min(255,(int)best.size()-i);put({len});file.insert(file.end(),best.begin()+i,best.begin()+i+len);}
 put({0});old=a;
 }
 put({59});cout.write((char*)file.data(),file.size());
}
