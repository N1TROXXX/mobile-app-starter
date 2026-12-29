import {createFileRoute} from '@tanstack/react-router';
import {z} from 'zod/v4';
import {MealInput,Meal} from '@/lib/lifestyle/schema';
import {camel,snake,ById,Ok} from '@/lib/api-schemas/ourhome';
import {apiHandlers,apiGet,apiPost,apiPatch,apiDelete,apiError} from '@/lib/api-route';
export const Route=createFileRoute('/api/public/meal-plan')({server:{handlers:apiHandlers(
apiGet({name:'listMeals',input:z.object({page:z.number().int().min(0).default(0),query:z.string().max(100).default('')}),output:z.object({rows:z.array(Meal),hasMore:z.boolean()}),handler:async({input,supabase})=>{let q=supabase.from('meal_plan_items').select().order('on_date',{ascending:false}).order('id').range(input.page*50,input.page*50+50);if(input.query)q=q.ilike('title','%'+input.query.replaceAll('%','').replaceAll('_','')+'%');const {data,error}=await q;if(error)throw error;return {rows:(data??[]).slice(0,50).map(r=>camel<z.input<typeof Meal>>(r)),hasMore:(data?.length??0)>50};}}),
apiPost({name:'createMeal',input:MealInput,output:Meal,handler:async({input,supabase})=>{if(!input.recipeId&&!input.title.trim())throw apiError(400,'Choose a recipe or name the meal');const {data,error}=await supabase.from('meal_plan_items').insert(snake(input)).select().single();if(error)throw error;return camel<z.input<typeof Meal>>(data);}}),
apiPatch({name:'updateMeal',input:MealInput.partial().extend({id:z.uuid()}),output:Meal,handler:async({input,supabase})=>{const {id,...v}=input;const {data,error}=await supabase.from('meal_plan_items').update(snake(v)).eq('id',id).select().single();if(error)throw error;return camel<z.input<typeof Meal>>(data);}}),
apiDelete({name:'deleteMeal',input:ById,output:Ok,handler:async({input,supabase})=>{const {error}=await supabase.from('meal_plan_items').delete().eq('id',input.id);if(error)throw error;return {ok:true as const};}})
)}});
