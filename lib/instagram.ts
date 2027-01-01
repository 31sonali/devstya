import type {GalleryMedia} from "../components/experience";

export const instagramProfile="https://www.instagram.com/devsatya_events/";
type Post={id:string;username?:string;media_type?:string;media_url?:string;permalink?:string;children?:{data?:{media_type:string;media_url?:string}[]}};

export async function instagramPhotos():Promise<GalleryMedia[]>{
  const token=process.env.INSTAGRAM_ACCESS_TOKEN;
  if(!token)return [];
  const url=new URL("https://graph.instagram.com/me/media");
  url.searchParams.set("fields","id,username,media_type,media_url,permalink,children{media_type,media_url}");
  url.searchParams.set("limit","16");
  try{
    const response=await fetch(url,{headers:{Authorization:"Bearer "+token},next:{revalidate:900},signal:AbortSignal.timeout(4500)});
    if(!response.ok)return [];
    const posts=(await response.json()).data as Post[] | undefined;
    if(!Array.isArray(posts))return [];
    return posts.flatMap(post=>{
      if(post.username?.toLowerCase()!=="devsatya_events")return [];
      const photo=post.media_type==="IMAGE"?post.media_url:post.media_type==="CAROUSEL_ALBUM"?post.children?.data?.find(child=>child.media_type==="IMAGE")?.media_url:undefined;
      if(!photo?.startsWith("https://")||!/^https:\/\/(?:www\.)?instagram\.com\/(?:p|reel)\/[\w-]+\/?$/.test(post.permalink||""))return [];
      return [{id:"instagram-"+post.id,title:"Dev Satya event photo",description:"Photo from @devsatya_events on Instagram",category:"Instagram",url:photo,source:post.permalink,type:"image" as const}];
    }).slice(0,8);
  }catch{return [];}
}
