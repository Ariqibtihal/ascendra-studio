import type {MetadataRoute} from 'next';
import {site} from './site';
export default function sitemap():MetadataRoute.Sitemap{return ['/','/panduan','/privasi'].map(path=>({url:site+path}))}
