import {createFileRoute} from '@tanstack/react-router';
import {z} from 'zod/v4';
import {CookingInput,Cooking} from '@/lib/lifestyle/schema';
import {camel,snake,ById,Ok} from '@/lib/api-schemas/ourhome';
import {apiHandlers,apiGet,apiPost,apiPatch,apiDelete,apiError} from '@/lib/api-route';
export const Route=createFileRoute('/api/public/cooking')({server:{handlers:apiHandlers(
apiGet({name:'listCookings',input:z.object({page:z.number().int().min(0).default(0),query:z.string().max(100).default('')}),output:z.object({rows:z.array(Cooking),hasMore:z.boolean()}),handler:async({input,supabase})=>{let q=supabase.from('cooking_history').select().order('updated_at',{ascending:false}).order('id').range(input.page*50,input.page*50+50);if(input.query)q=q.ilike('title','%'+input.query.replaceAll('%','').replaceAll('_','')+'%');const {data,error}=await q;if(error)throw error;return {rows:(data??[]).slice(0,50).map(r=>camel<z.input<typeof Cooking>>(r)),hasMore:(data?.length??0)>50};}}),
apiPost({name:'createCooking',input:CookingInput,output:Cooking,handler:async({input,supabase})=>{const {data,error}=await supabase.from('cooking_history').insert(snake(input)).select().single();if(error)throw error;return camel<z.input<typeof Cooking>>(data);}}),
apiPatch({name:'updateCooking',input:CookingInput.partial().extend({id:z.uuid()}),output:Cooking,handler:async({input,supabase})=>{const {id,...v}=input;const {data,error}=await supabase.from('cooking_history').update(snake(v)).eq('id',id).select().single();if(error)throw error;return camel<z.input<typeof Cooking>>(data);}}),
apiDelete({name:'deleteCooking',input:ById,output:Ok,handler:async({input,supabase})=>{const {error}=await supabase.from('cooking_history').delete().eq('id',input.id);if(error)throw error;return {ok:true as const};}})
)}});
