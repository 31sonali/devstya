import type {GalleryMedia} from "../components/experience";
import {instagramPhotos} from "./instagram";
import {published} from "./db";

function url(value:unknown) {
  if(typeof value!=="string") return "";
  return /^https:\/\//i.test(value)||/^\/[a-zA-Z0-9_-][a-zA-Z0-9/_.-]*$/.test(value) ? value : "";
}

export async function galleryMedia():Promise<GalleryMedia[]> {
  const [rows,photos]=await Promise.all([published("gallery").catch(()=>[]),instagramPhotos()]);
  return [...photos,...rows.flatMap<GalleryMedia>(({id,data})=>{
    const source=url(data.url);
    if(!source||typeof data.title!=="string") return [];
    return [{
      id,title:data.title,url:source,type:data.type==="video"?"video":"image",
      description:typeof data.description==="string"?data.description:"",
      captions:url(data.captions),
      category:typeof data.category==="string"?data.category:undefined,
    }];
  })];
}

