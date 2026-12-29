import {createFileRoute} from '@tanstack/react-router';
import {z} from 'zod/v4';
import {apiHandlers,apiGet,apiPost,apiPatch,apiError} from '@/lib/api-route';
import {Lifestyle,PreferencesInput,defaultPreferences,FeedbackInput,Feedback} from '@/lib/lifestyle/schema';
import {camel,snake,Ok} from '@/lib/api-schemas/ourhome';
export const Route=createFileRoute('/api/public/lifestyle')({server:{handlers:apiHandlers(
apiGet({name:'getLifestyle',output:Lifestyle,handler:async({supabase})=>{
 const results=await Promise.all([supabase.from('user_preferences').select().maybeSingle(),supabase.from('letters').select().order('created_at',{ascending:false}).limit(50),supabase.from('saved_links').select().order('created_at',{ascending:false}).limit(50),supabase.from('meal_plan_items').select().gte('on_date',new Date(Date.now()-35*86400000).toISOString().slice(0,10)).order('on_date').limit(500),supabase.from('recipe_feedback').select().limit(500),supabase.from('cooking_history').select().order('updated_at',{ascending:false}).limit(50),supabase.from('notifications').select().order('available_at',{ascending:false}).limit(50),supabase.from('attachments').select().order('created_at',{ascending:false}).limit(500),supabase.from('shopping_history').select().order('purchased_at',{ascending:false}).limit(50),supabase.from('event_comments').select().order('created_at',{ascending:false}).limit(500)]);
 for(const r of results)if(r.error)throw r.error;
 const [prefs,...rest]=results; const names=['letters','links','meals','feedback','cooking','notifications','attachments','history','comments'];
 const output:Record<string,unknown>={preferences:prefs?.data?camel(prefs.data as unknown as Record<string,unknown>):defaultPreferences};rest.forEach((r,i)=>{output[names[i]!]=(Array.isArray(r.data)?r.data:[]).map(row=>camel(row));});return Lifestyle.parse(output);
}}),
apiPost({name:'savePreferences',input:PreferencesInput,output:PreferencesInput,handler:async({input,supabase,userId})=>{const {data,error}=await supabase.from('user_preferences').upsert({...snake(input),user_id:userId,updated_at:new Date().toISOString()}).select().single();if(error)throw error;return camel<z.input<typeof PreferencesInput>>(data);}}),
apiPatch({name:'saveRecipeFeedback',input:FeedbackInput,output:Feedback,handler:async({input,supabase,userId})=>{const {data,error}=await supabase.from('recipe_feedback').upsert({...snake(input),user_id:userId},{onConflict:'recipe_id,user_id'}).select().single();if(error)throw error;return camel<z.input<typeof Feedback>>(data);}})
)}});
