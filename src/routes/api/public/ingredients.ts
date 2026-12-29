import {createFileRoute} from '@tanstack/react-router';
import {z} from 'zod/v4';
import {DictionaryInput,Dictionary} from '@/lib/lifestyle/schema';
import {camel,snake,ById,Ok} from '@/lib/api-schemas/ourhome';
import {apiHandlers,apiGet,apiPost,apiPatch,apiDelete,apiError} from '@/lib/api-route';
export const Route=createFileRoute('/api/public/ingredients')({server:{handlers:apiHandlers(
apiGet({name:'listIngredients',input:z.object({page:z.number().int().min(0).default(0),query:z.string().max(100).default('')}),output:z.object({rows:z.array(Dictionary),hasMore:z.boolean()}),handler:async({input,supabase})=>{let q=supabase.from('ingredients').select().order('name',{ascending:false}).order('id').range(input.page*50,input.page*50+50);if(input.query)q=q.ilike('name','%'+input.query.replaceAll('%','').replaceAll('_','')+'%');const {data,error}=await q;if(error)throw error;return {rows:(data??[]).slice(0,50).map(r=>camel<z.input<typeof Dictionary>>(r)),hasMore:(data?.length??0)>50};}}),
apiPost({name:'createIngredient',input:DictionaryInput,output:Dictionary,handler:async({input,supabase})=>{const {data,error}=await supabase.from('ingredients').insert(snake(input)).select().single();if(error)throw error;return camel<z.input<typeof Dictionary>>(data);}}),
apiPatch({name:'updateIngredient',input:DictionaryInput.partial().extend({id:z.uuid()}),output:Dictionary,handler:async({input,supabase})=>{const {id,...v}=input;const {data,error}=await supabase.from('ingredients').update(snake(v)).eq('id',id).select().single();if(error)throw error;return camel<z.input<typeof Dictionary>>(data);}}),
apiDelete({name:'deleteIngredient',input:ById,output:Ok,handler:async({input,supabase})=>{const {error}=await supabase.from('ingredients').delete().eq('id',input.id);if(error)throw error;return {ok:true as const};}})
)}});
