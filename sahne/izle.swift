// Kullanım: izle sahneNo en boy ornek doku.png cikti.png pozlama ro.x ro.y ro.z ta.x ta.y ta.z aci diyafram odak sis
import Foundation
import Metal
import CoreGraphics
import ImageIO
struct U{var ro=SIMD4<Float>(),ta=SIMD4<Float>();var fov:Float=0,foc:Float=0,ap:Float=0,fog:Float=0;var W:UInt32=0,H:UInt32=0,frame:UInt32=0,spp:UInt32=0,y0:UInt32=0,p0:UInt32=0,p1:UInt32=0,p2:UInt32=0}
let a=CommandLine.arguments;let sc=a[1],W=Int(a[2])!,H=Int(a[3])!,N=Int(a[4])!;let F=a[7...].map{Float($0)!}
let dev=MTLCreateSystemDefaultDevice()!,q=dev.makeCommandQueue()!
let o=MTLCompileOptions();o.preprocessorMacros=["SC":NSNumber(value:Int(sc)!)]
let src=try! String(contentsOfFile:(a[0] as NSString).deletingLastPathComponent+"/sahne.metal",encoding:.utf8)
let lib:MTLLibrary;do{lib=try dev.makeLibrary(source:src,options:o)}catch{print("\(error)".prefix(3500));exit(1)}
let ps=try! dev.makeComputePipelineState(function:lib.makeFunction(name:"iz")!)
let d=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba32Float,width:W,height:H,mipmapped:false);d.usage=[.shaderRead,.shaderWrite];d.storageMode = .shared
let acc=dev.makeTexture(descriptor:d)!;var z=[Float](repeating:0,count:W*H*4);acc.replace(region:MTLRegionMake2D(0,0,W,H),mipmapLevel:0,withBytes:z,bytesPerRow:W*16)
let im=CGImageSourceCreateImageAtIndex(CGImageSourceCreateWithURL(URL(fileURLWithPath:a[5]) as CFURL,nil)!,0,nil)!
let cs=CGColorSpace(name:CGColorSpace.sRGB)!;var px=[UInt8](repeating:0,count:im.width*im.height*4)
let cx=CGContext(data:&px,width:im.width,height:im.height,bitsPerComponent:8,bytesPerRow:im.width*4,space:cs,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!;cx.draw(im,in:CGRect(x:0,y:0,width:im.width,height:im.height))
let td=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm,width:im.width,height:im.height,mipmapped:false);td.usage = .shaderRead;let tx=dev.makeTexture(descriptor:td)!;tx.replace(region:MTLRegionMake2D(0,0,im.width,im.height),mipmapLevel:0,withBytes:px,bytesPerRow:im.width*4)
var u=U();u.ro=SIMD4(F[1],F[2],F[3],0);u.ta=SIMD4(F[4],F[5],F[6],0);u.fov=F[7];u.ap=F[8];u.foc=F[9];u.fog=F[10];u.W=UInt32(W);u.H=UInt32(H);u.spp=2
let t0=Date();for i in 0..<max(1,N/2){u.frame=UInt32(i);for b in 0..<8{u.y0=UInt32(b*H/8);let cb=q.makeCommandBuffer()!,e=cb.makeComputeCommandEncoder()!;e.setComputePipelineState(ps);e.setTexture(acc,index:0);e.setTexture(tx,index:1);e.setBytes(&u,length:MemoryLayout<U>.stride,index:0)
 e.dispatchThreads(MTLSize(width:W,height:(b+1)*H/8-b*H/8,depth:1),threadsPerThreadgroup:MTLSize(width:8,height:8,depth:1));e.endEncoding();cb.commit();cb.waitUntilCompleted();if let er=cb.error{print("gpu:",er);exit(2)}}}
print(String(format:"sahne %@ %.1f sn",sc,Date().timeIntervalSince(t0)))
acc.getBytes(&z,bytesPerRow:W*16,from:MTLRegionMake2D(0,0,W,H),mipmapLevel:0)
var c=[Float](repeating:0,count:W*H*3);for i in 0..<W*H{let w=max(z[i*4+3],1);for k in 0..<3{c[i*3+k]=z[i*4+k]/w*F[0]}}
// tek tük parlak noktaları komşularına çek
var c2=c;for y in 1..<H-1{for x in 1..<W-1{let i=(y*W+x)*3;for k in 0..<3{var m:Float=0;for dy in -1...1{for dx in -1...1 where dx != 0||dy != 0{m=max(m,c[i+(dy*W+dx)*3+k])}};if c[i+k]>m*1.25{c2[i+k]=m}}}};c=c2
// parlama
func bl(_ s:[Float],_ r:Int)->[Float]{var o=s;for pass in 0..<3{_=pass;var t=[Float](repeating:0,count:s.count);let n=Float(2*r+1);for y in 0..<H{for k in 0..<3{var sm:Float=0;for x in -r...r{sm+=o[(y*W+min(max(x,0),W-1))*3+k]};for x in 0..<W{t[(y*W+x)*3+k]=sm/n;sm+=o[(y*W+min(x+r+1,W-1))*3+k]-o[(y*W+max(x-r,0))*3+k]}}};for x in 0..<W{for k in 0..<3{var sm:Float=0;for y in -r...r{sm+=t[(min(max(y,0),H-1)*W+x)*3+k]};for y in 0..<H{o[(y*W+x)*3+k]=sm/n;sm+=t[(min(y+r+1,H-1)*W+x)*3+k]-t[(max(y-r,0)*W+x)*3+k]}}}};return o}
let hi=c.map{max($0-0.9,0)};let b1=bl(hi,W/110),b2=bl(hi,W/26)
func ac(_ x:Float)->Float{let v=x*0.82;return min(max(v*(2.51*v+0.03)/(v*(2.43*v+0.59)+0.14),0),1)}
var out=[UInt8](repeating:255,count:W*H*4);var g=SystemRandomNumberGenerator();for y in 0..<H{for x in 0..<W{let i=y*W+x;let dx=Float(x)/Float(W)-0.5,dy=Float(y)/Float(H)-0.5;let vg=1-0.42*(dx*dx+dy*dy);let gr=(Float.random(in:-1...1,using:&g)+Float.random(in:-1...1,using:&g))*0.009;for k in 0..<3{let v=(c[i*3+k]+0.10*b1[i*3+k]+0.12*b2[i*3+k])*vg;out[i*4+k]=UInt8(min(max(pow(ac(v),1/2.2)+gr,0),1)*255)}}}
let oc=CGContext(data:&out,width:W,height:H,bitsPerComponent:8,bytesPerRow:W*4,space:cs,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
let dst=CGImageDestinationCreateWithURL(URL(fileURLWithPath:a[6]) as CFURL,"public.png" as CFString,1,nil)!;CGImageDestinationAddImage(dst,oc.makeImage()!,nil);CGImageDestinationFinalize(dst)
