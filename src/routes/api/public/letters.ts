import {createFileRoute} from '@tanstack/react-router';
import {z} from 'zod/v4';
import {LetterInput,Letter} from '@/lib/lifestyle/schema';
import {camel,snake,ById,Ok} from '@/lib/api-schemas/ourhome';
import {apiHandlers,apiGet,apiPost,apiPatch,apiDelete,apiError} from '@/lib/api-route';
export const Route=createFileRoute('/api/public/letters')({server:{handlers:apiHandlers(
apiGet({name:'listLetters',input:z.object({page:z.number().int().min(0).default(0),query:z.string().max(100).default('')}),output:z.object({rows:z.array(Letter),hasMore:z.boolean()}),handler:async({input,supabase})=>{let q=supabase.from('letters').select().order('created_at',{ascending:false}).order('id').range(input.page*50,input.page*50+50);if(input.query)q=q.ilike('title','%'+input.query.replaceAll('%','').replaceAll('_','')+'%');const {data,error}=await q;if(error)throw error;return {rows:(data??[]).slice(0,50).map(r=>camel<z.input<typeof Letter>>(r)),hasMore:(data?.length??0)>50};}}),
apiPost({name:'createLetter',input:LetterInput,output:Letter,handler:async({input,supabase})=>{const {data,error}=await supabase.from('letters').insert(snake(input)).select().single();if(error)throw error;return camel<z.input<typeof Letter>>(data);}}),
apiPatch({name:'updateLetter',input:LetterInput.partial().extend({id:z.uuid()}),output:Letter,handler:async({input,supabase})=>{const {id,...v}=input;const {data,error}=await supabase.from('letters').update(snake(v)).eq('id',id).select().single();if(error)throw error;return camel<z.input<typeof Letter>>(data);}}),
apiDelete({name:'deleteLetter',input:ById,output:Ok,handler:async({input,supabase})=>{const {error}=await supabase.from('letters').delete().eq('id',input.id);if(error)throw error;return {ok:true as const};}})
)}});
