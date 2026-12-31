import type {MetadataRoute} from 'next';
import {site} from './site';
/** Overlay and login pages say themselves that they do not belong in search results, and a crawler has to be allowed in to read that. */
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/dashboard','/detector']},sitemap:`${site}/sitemap.xml`}}
