import {createFileRoute} from '@tanstack/react-router';
import {z} from 'zod/v4';
import {RecipeInput,Recipe} from '@/lib/lifestyle/schema';
import {camel,snake,ById,Ok} from '@/lib/api-schemas/ourhome';
import {apiHandlers,apiGet,apiPost,apiPatch,apiDelete,apiError} from '@/lib/api-route';
export const Route=createFileRoute('/api/public/recipes')({server:{handlers:apiHandlers(
apiGet({name:'listRecipes',input:z.object({page:z.number().int().min(0).default(0),query:z.string().max(100).default('')}),output:z.object({rows:z.array(Recipe),hasMore:z.boolean()}),handler:async({input,supabase})=>{let q=supabase.from('recipes').select().order('created_at',{ascending:false}).order('id').range(input.page*50,input.page*50+50);if(input.query)q=q.ilike('title','%'+input.query.replaceAll('%','').replaceAll('_','')+'%');const {data,error}=await q;if(error)throw error;return {rows:(data??[]).slice(0,50).map(r=>camel<z.input<typeof Recipe>>(r)),hasMore:(data?.length??0)>50};}}),
apiPost({name:'createRecipe',input:RecipeInput,output:Recipe,handler:async({input,supabase})=>{if(input.sourceUrl&&!/^https?:\/\//i.test(input.sourceUrl))throw apiError(400,'Invalid source link'); if(input.verification!=='personal'&&(!input.sourceUrl||!input.sourceName||!input.verifiedOn))throw apiError(400,'Reviewed recipes require source and review date');const {data,error}=await supabase.from('recipes').insert(snake(input)).select().single();if(error)throw error;return camel<z.input<typeof Recipe>>(data);}}),
apiPatch({name:'updateRecipe',input:RecipeInput.partial().extend({id:z.uuid()}),output:Recipe,handler:async({input,supabase})=>{const {id,...v}=input;const {data,error}=await supabase.from('recipes').update(snake(v)).eq('id',id).select().single();if(error)throw error;return camel<z.input<typeof Recipe>>(data);}}),
apiDelete({name:'deleteRecipe',input:ById,output:Ok,handler:async({input,supabase})=>{const {error}=await supabase.from('recipes').delete().eq('id',input.id);if(error)throw error;return {ok:true as const};}})
)}});
